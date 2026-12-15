TwentyWar.systems.logistics = (() => {
  'use strict'
  const {deploymentDraft,validPolicy} = TwentyWar.systems.autoDeployment
  const {available} = TwentyWar.systems.challenge


  const validSupport=s=>s&&['ratio','missing'].includes(s.order)&&Number.isSafeInteger(s.keep)&&s.keep>=0
  const jobs=['heal','repair','equip','deploy','auto']
  const reasons=['没有可用辅助次数','无需治疗或维修','没有可分配的闲置装备','无可用装备槽','保留原留守','保留美龄','排除虎式坦克','保留老蒋','达到人数上限','待乘员','不可出战','暂无卡牌','未满足条件','本回合已自动恢复','闲置库存不足']
  function validateLogistics(p){
    const l=p.logistics
    const validName=s=>typeof s==='string'&&!/[<>&]/.test(s)
    if(!l||(l.support!==undefined&&!validSupport(l.support))||typeof l.auto!=='boolean'||((l.auto||l.policy!==null)&&!validPolicy(l.policy))||
      !Array.isArray(l.log)||l.log.some(x=>!Number.isSafeInteger(x?.round)||x.round<1||x.round>p.currentRound||
      !jobs.includes(x.job)||(x.regionId!==null&&typeof x.regionId!=='string')||!Array.isArray(x.rows)||!x.rows.length||x.rows.some(r=>!validName(r?.actor)||
      !validName(r.target)||!Number.isFinite(r.amount)||r.amount<0||(r.reason!==null&&!reasons.includes(r.reason)))))
      throw Error('后勤记录无效')
  }

  // Build a draft exclusively through the same validated operations as manual play.
  // The caller never submits a draft or a list of arbitrary commands for execution.
  function plan(p,a,config,job,settings={},conditions={}){
    if(p.challenge||p.result||!jobs.includes(job))throw Error('本回合编组已锁定')
    const policy=config.logistics
    const order=settings.order??p.logistics.support?.order??policy.supportOrder
    const keep=settings.keep??p.logistics.support?.keep??policy.reserveSupport
    if(!validSupport({order,keep}))throw Error('后勤设置无效')
    const version=[p.currentRound,p.eventHistory.length,p.logistics.log.length].join('/')
    if(job==='deploy'||job==='auto'){
      const policy=settings.policy??config.logistics.deployment
      const {draft,rows}=deploymentDraft(p,a,policy)
      const logistics={...draft.logistics,auto:job==='auto',policy:structuredClone(policy)}
      return {version,draft:{...draft,logistics},entry:{round:p.currentRound,regionId:p.selectedRegionId,job,rows,policy}}
    }
    const rows=[]
    let draft=p
    const log=(actor,target,amount=0,reason=null)=>rows.push({actor:actor?a.name(actor):'',target:target?a.name(target):'',amount,reason})
    const active=c=>available(p,c)&&a.allowed(p,c)
    if(job==='equip'){
      const slots=config.cards.options.slots
      const people=p.cards.filter(c=>a.person(c)&&active(c)&&(!c.reserve||(conditions.fieldOnly===undefined?policy.includeReserves:!conditions.fieldOnly)))
      const occupied=new Set(p.cards.flatMap(c=>c.equipmentIds))
      const pool=p.cards.filter(c=>slots[a.def(c).type]&&!occupied.has(c.instanceId)&&(!conditions.gear||conditions.gear(c)))
      if(pool.length<conditions.minStock){pool.length=0;log(null,null,0,'闲置库存不足')}
      if(policy.equipmentOrder==='value')pool.sort((x,y)=>a.price(p,y.cardId)-a.price(p,x.cardId))
      const vacancies=new Map()
      for(const [type,count] of Object.entries(slots)){
        const free=[]
        for(const c of people){
          const taken=c.equipmentIds.filter(id=>a.def(a.get(p,id)).type===type).length
          for(let i=taken;i<count;i++)free.push(c)
        }
        vacancies.set(type,free.reverse())
      }
      for(const gear of pool){
        const dest=vacancies.get(a.def(gear).type).pop()
        if(!dest){log(gear,null,0,'无可用装备槽');continue}
        draft=a.apply(draft,'equip',gear.instanceId,dest.instanceId)
        log(gear,dest)
      }
      if(!rows.length)log(null,null,0,'没有可分配的闲置装备')
    }else{
      const limit=config.combat.support.uses
      const helpers=p.cards.filter(c=>c.cardId==='mei'&&active(c)&&a.support(p,c)&&(c.supportUses??0)<limit)
      helpers.splice(Math.max(0,helpers.length-keep))
      const priority=c=>order==='ratio'?c.hp/c.stats.hp:c.hp-c.stats.hp
      const targets=p.cards.filter(c=>c.isAlive&&a.needsSupport(c)&&(!conditions.filter||conditions.filter(c))&&(a.def(c).type==='载具')===(job==='repair'))
        .sort((x,y)=>priority(x)-priority(y))
      for(const dest of targets){
        if(conditions.used?.has(dest.instanceId)){log(null,dest,0,'本回合已自动恢复');continue}
        const helper=helpers.find(c=>(a.get(draft,c.instanceId).supportUses??0)<limit)
        if(!helper){log(null,dest,0,'没有可用辅助次数');continue}
        draft=a.apply(draft,'heal',helper.instanceId,dest.instanceId)
        log(helper,dest,a.get(draft,dest.instanceId).hp-dest.hp)
        if(conditions.used)rows.at(-1).restored=dest.instanceId
      }
      if(!rows.length)log(null,null,0,conditions.filter?'未满足条件':'无需治疗或维修')
    }
    const entry={round:p.currentRound,regionId:p.selectedRegionId,job,rows}
    if(job==='heal'||job==='repair')entry.support={order,keep}
    return {entry,draft,version}
  }

  function executePlan(p,a,config,request){
    const {draft,entry,version}=plan(p,a,config,request.job,request.settings)
    if(version!==request.version||JSON.stringify(entry)!==JSON.stringify(request.entry))throw Error('计划已变化，请重新预览')
    return recordPlan(draft,entry,a)
  }

  function recordPlan(draft,entry,a){
    const next={...draft,logistics:{...draft.logistics,log:[...draft.logistics.log,entry]}}
    if(entry.support)next.logistics.support=entry.support
    validateLogistics(next)
    a.validate(next)
    return next
  }

  function deployForRegion(p,a,config){
    const {entry,draft}=plan(p,a,config,'auto',{policy:p.logistics.policy})
    return recordPlan(draft,entry,a)
  }

  return {validateLogistics, plan, executePlan, recordPlan, deployForRegion}
})()
