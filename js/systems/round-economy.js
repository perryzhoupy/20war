TwentyWar.systems.roundEconomy = (() => {
  'use strict'
  const {money,checkedRoll,sampleRange,custody,doseState,validateEconomy} = TwentyWar.systems.economy

  function events(p,config,draw,entries){
    const items=config.cards.items
    for(const e of config.events.events){
      if(p.currentRound<e.fromRound||(e.crisis&&p.crisisRound))continue
      let chance=e.probability
      let targets=[]
      if(e.effect==='disable')targets=p.cards.filter(x=>items[x.cardId].type===e.target&&!(x.disabledUntilRound>=p.currentRound))
      if(e.effect==='remove'){
        targets=p.cards.filter(x=>x.cardId===e.target)
        const slots=p.cards.filter(x=>['lao','tyson'].includes(x.cardId)).length
        const support=p.cards.filter(x=>x.cardId==='mei'&&x.isAlive&&!(x.disabledUntilRound>=p.currentRound)).length
        chance*= (1-e.supportReduction)**Math.min(slots,support)
      }
      if(e.effect!=='crisis'&&!targets.length)continue
      const roll=checkedRoll(draw)
      if(roll>=chance)continue
      const target=targets.length?targets[Math.floor(checkedRoll(draw)*targets.length)]:null
      if(e.effect==='crisis')p.crisisRound=p.currentRound
      if(e.effect==='disable')target.disabledUntilRound=p.currentRound+e.duration-1
      if(e.effect==='remove')p.cards.splice(p.cards.indexOf(target),1)
      entries.push({id:e.id,cardId:target?.cardId??null,target:target?.instanceId??null,code:target?.callSign??null,chance,roll})
    }
  }

  function startEconomy(p,config,draw){
    const e=config.economy,o=e.prototype
    const report={round:p.currentRound,action:'settlement',opening:p.cash,budget:e.budget,
      oldPrices:{...p.prices},oldGold:p.gold.unitPrice,events:[],expired:[],recovered:[]}
    p.cash=money(p.cash+e.budget)
    for(const card of p.cards){
      delete card.doseEffect
      if(card.disabledUntilRound!=null&&card.disabledUntilRound<p.currentRound){
        card.disabledUntilRound=null
        report.recovered.push(card.instanceId)
      }
    }
    p.cards=p.cards.filter(card=>{
      if(card.cardId!=='dose'||doseState(p,card,config).stage!=='expired')return true
      report.expired.push(card.instanceId)
      return false
    })
    events(p,config,draw,report.events)
    const range=p.crisisRound?o.crisisInflation:e.inflation
    p.inflation=sampleRange(range,draw)
    p.priceIndex=Number((p.priceIndex*(1+p.inflation)).toFixed(10))
    for(const [id,item] of Object.entries(config.cards.items)){
      if(item.recipe)continue
      report.oldPrices[id]??=item.price
      p.prices[id]=money(item.price*p.priceIndex)
    }
    p.gold.unitPrice=Math.max(0.01,money(p.gold.unitPrice*(1+p.inflation)*(1+sampleRange(o.goldVariation,draw))))
    const fees=custody(p,e.gold)
    Object.assign(report,{inflation:p.inflation,prices:{...p.prices},goldPrice:p.gold.unitPrice,
      fees,balance:p.cash,delta:money(p.cash-report.opening)})
    report.rebuiltZoos=TwentyWar.systems.zoos.rebuild(p,config,draw)
    p.eventHistory.push(report)
    validateEconomy(p,config)
  }

  return {startEconomy}
})()
