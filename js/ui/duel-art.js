TwentyWar.ui.duelArt = (() => {
  'use strict'
  // Symmetric woodcut shapes with a separate silhouette for each tiger type.
  const mirror=d=>d+'<g transform="translate(100 0) scale(-1 1)">'+d+'</g>'
  function tigerArt(type){
    const key=TwentyWar.data.tigers.species[type]?.art
    return TwentyWar.ui.cardArt.images[key]||TwentyWar.ui.cardArt.cardArt()
  }
  function drawTiger({coat,cub=false,eye,marking=''}){
    const dark='#302f28',cream='#fff0cc'
    const side=`<path d="M28 18 Q8 -1 10 23 L17 35" fill="${dark}"/>
      <path d="M24 20 Q12 8 15 21 L19 27Z" fill="#d99779"/>`
    const stripes=`<path fill="${dark}" stroke="none" d="M20 25L35 35 16 30ZM14 37L30 46 12 43ZM16 49L29 53 18 56ZM30 13L38 27 36 12Z"/>
      <path stroke="none" fill="${cream}" d="M17 45Q34 40 42 54L48 69 33 67 22 58 28 58Z"/>
      <path fill="${cream}" stroke="none" d="M22 31Q36 28 43 40L39 42Z"/>
      <path d="M24 36Q36 35 41 42Q30 46 24 36Z" fill="${cream}"/>
      <circle cx="34" cy="39.6" r="${cub?5:2.7}" fill="${eye??dark}"/>
      <path d="M5 56L34 54M8 62L33 57" stroke-width="1.1"/>`
    return `<svg class="card-art" viewBox="0 -3 100 84" aria-hidden="true" stroke="${dark}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="50" cy="39" r="38" fill="#f0c181" stroke="none"/>
      ${mirror(side)}
      <g transform="${cub?'translate(6 9) scale(.88)':'translate(0 0)'}">
      <path d="M50 8Q78 8 85 31L90 49 84 48 86 57 64 69Q50 79 36 69L14 57 16 48 10 49 15 31Q22 8 50 8Z" fill="${coat}"/>
      ${mirror(stripes)}
      <path d="M50 10V32M40 15H60M44 22H56M41 30L50 32 59 30" stroke-width="3.6"/>
      <path fill="${cream}" d="M50 49Q38 43 32 55Q32 67 50 61Q68 67 68 55Q62 43 50 49Z"/>
      <path d="M43 48Q50 45 57 48L50 55Z" fill="${dark}"/>
      <path d="M50 55V59M42 58Q47 62 50 59Q53 62 58 58" fill="none"/>
      ${marking}</g></svg>`.replaceAll('\n','')
  }

  function landscape(){
    return `<svg class="ridge" viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
      <circle cx="500" cy="122" r="91" fill="#e7c784" opacity=".28"/>
      <path fill="#807653" opacity=".18" d="M0 95L135 28 235 117 308 71 433 160 499 117 547 137 685 55 752 98 825 20 1000 88V240H0Z"/>
      <path fill="#2c5145" opacity=".23" d="M0 118L70 86 170 146 248 99 396 175 460 152 551 194 673 135 723 165 841 88 980 120 1000 90V240H0Z"/>
      <path fill="#27372f" opacity=".26" d="M0 145Q80 155 161 171T385 209L472 216Q642 182 706 196L1000 140V240H0Z"/>
    </svg>`
  }

  return {tigerArt, drawTiger, landscape}
})()
