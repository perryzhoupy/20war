TwentyWar.systems.zoos = (() => {
  'use strict'
  const {checkedRoll}=TwentyWar.systems.economy
  const isZoo=r=>r?.selectable&&r.battleEnvironment==='zoo'
  const closed=(p,id)=>p.closedZoos?.includes(id)??false
  const open=(p,r)=>!!r?.selectable&&!closed(p,r.id)
  const rate=(p,config)=>config.events.zooRebuild[p.crisisRound?'crisis':'normal']

  function validate(p,config){
    const validIds=ids=>Array.isArray(ids)&&new Set(ids).size===ids.length&&
      ids.every(id=>typeof id==='string'&&isZoo(config.regions[id]))
    // Older saves have no closures. Do not infer them from past battles.
    if(p.closedZoos===undefined)p.closedZoos=[]
    if(!validIds(p.closedZoos)||(closed(p,p.selectedRegionId)&&p.result?.regionId!==p.selectedRegionId))
      throw Error('乘员或区域无效')
    for(const e of p.eventHistory){
      if(e.rebuiltZoos!==undefined&&!validIds(e.rebuiltZoos))throw Error('结算记录错误')
    }
  }

  function close(p,region){
    if(isZoo(region)&&!closed(p,region.id))(p.closedZoos??=[]).push(region.id)
  }

  // Run once at the start of a strategic round, after resolving the crisis.
  function rebuild(p,config,draw){
    const chance=rate(p,config)
    const reopened=[]
    p.closedZoos=(p.closedZoos??[]).filter(id=>{
      if(checkedRoll(draw)>=chance)return true
      reopened.push(id)
      return false
    })
    return reopened
  }

  function notice(report,config){
    return (report?.rebuiltZoos??[]).map(id=>config.regions[id].name+' · 动物园已重建').join(' / ')
  }
  return {isZoo,closed,open,rate,validate,close,rebuild,notice}
})()
