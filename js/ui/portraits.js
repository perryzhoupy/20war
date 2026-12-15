TwentyWar.ui.portraits = (() => {
  'use strict'
  // Small-format portraits. Coordinates use the same 80 × 64 canvas as the other cards.
  const ink='#233832',skin='#efc18e',shade='#c68760',light='#ffdda9',ivory='#fff4d8',gold='#e8b968'
  const shape=(fill,d,stroke='none',width=1.2)=>'<path fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" d="'+d+'"/>'
  const line=(d,w=1,color=ink)=>shape('none',d,color,w)
  const dot=(x,y,r,fill=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="none"/>'
  const bust=(d,fill)=>shape(fill,d,ink,1.5)
  const halo=color=>dot(40,32,30,color)+line('M4 61H76',1,'#b99b60')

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

  // Cropped hair, angular brows and a dark buttoned tunic.
  const cho=halo('#d6c4a0')+
    bust('M4 61L7 54 24 46 29 40H51L56 46 73 54 76 61Z','#354947')+
    shape(ivory,'M26 41L40 51 54 41Z')+
    bust('M22 21Q23 4 40 4Q57 4 58 21Q64 16 60 28L56 32 53 40 45 45H35L26 39 23 31Q19 29 18 22Q18 18 22 21Z','#d7a375')+
    shape('#48514a','M22 23Q21 5 40 4Q58 5 58 23L54 19Q51 9 40 9Q28 9 25 21Z',ink,1)+
    shape('#edbc87','M26 18Q30 9 40 10Q50 10 54 18L43 25 48 34 40 41 30 35 36 25Z')+
    shape('#a76849','M23 27L34 30 29 36 26 35ZM56 26L46 30 52 36Z')+
    line('M26 21Q30 18 37 22M43 22Q51 17 54 20',2.5)+
    line('M26 25Q31 23 36 25M44 25Q48 23 54 25M36 30Q40 33 44 30M32 37Q40 34 48 37',1.65)+
    dot(31,24.5,1.5)+dot(48,24.5,1.5)+
    line('M33 15L40 17 47 14M39 20L40 23M36 31L30 36M44 31L49 35M35 39H44',1,'#91573e')+
    bust('M22 46L25 40 40 50 32 58ZM40 50L54 40 58 46 48 58Z','#53615b')+
    line('M38 54V61M11 58H25M55 58H68')+dot(41,55,1.9,gold)

  const portraits={lao,mei,young,cho}

  return {portraits}
})()
