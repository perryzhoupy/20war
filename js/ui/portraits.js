TwentyWar.ui.portraits = (() => {
  'use strict'
  // Small-format portraits. Coordinates use the same 80 × 64 canvas as the other cards.
  const ink='#233832',skin='#efc18e',shade='#c68760',light='#ffdda9',ivory='#fff4d8',gold='#e8b968'
  const shape=(fill,d,stroke='none',width=1.2)=>'<path fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" d="'+d+'"/>'
  const line=(d,w=1,color=ink)=>shape('none',d,color,w)
  const dot=(x,y,r,fill=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="none"/>'
  const bust=(d,fill)=>shape(fill,d,ink,1.5)
  const halo=color=>dot(40,32,30,color)+line('M4 61H76',1,'#b99b60')
  return {ink,skin,shade,light,ivory,gold,shape,line,dot,bust,halo}
})()
