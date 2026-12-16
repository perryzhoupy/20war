TwentyWar.ui.cardArt.images['characters/young'] = (() => {
  'use strict'
  const {ink,skin,shade,light,ivory,gold,shape,line,dot,bust,halo}=TwentyWar.ui.portraits
  // Brushed-back grey hair, square tortoiseshell glasses and striped tie.
  const young=halo('#dbc6ae')+
    bust('M5 61Q7 52 27 45L30 39H50L54 45Q70 49 75 61Z','#394446')+
    shape(ivory,'M26 44L40 48 53 43 49 61H33Z')+
    shape('#aa4536','M35 51L40 48 45 51 43 54 47 61H37L39 55Z',ink,.8)+
    line('M38 52L42 50M39 59L44 56',1.8)+line('M26 45L20 51 26 52 24 55 30 61M54 45L61 51 55 52 57 55 51 61',1.4)+
    bust('M22 23Q20 4 40 4Q59 4 58 24Q63 21 60 33L57 35Q53 46 41 47Q27 46 23 35Q19 34 19 26Q19 23 22 23Z',skin)+
    shape(shade,'M22 26L26 34Q30 42 41 44Q53 42 57 32Q54 45 41 46Q27 45 23 34Z')+
    shape('#7d8780','M22 24Q19 4 39 4Q47 3 52 9Q59 8 58 24L54 20Q53 11 40 11Q26 12 25 22Z',ink,1.2)+
    line('M24 17Q27 9 36 7M28 13L39 6M37 10L43 6M43 9L47 7M53 12L56 17',1.25,ivory)+
    line('M27 21L35 20M45 20L52 21',1.5,'#654539')+
    shape('#ffe1af','M23 24Q23 21 31 22Q39 21 38 25Q38 32 31 32Q23 32 23 24ZM42 25Q42 21 50 22Q57 21 57 24Q57 32 49 32Q43 32 42 25Z','#482d27',2.4)+
    line('M21 24H23M38 24H42M57 24H59',2.4,'#482d27')+
    line('M27 26Q31 24 35 26M45 26Q49 24 53 26M37 33L40 34 43 33M33 38Q40 40 47 38',1.1)+dot(31,26,1.25)+dot(49,26,1.25)
  return young
})()
