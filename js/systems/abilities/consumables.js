TwentyWar.systems.consumables = (() => {
  'use strict'
  function canUse(d,target,def){
    const effect=d.abilities.consumable
    return effect&&target&&effect.types.includes(def(target).type)&&
      (!target.doseEffect||effect.stackable&&target.doseId===d.id)
  }
  function effects(card){
    if(!card.doseEffect)return []
    return [{id:card.doseId,result:card.doseEffect,until:card.effectUntil},...card.extraDoses??[]]
  }
  function set(card,list){
    const [first,...rest]=list
    if(first){
      card.doseId=first.id
      card.doseEffect=first.result
      card.effectUntil=first.until
    }else{
      delete card.doseEffect
      delete card.doseId
      delete card.effectUntil
    }
    if(rest.length)card.extraDoses=rest
    else delete card.extraDoses
  }
  function use(p,d,target,result){
    const effect=d.abilities.consumable
    const next={id:d.id,result,until:p.currentRound+effect.duration-1}
    set(target,[...effects(target),next])
  }
  function expire(p,card){
    if(card.doseEffect)set(card,effects(card).filter(v=>v.until>=p.currentRound))
  }
  function apply(stats,card,items){
    for(const {id,result} of effects(card)){
      const effect=items[id].abilities.consumable
      if(result==='boost')stats.attack+=effect.attackBonus
      else stats.attack*=effect.penalty
    }
  }
  return {canUse,use,expire,apply,effects}
})()
