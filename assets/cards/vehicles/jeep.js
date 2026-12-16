TwentyWar.ui.cardArt.registerIcon('vehicles/jeep', (() => {
  'use strict'
  const {paper,sage,path,wheel}=TwentyWar.ui.cardArt
  return path('M6 44V30L31 28 37 15H57L64 30H74V47H6Z',sage)+path('M35 29L39 18H54L59 29Z',paper)+path('M46 18V42M14 33V39M19 33V39M24 33V39')+wheel(21,46,10)+wheel(60,46,10)
})())
