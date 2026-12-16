TwentyWar.ui.cardArt.registerIcon('armor/armor', (() => {
  'use strict'
  const {brass,sage,path,circle}=TwentyWar.ui.cardArt
  return path('M13 17L31 7Q40 21 49 7L67 17 61 31 54 29 52 53 40 59 28 53 26 29 19 31Z',sage)+path('M21 15L26 29 40 38 54 29 59 15M40 38V58M28 46L40 51 52 46')+circle(40,26,4,brass)
})())
