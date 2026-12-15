TwentyWar.systems.combatConfig = (() => {
  'use strict'
  function validateCombat(c){
    const rate=x=>Number.isFinite(x)&&x>=0&&x<=1
    const positive=x=>Number.isSafeInteger(x)&&x>0
    const d=c.damage,r=c.dogRisk
    if(!positive(c.maxTurns)||!positive(d.minimum)||!positive(d.scale)
      ||!d.variation.every(n=>Number.isFinite(n)&&n>0)||d.variation.length!==2||d.variation[0]>d.variation[1]
      ||![c.hit.ally,c.hit.tiger,c.variation,c.injuredAttack,r.death,r.injury].every(rate)
      ||!Number.isFinite(r.overload)||r.overload<1||(r.death+r.injury)*r.overload>1||!positive(r.injuryTurns)
      ||!['random','first'].includes(c.target)||c.order!=='speed'||c.mountedBasis!=='attack'
      ||!Object.values(c.support).every(positive))throw Error('战斗参数配置错误')
    for(const s of Object.values(c.profiles)){
      if(!positive(s.hp)||![s.attack,s.speed,s.defense].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('战斗属性配置错误')
    }
    for(const s of Object.values(c.equipment))if(!Object.values(s).every(positive))throw Error('装备数值配置错误')
  }

  function damage(attack,defense,roll,c){
    const {scale,variation:[low,high],minimum}=c.damage
    return Math.max(minimum,Math.round(attack*scale/(scale+defense)*(low+(high-low)*roll)))
  }

  return {validateCombat, damage}
})()
