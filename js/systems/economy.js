TwentyWar.systems.economy = (() => {
  'use strict'
  const money=n=>Number(n.toFixed(2))
  const quantity=n=>Number(n.toFixed(8))
  const valid=n=>Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER
  const probability=n=>valid(n)&&n<=1
  const positiveInt=n=>Number.isSafeInteger(n)&&n>0

  function checkedRoll(draw){
    const n=draw()
    if(!probability(n)||n===1)throw Error('经济随机数越界')
    return n
  }
  function sampleRange([lo,hi],draw){
    return Number((lo+(hi-lo)*checkedRoll(draw)).toFixed(6))
  }

  function checkEconomy(config){
    const e=config.economy,o=e.prototype
    const range=pair=>Array.isArray(pair)&&pair.length===2&&pair.every(Number.isFinite)&&pair[0]<=pair[1]
    if(![e.inflation,o.crisisInflation,o.goldVariation].every(range)
      ||e.inflation[0]<0||o.crisisInflation[0]<=e.inflation[1]||o.goldVariation[0]<=-1
      ||![o.residual,o.barterRatio,...Object.values(e.gold)].every(probability)
      ||!valid(o.goldStart)||!o.goldStart
      ||Math.abs(e.gold.forced-e.gold.storage-e.gold.sellFee-e.gold.defaultFee)>1e-10)throw Error('经济配置错误')
    const rates=config.events.zooRebuild
    if(!probability(rates?.normal)||!probability(rates?.crisis))throw Error('事件配置错误')
    for(const event of config.events.events){
      if(!probability(event.probability)||!positiveInt(event.fromRound)
        ||!['crisis','disable','remove'].includes(event.effect)
        ||(event.scope==='individual'&&event.effect!=='remove')
        ||(event.effect==='disable'&&!positiveInt(event.duration)))throw Error('事件配置错误 '+event.id)
    }
  }

  // v1 saves before M4 have no price index and an uninitialized gold quote.
  function validateEconomy(p,config){
    if(!p.gold||!valid(p.gold.quantity))throw Error('黄金存档错误')
    if(p.priceIndex===undefined&&p.gold.unitPrice===null&&p.gold.quantity===0){
      p.priceIndex=1
      p.inflation=config.economy.inflation[0]
      p.gold.unitPrice=config.economy.prototype.goldStart
      p.crisisRound=null
    }
    if(!valid(p.priceIndex)||p.priceIndex<1||!valid(p.gold.unitPrice)||p.gold.unitPrice<=0
      ||!valid(p.gold.unitPrice*p.gold.quantity)||!probability(p.inflation)
      ||(p.crisisRound!==null&&(!positiveInt(p.crisisRound)||p.crisisRound>p.currentRound)))throw Error('经济存档错误')
    for(const entry of p.eventHistory){
      if(!entry||typeof entry.action!=="string")throw Error("交易记录错误")
      if(entry.action==="settlement"&&(!Array.isArray(entry.events)||entry.events.some(x=>!x||typeof x.id!=="string")
        ||!entry.fees||!entry.oldPrices||!entry.prices||!Array.isArray(entry.recovered)||!Array.isArray(entry.expired)))throw Error("结算记录错误")
    }
    for(const c of p.cards){
      if(c.extraDoses&&(!Array.isArray(c.extraDoses)||!config.cards.items[c.doseId]?.abilities.consumable?.stackable))throw Error('消耗品存档错误')
      for(const v of TwentyWar.systems.consumables.effects(c)){
        if(!['boost','adverse'].includes(v.result)||v.id!==c.doseId||!config.cards.items[v.id]?.abilities.consumable||
          !positiveInt(v.until)||v.until<p.currentRound)throw Error('消耗品存档错误')
      }
      if(c.disabledUntilRound!=null&&!positiveInt(c.disabledUntilRound))throw Error('停用期限错误')
    }
  }

  function doseState(p,card,config){
    const d=config.cards.items[card.cardId].abilities.consumable
    const age=p.currentRound-card.acquiredRound
    const left=d.fresh-age
    if(left>0)return {stage:'fresh',left,risk:0}
    if(left+d.grace<=0)return {stage:'expired',left:0,risk:0}
    const risk=d.risk[0]+(d.risk[1]-d.risk[0])*(-left)/Math.max(1,d.grace-1)
    return {stage:'stale',left:left+d.grace,risk}
  }

  function depreciated(p,card,config,price){
    const o=config.economy.prototype
    const id=card.cardId
    const item=config.cards.items[id]
    const age=p.currentRound-(card.acquiredRound??p.currentRound)
    const factor=item.exempt?1:Math.max(o.residual,(1-(item.economy.depreciation??0))**age)
    // Keep the age of existing materials when assembling old assets.
    const base=card.parts?card.parts.reduce((total,x)=>total+depreciated(p,x,config,price),0):price(p,id)
    return money(Math.min(base,price(p,id)*factor))
  }

  function tradeGold(p,action,amount,config){
    const g=p.gold,fees=config.economy.gold
    if(!['goldBuy','goldSell'].includes(action)||!valid(amount)||amount<=0||quantity(amount)!==amount)throw Error('请输入有效黄金数量，最多八位小数')
    const buy=action==='goldBuy'
    // Round outward to cents so splitting orders cannot create free cash.
    const cents=Number((amount*g.unitPrice*100).toFixed(7))
    const value=(buy?Math.ceil(cents):Math.floor(cents))/100
    const fee=money(value*(buy?fees.buyFee:fees.sellFee))
    if(!valid(value)||value<=0)throw Error('交易金额不足或超出范围')
    if(buy?p.cash<value+fee:g.quantity<amount)throw Error(buy?'现金不足':'黄金不足')
    g.quantity=quantity(g.quantity+(buy?amount:-amount))
    p.cash=money(p.cash+(buy?-value:value)-fee)
    return {amount,unitPrice:g.unitPrice,value,fee}
  }

  function custody(p,fees){
    const g=p.gold
    const value=g.quantity*g.unitPrice
    const storage=money(value*fees.storage)
    if(p.cash>=storage){
      p.cash=money(p.cash-storage)
      return {storage,saleFee:0,defaultFee:0,cashPaid:storage,goldPaid:0}
    }
    const before=g.quantity
    g.quantity=quantity(before*(1-fees.forced))
    return {storage,saleFee:money(value*fees.sellFee),defaultFee:money(value*fees.defaultFee),
      cashPaid:0,goldPaid:quantity(before-g.quantity)}
  }

  return {money, checkedRoll, sampleRange, checkEconomy, validateEconomy, doseState, depreciated, tradeGold, custody}
})()
