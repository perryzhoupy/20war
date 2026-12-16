TwentyWar.systems.challenge = (() => {
  'use strict'
  const {random} = TwentyWar.core.gameState

  const fields=['hp','attack','defense','speed']
  const positive=n=>Number.isSafeInteger(n)&&n>0
  const rate=n=>Number.isFinite(n)&&n>=0&&n<=1
  const stats=s=>fields.every(k=>positive(s?.[k]))

  // Expected threat against a fixed benchmark, independent of the individuals rolled.
  function regionScore(region,{tigers,combat}){
    const {benchmark:b,speedExponent}=tigers.scoring
    const scale=combat.damage.scale
    let total=0
    for(const [id,weight] of Object.entries(region.tigerDistribution)){
      const s=tigers.species[id].baseStats
      const durability=(s.hp/b.hp)*((scale+s.defense)/(scale+b.defense))
      const threat=durability*(s.attack/b.attack)*(s.speed/b.speed)**speedExponent
      total+=weight*threat
    }
    return Number((total/100).toFixed(2))
  }

  function checkRegions(config){
    const {regions,tigers}=config
    if(!stats(tigers.scoring?.benchmark)||!Number.isFinite(tigers.scoring.speedExponent)
      ||tigers.scoring.speedExponent<=0)throw Error('虎种计分参数配置错误')
    if(!positive(tigers.maxChallenge)||tigers.variation!=='independent-rounded')throw Error('挑战参数配置错误')
    for(const t of Object.values(tigers.species)){
      if(!stats(t.baseStats)||!rate(t.fluctuationRate))throw Error(t.name+' 属性配置错误')
    }
    const open=Object.values(regions).filter(r=>r.selectable)
    const scores=new Map()
    if(!rate(regions.mongolia.detentionRate))throw Error('蒙古地方监禁概率错误')
    for(const r of open){
      const entries=Object.entries(r.tigerDistribution??{})
      if(entries.some(([id,n])=>!Object.hasOwn(tigers.species,id)||!Number.isFinite(n)||n<0)
        ||Math.abs(entries.reduce((s,[,n])=>s+n,0)-100)>1e-9)
        throw Error(r.name+' 虎种配置错误，概率总和必须为 100%')
      scores.set(r.id,regionScore(r,config))
    }
    const minWild=Math.min(...open.filter(r=>r.battleEnvironment==='wilderness').map(r=>scores.get(r.id)))
    for(const r of open){
      const score=scores.get(r.id)
      if(!Number.isFinite(score)||score<=0||(r.id!=='mongolia'&&score>=scores.get('mongolia'))
        ||(r.battleEnvironment==='zoo'&&score>=minWild))throw Error(r.name+' 得分系数配置错误')
      r.scoreCoefficient=score
    }
  }

  function available(p,c){
    return c.isAlive===true && !(c.disabledUntilRound>=p.currentRound) && !(c.detainedUntil>p.currentRound)
  }

  function protection(p,a){
    return p.cards.filter(c=>!c.reserve&&available(p,c)&&a.allowed(p,c)).flatMap(c=>{
      const rule=a.def(c).abilities.regionalImmunity
      return rule?.detention.includes(p.selectedRegionId)?[{c,...rule}]:[]
    })
  }
  function exempt(p,a){
    return protection(p,a).some(r=>!r.self&&!r.types&&(r.reduction??1)===1)
  }

  function eligible(p,a){
    return p.cards.filter(c=>a.person(c)&&!c.reserve&&available(p,c)&&a.allowed(p,c))
  }

  function makeTiger(region,config,id,draw){
    let roll=draw()*100
    const [tigerTypeId]=Object.entries(region.tigerDistribution).find(([,weight])=>(roll-=weight)<0)
    const {baseStats,fluctuationRate}=config.tigers.species[tigerTypeId]
    const actualStats={}
    for(const key of fields){
      actualStats[key]=Math.max(1,Math.round(baseStats[key]*(1+(draw()*2-1)*fluctuationRate)))
    }
    return {instanceId:id,tigerTypeId,regionId:region.id,scoreCoefficient:region.scoreCoefficient,
      baseStats:{...baseStats},fluctuationRate,actualStats,currentHp:actualStats.hp,isAlive:true,killedBy:null}
  }

  // Freeze a preparation snapshot. M3 will consume it without rolling a second time.
  function prepare(source,config,a,count,rng=random){
    const game=structuredClone(source)
    const p=game.playerState
    const region=config.regions[p.selectedRegionId]
    if(p.result)throw Error('本回合已结算')
    if(p.challenge)throw Error('已有备战记录，请先返回编组')
    if(!TwentyWar.systems.zoos.open(p,region))throw Error('请先选择开放区域')
    if(!positive(count)||count>config.tigers.maxChallenge)throw Error('挑战数量须为正整数，上限 '+config.tigers.maxChallenge)
    const draw=()=>{
      const n=rng(game)
      if(!rate(n)||n===1)throw Error('随机数越界')
      return n
    }
    const seed=game.rngSeed
    const immunity=exempt(p,a),guards=protection(p,a)
    const checks=[],personnel=[]
    for(const c of eligible(p,a)){
      let risk=region.detentionRate
      for(const r of guards)if((!r.self||r.c===c)&&(!r.types||r.types.includes(a.def(c).type)))risk*=1-(r.reduction??1)
      if(risk){
        const roll=draw()
        const detained=roll<risk
        checks.push({id:c.instanceId,roll,detained})
        if(detained){
          c.detainedUntil=p.currentRound+1
          continue
        }
      }
      personnel.push(c.instanceId)
    }
    const scoreCoefficient=regionScore(region,config)
    const snapshot={...region,scoreCoefficient}
    const tigers=Array.from({length:count},(_,i)=>makeTiger(snapshot,config,'t-'+p.currentRound+'-'+(i+1),draw))
    p.challenge={regionId:region.id,round:p.currentRound,scoreCoefficient,
      count,seed,immunity,checks,personnel,tigers}
    return game
  }

  function cancelPreparation(source){
    const game=structuredClone(source)
    const p=game.playerState
    if(!p.challenge)throw Error('没有备战记录')
    game.rngSeed=p.challenge.seed
    for(const c of p.cards)delete c.detainedUntil
    delete p.challenge
    return game
  }

  function releaseDetained(p){
    for(const c of p.cards)if(c.detainedUntil<=p.currentRound)delete c.detainedUntil
  }

  function validateChallenge(p,config,a){
    const b=p.challenge
    const fail=()=>{throw Error('备战存档数据无效')}
    const detained=p.cards.filter(c=>c.detainedUntil!==undefined)
    if(!b){
      if(detained.length&&(!p.result||detained.some(c=>c.detainedUntil!==p.currentRound+1)))fail()
      return
    }
    if(!TwentyWar.systems.zoos.open(p,config.regions[b.regionId])||b.regionId!==p.selectedRegionId||b.round!==p.currentRound
      ||!positive(b.count)||b.count>config.tigers.maxChallenge||!Array.isArray(b.tigers)||b.tigers.length!==b.count
      ||(b.seed>>>0)!==b.seed||!Number.isFinite(b.scoreCoefficient)||b.scoreCoefficient<=0
      ||!Array.isArray(b.checks)||typeof b.immunity!=='boolean'
      ||JSON.stringify(b.personnel)!==JSON.stringify(eligible(p,a).map(c=>c.instanceId)))fail()
    if(detained.some(c=>!a.person(c)||c.detainedUntil!==p.currentRound+1)
      ||JSON.stringify(b.checks.filter(x=>x.detained).map(x=>x.id))!==JSON.stringify(detained.map(c=>c.instanceId)))fail()
    for(const [i,t] of b.tigers.entries()){
      if(t.instanceId!=='t-'+b.round+'-'+(i+1)||t.regionId!==b.regionId||t.scoreCoefficient!==b.scoreCoefficient
        ||typeof t.tigerTypeId!=='string'||!Object.hasOwn(config.tigers.species,t.tigerTypeId)
        ||!stats(t.actualStats)||!stats(t.baseStats)||!rate(t.fluctuationRate)
        ||t.currentHp!==t.actualStats.hp||t.isAlive!==true||t.killedBy!==null)fail()
    }
  }

  return {regionScore, checkRegions, available, exempt, eligible, prepare, cancelPreparation, releaseDetained, validateChallenge}
})()
