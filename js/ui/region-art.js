TwentyWar.ui.regionArt = (() => {
  'use strict'
  // Derived from the same CC BY-SA 4.0 map as the strategic view. See README.md.
  const outlines=new Map()
  function extract(){
    const sheet=document.createElement('div')
    sheet.className='sheet'
    sheet.style.cssText='position:absolute;left:-9999px;visibility:hidden;width:1206px'
    sheet.innerHTML=TwentyWar.data.map
    document.body.append(sheet)
    try{
      for(const shape of sheet.querySelectorAll('[data-area]')){
        const id=shape.dataset.area
        if(!TwentyWar.data['regions-1945'][id]?.source)continue
        const {x,y,width,height}=shape.getBBox()
        if(!width||!height)throw Error('轮廓为空 '+id)
        const pad=Math.max(width,height)*.07
        const clone=shape.cloneNode(true)
        const originals=[shape,...shape.querySelectorAll('*')]
        ;[clone,...clone.querySelectorAll('*')].forEach((el,i)=>{
          el.removeAttribute('id')
          el.removeAttribute('data-area')
          el.removeAttribute('class')
          el.setAttribute('fill',getComputedStyle(originals[i]).fill)
          el.setAttribute('stroke','#34564b')
          el.setAttribute('stroke-width','1.15')
          el.setAttribute('vector-effect','non-scaling-stroke')
        })
        outlines.set(id,'<svg class="silhouette" aria-hidden="true" viewBox="'+[x-pad,y-pad,width+pad*2,height+pad*2].join(' ')+'">'+clone.outerHTML+'</svg>')
      }
    }finally{sheet.remove()}
  }
  function art(r){
    if(r.source){
      if(!outlines.size)extract()
      return outlines.get(r.id)
    }
    const port=r.tags.includes('coast')
    const emblem=port?'<path d="M25 56H95L84 70H35Z M57 22V55H32Z M63 29L84 51H63Z" fill="#f5dfaa"/>':
      '<path d="M32 69V41H88V69H72V58A12 12 0 0 0 48 58V69Z M20 41L40 32H80L100 41Z M36 32L60 20L84 32Z" fill="#f5dfaa"/>'
    return '<svg class="silhouette" viewBox="0 0 120 108" aria-hidden="true"><circle cx="60" cy="54" r="51" fill="#efe0bc"/><circle cx="60" cy="54" r="46" fill="#315548"/>'+emblem+
      '<path d="M30 76H90" stroke="#d5ad74"/><text x="60" y="90" font-size="11" letter-spacing="2" fill="#fff4d6" text-anchor="middle">'+r.id.toUpperCase()+'</text></svg>'
  }
  return {art}
})()
