TwentyWar.systems.army = (() => {
  'use strict'
  const {changeRules,runRules,validateAutomation} = TwentyWar.systems.automation
  const {deployForRegion} = TwentyWar.systems.logistics
  const {money,depreciated,doseState,tradeGold,checkedRoll,validateEconomy} = TwentyWar.systems.economy
  const {available} = TwentyWar.systems.challenge
  const {setDeployment,validateDeployment,unit} = TwentyWar.systems.deployment
  function army(config){
    const {items,options}=config.cards
    function check(ok,message='无效的卡牌或存档'){if(!ok)throw Error(message)}
    const natural=n=>Number.isSafeInteger(n)&&n>=0
    const validPrice=n=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER
    const def=c=>items[c.cardId]
    const code=c=>c.callSign??String(c.instanceId)
    const name=c=>def(c).name+' #'+code(c)
    const customNames=p=>p.eventHistory.filter(e=>e.action==='rename')
    const person=c=>def(c).type==='人物'
    const {capacity,enabled,recovery}=TwentyWar.systems.support
    const {grant,choices,convert,total}=TwentyWar.systems.conversion
    const {permits}=TwentyWar.systems.abilities
    const slots=c=>({...options.slots,...def(c).equipment?.slots})
    const compatible=(host,item)=>{
      const d=def(host),e=def(item)
      const match=(keys,x)=>keys?.some(k=>k===x.id||x.tags.includes(k))
      return match(d.equipment?.accepts,e)&&match(e.equipment?.hosts,d)
    }
    const allowed=(p,c)=>{
      const r=def(c).restrictions,id=p.selectedRegionId
      return (!r.regionTags||r.regionTags.some(k=>config.regions[id]?.tags.includes(k)))&&(!r.deploymentRegions||r.deploymentRegions.includes(id))&&!r.excludedRegions?.includes(id)
        &&(!r.environment||r.environment.includes(config.regions[id]?.battleEnvironment))
    }
    const get=(p,id)=>p.cards.find(c=>c.instanceId===id)
    const crew=(p,c)=>p.cards.filter(x=>x.vehicleId===c.instanceId)
    const owner=(p,c)=>p.cards.find(x=>x.equipmentIds.includes(c.instanceId))
    const seats=(p,c)=>def(c).seats+c.equipmentIds.reduce((n,id)=>n+(def(get(p,id)).extra??0),0)
    const ready=(p,c)=>crew(p,c).filter(x=>available(p,x)&&allowed(p,x)).length>=(def(c).min??0)
    const limit=(p,pool)=>capacity(p,def,pool)
    const needsSupport=c=>!!c&&c.isAlive&&unit({def},c)&&c.hp>0&&c.hp<c.stats.hp
    const helper=c=>!!(def(c).abilities.heal||def(c).abilities.repair)
    const support=(p,c)=>helper(c)&&enabled(p,c,def)
    const canSupport=(p,c,dest)=>!!recovery(p,c,dest,api)
    const price=(p,id)=>items[id].recipe?
      Object.entries(items[id].recipe).reduce((sum,[key,count])=>sum+price(p,key)*count,0):
      p.prices[id]??items[id].price
    const sale=(p,c)=>person(c)?money(price(p,c.cardId)*(def(c).economy.dismissRefund??0)):
      money(depreciated(p,c,config,price)*(def(c).economy.saleRatio??options.saleRatio))
    const barter=(p,c)=>p.crisisRound&&(def(c).economy.barterEligible??config.economy.prototype.barterTypes.includes(def(c).type))?
      money(price(p,c.cardId)*config.economy.prototype.barterRatio):null
    const materials=(p,id)=>Object.entries(items[id].recipe).flatMap(([key,count])=>
      p.cards.filter(c=>c.cardId===key&&!owner(p,c)&&!crew(p,c).length&&!c.equipmentIds.length&&!c.vehicleId).slice(0,count))
    const required=id=>Object.values(items[id].recipe).reduce((a,b)=>a+b,0)
    function validate(p){
      validateEconomy(p,config)
      validateAutomation(p,config)
      TwentyWar.systems.zoos.validate(p,config)
      check(natural(p.nextId)&&p.nextId>0&&p.conversions&&typeof p.conversions==='object'&&!Array.isArray(p.conversions)&&Object.values(p.conversions).every(natural)&&validPrice(p.cash))
      check(p.selectedRegionId===null||typeof p.selectedRegionId==='string'&&config.regions[p.selectedRegionId]?.selectable)
      check(p.pool?.id&&natural(p.pool.version)&&p.pool.entries&&Object.entries(p.pool.entries).every(([id,e])=>
        items[id]&&['active','rotated','craftOnly','experimental','hidden'].includes(e?.status)&&typeof e.craft==='boolean'))
      check(p.prices&&typeof p.prices==='object'&&!Array.isArray(p.prices))
      for(const [id,value] of Object.entries(p.prices))check(Object.hasOwn(items,id)&&validPrice(value))
      const used=new Set(),latest=new Map()
      for(const {id,target} of customNames(p)){
        check(natural(id)&&id>0&&id<p.nextId&&typeof target==='string'&&/^[A-Z0-9]+$/.test(target)
          &&!used.has(target),'自命名历史无效或重复')
        used.add(target)
        latest.set(id,target)
      }
      const ids=new Set(),assigned=new Set()
      function inspect(c,nested=false){
        check(typeof c.cardId==='string'&&Object.hasOwn(items,c.cardId)&&natural(c.instanceId)&&c.instanceId>0&&c.instanceId<p.nextId&&!ids.has(c.instanceId))
        ids.add(c.instanceId)
        check(c.callSign===latest.get(c.instanceId)&&
          (c.callSign===undefined||unit({def},c))&&!used.has(String(c.instanceId)),'单位编号冲突')
        check(Array.isArray(c.equipmentIds)&&natural(c.acquiredRound)&&c.acquiredRound>0&&c.acquiredRound<=p.currentRound)
        if(nested)check(!c.vehicleId&&!c.equipmentIds.length)
        if(c.vehicleId!==null){
          const v=get(p,c.vehicleId)
          check(person(c)&&allowed(p,c)&&v&&def(v)?.seats&&allowed(p,v),'乘员或区域无效')
        }
        const counts={}
        for(const ref of c.equipmentIds){
          const item=get(p,ref)
          check(item&&!assigned.has(ref),'装备已被占用')
          assigned.add(ref)
          const type=def(item)?.type
          counts[type]=(counts[type]??0)+1
          check(person(c)?counts[type]<=slots(c)[type]:compatible(c,item)&&counts[type]===1,'装备槽不匹配或已满')
        }
        if(def(c).seats)check(crew(p,c).length<=seats(p,c)+(def(c).over??0),'载员已满，请先下车')
        if(def(c).recipe){
          check(c.parts?.length===required(c.cardId))
          for(const [key,n] of Object.entries(def(c).recipe))check(c.parts.filter(x=>x.cardId===key).length===n)
          for(const part of c.parts)inspect(part,true)
        }else check(c.parts===undefined)
      }
      for(const c of p.cards)inspect(c)
      validateDeployment(p,{get})
      if(!options.keepExcess)check(p.cards.every(x=>enabled(p,x,def)),'美龄超编')
    }

    // Work on a copy so failed validation also rolls back changes to linked cards.
    function apply(source,action,id,target,draw,developer=false){
      const p=structuredClone(source)
      if(action==='rules')changeRules(p,structuredClone(id))
      else if(action==='manualDeployment'){
        check(!p.challenge&&!p.result,'本回合编组已锁定')
        p.logistics.auto=false
      }else if(action==='deployment')setDeployment(p,{def},id)
      else if(action==='batch')batch(p,id)
      else change(p,action,id,target,draw,developer)
      validate(p)
      if(action==='region'&&id&&id!==source.selectedRegionId){
        const team=p.logistics.auto?deployForRegion(p,api,config):p
        return runRules(team,api,config,'region')
      }
      return p
    }

    // Every command uses the same private draft. Only the final state is saved.
    function batch(p,{op,ids,target}){
      check(Array.isArray(ids)&&ids.length&&new Set(ids).size===ids.length,'请选择不同的卡牌')
      const cards=ids.map(id=>get(p,id))
      check(cards.every(Boolean),'所选卡牌已变化，请重新选择')
      const people=cards.every(person)
      if(op==='issue'){
        check(people&&Object.hasOwn(items,target)&&options.slots[items[target].type],'请选择人物与装备')
        const free=p.cards.filter(x=>x.cardId===target&&!owner(p,x))
        check(free.length>=cards.length,'空闲装备不足，未分配任何装备')
        cards.forEach((c,i)=>change(p,'equip',free[i].instanceId,c.instanceId))
        return
      }
      if(op==='strip'){
        check(people,'只能卸下人物装备')
        const refs=cards.flatMap(c=>c.equipmentIds)
        check(refs.length,'所选人物没有装备')
        for(const id of refs)change(p,'detach',id)
        return
      }
      if(op==='dismiss')check(people,'只能解雇人物')
      else if(op==='sell')check(cards.every(c=>!person(c)),'出售不能包含人物')
      else if(op==='detach')check(cards.every(c=>owner(p,c)),'请只选择已安装的装备或配件')
      else if(op==='board'||op==='leave')check(people,'请选择人物')
      else throw Error('不支持的批量操作')
      // Remove vehicles before their attachments to avoid a transient overload.
      if(op==='sell')cards.sort((x,y)=>Number(!!def(y).seats)-Number(!!def(x).seats))
      for(const card of cards)change(p,op==='dismiss'?'sell':op,card.instanceId,target)
    }

    function createCard(p,cardId,extra={},used=new Set(customNames(p).map(e=>e.target))){
      // Numeric custom names reserve future default serials, even after loss.
      while(used.has(String(p.nextId)))p.nextId++
      return {instanceId:p.nextId++,cardId,acquiredRound:p.currentRound,
        hp:null,stats:items[cardId].type==='人物'&&items[cardId].combat.baseStats.attack===0?{attack:0}:{},
        condition:'healthy',equipmentIds:[],vehicleId:null,statusEffects:[],
        isAlive:true,disabledUntilRound:null,...extra}
    }
    function removeCard(p,card){
      const parent=owner(p,card)
      if(parent)parent.equipmentIds=parent.equipmentIds.filter(n=>n!==card.instanceId)
      for(const passenger of crew(p,card))passenger.vehicleId=null
      p.cards.splice(p.cards.indexOf(card),1)
    }

    function change(p,action,id,target,draw,developer){
      let details={}
      check(!p.result||action==='convert','本回合已结算')
      check(!p.challenge,'请先在战略地图中撤销原备战')
      const balance=p.cash
      const c=get(p,id),dest=get(p,target)
      const add=(cardId,extra)=>p.cards.push(createCard(p,cardId,extra))
      const remove=card=>removeCard(p,card)
      if(action==='goldBuy'||action==='goldSell'){
        details=tradeGold(p,action,id,config)
      }else if(action==='region'){
        check(id===null||typeof id==='string'&&TwentyWar.systems.zoos.open(p,config.regions[id]))
        p.selectedRegionId=id
        for(const card of p.cards)if(!allowed(p,card)||card.vehicleId&&!allowed(p,get(p,card.vehicleId)))card.vehicleId=null
      }else if(action==='buy'){
        check(Object.hasOwn(items,id)&&permits(p,items[id],'buy',developer))
        const cost=price(p,id)
        check(validPrice(cost)&&p.cash>=cost,'余额不足')
        p.cash-=cost
        add(id)
      }else if(action==='craft'){
        check(Object.hasOwn(items,id)&&permits(p,items[id],'craft',developer))
        const parts=materials(p,id)
        check(parts.length===required(id),'空闲材料不足')
        parts.forEach(remove)
        add(id,{parts})
      }else{
        check(c)
        switch(action){
          case 'rename': {
            check(unit({def},c),'仅人物、动物和载具可自命名')
            check(typeof target==='string'&&/^[a-zA-Z0-9]+$/.test(target),'编号只能使用英文字母和数字')
            target=target.toUpperCase()
            const issued=/^[1-9][0-9]*$/.test(target)&&Number(target)<p.nextId
            check(!issued&&!customNames(p).some(e=>e.target===target),'本局已使用过 #'+target+'，请换一个编号')
            c.callSign=target
            break
          }
          case 'dose': {
            check(TwentyWar.systems.consumables.canUse(def(c),dest,def)&&available(p,dest)&&allowed(p,dest),'本回合无法对该人物使用')
            const state=doseState(p,c,config)
            check(state.stage!=='expired','已失效')
            const roll=state.risk?checkedRoll(draw):null
            const effect=state.risk&&roll<state.risk?'adverse':'boost'
            TwentyWar.systems.consumables.use(p,def(c),dest,effect)
            details={effect,risk:state.risk,roll}
            remove(c)
            break
          }
          case 'barter':
            check(barter(p,c)!==null,'当前不能以物换钱')
            p.cash+=barter(p,c)
            remove(c)
            break
          case 'sell':
            check(def(c).economy.sellable!==false)
            check(!def(c).abilities.consumable||doseState(p,c,config).stage==='fresh','超过保质期，禁止出售')
            p.cash+=sale(p,c)
            remove(c)
            break
          case 'equip':
            check(dest&&allowed(p,dest)&&!owner(p,c),'对象不可用')
            dest.equipmentIds.push(id)
            break
          case 'detach': {
            const parent=owner(p,c)
            check(parent)
            parent.equipmentIds=parent.equipmentIds.filter(x=>x!==id)
            break
          }
          case 'board':
            check(person(c)&&allowed(p,c)&&!c.vehicleId&&dest&&available(p,dest)&&def(dest).seats,'无法上车')
            c.vehicleId=target
            if(dest.reserve)c.reserve=true
            else delete c.reserve
            break
          case 'leave':
            check(c.vehicleId)
            c.vehicleId=null
            break
          case 'split': {
            check(def(c).recipe&&def(c).crafting.splittable!==false&&!crew(p,c).length,'请先让乘员下车')
            const remaining={...def(c).returns}
            remove(c)
            p.cards.push(...c.parts.filter(x=>remaining[x.cardId]-- > 0))
            break
          }
          case 'heal': {
            check(needsSupport(dest),'无需治疗或维修')
            const action=recovery(p,c,dest,api)
            check(action,'没有可用辅助次数')
            const {counter,v}=action
            dest.hp=Math.min(dest.stats.hp,dest.hp+(v.amount??Math.round(v.ratio*dest.stats.hp)))
            if(dest.hp===dest.stats.hp)dest.condition='healthy'
            c[counter]=(c[counter]??0)+1
            break
          }
          case 'death':
            check(person(c))
            details={cardId:c.cardId,acquiredRound:c.acquiredRound,code:code(c)}
            grant(p,def(c))
            remove(c)
            break
          case 'convert':
            convert(p,c,api,target,draw)
            break
          default:throw Error('未知操作')
        }
      }
      p.cash=money(p.cash)
      p.eventHistory.push({round:p.currentRound,action,id,target:target??null,delta:money(p.cash-balance),balance:p.cash,...details})
    }
    const api={createCard,removeCard,slots,compatible,helper,choices:(p,c)=>choices(p,c,api),total,permits,apply,ready,validate,items,def,code,name,person,allowed,get,crew,owner,seats,limit,support,canSupport,needsSupport,price,sale,barter,materials,required}
    return api
  }

  return {army}
})()
