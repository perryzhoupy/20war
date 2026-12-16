TwentyWar.systems.conversion = (() => {
  'use strict'
  function grant(p,d){
    for(const v of d.abilities.deathConversion??[])p.conversions[v.pool]=(p.conversions[v.pool]??0)+v.amount
  }
  function choices(p,c,a){
    return (a.def(c).abilities.conversion??[]).flatMap((v,index)=>
      p.conversions[v.pool]>=v.cost?[{...v,index,refund:TwentyWar.systems.economy.money(a.price(p,c.cardId)*v.refundRatio)}]:[])
  }
  function convert(p,c,a,index,draw){
    const route=choices(p,c,a).find(x=>x.index===(index??0))
    if(!route)throw Error('没有可用转化额度')
    const ratio=c.hp===null?1:c.hp/c.stats.hp
    p.conversions[route.pool]-=route.cost
    p.cash+=route.refund
    c.cardId=route.target
    c.stats={}
    c.hp=null
    TwentyWar.systems.combat.initialize(c,a,draw)
    c.hp=Math.max(1,Math.round(c.stats.hp*ratio))
  }
  const total=p=>Object.values(p.conversions).reduce((sum,n)=>sum+n,0)
  return {grant,choices,convert,total}
})()
