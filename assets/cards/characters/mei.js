TwentyWar.ui.cardArt.images['characters/mei'] = (() => {
  'use strict'
  const {ink,skin,shade,light,ivory,gold,shape,line,dot,bust,halo}=TwentyWar.ui.portraits
  // Swept updo, drop earring and a floral Mandarin collar.
  const flower=(x,y)=>dot(x-2,y,1.7,gold)+dot(x+2,y,1.7,gold)+dot(x,y-2,1.7,ivory)+dot(x,y+2,1.7,ivory)+dot(x,y,1.2,'#80392e')
  const mei=halo('#bcd0b8')+
    dot(24,22,7)+
    bust('M26 34L31 30 46 34 45 42Q61 45 68 61H9Q11 51 25 44Z',shade)+
    bust('M27 27Q19 12 37 8Q55 4 56 23L57 30Q53 42 48 43Q38 44 30 35Q24 35 23 29Q23 26 27 27Z',skin)+
    shape(light,'M37 21Q45 11 53 17L55 26 48 24 45 30 35 29Z')+
    shape(shade,'M28 25Q31 31 37 36L47 42Q36 41 30 34L26 33Z')+
    shape(ink,'M28 30Q18 26 21 15Q22 8 31 7Q36 0 46 4Q54 4 57 13L56 23Q52 13 47 13Q33 15 31 26Z')+
    line('M24 20Q26 10 37 8M29 20Q33 10 46 8M39 5Q49 5 53 11',1.15,'#67766a')+
    line('M35 22Q39 20 43 22M49 22Q52 20 55 22',1.2)+
    line('M35 25Q40 23 43 25M49 25Q53 23 55 25',1.2)+dot(41,25,1.2)+dot(53,25,1.2)+
    line('M47 25L49 30 46 31',1,'#aa6647')+
    shape('#a43835','M40 34L46 33 48 34 52 33Q47 40 40 34')+
    dot(27,33,1.35,gold)+dot(27,36,2.2,ivory)+
    bust('M9 61Q11 51 25 44L29 37 42 45 47 42Q62 45 68 61Z','#a24637')+
    line('M26 44L42 49 48 43M42 49Q40 54 26 61M23 61Q20 54 15 53M50 45Q47 53 60 60',1.25,gold)+
    flower(30,51)+flower(45,57)+flower(56,51)+dot(41,49,1.7,ivory)
  return mei
})()
