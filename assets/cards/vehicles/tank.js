TwentyWar.ui.cardArt.registerIcon('vehicles/tank', (() => {
  'use strict'
  const {ink,brass,sage,path,circle}=TwentyWar.ui.cardArt
  return path('M8 33H72L77 44 66 55H14L3 44Z',ink)+path('M8 33L15 22H28L32 12H54L60 24H69L72 33Z',sage)+[17,32,47,62].map(x=>circle(x,44,7,brass)).join('')+path('M29 22H58M10 35H70')
})())
