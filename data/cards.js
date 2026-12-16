TwentyWar.data.cards = (() => {
  'use strict'
  const items=Object.create(null)
  function register(d){
    const {id,economy,transport,crafting,equipment}=d
    if(!/^[a-z][a-z0-9_]*$/.test(id)||Object.hasOwn(items,id))throw Error('卡牌 ID 无效或重复 '+id)
    d.abilities??={}
    d.tags??=[]
    d.restrictions??={}
    d.availability??={status:'active'}
    // Short read-only projections shared by the existing views and rules.
    for(const [key,source,field=key] of [
      ['price',economy,'basePrice'],['exempt',economy,'depreciationExempt'],
      ['seats',transport],['min',transport],['over',transport],['extra',equipment],
      ['recipe',crafting],['returns',crafting],['regions',d.restrictions,'deploymentRegions']
    ])Object.defineProperty(d,key,{get:()=>source?.[field]})
    items[id]=d
  }
  return {register,items,options:{
  "provisional": true,
  "slots": {
    "武器": 1,
    "防具": 1
  },
  "saleRatio": 1,
  "keepExcess": true,
  "cartSale": "materials"
}}
})()
