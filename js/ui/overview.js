TwentyWar.ui.overview = (() => {
  'use strict'
  const {deployed,unit} = TwentyWar.systems.deployment
  const {money} = TwentyWar.systems.economy
  const {cardArt} = TwentyWar.ui.cardArt

  function overviewView(p,config,a,btn,developer){
    const units=p.cards.filter(c=>unit(a,c))
    const ready=deployed(p,a)
    const losses=units.filter(c=>c.hp!==null&&c.hp<c.stats.hp)
    const recipes=Object.keys(a.items).filter(id=>a.permits(p,a.items[id],'craft',developer))
    const gold=money(p.gold.quantity*p.gold.unitPrice)
    const link=id=>btn(id+' →','page',id)
    const row=(label,value)=>`<div class="line"><span>${label}</span><b>${value}</b></div>`
    const stock=new Map()
    for(const c of p.cards)stock.set(c.cardId,(stock.get(c.cardId)??0)+1)
    return `<section class="dashboard">
      <div class="dispatch">
        <div><small>第 ${p.currentRound} 回合　／　编组区域</small><h2>${config.regions[p.selectedRegionId]?.name??'尚未选区'}</h2></div>
        <div><small>可出战单位</small><h2>${ready.length} / ${units.length}</h2></div>
        ${link('战略地图')}
      </div>
      <article><h3>部队状态</h3>
        ${['人物','动物','载具'].map(type=>{
          const match=c=>a.def(c).type===type
          return row(type,ready.filter(match).length+' / '+units.filter(match).length)
        }).join('')}
        ${row('受伤或受损',losses.length)}${link('部队管理')}
      </article>
      <article><h3>资金概况</h3>
        ${row('现金余额','¥'+p.cash.toFixed(2))}
        ${row('黄金市值','¥'+gold.toFixed(2))}
        ${row('预计保管费','¥'+money(gold*config.economy.gold.storage).toFixed(2))}
        ${row('现金与黄金','¥'+money(p.cash+gold).toFixed(2))}${link('财政与事件')}
      </article>
      <article><h3>空闲材料</h3>${recipes.map(id=>{
        const have=a.materials(p,id).length,need=a.required(id)
        return `<div class="project">${cardArt(id)}<div>${row(a.items[id].name,have===need?'可合成':have+' / '+need)}
          <progress aria-label="${a.items[id].name}" value="${have}" max="${need}"></progress></div></div>`
      }).join('')}${link('合成工坊')}</article>
      <article class="stock"><div class="line"><h3>持有卡牌 · ${p.cards.length}</h3>${link('采购市场')}</div>
        <div class="stock-list">${[...stock].map(([id,n])=>`<span>${cardArt(id)}${a.items[id].name} × ${n}</span>`).join('')||'暂无卡牌。请先到采购市场购买。'}</div>
      </article>
    </section>`
  }

  return {overviewView}
})()
