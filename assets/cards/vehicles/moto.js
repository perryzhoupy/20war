TwentyWar.ui.cardArt.registerIcon('vehicles/moto', (() => {
  'use strict'
  const {ink,brass,red,sage,path,circle,wheel}=TwentyWar.ui.cardArt
  return wheel(16,46,12)+wheel(63,46,12)+path('M16 46L27 30H53L41 48H30Z',sage)+path('M10 23L31 25 36 31H19Z',ink)+path('M31 26Q38 14 52 23L49 32H33Z',red)+path('M63 46L49 14H42M17 48H41')+circle(56,22,5,brass)
})())
