TwentyWar.systems.combatConfig = (() => {
  'use strict'
  function validateCombat(c,items){
    const rate=x=>Number.isFinite(x)&&x>=0&&x<=1
    const positive=x=>Number.isSafeInteger(x)&&x>0
    const d=c.damage
    if(!positive(c.maxTurns)||!positive(d.minimum)||!positive(d.scale)
      ||!d.variation.every(n=>Number.isFinite(n)&&n>0)||d.variation.length!==2||d.variation[0]>d.variation[1]
      ||![c.hit.ally,c.hit.tiger,c.injuredAttack].every(rate)
      ||!['random','first'].includes(c.target)||c.order!=='speed')throw Error('战斗参数配置错误')

    for(const [id,item] of Object.entries(items)){
      const fail=field=>{throw Error('战斗属性配置错误 '+id+'.combat.'+field)}
      const {baseStats:s,equipmentBonus:bonus,variation,rideSpeed}=item.combat??{}
      const {friendlyFire:r,draftAnimal:draft,passiveWhenRidden}=item.abilities
      if(['人物','动物','载具'].includes(item.type)||s){
        if(!positive(s?.hp)||![s.attack,s.speed,s.defense].every(n=>Number.isSafeInteger(n)&&n>=0)
          ||Object.keys(s).length!==4)fail('baseStats')
      }
      if(variation!==undefined&&!rate(variation))fail('variation')
      if(rideSpeed!==undefined&&(!Number.isSafeInteger(rideSpeed)||rideSpeed<0))fail('rideSpeed')
      if(['武器','防具'].includes(item.type)||bonus){
        const stat=item.type==='武器'?'attack':'defense'
        if(!positive(bonus?.[stat])||Object.keys(bonus).length!==1)fail('equipmentBonus')
      }
      if(r&&(!rate(r.death)||!rate(r.injury)||!Number.isFinite(r.overload)||r.overload<1
        ||(r.death+r.injury)*r.overload>1||!positive(r.injuryTurns)))fail('friendlyFire')
      if(draft&&(item.recipe?.[draft.part]!==1||items[draft.part]?.type!=='动物'
        ||!rate(draft.emptyPower)))fail('draftAnimal')
      if(passiveWhenRidden!==undefined&&typeof passiveWhenRidden!=='boolean')fail('passiveWhenRidden')
    }
  }

  function damage(attack,defense,roll,c){
    const {scale,variation:[low,high],minimum}=c.damage
    return Math.max(minimum,Math.round(attack*scale/(scale+defense)*(low+(high-low)*roll)))
  }

  return {validateCombat, damage}
})()
