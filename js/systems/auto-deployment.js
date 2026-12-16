TwentyWar.systems.autoDeployment = (() => {
  'use strict'
  const {available} = TwentyWar.systems.challenge
  const {unit} = TwentyWar.systems.deployment

  function validPolicy(s){
    return !!s&&Number.isSafeInteger(s.keepLao)&&s.keepLao>=0&&
      (s.maxPeople===null||(Number.isSafeInteger(s.maxPeople)&&s.maxPeople>=0))&&
      ['keepMei','fillCrew','allowTank','preferHealthy','respectReserves'].every(key=>typeof s[key]==='boolean')
  }

  function deploymentDraft(p,a,policy){
    if(!validPolicy(policy))throw Error('后勤设置无效')
    const units=p.cards.filter(c=>unit(a,c))
    const selected=new Set(),reasons=new Map(),rides=new Map()
    const health=c=>c.hp===null?1:c.hp/c.stats.hp
    const candidates=units.filter(c=>{
      let reason
      if(!available(p,c)||!a.allowed(p,c)||c.hp===0)reason='不可出战'
      else if(policy.respectReserves&&c.reserve)reason='保留原留守'
      else if(policy.keepMei&&a.helper(c))reason='保留辅助单位'
      else if(!policy.allowTank&&a.def(c).abilities.crewProtection)reason='排除防护载具'
      if(reason)reasons.set(c,reason)
      return !reason
    })
    const people=candidates.filter(a.person)
    if(policy.preferHealthy)people.sort((x,y)=>health(y)-health(x))
    const hold=people.filter(c=>a.def(c).abilities.command).reverse().slice(0,policy.keepLao)
    for(const c of hold)reasons.set(c,'保留指挥官')
    const chosen=people.filter(c=>!reasons.has(c))
    if(policy.maxPeople!==null)for(const c of chosen.splice(policy.maxPeople))reasons.set(c,'达到人数上限')
    for(const c of chosen)selected.add(c)
    for(const c of candidates)if(a.def(c).type==='动物')selected.add(c)

    const mounts=candidates.filter(c=>a.def(c).seats)
    const crews=new Map(mounts.map(v=>[v,[]]))
    // Keep valid riders first. Nobody is assigned above normal capacity.
    for(const c of chosen){
      const v=a.get(p,c.vehicleId)
      if(crews.has(v)&&crews.get(v).length<a.seats(p,v)){
        crews.get(v).push(c)
        rides.set(c,v)
      }
    }
    const free=()=>chosen.filter(c=>!rides.has(c))
    function board(v,n){
      for(const c of free().slice(0,n)){
        crews.get(v).push(c)
        rides.set(c,v)
      }
    }
    // Satisfy start requirements before assigning spare seats.
    for(const v of mounts){
      const crew=crews.get(v)
      const min=(a.def(v).abilities.independentCombat??(a.def(v).type==='动物'))?0:(a.def(v).min??1)
      const need=min-crew.length
      if(need>0&&policy.fillCrew&&free().length>=need)board(v,need)
      if(crew.length<min){
        reasons.set(v,'待乘员')
        for(const c of crew)rides.delete(c)
      }else selected.add(v)
    }
    if(policy.fillCrew)for(const v of mounts)if(selected.has(v))board(v,a.seats(p,v)-crews.get(v).length)

    let draft=p
    const ids=list=>list.map(c=>c.instanceId)
    const leaving=units.filter(c=>c.vehicleId&&rides.get(c)?.instanceId!==c.vehicleId)
    if(leaving.length)draft=a.apply(draft,'batch',{op:'leave',ids:ids(leaving)})
    for(const v of mounts){
      if(!selected.has(v))continue
      const newcomers=crews.get(v).filter(c=>c.vehicleId!==v.instanceId)
      if(newcomers.length)draft=a.apply(draft,'batch',{op:'board',ids:ids(newcomers),target:v.instanceId})
    }
    for(const reserve of [true,false]){
      const changed=units.filter(c=>!selected.has(c)===reserve&&!!a.get(draft,c.instanceId).reserve!==reserve)
      if(changed.length)draft=a.apply(draft,'deployment',{op:reserve?'reserve':'deploy',ids:ids(changed)})
    }
    const rows=units.map(c=>{
      const pos=rides.get(c)
      const status=selected.has(c)?'出战':'留守'
      const detail=pos?' · '+a.name(pos):c.vehicleId?' · 下车':''
      return {actor:a.name(c),target:status+detail,reason:reasons.get(c)??null,amount:0}
    })
    if(!rows.length)rows.push({actor:'',target:'',reason:'暂无卡牌',amount:0})
    return {draft,rows}
  }

  return {validPolicy, deploymentDraft}
})()
