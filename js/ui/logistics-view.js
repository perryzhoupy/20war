TwentyWar.ui.logisticsView = (() => {
  'use strict'
  const {bindAutomation,ruleText} = TwentyWar.ui.automationView
  const {plan} = TwentyWar.systems.logistics
  const {localize,t} = TwentyWar.core.i18n

  const labels={heal:'一键治疗',repair:'一键维修',equip:'一键装备',deploy:'仅部署一次',auto:'自动部署'}
  function report(entry,preview,config){
    const region=config.regions[entry.regionId]?.name
    const count=entry.rows.filter(r=>!r.reason).length
    const status=preview?'操作预览':'执行记录'
    const result=['deploy','auto'].includes(entry.job)?'出战':'成功'
    const rest=['deploy','auto'].includes(entry.job)?'留守':'跳过'
    const omitted=entry.rows.filter(r=>r.reason&&(r.actor||r.target)).length
    const rows=entry.rows.map(r=>`<li>${r.actor}${r.actor&&r.target?' → ':''}${r.target}
      ${r.reason?' · '+r.reason:r.amount?' +'+r.amount+' · 辅助次数 −1':''}</li>`).join('')
    const rule=entry.rule?`<div class="rule-note">优先级 ${entry.priority} · ${ruleText(entry.rule,config)}</div>`:''
    return `${rule}<b>第 ${entry.round} 回合 · ${labels[entry.job]}${region?' · '+region:''}</b>
      <small>${status} · 现金 ¥0 · ${result} ${count} · ${rest} ${omitted}</small><ol>${rows}</ol>`
  }

  function logisticsPanel(p,config,expanded){
    const {log}=p.logistics
    const policy=config.logistics
    const deploy=p.logistics.policy??policy.deployment
    const switches={keepMei:'辅助单位留守',allowTank:'允许防护载具',fillCrew:'自动补充乘员',preferHealthy:'优先健康人员',respectReserves:'保留原留守'}
    return `<details class="logistics" ${expanded?'open':''}><summary>一键后勤　／　${p.logistics.auto?'自动部署':'手动部署'}</summary>
      <small>全队操作不受筛选限制。治疗与维修共享辅助次数。仅使用闲置装备，不采购、不出售。</small>
      <nav><label>辅助顺序 <select name="priority"><option value="ratio">生命或耐久比例最低</option>
        <option value="missing" ${(p.logistics.support?.order??policy.supportOrder)==='missing'?'selected':''}>缺失值最高</option></select></label>
        <label>保留辅助单位 <input type="number" min="0" step="1" name="keep" value="${p.logistics.support?.keep??policy.reserveSupport}"></label></nav>
      <nav>${['heal','repair','equip'].map(id=>`<button data-plan="${id}">${labels[id]}</button>`).join('')}</nav>
      <fieldset><legend>部署策略</legend>
      <small>按全队重新编组，尽量保留原乘员，不超载。开启自动部署后，每次切换到新区时执行，可在开战前手动调整。</small>
      <nav><label>保留指挥官 <input name="keepLao" type="number" min="0" value="${deploy.keepLao}"></label>
      <label>出战人数上限 <input name="maxPeople" type="number" min="0" placeholder="不限" value="${deploy.maxPeople??''}"></label></nav>
      <nav>${Object.entries(switches).map(([key,label])=>`<label><input type="checkbox" name="${key}" ${deploy[key]?'checked':''}> ${label}</label>`).join('')}</nav>
      <nav>${p.logistics.auto?'':'<button data-plan="deploy">预览单次部署</button>'}<button data-plan="auto">预览自动部署</button>
      ${p.logistics.auto?'<button data-plan="stop">改为手动部署</button>':''}</nav></fieldset>
      <div class="draft" aria-live="polite"></div>
      <details><summary>后勤日志 · ${log.length}</summary>${log.slice().reverse().map(e=>report(e,false,config)).join('')||'暂无记录'}</details>
    </details>`
  }

  function bindLogistics(root,p,a,config,commit){
    bindAutomation(root,p,a,config,commit,report)
    const host=root.querySelector('.logistics')
    if(!host?.querySelector)return
    const output=host.querySelector('.draft')
    let request
    function clear(){request=null;output.innerHTML=''}
    host.oninput=clear
    host.onchange=e=>e.stopPropagation()
    host.onclick=e=>{
      e.stopPropagation()
      const key=e.target.dataset.plan
      if(!key)return
      if(key==='stop')return commit('manualDeployment')
      if(key==='cancel')return clear()
      if(key==='apply'){
        if(request)commit('logistics',request)
        return
      }
      clear()
      try{
        const field=name=>host.querySelector('[name='+name+']')
        const settings={}
        if(key==='auto'||key==='deploy'){
          const policy={keepLao:field('keepLao').valueAsNumber,maxPeople:field('maxPeople').value===''?null:field('maxPeople').valueAsNumber}
          for(const name of ['keepMei','allowTank','fillCrew','preferHealthy','respectReserves'])policy[name]=field(name).checked
          settings.policy=policy
        }else if(key!=='equip'){
          settings.order=field('priority').value
          settings.keep=field('keep').valueAsNumber
        }
        const {entry,version}=plan(p,a,config,key,settings)
        request={job:key,settings,entry,version}
        output.innerHTML=report(entry,true,config)+'<nav><button class="active" data-plan="apply">确认执行</button><button data-plan="cancel">取消</button></nav>'
        localize(output)
        output.scrollIntoView?.({block:'nearest'})
      }catch(error){output.textContent=t(error.message)}
    }
  }

  return {logisticsPanel, bindLogistics}
})()
