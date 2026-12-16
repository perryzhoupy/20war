TwentyWar.ui.cardArt.registerIcon('animals/horse', (() => {
  'use strict'
  const {ink,brass,paper,wood,path,circle}=TwentyWar.ui.cardArt
  return path('M14 55Q23 39 24 26L17 26Q24 16 37 14L39 5 47 13 53 8 54 22 68 40 60 48 44 37 42 55Z',wood)+
    path('M37 14Q23 31 22 47L12 50 17 38 10 40Q18 16 37 14Z',ink)+path('M39 16L54 22 68 40 64 42 48 26Z',paper)+circle(44,24,2,ink)+path('M53 42L63 34M28 39L48 32',brass)
})())
