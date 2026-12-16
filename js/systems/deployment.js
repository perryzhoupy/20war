TwentyWar.systems.deployment = (() => {
  'use strict'
  const {available,eligible} = TwentyWar.systems.challenge

  const unit=(a,c)=>['人物','动物','载具'].includes(a.def(c).type)
  const group=c=>c.vehicleId??c.instanceId

  function deployed(p,a,personnel=eligible(p,a).map(x=>x.instanceId)){
    const people=new Set(personnel)
    return p.cards.filter(x=>{
      if(x.reserve||!available(p,x)||!a.allowed(p,x))return false
      if(a.person(x))return people.has(x.instanceId)
      return (a.def(x).abilities.independentCombat??(a.def(x).type==='动物'))||
        (a.def(x).seats&&a.ready(p,x)&&a.crew(p,x).some(y=>people.has(y.instanceId)))
    })
  }

  function validateDeployment(p,a){
    const presets=p.presets??[]
    if(!Array.isArray(presets)||new Set(presets.map(x=>x.name)).size!==presets.length)
      throw Error('编组预设无效')
    for(const {name,ids} of presets){
      if(typeof name!=='string'||!name.trim()||!Array.isArray(ids)||!ids.length||
        new Set(ids).size!==ids.length||ids.some(id=>!Number.isSafeInteger(id)||id<1||id>=p.nextId))
        throw Error('编组预设内容无效')
    }
    for(const x of p.cards){
      if(x.reserve!==undefined&&typeof x.reserve!=='boolean')throw Error('出战状态无效')
      if(x.vehicleId&&!!x.reserve!==!!a.get(p,x.vehicleId).reserve)throw Error('乘员和载具出战状态不一致')
    }
  }

  function setDeployment(p,a,{op,ids,name}){
    if(p.challenge||p.result)throw Error('本回合编组已锁定')
    const units=p.cards.filter(c=>unit(a,c))
    const presets=p.presets??=[]
    const index=presets.findIndex(x=>x.name===name)
    if(op==='save'){
      if(typeof name!=='string'||!name.trim())throw Error('请输入预设名称')
      const team={name,ids:units.filter(x=>!x.reserve).map(x=>x.instanceId)}
      if(!team.ids.length)throw Error('请先安排出战队伍')
      if(index<0)presets.push(team)
      else presets[index]=team
    }else if(op==='delete'){
      if(index<0)throw Error('预设不存在')
      presets.splice(index,1)
    }else{
      const restore=op==='restore'
      if(restore){
        if(index<0)throw Error('预设不存在')
        ids=presets[index].ids
      }else if(!['deploy','reserve','invert'].includes(op))throw Error('出战操作无效')
      const selected=new Set(ids??units.map(x=>x.instanceId))
      const matched=units.filter(x=>selected.has(x.instanceId))
      if(!matched.length)throw Error('没有可匹配的单位')
      if(!restore&&matched.length!==selected.size)throw Error('请选择人物、动物或载具')
      // A vehicle and all current passengers share one choice, even under inversion.
      const groups=new Set(matched.map(group))
      for(const x of units){
        const included=groups.has(group(x))
        if(!included&&!restore)continue
        const reserve=restore ? !included : op==='invert' ? !x.reserve : op==='reserve'
        if(reserve)x.reserve=true
        else delete x.reserve
      }
    }
    p.eventHistory.push({round:p.currentRound,action:'deployment',op,ids,name})
  }

  return {unit, deployed, validateDeployment, setDeployment}
})()
