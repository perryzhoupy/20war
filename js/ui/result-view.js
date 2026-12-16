TwentyWar.ui.resultView = (() => {
  'use strict'
  const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const states={dead:'阵亡',destroyed:'摧毁',injured:'受伤',damaged:'受损',healthy:'完好'}
  function convertButtons(p,a,c){
    return a.choices(p,c).map(v=>
      `<button data-op="convert" data-id="${c.instanceId}" data-route="${v.index}">转化 ${a.name(c)} → ${a.items[v.target].name} · ${v.cost}/${p.conversions[v.pool]} · +¥${v.refund.toFixed(2)}</button>`).join('')
  }
  function resultView(p,a,config){
    const b=p.result
    const betrayal=TwentyWar.ui.financeView.betrayalNotice(p,config)
    const detained=b.detainedNames??p.cards.filter(x=>x.detainedUntil>p.currentRound).map(x=>a.name(x))
    const absent=detained.map(name=>`<tr><td class="detained-name">${safe(name)}</td><td>—</td><td>—</td><td>监禁</td></tr>`).join('')
    const codes=new Map(b.units.map(u=>[u.id,u.code??u.id]))
    const rows=b.units.map(u=>`<tr><td>${safe(u.name)}</td><td>${u.vehicleId?'乘坐 #'+safe(u.rideCode??u.vehicleId):'—'}</td>
      <td>${safe(u.start)} → ${safe(u.end)}</td><td>${states[u.condition]??'—'}${u.withdrawn?' · 已撤出':''}</td></tr>`).join('')
    const tigers=b.tigers.map((t,i)=>`<tr><td>${i+1} · ${config.tigers.species[t.tigerTypeId].name}</td>
      <td>${t.actualStats.hp} → ${t.currentHp}</td><td>${t.isAlive?'存活':'击杀者 #'+safe(codes.get(t.killedBy)??t.killedBy)}</td></tr>`).join('')
    const logs=b.log.map(([turn,text])=>`<li><small>${turn?'第 '+safe(turn)+' 轮':'开局'}</small> ${safe(text)}</li>`).join('')
    const converts=p.cards.map(x=>convertButtons(p,a,x)).join('')
    const summary=Object.entries(states).map(([k,v])=>v+' '+b.units.filter(u=>u.condition===k).length).join('　')
    return `<article class="brief report">
      <div class="line"><h3>${config.regions[b.regionId].name} · ${safe(b.outcome)}</h3><em>+${b.score} 分</em></div>
      <div>${b.commanded?'微操出兵 · ':''}战斗 ${b.turns} 轮　击杀 ${b.kills} / ${b.count}　区域系数 ×${b.scoreCoefficient}　累计击杀 ${p.rawTigerKills}　累计得分 ${p.weightedScore}</div>
      ${TwentyWar.systems.zoos.closed(p,b.regionId)?'<p>动物园 · 重建中</p>':''}
      ${betrayal?'<strong>开局 · '+safe(betrayal)+'</strong>':''}
      <div>${summary}　监禁 ${detained.length}</div>
      ${detained.length?'<div class="detained-name">监禁 · '+detained.map(safe).join('、')+'</div>':''}
      <details open><summary>我方战况</summary><div class="tiger-table"><table><thead><tr><th>参战单位</th><th>编组</th><th>生命 / 耐久</th><th>状态</th></tr></thead><tbody>${absent}${rows}</tbody></table></div></details>
      <details><summary>虎群与击杀归属</summary><div class="tiger-table"><table><tbody>${tigers}</tbody></table></div></details>
      <details open><summary>战斗日志 · ${b.log.length} 条</summary><ol>${logs||'无可执行的攻击'}</ol></details>
      <small>战斗种子 ${b.seed} · 结算已自动保存。下一回合保留幸存者的生命与耐久。</small>
      ${converts?'<div>可选代际转化，剩余 '+a.total(p)+' · 未用额度跨回合保留。</div><nav>'+converts+'</nav>':''}
      <button data-op="advance">结算并进入下一回合　预算 +¥${(p.consoleBudget??config.economy.budget)}</button></article>`
  }

  return {resultView,convertButtons}
})()
