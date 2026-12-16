TwentyWar.ui.cardArt.images['characters/lao'] = (() => {
  'use strict'
  const {ink,skin,shade,light,ivory,gold,shape,line,dot,bust,halo}=TwentyWar.ui.portraits
  // Bald crown, smiling eyes, silver moustache and a high tunic collar.
  const lao=halo('#e4cf99')+
    bust('M6 61Q7 54 23 48L27 39 49 39 52 48Q68 52 70 61Z','#476257')+
    shape('#30483f','M27 39L48 38 52 48 48 55 31 50Z')+
    bust('M25 23C24 12 32 5 42 5Q58 5 58 24Q62 21 59 31L56 34Q55 41 48 45Q39 48 30 41L26 34Q21 35 21 25Q21 20 25 23Z',skin)+
    shape(shade,'M25 23Q28 39 43 42L52 41Q43 50 30 40L26 33Q22 32 22 25Z')+
    shape(light,'M29 17Q33 6 44 7Q54 9 55 18Q46 13 29 17')+
    line('M31 22Q36 18 42 22M48 22Q52 20 56 23',2.2)+
    line('M29 25Q35 23 40 25M48 25Q52 24 57 27M44 25L42 30Q45 32 48 30',1.25)+
    dot(36,25,1.4)+dot(52,25.5,1.3)+
    line('M30 27L37 28M51 28L56 29M36 30L32 35M51 31L54 36',1,shade)+
    shape('#53605a','M33 36Q36 30 44 33Q50 31 53 36Q44 38 33 36Z',ink,.9)+
    line('M36 36Q44 39 51 36',1.3)+line('M37 34L36 35M40 33L39 35M47 34L48 35M49 34L50 35',.9,ivory)+
    bust('M23 46L26 39Q34 48 49 50L48 56Q34 55 23 46Z','#688174')+
    line('M49 50L52 46M48 56L50 61')+dot(46,58.5,1.3,gold)
  return lao
})()
