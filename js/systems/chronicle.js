TwentyWar.systems.chronicle = (() => {
  'use strict'
  // One identity per instance, even across callsign changes, conversions and disassembly.
  function summarize(p,history,config){
    const items=config.cards.items
    const byName=new Map(Object.values(items).map(d=>[d.name,d.id]))
    const units=new Map()
    const counts={detention:0,closure:0,rebuild:0}
    for(const e of config.events.events)counts[e.id]=0
    let incomplete=false
    function get(id){
      if(!units.has(id))units.set(id,{id,regions:new Set(),battles:0,kills:0,wounds:0,care:0})
      return units.get(id)
    }
    for(const h of history){
      if(!h.count)continue
      if(h.detentions===undefined||h.closedZoo===undefined)incomplete=true
      counts.detention+=h.detentions??0
      if(h.closedZoo)counts.closure++
      const oldKills=new Map()
      if(h.units.some(x=>x.kills===undefined)){
        for(const [,text] of h.log){
          const at=text.indexOf(' 击杀 ')
          if(at<0)continue
          const name=text.slice(0,at)
          oldKills.set(name,(oldKills.get(name)??0)+1)
        }
      }
      for(const x of h.units){
        const u=get(x.id)
        u.cardId=x.cardId??byName.get(x.name.split(' #')[0])
        u.code=x.code??x.name.split(' #')[1]??x.id
        u.joined=x.acquiredRound
        u.battles++
        u.kills+=x.kills??oldKills.get(x.name)??0
        if(x.wounded??(x.start>x.end&&x.end>0))u.wounds++
        if(x.kills===undefined)u.partial=true
        u.regions.add(h.regionId)
        if(!x.end){u.fallen=h.round;u.place=h.regionId}
      }
    }
    for(const e of p.eventHistory){
      if(e.action==='settlement'||e.action==='consoleEvent'&&Array.isArray(e.events)){
        for(const event of e.events)if(event&&Object.hasOwn(counts,event.id))counts[event.id]++
        counts.rebuild+=e.rebuiltZoos?.length??0
      }
      if(e.action==='heal')get(e.target).care++
      if(e.action==='death'){
        const u=get(e.id)
        u.fallen=e.round
        u.cardId=e.cardId??u.cardId
        u.joined=e.acquiredRound??u.joined
        u.code=e.code??u.code??e.id
      }
    }
    function current(c){
      const u=get(c.instanceId)
      Object.assign(u,{cardId:c.cardId,code:c.callSign??c.instanceId,joined:c.acquiredRound})
      c.parts?.forEach(current)
    }
    p.cards.forEach(current)
    const fallen=[...units.values()].filter(u=>u.fallen).sort((a,b)=>b.fallen-a.fallen||a.id-b.id)
    return {units,fallen,counts,incomplete}
  }
  return {summarize}
})()
