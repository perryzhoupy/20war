TwentyWar.ui.cardArt.registerIcon('accessories/side', (() => {
  'use strict'
  const {sage,wood,path,wheel}=TwentyWar.ui.cardArt
  return path('M9 26L24 24 32 34 55 30 60 17 68 20 60 44H17Z',sage)+path('M9 26L20 16H27L32 34Z',wood)+wheel(40,44,13)
})())
