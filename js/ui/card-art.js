TwentyWar.ui.cardArt = (() => {
  'use strict'
  const ink='#263e38',brass='#d69a4e',red='#a44a33',paper='#fff1cf',sage='#75917b',wood='#955535'
  const path=(d,fill='none')=>'<path d="'+d+'" fill="'+fill+'"/>'
  const circle=(x,y,r,fill='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
  const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>'
  const wheel=(x,y,r)=>circle(x,y,r,ink)+circle(x,y,r*.72,paper)+circle(x,y,r*.26,brass)
  const cart=animal=>group('translate(0 14) scale(.54)',animal)+path('M36 39L71 43M38 25H75L71 40H43Z',brass)+path('M42 31H73M49 25V40M64 25V40')+wheel(57,46,11)
  const badge=(color,mark)=>path('M40 5L67 20V43L40 59 13 43V20Z',color)+path('M40 11L61 23V40L40 53 19 40V23Z',ink)+path(mark,paper)
  const images=Object.create(null)
  const missing=circle(40,32,23,paper)+path('M32 25Q32 15 42 16Q55 18 47 29L40 35V39')+circle(40,46,1.5,ink)
  const icon=art=>'<circle cx="40" cy="32" r="29" fill="#efe4c8" stroke="none"/><path d="M3 56H77" stroke="#c9ad78"/>'+art
  function registerIcon(key,art){
    images[key]=icon(art)
    parts[key]=art
  }
  const parts=Object.create(null)
  function cardArt(id){
    const key=TwentyWar.data.cards.items[id]?.art
    return '<svg class="card-art" viewBox="0 0 80 64" aria-hidden="true" focusable="false" stroke="'+ink+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+
      (images[key]||missing)+'</svg>'
  }

  return {cardArt,images,registerIcon,parts,ink,brass,red,paper,sage,wood,path,circle,group,wheel,cart,badge}
})()
