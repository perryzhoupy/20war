TwentyWar.ui.challengeView = (() => {
  'use strict'
  function distribution(r,config){
    return Object.entries(r.tigerDistribution).filter(([,n])=>n>0)
      .map(([id,n])=>config.tigers.species[id].name+' '+n+'%').join(' · ')
  }

  return {distribution}
})()
