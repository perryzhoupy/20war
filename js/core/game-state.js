TwentyWar.core.gameState = (() => {
  'use strict'
  const {sampleRange} = TwentyWar.systems.economy
  function automationDefaults(){return {mode:'off',rules:[],used:[]}}
  function logisticsDefaults(){return {log:[],auto:false,policy:null,automation:automationDefaults()}}
  function newGame(config,seed=crypto.getRandomValues(new Uint32Array(1))[0]) {
    const now = new Date().toISOString()
    return {saveVersion:4,gameId:crypto.randomUUID(),createdAt:now,updatedAt:now,rngSeed:seed,
      settings:{developer:false},roundHistory:[],
      playerState:{logistics:logisticsDefaults(),cash:config.economy.budget,currentRound:1,selectedRegionId:null,
        priceIndex:1,crisisRound:null,closedZoos:[],inflation:sampleRange(config.economy.inflation,()=>random({rngSeed:~seed})),
        gold:{quantity:0,unitPrice:config.economy.prototype.goldStart},rawTigerKills:0,weightedScore:0,
        cards:[],nextId:1,conversions:{},pool:TwentyWar.systems.abilities.snapshot(config.cards.items,TwentyWar.data.pool),prices:{},activeEffects:[],eventHistory:[]}}
  }

  function random(game) {
    game.rngSeed = (Math.imul(game.rngSeed,1664525)+1013904223)>>>0
    return game.rngSeed/2**32
  }

  return {automationDefaults, logisticsDefaults, newGame, random}
})()
