TwentyWar.systems.combat = (() => {
  'use strict'
  const {commandQueue} = TwentyWar.systems.command
  const {army} = TwentyWar.systems.army
  const {runRules} = TwentyWar.systems.automation
  const {startEconomy} = TwentyWar.systems.roundEconomy
  const {random} = TwentyWar.core.gameState
  const {available,validateChallenge,releaseDetained} = TwentyWar.systems.challenge
  const {deployed} = TwentyWar.systems.deployment
  const {damage} = TwentyWar.systems.combatConfig

  function draftAnimal(card,a){
    const draft=a.def(card).abilities.draftAnimal
    return draft&&card.parts.find(x=>x.cardId===draft.part)
  }

  function initialize(card,a,draw){
    const {baseStats:profile,variation}=a.def(card).combat??{}
    if(!profile)return
    if(card.hp===null){
      // Keep seeded rolls stable when card fields are reordered.
      for(const key of ['hp','attack','defense','speed']){
        const n=profile[key]
        card.stats[key]=variation&&n?Math.max(1,Math.round(n*(1+variation*(draw()*2-1)))):n
      }
      card.hp=card.stats.hp
    }
    const animal=draftAnimal(card,a)
    if(animal)initialize(animal,a,draw)
  }

  function battleStats(p,a,c,card,turn=1,enemy){
    const stats={...card.stats}
    const passengers=a.crew(p,card).filter(x=>available(p,x))
    const {draftAnimal:draft,passiveWhenRidden,modifiers=[]}=a.def(card).abilities
    if(passiveWhenRidden&&passengers.length)stats.attack=0
    if(draft)stats.attack=passengers.length?0:draftAnimal(card,a).stats.attack*draft.emptyPower
    for(const id of card.equipmentIds){
      const bonus=a.def(a.get(p,id)).combat?.equipmentBonus
      if(bonus)for(const [k,v] of Object.entries(bonus))stats[k]+=v
    }
    const mount=a.get(p,card.vehicleId)
    if(mount&&available(p,mount)&&a.ready(p,mount)){
      stats.speed+=a.def(mount).combat.rideSpeed??0
    }
    const active=modifiers.filter(({when:w={}})=>
      (!w.mount||mount?.cardId===w.mount&&available(p,mount)&&a.ready(p,mount))&&
      (!w.equipment||card.equipmentIds.some(id=>a.get(p,id).cardId===w.equipment))&&
      (!w.region||w.region===p.selectedRegionId)&&(!w.turn||w.turn===turn)&&
      (!w.tiger||w.tiger===enemy?.tigerTypeId)&&
      (!w.ally||p.cards.some(x=>x.cardId===w.ally&&!x.reserve&&x.isAlive&&available(p,x)))&&
      (w.belowHp===undefined||card.hp<card.stats.hp*w.belowHp))
    for(const m of active)stats[m.stat]+=m.add??0
    for(const m of active)stats[m.stat]*=1+(m.rate??0)
    if(card.condition==='injured'||card.injuredUntil>p.currentRound)stats.attack*=c.injuredAttack
    if(card.doseEffect)TwentyWar.systems.consumables.apply(stats,card,a.items)
    return stats
  }

  function challengeModes(source,config,a){
    const p=structuredClone(source),c=config.combat
    const allies=deployed(p,a)
    const reference=config.tigers.species[c.difficulty.reference].baseStats
    const power=(hp,s)=>Math.sqrt(hp*s.attack*(c.damage.scale+s.defense))
    let strength=0
    for(const x of allies){
      if(allies.some(v=>a.def(v).abilities.crewIndependentAction===false&&v.instanceId===x.vehicleId))continue
      // Use mean attributes for new units without rolling or consuming the game seed.
      initialize(x,a,()=>0.5)
      strength+=power(x.hp,battleStats(p,a,c,x))
    }
    if(!strength)return []
    const modes=c.difficulty.modes
    let count=0
    return modes.map((mode,i)=>{
      const estimate=Math.round(strength*mode.factor/power(reference.hp,reference))
      count=Math.min(config.tigers.maxChallenge-modes.length+i+1,Math.max(count+1,estimate))
      return {...mode,count}
    })
  }

  function fight(source,config,a,rng=random){
    return startBattle(source,config,a,rng).finish()
  }

  function startBattle(source,config,a,rng=random,manual=false){
    const game=structuredClone(source)
    const p=game.playerState,b=p.challenge,c=config.combat
    if(!b||p.result)throw Error('请先生成本回合虎群')
    a.validate(p)
    validateChallenge(p,config,a)
    const seed=game.rngSeed
    const draw=()=>{
      const n=rng(game)
      if(!Number.isFinite(n)||n<0||n>=1)throw Error('随机数越界')
      return n
    }
    const pick=list=>c.target==='first'?list[0]:list[Math.floor(draw()*list.length)]
    const allies=deployed(p,a,b.personnel)
    for(const x of allies)initialize(x,a,draw)
    const activeMount=x=>allies.find(v=>v.instanceId===x.vehicleId&&v.isAlive)
    const stats=(x,enemy)=>battleStats(p,a,c,x,turn||1,enemy)
    const withdrawn=new Set(),rides=new Map()
    const crewRules=x=>a.items[activeMount(x)?.cardId]?.abilities
    const present=x=>x.isAlive&&!withdrawn.has(x)
    const exposed=x=>present(x)&&!crewRules(x)?.crewProtection
    const able=x=>present(x)&&crewRules(x)?.crewIndependentAction!==false&&stats(x).attack>0
    const leader=x=>a.def(x).abilities.command&&able(x)&&crewRules(x)?.crewCommandEnabled!==false
    const log=[]
    const encountered=new Map()
    let turn=0
    const label=x=>x.tigerTypeId?config.tigers.species[x.tigerTypeId].name+' #'+x.instanceId.split('-').at(-1):a.name(x)
    const record=text=>log.push([turn,text])
    // Keep absentees out of combat, casualty totals and service history.
    const detainedNames=b.checks.filter(x=>x.detained).map(x=>label(a.get(p,x.id)))
    for(const name of detainedNames)record(name+' · 监禁')
    const wounded=new Set()
    const units=allies.map(x=>({id:x.instanceId,cardId:x.cardId,acquiredRound:x.acquiredRound,code:a.code(x),name:label(x),start:x.hp,max:x.stats.hp,stats:stats(x),vehicleId:x.vehicleId,rideCode:x.vehicleId?a.code(a.get(p,x.vehicleId)):null}))
    function lose(x){
      if(!x.isAlive)return
      x.isAlive=false
      x.hp=0
      const vehicle=a.def(x).type==='载具'
      x.condition=vehicle?'destroyed':'dead'
      record(label(x)+(vehicle?' 摧毁':' 阵亡'))
      TwentyWar.systems.conversion.grant(p,a.def(x))
      for(const rider of a.crew(p,x)){
        if(a.def(x).abilities.crewLossOnDestruction&&allies.includes(rider))lose(rider)
        rider.vehicleId=null
      }
    }
    // One independent risk check per animal at deployment.
    for(const unit of allies){
      const risk=a.def(draftAnimal(unit,a)??unit).abilities.friendlyFire
      if(!risk)continue
      const crew=a.crew(p,unit).filter(x=>available(p,x))
      const targets=crew.length?crew:allies.filter(x=>a.person(x)&&exposed(x))
      if(!targets.length)continue
      const roll=draw()/(crew.length>a.def(unit).seats?risk.overload:1)
      if(roll>=risk.death+risk.injury)continue
      const victim=pick(targets)
      record(label(unit)+' 误伤 '+label(victim))
      if(roll<risk.death)lose(victim)
      else {wounded.add(victim);victim.injuredUntil=p.currentRound+risk.injuryTurns}
    }

    const enemies=b.tigers.slice()
    const order=[...allies,...enemies].map(unit=>({unit,speed:(unit.actualStats??stats(unit)).speed}))
      .sort((x,y)=>y.speed-x.speed).map(x=>x.unit)
    function strike(unit,target){
      const tiger=!!unit.tigerTypeId
      const foe=tiger?unit:target
      encountered.set(foe.instanceId,foe.tigerTypeId)
      const intro=label(unit)+' → '+label(target)
      if(draw()>=c.hit[tiger?'tiger':'ally']){
        record(intro+' · 未命中')
        return
      }
      const attack=tiger?unit.actualStats.attack:stats(unit,target).attack
      const defense=tiger?stats(target,unit).defense:target.actualStats.defense
      const amount=damage(attack,defense,draw(),c)
      const key=tiger?'hp':'currentHp'
      const loss=Math.min(amount,target[key])
      target[key]-=loss
      record(intro+' · 命中 −'+loss+'，剩余 '+target[key])
      if(tiger){
        if(!target.hp)lose(target)
        else {wounded.add(target);target.condition=a.def(target).type==='载具'?'damaged':'injured'}
      }else if(!target.currentHp){
        target.isAlive=false
        target.killedBy=unit.instanceId
        enemies.splice(enemies.indexOf(target),1)
        record(label(unit)+' 击杀 '+label(target))
      }
    }

    const command=manual?commandQueue({leader,allies,enemies,able,exposed,stats,strike,record,label,pick,withdrawn}):null
    function withdraw(ids){
      if(finished||!command?.active()||!command.between())throw Error('只能在微操轮末撤退')
      const queue=allies.filter(able)
      const selected=new Set(Array.isArray(ids)?ids:[])
      const leaving=queue.filter(x=>selected.has(x.instanceId))
      if(!leaving.length||leaving.length!==ids.length)throw Error('出兵队列无效')
      if(leaving.length===queue.length)throw Error('请至少保留一个出兵单位，或选择撤退并结算。')
      for(const x of leaving){
        withdrawn.add(x)
        record(label(x)+' · 已撤出')
      }
      // Riders and mounts separate for this battle only.
      for(const rider of allies){
        const mount=activeMount(rider)
        if(mount&&withdrawn.has(mount)!==withdrawn.has(rider)){
          rides.set(rider,mount)
          rider.vehicleId=null
        }
      }
      command.reset()
    }
    function settle(retreated=false){
      const credit=new Map()
      for(const t of b.tigers)if(!t.isAlive)credit.set(t.killedBy,(credit.get(t.killedBy)??0)+1)
      for(const [i,x] of allies.entries()){
        if(withdrawn.has(x))units[i].withdrawn=true
        Object.assign(units[i],{kills:credit.get(x.instanceId)??0,wounded:wounded.has(x),end:x.hp,condition:x.injuredUntil>p.currentRound&&x.isAlive?'injured':x.condition})
      }
      p.cards=p.cards.filter(x=>x.isAlive)
      const kills=b.tigers.filter(t=>!t.isAlive).length
      const score=Number((kills*b.scoreCoefficient).toFixed(8))
      p.rawTigerKills+=kills
      p.weightedScore=Number((p.weightedScore+score).toFixed(8))
      const outcome=retreated?'主动撤退':!enemies.length?'胜利':!allies.some(able)?'无可用攻击单位':'达到战斗轮次上限'
      for(const [rider,mount] of rides)if(rider.isAlive&&mount.isAlive)rider.vehicleId=mount.instanceId
      const summary={round:p.currentRound,regionId:b.regionId,count:b.count,scoreCoefficient:b.scoreCoefficient,
        kills,score,turns:turn,outcome,seed,endSeed:game.rngSeed}
      if(command?.started())summary.commanded=true
      if(detainedNames.length)summary.detainedNames=detainedNames
      p.result={...summary,units,log,tigers:b.tigers,checks:b.checks,immunity:b.immunity}
      game.roundHistory.push({...summary,units,log,
        detentions:detainedNames.length,
        closedZoo:TwentyWar.systems.zoos.isZoo(config.regions[b.regionId]),
        peopleLost:allies.filter(x=>!x.isAlive&&a.person(x)).length,
        encounters:[...encountered.values()],
        losses:units.filter(x=>!x.end).map(x=>x.id),
        rawTigerKills:p.rawTigerKills,weightedScore:p.weightedScore})
      TwentyWar.systems.zoos.close(p,config.regions[b.regionId])
      delete p.challenge
      a.validate(p)
      return game
    }

    // Only the cursor moves between actions. Dead units remain in the stable order.
    let cursor=order.length,finished,skipped=null
    const over=()=>!enemies.length||!allies.some(able)
    const canAct=unit=>unit.tigerTypeId?unit.isAlive:able(unit)
    function handoff(){
      if(turn&&!command.between()){
        cursor=0
        skipped=command.played
      }
    }
    function step(){
      if(finished)return true
      if(command?.active()&&!over()){
        if(!turn||command.between())turn++
        command.act()
        if(!command.active())handoff()
        if(!over()&&!(turn===c.maxTurns&&command.empty())){
          if(command.active()&&command.empty())command.reset()
          return false
        }
        finished=settle()
        return true
      }
      while(!over()){
        if(cursor===order.length){
          if(turn>=c.maxTurns)break
          turn++
          skipped=null
          cursor=0
        }
        const unit=order[cursor++]
        if(skipped?.has(unit)||!canAct(unit))continue
        strike(unit,pick(unit.tigerTypeId?allies.filter(exposed):enemies))
        if(!over()&&(cursor<order.length||turn<c.maxTurns))return false
        break
      }
      finished=settle()
      return true
    }
    function retreat(){
      if(finished||!command?.between())throw Error('只能在微操轮末撤退')
      if(command.active())command.release('主动撤退')
      else record('主动撤退')
      finished=settle(true)
      return finished
    }
    function finish(){
      if(!finished&&command?.active()){
        command.release('已交给自动战斗')
        handoff()
      }
      while(!step()){}
      return finished
    }
    function view(){
      return {turn,done:!!finished,log:structuredClone(log),...command?.view()}
    }
    return {step,finish,retreat,withdraw,view,arrange:command?.arrange,insert:command?.insert,
      advance:()=>{
        do{if(step())return true}while(!command||(command.active()&&!command.waiting()&&!command.between()))
        return false
      }}

  }

  function skipRound(source,config,rng=random){
    const p=source.playerState
    if(p.challenge||p.result)throw Error('当前无法跳过')
    const game=structuredClone(source)
    game.roundHistory.push({round:p.currentRound,regionId:p.selectedRegionId,outcome:'跳过',count:0,
      kills:0,score:0,units:[],losses:[],log:[],rawTigerKills:p.rawTigerKills,weightedScore:p.weightedScore})
    return advance(game,config,rng)
  }

  function nextRound(source,config,rng=random){
    const game=structuredClone(source)
    const p=game.playerState
    if(!p.result||p.result.round!==p.currentRound)throw Error('没有可结束的战斗')
    delete p.result
    return advance(game,config,rng)
  }

  function advance(game,config,rng){
    const p=game.playerState
    p.currentRound++
    releaseDetained(p)
    p.selectedRegionId=null
    startEconomy(p,config,()=>rng(game))
    const definitions=new Map(p.cards.map(x=>[x.instanceId,config.cards.items[x.cardId]]))
    for(const x of p.cards){
      const r=config.cards.items[x.cardId].restrictions
      const mount=definitions.get(x.vehicleId)?.restrictions
      if(r.deploymentRegions||r.regionTags||r.environment||mount?.regionTags||mount?.deploymentRegions||mount?.environment)x.vehicleId=null
      if(x.injuredUntil<=p.currentRound)delete x.injuredUntil
      delete x.supportUses
      delete x.healUses
      delete x.repairUses
    }
    p.logistics.automation.used=[]
    if(p.logistics.automation.mode==='paused')p.logistics.automation.mode='on'
    game.playerState=runRules(p,army(config),config,'round')
    return game
  }

  function validateResult(p,config){
    const fail=()=>{throw Error('战斗存档损坏')}
    const natural=n=>Number.isSafeInteger(n)&&n>=0
    if(!natural(p.rawTigerKills)||!Number.isFinite(p.weightedScore)||p.weightedScore<0)fail()
    function card(x){
      if(x.hp!==null&&(!natural(x.hp)||!x.hp||!natural(x.stats?.hp)||x.hp>x.stats.hp||
        ![x.stats.attack,x.stats.defense,x.stats.speed].every(natural)))fail()
      if(x.parts)x.parts.forEach(card)
    }
    p.cards.forEach(card)
    const b=p.result
    if(!b)return
    if(p.challenge||!config.regions[b.regionId]?.selectable||b.regionId!==p.selectedRegionId||
       b.round!==p.currentRound||!natural(b.turns)||!natural(b.kills)||!natural(b.count)||!b.count||
       !Number.isFinite(b.scoreCoefficient)||b.scoreCoefficient<=0||b.score!==Number((b.kills*b.scoreCoefficient).toFixed(8))||
       !natural(b.seed)||!Array.isArray(b.log)||!Array.isArray(b.units)||!Array.isArray(b.tigers)||
       b.tigers.length!==b.count||b.tigers.filter(t=>!t.isAlive).length!==b.kills)fail()
    const ids=new Set(b.units.map(u=>u.id))
    if(b.detainedNames!==undefined&&(!Array.isArray(b.detainedNames)||b.detainedNames.some(n=>typeof n!=='string')))fail()
    if(ids.size!==b.units.length||b.units.some(u=>!natural(u.id)||!natural(u.start)||!natural(u.end)||u.end>u.start))fail()
    for(const [i,t] of b.tigers.entries()){
      if(t.instanceId!=='t-'+b.round+'-'+(i+1)||!Object.hasOwn(config.tigers.species,t.tigerTypeId)||
        !natural(t.actualStats?.hp)||!natural(t.currentHp)||t.currentHp>t.actualStats.hp||
        t.isAlive!==(t.currentHp>0)||(t.isAlive?t.killedBy!==null:!ids.has(t.killedBy)))fail()
    }
    if(b.log.some(entry=>!Array.isArray(entry)||!natural(entry[0])||typeof entry[1]!=='string'))fail()
  }

  return {initialize,battleStats, challengeModes, fight, startBattle, skipRound, nextRound, validateResult}
})()
