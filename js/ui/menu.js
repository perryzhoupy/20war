TwentyWar.ui.menu = (() => {
  'use strict'
  const {rankings,summary} = TwentyWar.core.records

  const safe=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

  function historyView(game,config,index){
    const rows=game.roundHistory
    if(!rows.length)return '<p>尚未结算任何回合。</p>'
    const i=index??rows.length-1
    const h=rows[i]
    const options=rows.map((r,j)=>`<option value="${j}" ${j===i?'selected':''}>第 ${r.round} 回合 · ${safe(config.regions[r.regionId]?.name??'未选区')} · ${safe(r.outcome)}</option>`).reverse().join('')
    const logs=h.log.map(([turn,line])=>`<li><small>${turn?'第 '+turn+' 轮':'开局'}</small> ${safe(line)}</li>`).join('')
    const units=h.units.map(u=>`<li>${safe(u.name)}　${u.start} → ${u.end}${!u.end?' · 永久损失':''}</li>`).join('')
    const s=game.playerState.eventHistory.find(x=>x.round===h.round&&x.action==='settlement')
    const events=s?.events.map(x=>TwentyWar.ui.financeView.eventLabel(x,config)).filter(Boolean).join('、')
    return `<div class="report"><select aria-label="查看回合" id="roundPicker">${options}</select>
      <h3>击杀 ${h.kills} / ${h.count}　加权得分 +${h.score}</h3>
      <p>累计击杀 ${safe(h.rawTigerKills)}　累计得分 ${safe(h.weightedScore)}　永久损失 ${h.units.filter(x=>!x.end).length}</p>
      ${s?`<p>开局余额 ¥${safe(s.balance)}　保管费 ¥${safe(s.fees.storage)}　${safe([events,TwentyWar.systems.zoos.notice(s,config)].filter(Boolean).join(' · ')||'无随机事件')}</p>`:''}
      ${h.detentions?'<div class="detained-name">监禁 '+h.detentions+(h.detainedNames?' · '+h.detainedNames.map(safe).join('、'):'')+'</div>':''}
      ${units?'<details><summary>参战单位</summary><ol>'+units+'</ol></details>':''}
      ${logs?'<details open><summary>战斗日志</summary><ol>'+logs+'</ol></details>':''}</div>`
  }

  function leaderboard(storage,game,sort){
    const rows=rankings(storage,game,sort)
    let rank=0
    const body=rows.map((r,i)=>{
      const custom=r.customTitle??r.title!=='战局 '+r.id.slice(0,8).toUpperCase()
      if(!i||rows[i-1][sort]!==r[sort])rank=i+1
      return `<tr ${r.id===game.gameId?'class="current"':''}><td>${rank}</td><td><span${custom?' translate="no"':''}>${safe(r.title)}</span>${r.id===game.gameId?' · 当前':''}<br><small>${safe(r.date)}</small></td><td>${r.rounds}</td><td>${r.rawTigerKills}</td><td>${r.weightedScore}</td></tr>`
    }).join('')
    return `<label>排序 <select id="rankPicker"><option value="weightedScore">加权得分</option><option value="rawTigerKills" ${sort==='rawTigerKills'?'selected':''}>原始击杀</option></select></label>
      <p>仅记录此浏览器中已结算过回合的战局。同局只计一次，同分并列。</p>
      ${body?'<div class="tiger-table"><table><thead><tr><th>名次</th><th>战局</th><th>回合</th><th>击杀</th><th>得分</th></tr></thead><tbody>'+body+'</tbody></table></div>':'尚无战绩。'}`
  }

  function menuView(game,config,tab,storage,value){
    const p=game.playerState
    const title=safe(summary(game).title)
    if(tab==='历史')return historyView(game,config,value)
    if(tab==='排行')return leaderboard(storage,game,value??game.settings.sortBy??config.ranking.sortBy)
    if(tab==='规则')return `<h3>如何开始</h3><ol>
      <li>在采购市场购买人物和装备，每回合基础预算 ¥${config.economy.budget}。</li>
      <li>进入部队管理，从装备卡选择使用者。切换出战名单或保存预设，乘员整车联动。</li>
      <li>战略地图上选择省区或城市，选择难度后开战。跳过也会结算经济。</li>
      <li>查看战报，处理可选转化，再进入下一回合。伤亡与资产损失会保存。</li></ol>
      <p>本局可连续游玩。新开一局会保留本机榜单成绩，若要恢复原进度请先导出 JSON。</p>
      <small><a href="https://commons.wikimedia.org/wiki/File:Administrative_Divisions_Map_of_the_Republic_of_China_(1948).svg" target="_blank" rel="noopener">Map © KiddleLiou2000</a> · adapted labels, boundaries, colors &amp; interactive regions · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></small>`
    if(tab==='设置')return `<label>战局名称 <input id="gameTitle" value="${safe(game.settings.title)}" placeholder="战局名称"></label>
      <button data-menu="命名">保存名称</button><p><button data-menu="调试">${game.settings.developer?'关闭':'开启'}开发模式</button></p>
      <p>开发模式显示种子、配置与各地虎种概率。存档和排行榜仅保存在本机。</p>`
    return `<h2${game.settings.title?' translate="no"':''}>${title}</h2><p>第 ${p.currentRound} 回合 · ¥${p.cash} · 击杀 ${p.rawTigerKills} · 得分 ${p.weightedScore}</p>
      <nav><button class="active" data-menu="继续">继续游戏</button><button data-menu="新局">新游戏</button>
      <button data-menu="图鉴" ${p.challenge||p.result?'disabled':''}>图鉴</button>
      <button data-menu="导出">导出存档</button><button data-menu="导入">导入存档</button></nav>
      <p>首次游玩可从采购市场开始，或先查看规则说明。</p>`
  }

  return {historyView, leaderboard, menuView}
})()
