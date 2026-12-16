TwentyWar.ui.chronicle = (() => {
  'use strict'
  const {t}=TwentyWar.core.i18n
  const {cardArt}=TwentyWar.ui.cardArt
  const {atlas}=TwentyWar.ui.regionGuide
  const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const icons={
    yuan:'M12 14L24 30L36 14M24 30V41M14 28H34M14 34H34',
    breakdown:'M9 31V22L14 14H31L39 22V31H9ZM13 31V36M35 31V36M11 22H37M16 26H17M31 26H32',
    betrayal:'M22 38H12V10H22M20 24H39M31 16L39 24L31 32',
    detention:'M10 11H38V37H10ZM17 11V37M24 11V37M31 11V37',
    closure:'M13 22H35V38H13ZM17 22V16A7 7 0 0 1 31 16V22M24 28V32',
    rebuild:'M11 19A14 14 0 1 1 12 32M11 10V20H21M19 26L24 31L32 21'
  }
  function create(p,history,config,btn,dev){
    const {labels:l,chronicle:w}=atlas()
    const {units,fallen,counts,incomplete}=TwentyWar.systems.chronicle.summarize(p,history,config)
    const items=config.cards.items
    const events=[...config.events.events,...['detention','closure','rebuild'].map(id=>({id,name:w[id],description:w[id+'Text']}))]
    const related=(d,id)=>d.abilities.eventSusceptibility?.includes(id)||d.abilities.eventResistance?.[id]!==undefined||
      id==='detention'&&d.abilities.regionalImmunity?.detention
    const links=(list,op)=>list.length?'<nav class="cross-links"><small>'+w.related+'</small>'+list.map(x=>btn(t(x.name),op,x.id)).join('')+'</nav>':''
    const visible=d=>d&&TwentyWar.systems.abilities.permits(p,d,'guide',dev)
    function bio(d){
      if(!w.people[d.id])return ''
      const people=(d.related??[]).map(id=>items[id]).filter(visible)
      const connections=events.filter(e=>related(d,e.id))
      return '<details class="life"><summary>'+w.bio+'</summary><p translate="no">'+w.people[d.id]+'</p>'+
        links(people,'seeCard')+links(connections,'seeEvent')+'</details>'
    }
    function eventBook(){
      return events.map(e=>{
        const people=Object.values(items).filter(d=>visible(d)&&related(d,e.id))
        return '<article translate="no" data-entry="'+e.id+'"><h3 class="card-title"><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#ead5a3"/><path fill="none" stroke="#29473e" stroke-width="2.5" stroke-linejoin="round" d="'+icons[e.id]+'"/></svg>'+t(e.name)+'</h3>'+
          (e.fromRound?'<small>'+w.from+' '+e.fromRound+'</small>':'')+'<p>'+t(e.description)+'</p>'+
          '<strong>'+w.times+' · '+counts[e.id]+'</strong>'+(incomplete&&['closure','detention'].includes(e.id)?'<small>'+w.partial+'</small>':'')+links(people,'seeCard')+'</article>'
      }).join('')
    }
    function stats(u){
      const age=u.joined?(u.fallen??p.currentRound)-u.joined+1:null
      const fields=[[w.joined,u.joined],[w.turns,age],[l.battles,u.battles],[l.kills,u.kills],[w.wounds,u.wounds],[w.care,u.care]]
      const places=[...u.regions].map(k=>t(config.regions[k]?.name??'—'))
      return '<dl class="service">'+fields.map(([key,n])=>'<div><dt>'+key+'</dt><dd>'+escape(n??'—')+'</dd></div>').join('')+'</dl>'+
        '<small>'+l.regions+' · '+places.length+' '+places.join(' / ')+'</small>'+(u.partial||!age?'<p>'+w.partial+'</p>':'')
    }
    function service(c){
      return '<details translate="no" class="life"><summary>'+w.service+'</summary>'+stats(units.get(c.instanceId))+'</details>'
    }
    function memorial(){
      return fallen.map(u=>{
        const d=typeof u.cardId==='string'?items[u.cardId]:null
        return '<article class="memorial" translate="no"><h3 class="card-title">'+cardArt(d?.id)+t(d?.name??'—')+' #'+escape(u.code)+'</h3>'+
          '<strong>'+w.fallen+' '+escape(u.fallen)+' · '+t(config.regions[u.place]?.name??'—')+'</strong>'+stats(u)+'</article>'
      }).join('')||'<p translate="no">'+w.empty+'</p>'
    }
    return {bio,eventBook,service,memorial}
  }
  return {create}
})()
