TwentyWar.ui.cardArt.registerIcon('vehicles/bike', (() => {
  'use strict'
  const {red,paper,path,circle}=TwentyWar.ui.cardArt
  return circle(18,44,14,paper)+circle(62,44,14,paper)+path('M18 44L29 24 39 44H18L55 24H29L25 17M39 44L55 24 62 44M55 24L52 14H62M19 17H31')+circle(39,44,3,red)
})())
