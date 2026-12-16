TwentyWar.core.config = (() => {
  'use strict'
  const {actions,validRule} = TwentyWar.systems.automation
  const {validPolicy} = TwentyWar.systems.autoDeployment
  const {checkEconomy} = TwentyWar.systems.economy
  const {validateCombat} = TwentyWar.systems.combatConfig
  const {checkRegions} = TwentyWar.systems.challenge
  function loadConfig() {
    const {economy,cards,'regions-1945':regions,events,tigers,'combat-config':combat,ranking,logistics} = TwentyWar.data
    if (!Number.isSafeInteger(economy.budget)||economy.budget<=0) throw Error('预算配置错误')
    for(const [id,item] of Object.entries(cards.items)){
      if(!item.recipe&&(!Number.isFinite(item.price)||item.price<0))throw Error("卡价配置错误 "+id)
      if(item.recipe)for(const [part,n] of Object.entries(item.recipe)){
        const back=item.returns?.[part]
        if(!cards.items[part]||!Number.isSafeInteger(n)||n<=0||!Number.isSafeInteger(back)||back<0||back>n)throw Error("配方配置错误 "+id)
      }
    }
    if(!validPolicy(logistics?.deployment)||!['ratio','missing'].includes(logistics.supportOrder)||
      !['inventory','value'].includes(logistics.equipmentOrder)||typeof logistics.includeReserves!=='boolean'||
      !Number.isSafeInteger(logistics.reserveSupport)||logistics.reserveSupport<0)throw Error('后勤设置无效')
    const defaults=logistics.ruleDefaults
    if(!defaults||!actions.includes(defaults.job)||!actions.every(job=>validRule({...defaults,job,threshold:defaults.thresholds?.[job]},{cards})))
      throw Error('后勤规则无效')
    checkEconomy({economy,events})
    const {modes,reference}=combat.difficulty
    if(!tigers.species[reference]||modes.length!==4||tigers.maxChallenge<modes.length||
      new Set(modes.map(m=>m.id)).size!==modes.length||
      modes.some((m,i)=>m.id==="skip"||!Number.isFinite(m.factor)||m.factor<=(modes[i-1]?.factor??0)))throw Error("挑战难度配置错误")
    if(!['weightedScore','rawTigerKills'].includes(ranking.sortBy))throw Error('排名配置错误')
    TwentyWar.systems.abilities.validate(cards,TwentyWar.data.pool,regions,events)
    validateCombat(combat,cards.items)
    TwentyWar.systems.exploration.validate(regions)
    checkRegions({regions,tigers,combat})
    return {economy,cards,regions,events,tigers,combat,ranking,logistics}
  }

  return {loadConfig}
})()
