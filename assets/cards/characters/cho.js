TwentyWar.ui.cardArt.images['characters/cho'] = (() => {
  'use strict'
  const {ink,skin,shade,light,ivory,gold,shape,line,dot,bust,halo}=TwentyWar.ui.portraits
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
  return cho
})()
