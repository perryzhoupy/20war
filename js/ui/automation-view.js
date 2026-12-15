TwentyWar.ui.automationView = (() => {
  'use strict'
  const {actions,phases,runRules,scopes,validRule} = TwentyWar.systems.automation
  const {localize,t} = TwentyWar.core.i18n

  const when={region:'选区后',round:'新回合开始时'}
  const jobs={heal:'治疗',repair:'维修',equip:'分配装备'}
  const mode={off:'已禁用',on:'运行中',paused:'已暂停'}
  const metric={heal:'生命比例低于',repair:'耐久比例低于',equip:'闲置数量至少'}
  const option=(id,label,value)=>`<option value="${id}" ${id===value?'selected':''}>${label}</option>`
  const button=(op,label,disabled=false)=>`<button type="button" data-rule="${op}" ${disabled?'disabled':''}>${label}</button>`

  function ruleText(r,config){
    const scope=scopes(config,r.job)[r.scope]
    return `${when[r.phase]} · 如果 ${scope} ${metric[r.job]} ${r.threshold}${r.job==='equip'?'':'%'} → ${jobs[r.job]} · ${r.fieldOnly?'仅出战编组':'包括留守'}`
  }

  function automationPanel(p,config,open){
    const state=p.logistics.automation
    const rows=state.rules.map((r,i)=>`<li data-index="${i}" class="${r.enabled?'':'muted'}">
      <b>${i+1}</b><span>${ruleText(r,config)}</span>
      <nav>${button('toggle',r.enabled?'停用':'启用')}${button('up','上移',!i)}${button('down','下移',i===state.rules.length-1)}
      ${button('edit','编辑')}${button('delete','删除')}</nav></li>`).join('')
    return `<details class="automation" ${open?'open':''}>
      <summary>条件后勤 · ${mode[state.mode]} · ${state.rules.filter(r=>r.enabled).length} / ${state.rules.length}</summary>
      <div class="line"><nav>
        ${state.mode!=='on'?button('on',state.mode==='paused'?'恢复运行':'启用规则',!state.rules.length):button('paused','暂停本回合')}
        ${state.mode!=='off'?button('off','禁用规则'):''}</nav>${button('add','新增规则')}</div>
      <small>从上到下执行，优先使用辅助次数和库存。每个目标每回合最多自动恢复一次。选区时先部署再执行规则。</small>
      <ol>${rows||'<li>暂无规则。新增后需启用规则。</li>'}</ol>
      <div class="editor"></div>
      <nav>${phases.map(id=>button(id,'试运行 · '+when[id],!state.rules.length)).join('')}</nav>
      <small>试运行使用当前队伍和资源，不推进回合，不写入存档。执行结果见一键后勤中的后勤日志。</small>
      <div class="simulation" aria-live="polite"></div>
    </details>`
  }

  function bindAutomation(root,p,a,config,commit,report){
    const host=root.querySelector('.automation')
    if(!host?.querySelector)return
    const editor=host.querySelector('.editor')
    const simulation=host.querySelector('.simulation')
    const state=p.logistics.automation
    const defaults=config.logistics.ruleDefaults
    function edit(index){
      const initial=state.rules[index]??defaults
      editor.innerHTML=`<form><nav>
        <label>执行时点 <select name="phase">${phases.map(k=>option(k,when[k],initial.phase)).join('')}</select></label>
        <label>执行操作 <select name="job">${actions.map(k=>option(k,jobs[k],initial.job)).join('')}</select></label></nav>
        <div class="condition"></div>
        <nav><label><input type="checkbox" name="fieldOnly" ${initial.fieldOnly?'checked':''}> 仅出战编组</label>
        <label><input type="checkbox" name="enabled" ${initial.enabled?'checked':''}> 启用此条</label>
        <button type="submit" class="active">保存规则</button>${button('cancel','取消')}</nav></form>`
      const form=editor.querySelector('form'),fields=form.elements
      function condition(){
        const job=fields.job.value
        const area=form.querySelector('.condition')
        const current=job===initial.job?initial:null
        area.innerHTML=`<nav><label>如果 <select name="scope">${Object.entries(scopes(config,job)).map(([id,name])=>option(id,name,current?.scope??defaults.scope)).join('')}</select></label>
          <label>${metric[job]} <input name="threshold" type="number" required min="1" ${job==='equip'?'':'max="100"'} step="1" value="${current?.threshold??defaults.thresholds[job]}">${job==='equip'?'':'%'}</label></nav>`
        localize(area)
      }
      fields.job.onchange=condition
      condition()
      localize(editor)
      form.onsubmit=e=>{
        e.preventDefault()
        const rule={phase:fields.phase.value,job:fields.job.value,threshold:fields.threshold.valueAsNumber,
          fieldOnly:fields.fieldOnly.checked,enabled:fields.enabled.checked,scope:fields.scope.value}
        if(!validRule(rule,config)){simulation.textContent=t('后勤规则无效');return}
        commit('rules',{op:index===undefined?'add':'edit',index,rule})
      }
      fields.phase.focus()
    }
    host.onchange=e=>e.stopPropagation()
    host.onclick=e=>{
      e.stopPropagation()
      const op=e.target.dataset.rule
      if(!op)return
      const index=e.target.closest('li')?.dataset.index
      const i=index===undefined?undefined:Number(index)
      simulation.innerHTML=''
      if(phases.includes(op)&&editor.querySelector('form')){simulation.textContent=t('请先保存或取消编辑');return}
      if(op==='cancel'){editor.innerHTML='';return}
      if(op==='edit'||op==='add')return edit(i)
      if(phases.includes(op)){
        try{
          const draft=runRules(p,a,config,op,true)
          const entries=draft.logistics.log.slice(p.logistics.log.length)
          simulation.innerHTML=entries.map(entry=>report(entry,true,config)).join('')||'此时点没有启用的规则'
          localize(simulation)
        }catch(error){simulation.textContent=t(error.message)}
        return
      }
      if(op==='delete'&&!confirm(t('删除这条规则？')))return
      if(['off','paused','on'].includes(op))return commit('rules',{op:'mode',mode:op})
      commit('rules',{op,index:i})
    }
  }

  return {ruleText, automationPanel, bindAutomation}
})()
