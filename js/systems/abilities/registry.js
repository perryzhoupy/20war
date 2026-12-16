TwentyWar.systems.abilities = (() => {
  'use strict'
  const positive=n=>Number.isSafeInteger(n)&&n>0
  const rate=n=>Number.isFinite(n)&&n>=0&&n<=1
  const key=s=>typeof s==='string'&&/^[a-z][a-z0-9_]*$/.test(s)&&!Object.hasOwn(Object.prototype,s)
  function validate({items},pool,regions,events){
    const ids=new Set(pool.ids)
    if(!key(pool.id)||!positive(pool.version)||ids.size!==pool.ids.length||pool.ids.some(id=>!items[id]))throw Error('卡池配置错误')
    const path=new Set(),done=new Set()
    function visit(id){
      if(done.has(id))return
      if(path.has(id))throw Error('循环配方 '+id)
      path.add(id)
      for(const part of Object.keys(items[id].recipe??{}))visit(part)
      path.delete(id)
      done.add(id)
    }
    const users=new Map(),sources=new Map()
    for(const [id,d] of Object.entries(items)){
      const fail=k=>{throw Error('data/cards/'+d.art+'.js · '+id+'.'+k)}
      visit(id)
      const b=d.abilities,e=d.economy
      if(!key(id)||['all','animals','people'].includes(id)||!d.name||!d.tags.every(tag=>/^[a-z][a-zA-Z0-9_]*$/.test(tag)))fail('tags')
      if(!['active','rotated','craftOnly','hidden','experimental'].includes(d.availability.status)
        ||d.availability.status==='craftOnly'&&!d.recipe)fail('availability')
      if(![e.depreciation??0,e.saleRatio??1,e.dismissRefund??0].every(rate))fail('economy')
      for(const [k,v] of Object.entries(d.restrictions)){
        if(!Array.isArray(v)||v.some(x=>k==='regionTags'?!Object.values(regions).some(r=>r.tags.includes(x)):k==='environment'?!['zoo','wilderness'].includes(x):!regions[x]))fail(k)
      }
      const matches=(list,x)=>list?.some(k=>x.id===k||x.tags.includes(k))
      for(const k of d.equipment?.accepts??[]){
        if(!Object.values(items).some(x=>matches([k],x)&&matches(x.equipment?.hosts,d)))fail('equipment.accepts')
      }
      for(const k of d.equipment?.hosts??[]){
        if(!Object.values(items).some(x=>matches([k],x)&&matches(x.equipment?.accepts,d)))fail('equipment.hosts')
      }
      if(d.transport&&(!positive(d.seats)||!Number.isSafeInteger(d.over??0)||(d.over??0)<0||
        !Number.isSafeInteger(d.min??0)||(d.min??0)<0||(d.min??0)>d.seats+(d.over??0)))fail('transport')
      if(d.recipe&&!Object.keys(d.recipe).length)fail('recipe')
      if(b.regionalImmunity&&(!rate(b.regionalImmunity.reduction??1)||!b.regionalImmunity.detention?.length||b.regionalImmunity.detention.some(id=>!regions[id])))fail('regionalImmunity')
      for(const n of Object.values(d.equipment?.slots??{}))if(!Number.isSafeInteger(n)||n<0)fail('slots')
      for(const k of Object.keys(b))if(k!=='provisional'&&!TwentyWar.data.abilities.keys.includes(k))fail(k)
      for(const k of ['command','crewProtection','crewIndependentAction','crewLossOnDestruction','crewCommandEnabled','independentCombat','passiveWhenRidden'])
        if(k in b&&typeof b[k]!=='boolean')fail(k)
      for(const v of [b.provideSupport,b.requireSupport])if(v&&(!key(v.pool)||!positive(v.amount)))fail('support')
      for(const v of [b.heal,b.repair])if(v&&(!(positive(v.amount)||rate(v.ratio))||!v.types?.length||!positive(v.uses??b.sharedUses)))fail('recovery')
      for(const v of b.modifiers??[]){
        const w=v.when??{}
        if(!['attack','speed','defense'].includes(v.stat)||!Number.isFinite(v.rate??v.add)
          ||!Number.isFinite(v.add??0)||!Number.isFinite(v.rate??0)||(v.rate??0)<-1
          ||Object.keys(w).some(k=>!['region','equipment','mount','ally','turn','tiger','belowHp'].includes(k))
          ||w.region&&!regions[w.region]||w.ally&&!items[w.ally]||w.tiger&&!TwentyWar.data.tigers.species[w.tiger]
          ||w.turn!==undefined&&!positive(w.turn)||w.belowHp!==undefined&&!rate(w.belowHp)
          ||v.when?.mount&&!items[v.when.mount]?.seats||v.when?.equipment&&!items[v.when.equipment])fail('modifiers')
      }
      for(const v of b.deathConversion??[]){
        if(!positive(v.amount)||!key(v.pool)||!v.users?.length||b.deathConversion.filter(x=>x.pool===v.pool).length!==1)fail('deathConversion')
        for(const user of v.users){
          const k=[v.pool,id,user].join('/')
          if(!items[user]||sources.has(k))fail(k)
          sources.set(k,id)
        }
      }
      const routes=new Set()
      for(const v of b.conversion??[]){
        if(!key(v.pool)||!positive(v.cost)||!rate(v.refundRatio)||!v.sources?.length||d.type!=='人物'
          ||items[v.target]?.type!=='人物'||v.target===id||routes.has(v.pool+'/'+v.target))fail('conversion')
        routes.add(v.pool+'/'+v.target)
        if(new Set(v.sources).size!==v.sources.length)fail('conversion.sources')
        for(const from of v.sources)users.set([v.pool,from,id].join('/'),id)
      }
      const u=b.consumable
      if(u&&(!positive(u.fresh)||!positive(u.grace)||!positive(u.duration)||!u.types?.length
        ||!u.risk?.every(rate)||u.risk.length!==2||u.risk[0]>u.risk[1]||!rate(u.penalty)||!Number.isFinite(u.attackBonus)))fail('consumable')
      for(const event of [...b.eventSusceptibility??[],...Object.keys(b.eventResistance??{})]){
        if(!events.events.some(e=>e.id===event)||!rate(b.eventResistance?.[event]??0))fail(event)
      }
      if(!TwentyWar.ui.cardArt.images[d.art])console.warn('缺少画稿',id)
      for(const [lang,dict] of Object.entries(TwentyWar.locales)){
        for(const text of [d.name,d.rule]){
          if(lang!=='zh-CN'&&/[一-鿿]/.test(text)&&!dict[text]&&!dict[text.replace(/。$/,'')])console.warn('缺少翻译',lang,id,text)
        }
      }
    }
    for(const k of new Set([...users.keys(),...sources.keys()]))if(!users.has(k)||!sources.has(k))throw Error('转化声明不匹配 '+k)
  }
  function snapshot(items,pool){
    return {id:pool.id,version:pool.version,entries:Object.fromEntries(Object.entries(items).map(([id,d])=>
      [id,{status:pool.ids.includes(id)||['hidden','experimental'].includes(d.availability.status)?d.availability.status:'rotated',craft:d.availability.craftWhenRotated===true}]))}
  }
  function permits(p,d,action,dev=false){
    const entry=p.pool.entries[d.id]
    if(!entry||entry.status==='hidden'||entry.status==='experimental'&&!dev)return false
    if(action==='guide')return true
    if(entry.status==='rotated')return action==='craft'&&entry.craft&&!!d.recipe
    if(action==='craft')return !!d.recipe
    const r=d.restrictions
    return !d.recipe&&d.economy.purchasable!==false&&entry.status!=='craftOnly'&&(!r.purchaseRegions||r.purchaseRegions.includes(p.selectedRegionId))
  }
  return {validate,snapshot,permits}
})()
