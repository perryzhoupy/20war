TwentyWar.systems.support = (() => {
  'use strict'
  function capacity(p,def,pool=TwentyWar.data.abilities.defaultSupport){
    return p.cards.reduce((n,c)=>{
      const v=def(c).abilities.provideSupport
      return n+(v?.pool===pool?v.amount:0)
    },0)
  }
  function enabled(p,c,def){
    const req=def(c).abilities.requireSupport
    if(!req)return true
    let left=capacity(p,def,req.pool)
    const priority=x=>def(x).abilities.requireSupport?.priority??0
    for(const x of p.cards.slice().sort((x,y)=>priority(y)-priority(x))){
      const v=def(x).abilities.requireSupport
      if(v?.pool===req.pool)left-=v.amount
      if(x===c)return left>=0
    }
    return false
  }
  function recovery(p,c,dest,a){
    if(!c||!TwentyWar.systems.challenge.available(p,c)||!enabled(p,c,a.def))return
    const b=a.def(c).abilities
    for(const job of ['heal','repair']){
      const v=b[job]
      if(!v||dest&&(!v.types.includes(a.def(dest).type)||v.ids&&!v.ids.includes(dest.cardId)
        ||v.self===false&&dest===c||v.reserves===false&&dest.reserve))continue
      const counter=v.uses?job+'Uses':'supportUses'
      if((c[counter]??0)<(v.uses??b.sharedUses))return {v,counter}
    }
  }
  return {capacity,enabled,recovery}
})()
