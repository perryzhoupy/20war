TwentyWar.ui.cardArt.registerIcon('characters/tyson', (() => {
  'use strict'
  const {ink,paper,path,circle}=TwentyWar.ui.cardArt
  const face=(coat,hair,details)=>path('M12 61Q13 49 31 46L39 41 47 46Q64 49 67 61Z',coat)+
    path('M29 46L40 58 51 46 45 43H34Z',paper)+path('M25 23Q21 8 39 8Q56 8 54 24Q59 22 56 30L53 32Q51 44 40 47Q28 44 26 32Q20 31 22 24Z','#edbb85')+
    path(hair,ink)+path('M30 24L36 23M44 23L50 24M40 27L38 32H41M36 39H44')+circle(33,27,1,ink)+circle(47,27,1,ink)+details
  const glasses=circle(33,28,5)+circle(47,28,5)+path('M38 28H42')
  return face('#58616a','M25 22Q22 7 39 7Q56 7 54 22L49 15Q40 8 29 15Z',glasses+path('M27 35Q39 46 52 35L47 47 39 54 30 46Z',paper))
})())
