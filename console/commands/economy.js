window.telegraphCommands.push(({add,number,check,config,rules})=>{
  add('cash 金额','现金',true,({playerState:p},n)=>{
    p.cash=Number((p.cash+number(n,-p.cash)).toFixed(2))
    return '现金 ¥'+p.cash
  })
  add('gold 数量','黄金',true,({playerState:p},n)=>{
    p.gold.quantity=Number((p.gold.quantity+number(n,-p.gold.quantity)).toFixed(8))
    return '黄金 '+p.gold.quantity
  })
  add('budget 金额','预算',true,({playerState:p},n)=>{
    p.consoleBudget=number(n,0,Number.MAX_SAFE_INTEGER,true)
    return '下回合起预算 ¥'+p.consoleBudget
  })
  add('inflation 比率','通胀',true,({playerState:p},n)=>{
    const index=p.priceIndex/(1+p.inflation)
    p.inflation=number(n,0,1)
    p.priceIndex=Math.max(1,Number((index*(1+p.inflation)).toFixed(10)))
    for(const [id,d] of Object.entries(rules.items))if(!d.recipe)p.prices[id]=Number((d.price*p.priceIndex).toFixed(2))
    return '当前通胀 '+Number((p.inflation*100).toFixed(4))+'%'
  })
  add('price reset','物价',true,({playerState:p},op)=>{
    check(op==='reset')
    p.priceIndex=1
    p.inflation=0
    p.prices={}
    p.gold.unitPrice=config.economy.prototype.goldStart
  },()=>['reset'])
})
