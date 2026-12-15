TwentyWar.ui.cardArt = (() => {
  'use strict'
  const {portraits} = TwentyWar.ui.portraits
  const ink='#263e38',brass='#d69a4e',red='#a44a33',paper='#fff1cf',sage='#75917b',wood='#955535'
  const path=(d,fill='none')=>'<path d="'+d+'" fill="'+fill+'"/>'
  const circle=(x,y,r,fill='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
  const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>'
  const wheel=(x,y,r)=>circle(x,y,r,ink)+circle(x,y,r*.72,paper)+circle(x,y,r*.26,brass)
  const face=(coat,hair,details)=>path('M12 61Q13 49 31 46L39 41 47 46Q64 49 67 61Z',coat)+
    path('M29 46L40 58 51 46 45 43H34Z',paper)+path('M25 23Q21 8 39 8Q56 8 54 24Q59 22 56 30L53 32Q51 44 40 47Q28 44 26 32Q20 31 22 24Z','#edbb85')+
    path(hair,ink)+path('M30 24L36 23M44 23L50 24M40 27L38 32H41M36 39H44')+circle(33,27,1,ink)+circle(47,27,1,ink)+details
  const glasses=circle(33,28,5)+circle(47,28,5)+path('M38 28H42')
  const dog=path('M19 27L11 10 28 13Q40 6 52 13L69 10 61 28 67 40 57 43 59 50 40 59 21 50 23 43 13 40Z',wood)+
    path('M22 18L31 22 40 18 49 22 58 18 55 36 48 49H32L25 36Z',ink)+path('M26 27L34 29M46 29L54 27',brass)+
    path('M28 39L40 32 52 39Q51 52 40 49Q29 52 28 39Z',brass)+path('M35 36H45L40 41Z',ink)+path('M40 41V45')
  const horse=path('M14 55Q23 39 24 26L17 26Q24 16 37 14L39 5 47 13 53 8 54 22 68 40 60 48 44 37 42 55Z',wood)+
    path('M37 14Q23 31 22 47L12 50 17 38 10 40Q18 16 37 14Z',ink)+path('M39 16L54 22 68 40 64 42 48 26Z',paper)+circle(44,24,2,ink)+path('M53 42L63 34M28 39L48 32',brass)
  const cart=animal=>group('translate(0 14) scale(.54)',animal)+path('M36 39L71 43M38 25H75L71 40H43Z',brass)+path('M42 31H73M49 25V40M64 25V40')+wheel(57,46,11)
  const badge=(color,mark)=>path('M40 5L67 20V43L40 59 13 43V20Z',color)+path('M40 11L61 23V40L40 53 19 40V23Z',ink)+path(mark,paper)
  const art={
    tyson:face('#58616a','M25 22Q22 7 39 7Q56 7 54 22L49 15Q40 8 29 15Z',glasses+path('M27 35Q39 46 52 35L47 47 39 54 30 46Z',paper)),
    dog,horse,
    stick:badge(wood,'M31 40L43 20 49 24 37 44Z'),
    spear:badge(brass,'M29 36L40 20 51 36 40 30Z M30 43L40 35 50 43 40 40Z'),
    pistol:badge(red,'M40 19L44 28 54 28 46 35 49 45 40 39 31 45 34 35 26 28 36 28Z'),
    ak:badge(sage,'M24 38L32 24H38L30 38Z M34 38L42 24H48L40 38Z M44 38L52 24H58L50 38Z'),
    armor:path('M13 17L31 7Q40 21 49 7L67 17 61 31 54 29 52 53 40 59 28 53 26 29 19 31Z',sage)+path('M21 15L26 29 40 38 54 29 59 15M40 38V58M28 46L40 51 52 46')+circle(40,26,4,brass),
    bike:circle(18,44,14,paper)+circle(62,44,14,paper)+path('M18 44L29 24 39 44H18L55 24H29L25 17M39 44L55 24 62 44M55 24L52 14H62M19 17H31')+circle(39,44,3,red),
    moto:wheel(16,46,12)+wheel(63,46,12)+path('M16 46L27 30H53L41 48H30Z',sage)+path('M10 23L31 25 36 31H19Z',ink)+path('M31 26Q38 14 52 23L49 32H33Z',red)+path('M63 46L49 14H42M17 48H41')+circle(56,22,5,brass),
    side:path('M9 26L24 24 32 34 55 30 60 17 68 20 60 44H17Z',sage)+path('M9 26L20 16H27L32 34Z',wood)+wheel(40,44,13),
    jeep:path('M6 44V30L31 28 37 15H57L64 30H74V47H6Z',sage)+path('M35 29L39 18H54L59 29Z',paper)+path('M46 18V42M14 33V39M19 33V39M24 33V39')+wheel(21,46,10)+wheel(60,46,10),
    tank:path('M8 33H72L77 44 66 55H14L3 44Z',ink)+path('M8 33L15 22H28L32 12H54L60 24H69L72 33Z',sage)+[17,32,47,62].map(x=>circle(x,44,7,brass)).join('')+path('M29 22H58M10 35H70'),
    dose:path('M29 14H51V24L56 30V55H24V30L29 24Z','#b8d1be')+path('M27 8H53V17H27Z',sage)+path('M24 30H56V50H24Z',paper)+path('M37 32H43V37H49V43H43V48H37V43H31V37H37Z',red),
    dogcart:cart(dog),wagon:cart(horse)
  }
  function cardArt(id){
    return '<svg class="card-art" viewBox="0 0 80 64" aria-hidden="true" focusable="false" stroke="'+ink+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+
      (portraits[id]??'<circle cx="40" cy="32" r="29" fill="#efe4c8" stroke="none"/><path d="M3 56H77" stroke="#c9ad78"/>'+art[id])+'</svg>'
  }

  return {cardArt}
})()
