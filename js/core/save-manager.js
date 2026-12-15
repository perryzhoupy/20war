TwentyWar.core.saveManager = (() => {
  'use strict'
  const {validateAutomation} = TwentyWar.systems.automation
  const {logisticsDefaults,automationDefaults} = TwentyWar.core.gameState
  const {validateLogistics} = TwentyWar.systems.logistics
  const {validateHistory} = TwentyWar.core.records
  const key='twenty-war'
  function decode(json,validate=()=>{}) {
    let game
    try{game=JSON.parse(json.replace(/^\uFEFF/,''))}catch{throw Error('存档不是有效的 JSON 文件')}
    if(game?.saveVersion===1&&game.playerState&&typeof game.playerState==="object"){
      game.playerState.logistics=logisticsDefaults()
      game.saveVersion=2
    }
    if(game?.saveVersion===2&&game.playerState?.logistics&&typeof game.playerState.logistics==='object'){
      game.playerState.logistics.automation=automationDefaults()
      game.saveVersion=3
    }
    if(game?.saveVersion!==3) throw Error('不支持的存档版本，请使用 v1 / v2 / v3')
    const p=game.playerState
    if(!game.gameId || !Number.isFinite(Date.parse(game.createdAt)) || !Number.isFinite(Date.parse(game.updatedAt))
      || (game.rngSeed>>>0)!==game.rngSeed || typeof game.settings?.developer!=='boolean'
      || !Array.isArray(game.roundHistory)||!Array.isArray(p?.cards)||!Array.isArray(p.eventHistory)
      || !Number.isSafeInteger(p.currentRound)||p.currentRound<1||!Number.isFinite(p.cash)||p.cash<0
      || p.cash>Number.MAX_SAFE_INTEGER) throw Error('存档结构或余额无效')
    validateLogistics(p)
    validateAutomation(p)
    validateHistory(game)
    validate(p)
    return game
  }

  function saves(storage,validate) {
    return {
      read() {
        const json=storage.getItem(key)
        return json===null?null:decode(json,validate)
      },
      write(game) {
        const json=JSON.stringify({...game,updatedAt:new Date().toISOString()})
        const checked=decode(json,validate)
        storage.setItem(key,json)
        return checked
      }
    }
  }

  return {decode, saves}
})()
