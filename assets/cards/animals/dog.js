TwentyWar.ui.cardArt.registerIcon('animals/dog', (() => {
  'use strict'
  const {ink,brass,wood,path}=TwentyWar.ui.cardArt
  return path('M19 27L11 10 28 13Q40 6 52 13L69 10 61 28 67 40 57 43 59 50 40 59 21 50 23 43 13 40Z',wood)+
    path('M22 18L31 22 40 18 49 22 58 18 55 36 48 49H32L25 36Z',ink)+path('M26 27L34 29M46 29L54 27',brass)+
    path('M28 39L40 32 52 39Q51 52 40 49Q29 52 28 39Z',brass)+path('M35 36H45L40 41Z',ink)+path('M40 41V45')
})())
