TwentyWar.ui.financeView = (() => {
  'use strict'
  const {format} = TwentyWar.core.i18n
  const {money} = TwentyWar.systems.economy

  const percent=n=>Number((n*100).toFixed(4))+'%'
  const num=n=>Number.isFinite(n)?n:'—'
  function settlement(p){
    return p.eventHistory.findLast(x=>x?.action==='settlement'&&x.round===p.currentRound)
  }

  function eventLabel(x,config){
    const e=config.events.events.find(y=>y.id===x.id)
    if(!e)return ''
    const code=typeof x.code==='string'&&/^[A-Z0-9]+$/.test(x.code)?x.code:num(x.target)
    if(e.id==='betrayal'){
      const name=config.cards.items[x.cardId]?.name??config.cards.items.lao?.name
      if(name&&code!=='—')return e.name+' · '+name+' #'+code
    }
    return e.name+(x.target?' #'+code:'')
  }
  function betrayalNotice(p,config){
    return settlement(p)?.events.filter(x=>x.id==='betrayal').map(x=>eventLabel(x,config)).join('、')??''
  }

  function financeView(p,config,a){
    const {gold:g}=p
    const {prototype:o,gold:fees}=config.economy
    const s=settlement(p)
    const worth=money(g.quantity*g.unitPrice)
    const events=config.events.events
    const reopened=TwentyWar.systems.zoos.notice(s,config)
    const details=s?.events.map(x=>{
      const e=events.find(y=>y.id===x.id)
      return e?`<p><b>${eventLabel(x,config)}</b>　${e.description}</p>`:''
    }).join('')
    const quotes=s?Object.entries(s.prices).map(([id,n])=>
      `<tr><td>${config.cards.items[id]?.name??'—'}</td><td>¥${num(s.oldPrices[id])}</td><td>¥${num(n)}</td></tr>`).join(''):''
    const payments=s?.fees
    const trades=p.eventHistory.filter(x=>x?.action==='goldBuy'||x?.action==='goldSell').slice(-10).reverse()
      .map(x=>`<tr><td>${num(x.round)}</td><td>${x.action==='goldBuy'?'买入':'变现'} ${num(x.amount)}</td><td>¥${num(x.fee)}</td><td>¥${num(x.delta)}</td></tr>`).join('')
    const offers=p.cards.filter(x=>a.barter(p,x)!==null).map(x=>
      `<div class="line"><span>${a.name(x)} · 普通出售 ¥${a.sale(p,x)}</span>
       <button data-op="barter" data-id="${x.instanceId}">以物换钱 +¥${a.barter(p,x)}</button></div>`).join('')
    return `<article class="brief report">
      <div class="line"><h3>黄金账户</h3><em>市值 ¥${worth}</em></div>
      <div>持有 ${g.quantity} ${o.goldUnit}　当前单价 ¥${g.unitPrice}　预计保管费 ¥${money(worth*fees.storage)}</div>
      <div class="line"><label>交易数量 <input id="goldQty" type="number" min="0" step="any" placeholder="${o.goldUnit}"></label>
      <nav><button data-op="goldBuy">买入</button><button data-op="goldSell">变现</button><button data-op="goldAll">全部变现</button></nav></div>
      <small>买入手续费 ${percent(fees.buyFee)}，变现 ${percent(fees.sellFee)}。每回合保管费 ${percent(fees.storage)}，现金不足时直接扣除黄金 ${percent(fees.forced)}。</small>
      ${trades?`<details><summary>最近黄金交易</summary><div class="tiger-table"><table><thead><tr><th>回合</th><th>数量</th><th>手续费</th><th>现金变化</th></tr></thead><tbody>${trades}</tbody></table></div></details>`:''}
      </article><article class="brief report">
      <div class="line"><h3>第 ${p.currentRound} 回合 · 财政结算</h3><em>${p.crisisRound?'金圆券危机 · ':''}通胀 ${percent(p.inflation)}</em></div>
      ${s?`<div>上回合结余 ¥${num(s.opening)}　预算 +¥${num(s.budget)}　保管扣款 ¥${num(payments.cashPaid)}　开局余额 ¥${num(s.balance)}</div>
      <div>金价 ¥${num(s.oldGold)} → ¥${num(s.goldPrice)}　保管费 ¥${num(payments.storage)}　变现费 ¥${num(payments.saleFee)}　违约费 ¥${num(payments.defaultFee)}　扣黄金 ${num(payments.goldPaid)} ${o.goldUnit}</div>
      <div>${details||(reopened?'':'本回合未触发随机事件。')}${reopened?'<p><b>'+reopened+'</b></p>':''}</div>
      <small>故障解除 ${s.recovered.length} 辆　失效移除 ${s.expired.length} 张</small>
      <details><summary>市场调价明细</summary><div class="tiger-table"><table><thead><tr><th>卡牌</th><th>上期</th><th>本期</th></tr></thead><tbody>${quotes}</tbody></table></div></details>`:'<p>本回合暂无结算记录。新局首回合沿用原始标价。</p>'}
      </article>
      ${p.crisisRound?`<article class="brief"><h3>以物换钱</h3><small>${format('第 {0} 回合起开放。暂按现价 {1} 回收，交出后移除资产。请比较普通售价。',p.crisisRound,percent(o.barterRatio))}</small>${offers||'暂无可兑换资产'}</article>`:''}`
  }

  return {percent, settlement, financeView, eventLabel, betrayalNotice}
})()
