TwentyWar.systems.exploration = (() => {
  'use strict'
  function validate(regions){
    const {labels}=TwentyWar.data.regionTexts['zh-CN']
    for(const [id,r] of Object.entries(regions)){
      if(id!==r.id||!labels[r.category]||!r.name||r.point?.length!==2||!r.point.every(Number.isFinite)||
        !r.tags?.length||r.tags.some(k=>!labels[k]&&k!=='mongolCulture')||
        (r.category==='provinces'&&!r.capital)||!r.sources?.length||
        !TwentyWar.data.map.includes('data-area="'+id+'"'))throw Error('地区配置错误 '+id)
    }
  }

  // Only count tigers that acted or were targeted. Deduplicate by their battle-local number.
  function encounters(log,species){
    const seen=new Map()
    for(const [,text] of log){
      if(!text.includes(' → '))continue
      for(const token of text.split(' · ')[0].split(' → ')){
        const [name,n]=token.split(' #')
        if(!/^\d+$/.test(n))continue
        const type=Object.keys(species).find(id=>species[id].name===name)
        if(type)seen.set(n,type)
      }
    }
    return [...seen.values()]
  }
  function summarize(history,config){
    const result=Object.create(null)
    const people=new Set(Object.values(config.cards.items).filter(d=>d.type==='人物').map(d=>d.name))
    for(const h of history){
      if(!h.count||!Object.hasOwn(config.regions,h.regionId))continue
      const row=result[h.regionId]??={first:h.round,last:h.round,battles:0,wins:0,retreats:0,kills:0,losses:0,best:0,sightings:{}}
      row.last=h.round
      row.battles++
      if(h.outcome==='胜利')row.wins++
      if(h.outcome==='主动撤退')row.retreats++
      row.kills+=h.kills
      row.best=Math.max(row.best,h.kills)
      row.losses+=h.peopleLost??h.units.filter(u=>!u.end&&people.has(u.name.split(' #')[0])).length
      for(const id of h.encounters??encounters(h.log,config.tigers.species)){
        if(Object.hasOwn(config.tigers.species,id))row.sightings[id]=(row.sightings[id]??0)+1
      }
    }
    return result
  }
  return {validate,summarize,encounters}
})()
