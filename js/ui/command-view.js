TwentyWar.ui.commandView = (() => {
  'use strict'
  const {localize,t} = TwentyWar.core.i18n
  const {cardArt} = TwentyWar.ui.cardArt
  const {landscape,tigerArt} = TwentyWar.ui.duelArt

  const btn=(action,text,disabled=false)=>`<button type="button" data-command="${action}" ${disabled?'disabled':''}>${text}</button>`
  const number=n=>Number(n.toFixed(2))
  const stats=x=>`<span>攻 ${number(x.stats.attack)}</span><span>防 ${number(x.stats.defense)}</span><span>速 ${number(x.stats.speed)}</span>`
  const hp=x=>`<div class="hp-track"><i style="width:${100*x.hp/x.stats.hp}%"></i></div>`
  const nameplate=x=>`<div class="duel-name"><b>${x.name}</b><small>HP ${x.hp} / ${x.stats.hp}</small></div>${hp(x)}`

  function fighter(x,side,exchange){
    const enemy=side==='enemy'
    const acting=exchange?.side===side
    const damaged=exchange&&!acting&&exchange.loss>0
    const art=x?(enemy?tigerArt(x.type):cardArt(x.cardId)):'<span class="concealed">?</span>'
    return `<section class="fighter ${side} ${acting?'acting':damaged?'damaged':''}">
      ${x?nameplate(x):'<div class="duel-name"><b>尚未揭示</b><small>HP ? / ?</small></div><div class="hp-track hidden-hp"></div>'}
      <div class="portrait ${x?.hp===0?'fallen':''}">${art}${damaged?`<strong class="loss">−${exchange.loss}</strong>`:''}</div>
      <div class="duel-stats">${x?stats(x):'<span>出兵时揭示</span>'}</div>
    </section>`
  }

  function stage(s){
    const event=s.exchange
    const ally=event?.ally??s.queue[0]
    const center=event?`<small>${event.side==='ally'?'我方行动':'虎群行动'}</small>
      <b>${event.side==='ally'?'⟶':'⟵'}</b>
      <span>${event.loss?'伤害 '+event.loss:'未命中'}</span>`:'<b>VS</b><small>己方先行</small>'
    return `<div class="duel">${landscape()}${fighter(ally,'ally',event)}
      <div class="versus" aria-live="polite">${center}</div>${fighter(s.current,'enemy',event)}</div>`
  }

  function formation(s){
    const editable=s.active&&(!s.started||s.between)
    const rows=s.queue.map((x,i)=>`<li data-position="${i}"><small>${i+1}</small>${cardArt(x.cardId)}
      <b>${x.name}</b>${hp(x)}<small>速 ${number(x.speed)} · 回队额度 ${x.credits??(s.between?0:'—')}</small>
      ${s.between&&editable?`<label class="withdraw-pick"><input type="checkbox" data-withdraw="${x.id}"> 撤出</label>`:''}
      ${!editable?'':`<nav><button data-command="up" aria-label="上移" title="上移" ${i===0?'disabled':''}>←</button>
      <button data-command="down" aria-label="下移" title="下移" ${i===s.queue.length-1?'disabled':''}>→</button></nav>`}</li>`).join('')
    const positions=s.queue.map((x,i)=>`<option value="${i}">${i+1} · 在 ${x.name} 前</option>`).join('')
    return `${s.pending?`<section class="returning"><b>${s.pending.name}</b> · 回队额度 ${s.pending.credits}
        <label>回队位置 <select id="insertAt">${positions}<option value="${s.queue.length}">队尾</option></select></label>
        ${btn('insert','确认回队')}</section>`:''}
      <div class="line queue-title"><b>己方待出兵队列 · ${s.queue.length}</b>${!editable?'':btn('reset','恢复默认顺序')}</div>
      ${s.between&&editable?btn('withdraw','撤出所选',true):''}
      <ol class="formation">${rows||'<li>本轮暂无待出兵单位</li>'}</ol>`
  }

  function commandView(s){
    const logs=s.log.slice().reverse().map(([n,text])=>`<li><small>${n?'第 '+n+' 轮':'开局'}</small>${text}</li>`).join('')
    const roster=x=>`<div class="duel-detail"><b>${x.name}</b> · HP ${x.hp} / ${x.stats.hp} · ${stats(x)} ${x.cardId?' · 回队额度 '+(x.credits??(s.between?0:'—')):''}</div>`
    return `<div class="line command-head"><h2 id="commandTitle">${s.started?'第 '+s.turn+' 轮':'安排出兵顺序'}</h2>
      <span>参战老蒋 ${s.leaders}　／　剩余虎群 ${s.count}</span></div>
      ${stage(s)}
      <div class="command-body">
      ${s.between&&!s.done?`<div class="returning"><b>第 ${s.turn+1} 轮</b><span>${s.active?'回队计数已清零，可重新安排出兵顺序。':'失去微操资格，转为自动战斗'}</span></div>`:''}
      ${s.done?'':formation(s)}
      ${s.started?`<details><summary>我方存活单位 · ${s.team.length}</summary>${s.team.map(roster).join('')}</details>
      <details><summary>已揭示敌方 · ${s.seen.length}</summary>${s.seen.map(roster).join('')}</details>`:
      '<details><summary>回队规则</summary>每轮首次出兵时，速度达到对手的 2 倍可回队 1 次，3 倍可回队 2 次，以此类推。回队保留状态，不影响正常轮次。</details>'}
      ${s.withdrawn.length?`<details><summary>已撤出 · ${s.withdrawn.length}</summary>${s.withdrawn.map(roster).join('')}</details>`:''}
      ${logs?`<details class="report"><summary>战斗日志 · ${s.log.length}</summary><ol>${logs}</ol></details>`:''}
      <small>${s.done?'战斗结束 · 已自动保存':'战斗中不存档，刷新回到战前。交给自动战斗后不再回队。'}</small></div>
      <nav>${s.done?btn('result','查看战报'):`${s.pending||!s.active?'':btn('step',s.between?'开始下一轮':s.started?'下一行动':'开始出兵')+btn('advance','推进至回队或轮末')}
        ${btn('auto','交给自动战斗')}${s.between?btn('retreat','撤退并结算'):''}${s.started?'':btn('back','返回地图')}`}</nav>`
  }

  function openCommand(engine,complete){
    const dialog=document.getElementById('command')
    const selected=new Set()
    function refreshSelection(){
      const button=dialog.querySelector('[data-command=withdraw]')
      if(button)button.disabled=!selected.size
      for(const box of dialog.querySelectorAll('[data-withdraw]'))box.checked=selected.has(Number(box.dataset.withdraw))
    }
    dialog.onchange=e=>{
      const id=e.target.dataset.withdraw
      if(!id)return
      if(e.target.checked)selected.add(Number(id))
      else selected.delete(Number(id))
      refreshSelection()
    }
    function render(animate=false){
      const expanded=Array.from(dialog.querySelectorAll('details'),el=>el.open)
      const wasStarted=!!dialog.querySelector('.duel .acting')
      const s=engine.view()
      dialog.innerHTML=commandView(s)
      dialog.classList.toggle('animate',animate)
      if(wasStarted===s.started)dialog.querySelectorAll('details').forEach((el,i)=>{el.open=!!expanded[i]})
      localize(dialog)
      refreshSelection()
    }
    function close(){
      dialog.close()
      dialog.onchange=null
      dialog.onclick=null
      dialog.oncancel=null
      dialog.innerHTML=''
    }
    function finish(){
      complete(engine.finish())
      close()
    }
    if(!engine.view().active)return finish()
    dialog.oncancel=e=>{
      e.preventDefault()
      const s=engine.view()
      if(!s.started||s.done)close()
    }
    dialog.onclick=e=>{
      const action=e.target.dataset.command
      if(!action)return
      const s=engine.view()
      if(s.done||action==='back'&&!s.started)return close()
      if(action==='retreat'&&s.between){
        if(confirm(t('确定撤退吗？本场战斗将立即结束并保存，已获得的击杀与得分、伤亡和耐久损失均保留。'))){
          complete(engine.retreat())
          close()
        }
        return
      }
      if(action==='auto'){
        if(!s.started||confirm(t('交给自动战斗？')))finish()
        return
      }
      let focus
      if(action==='withdraw'&&s.between&&s.active){
        const leaving=s.queue.filter(x=>selected.has(x.id))
        if(!leaving.length)return
        if(leaving.length===s.queue.length)return alert(t('请至少保留一个出兵单位，或选择撤退并结算。'))
        const warning=leaving.filter(x=>x.cardId==='lao').length===s.leaders?'\n'+t('失去微操资格，转为自动战斗'):''
        if(!confirm(t('确认撤出所选单位？本场不能返回，其他单位继续作战。')+'\n'+leaving.map(x=>t(x.name)).join(', ')+warning))return
        engine.withdraw([...selected])
        selected.clear()
      }else if(action==='up'||action==='down'){
        const i=Number(e.target.closest('li').dataset.position)
        const ids=s.queue.map(x=>x.id)
        focus=i+(action==='up'?-1:1)
        ids.splice(focus,0,ids.splice(i,1)[0])
        engine.arrange(ids)
      }else if(action==='reset')engine.arrange(s.defaults)
      else if(action==='insert')engine.insert(Number(dialog.querySelector('#insertAt').value))
      else if(action==='step'||action==='advance'){
        selected.clear()
        if(engine[action]())complete(engine.finish())
        else if(!engine.view().active)return finish()
      }
      render(action==='step'||action==='advance')
      const next=engine.view()
      if(focus!==undefined)dialog.querySelectorAll('.formation li')[focus].scrollIntoView({block:'nearest',inline:'nearest'})
      else if(next.pending)dialog.querySelector('#insertAt').focus()
      else if(next.done)dialog.querySelector('[data-command=result]').focus()
      else if(!next.active)dialog.querySelector('[data-command=auto]').focus()
      else if(next.started)dialog.querySelector('[data-command=step]').focus({preventScroll:true})
    }
    render()
    dialog.showModal()
  }

  return {commandView, openCommand}
})()
