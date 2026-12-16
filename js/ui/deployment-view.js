TwentyWar.ui.deploymentView = (() => {
  'use strict'
  const {format,t} = TwentyWar.core.i18n
  const {deployed,unit} = TwentyWar.systems.deployment
  const {available} = TwentyWar.systems.challenge

  const escapeName=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

  function teamPanel(p,a,compact=false){
    const active=new Set(deployed(p,a).map(x=>x.instanceId))
    const summary=['人物','动物','载具'].map(type=>{
      const list=p.cards.filter(x=>a.def(x).type===type)
      return type+' '+list.filter(x=>active.has(x.instanceId)).length+'/'+list.length
    }).join('　')
    const presets=(p.presets??[]).map(({name,ids},i)=>{
      const missing=ids.filter(id=>!a.get(p,id)).length
      return `<span><button data-team="restore" data-index="${i}" translate="no" ${missing===ids.length?'disabled':''}>${escapeName(name)}${missing?' · '+t('缺')+' '+missing:''}</button>${compact?'':'<button data-team="delete" data-index="'+i+'" aria-label="删除第'+(i+1)+'个预设">×</button>'}</span>`
    }).join('')
    return `<div class="team"><div class="line"><b>本次出战</b>${p.logistics?.auto?'<small>自动部署 · 切换区域时执行</small>':''}<span>${summary}</span>
      ${compact?'<button data-team="adjust">调整出战队伍</button>':`<nav>
        <button data-team="deploy">全部出战</button><button data-team="reserve">全部留守</button>
        <button data-team="invert">反选出战</button><button data-op="page" data-id="战略地图">返回地图</button></nav>`}</div>
      ${compact?'':`<small>全队操作不受筛选限制。乘员与载具联动，装备随人。预设记录出战意向，暂不可用的单位恢复后自动归队。</small>
      <nav><input id="teamName" placeholder="预设名称，如蒙古远征队" aria-label="预设名称"><button data-team="save">保存当前编组</button></nav>`}
      ${presets?'<nav><small>套用预设</small>'+presets+'</nav>':''}</div>`
  }

  function teamCommand(e,host,p,commit,adjust){
    const {team:op,index}=e.target.dataset
    if(!op)return false
    if(op==='adjust'){adjust();return true}
    const name=op==='save'?host.querySelector('#teamName').value.trim():p.presets?.[index]?.name
    if(op==='save'&&p.presets?.some(x=>x.name===name)&&!confirm(format('覆盖预设「{0}」？',name)))return true
    if(op==='delete'&&!confirm(format('删除预设「{0}」？当前出战队伍不变。',name)))return true
    commit('deployment',{op,name})
    return true
  }

  function deploymentState(p,a,c){
    if(!unit(a,c))return ''
    if(c.reserve)return '留守'
    if(!available(p,c)||!a.allowed(p,c))return '不可出战'
    if(a.def(c).type==='载具'&&!a.def(c).abilities.independentCombat&&
      (!a.ready(p,c)||!a.crew(p,c).some(x=>available(p,x))))return '待乘员'
    return '出战'
  }

  return {teamPanel, teamCommand, deploymentState}
})()
