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
        const def=x=>items[x.cardId]
        targets=p.cards.filter(x=>def(x).abilities.eventSusceptibility?.includes(e.id))
        for(const x of p.cards){
          const reduction=def(x).abilities.eventResistance?.[e.id]
          if(reduction&&x.isAlive&&!(x.disabledUntilRound>=p.currentRound)&&TwentyWar.systems.support.enabled(p,x,def))chance*=1-reduction
        }
      }
      if(e.effect!=='crisis'&&!targets.length)continue
      const entry=(target,roll)=>({id:e.id,cardId:target?.cardId??null,target:target?.instanceId??null,code:target?.callSign??null,chance,roll})
      if(e.scope==='individual'){
        // Resolve resistance once against the opening roster, then roll independently.
        const leaving=new Set()
        for(const target of targets){
          const roll=checkedRoll(draw)
          if(roll>=chance)continue
          leaving.add(target)
          entries.push(entry(target,roll))
        }
        if(leaving.size)p.cards=p.cards.filter(x=>!leaving.has(x))
        continue
      }
      const roll=checkedRoll(draw)
      if(roll>=chance)continue
      const target=targets.length?targets[Math.floor(checkedRoll(draw)*targets.length)]:null
      if(e.effect==='crisis')p.crisisRound=p.currentRound
      if(e.effect==='disable')target.disabledUntilRound=p.currentRound+e.duration-1
      if(e.effect==='remove')p.cards.splice(p.cards.indexOf(target),1)
      entries.push(entry(target,roll))
    }
  }

  function startEconomy(p,config,draw){
    const e=config.economy,o=e.prototype
    const report={round:p.currentRound,action:'settlement',opening:p.cash,budget:p.consoleBudget??e.budget,
      oldPrices:{...p.prices},oldGold:p.gold.unitPrice,events:[],expired:[],recovered:[]}
    p.cash=money(p.cash+report.budget)
    for(const card of p.cards){
      TwentyWar.systems.consumables.expire(p,card)
      if(card.disabledUntilRound!=null&&card.disabledUntilRound<p.currentRound){
        card.disabledUntilRound=null
        report.recovered.push(card.instanceId)
      }
    }
    p.cards=p.cards.filter(card=>{
      if(!config.cards.items[card.cardId].abilities.consumable||doseState(p,card,config).stage!=='expired')return true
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
