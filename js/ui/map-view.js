TwentyWar.ui.mapView = (() => {
  'use strict'
  const {commanders} = TwentyWar.systems.command
  const {localize,t} = TwentyWar.core.i18n
  const {challengeModes} = TwentyWar.systems.combat
  const {teamPanel,teamCommand} = TwentyWar.ui.deploymentView
  const {distribution} = TwentyWar.ui.challengeView
  function mapView(config,commit,a,history){
    let exploring=false
    const regions=config.regions
    const all=Object.values(regions)
    let source,focusPoint,scale=1,x=0,y=0
    return async function mount(host,p,developer=false,adjust,locate){
      if(locate){scale=3;focusPoint=regions[locate].point}
      host.className='atlas'
      const {labels,chronicle}=TwentyWar.ui.regionGuide.atlas()
      const stats=TwentyWar.systems.exploration.summarize(history(),config)
      const visits=id=>stats[id]?.battles??0
      const palette=['#e3dfcf','#c6dfd0','#91bca9','#538f80','#26594e']
      const band=n=>n===0?0:Math.min(palette.length-1,1+Math.floor(Math.log2(n)))
      const legend=palette.map((color,i)=>`<span><i style="background:${color}"></i>${['0','1','2–3','4–7','8+'][i]}</span>`).join('')
      const zoos=TwentyWar.systems.zoos
      const open=r=>zoos.open(p,r)
      const current=p.selectedRegionId
      const locked=!!p.challenge
      const modes=open(regions[current])&&!locked?challengeModes(p,config,a):[]
      const leaders=commanders(p,a)
      const cities=all.filter(r=>!r.source).map(r=>
        `<button data-city="${r.id}" ${open(r)&&!locked?'':'disabled'} class="${current===r.id?'active':''}">${r.name}${zoos.closed(p,r.id)?' · 重建中':''}</button>`).join('')
      host.innerHTML=`<div class="chart"><form class="locate"><input name="place" type="search" aria-label="搜索地区" placeholder="搜索省区或城市" list="places" required>
        <datalist id="places">${all.filter(open).map(r=>'<option value="'+t(r.name)+'"></option>').join('')}</datalist>
        <button ${locked?'disabled':''}>选区并定位</button></form><div class="sheet">载入底图…</div>
        <div class="tools"><button aria-label="放大">＋</button><button aria-label="缩小">－</button><button>复位</button></div></div>
        <aside><div class="survey" translate="no">
          <label><input type="checkbox" data-survey ${exploring?'checked':''}> ${chronicle.frequency} · ${Object.keys(stats).length} / ${all.filter(r=>r.selectable).length}</label>
          <div class="survey-key">${labels.battles} ${legend}</div>
        </div><h3>动物园区域</h3><nav aria-label="动物园区域">${cities}</nav>
        <small translate="no">${chronicle.rebuildText}${developer?' · '+Math.round(100*zoos.rate(p,config))+'%':''}</small><br>
        <small>区域情报　／　当前编组</small><h2>${regions[current]?.name??'尚未选区'}</h2>
        <section aria-live="polite"></section>
        ${locked?'':teamPanel(p,a,true)}
        <form class="sortie">
          ${locked?'<small>已恢复原存档中的虎群。</small><button type="submit">开始战斗</button><button type="button" data-cancel>撤销原备战</button>':`
          <label>挑战模式<select name="mode">
            ${!modes.length?'<option value="skip">跳过</option>':''}
            ${(modes.length?modes:config.combat.difficulty.modes).map(m=>`<option value="${m.id}" ${m.count?'':'disabled'}>${m.name}${m.count?' · '+m.count+' 只':''}</option>`).join('')}
            ${modes.length?'<option value="skip">跳过</option>':''}
          </select></label>
          <label>战斗方式<select name="combatMode" ${!modes.length?'disabled':''}>
            <option value="auto">自动战斗</option><option value="manual" ${leaders?'':'disabled'}>微操出兵</option>
          </select></label>
          <small>指挥官 ${leaders} · ${leaders?'开局后复核资格':'微操需要可行动的指挥官'}</small>
          <small>${!current?'选区后可挑战。':!modes.length?'当前没有可攻击的单位。':'按当前兵力估算，结束后自动保存。'} 跳过会正常结算本回合。</small>
          <button type="submit">${modes.length?'开始战斗':'跳过本回合'}</button>`}
        </form>
        <p>圆点为城市示意位置。澳门暂无可用场地。</p>
        <small>点击选区 · 拖动平移 · 滚轮缩放<br>切换区域会自动保存。</small></aside>`
      localize(host)
      const sheet=host.querySelector('.sheet')
      host.onsubmit=e=>{
        e.preventDefault()
        if(e.target.elements.place){
          if(locked)return
          const input=e.target.elements.place
          const normalize=name=>name.trim().toLowerCase().replaceAll('’',"'")
          const term=normalize(input.value)
          const labels=r=>[r.name,normalize(t(r.name))]
          const found=all.filter(r=>open(r)&&labels(r).some(label=>label.includes(term)))
          const region=found.find(r=>labels(r).includes(term))??(found.length===1?found[0]:null)
          if(!region){
            input.setCustomValidity(t(found.length?'请补全地区名称':'没有匹配的开放地区'))
            input.reportValidity()
            return
          }
          scale=3
          focusPoint=region.point
          return commit('region',region.id)
        }
        if(locked)return commit('fight')
        const mode=e.target.elements.mode.value
        if(mode==='skip')return commit('skip')
        if(modes.some(m=>m.id===mode))commit('fight',mode,leaders>0&&e.target.elements.combatMode?.value==='manual')
      }
      host.oninput=e=>{if(e.target.name==='place')e.target.setCustomValidity('')}
      host.onchange=e=>{
        if(e.target.name==='mode'||e.target.name==='combatMode'){
          const {mode,combatMode}=e.target.form.elements
          combatMode.disabled=mode.value==='skip'
          host.querySelector('[type=submit]').textContent=t(combatMode.disabled?'跳过本回合':combatMode.value==='manual'?'安排出兵顺序':'开始战斗')
        }
      }
      if(locked)host.querySelector('[data-cancel]').onclick=()=>commit('cancel')
      const info=host.querySelector('section')
      function describe(id){
        const r=regions[id]
        if(!r){info.textContent=t('请选择省区或城市。');return}
        if(!r.selectable){info.textContent=t('澳门 · 本地区暂无可用的打虎场地。');return}
        const tally=exploring?' · '+labels.battles+' '+visits(id):''
        if(zoos.closed(p,id)){info.textContent=t(r.name+' · 重建中')+tally;return}
        const zone=r.battleEnvironment==='zoo'?'动物园':'野外'
        info.innerHTML=`<b>${r.name}</b> · ${zone}${tally}
          ${developer&&r.detentionRate?'<br>每人开局监禁基础概率 '+r.detentionRate*100+'%':''}
          ${developer?'<br><small>区域系数 ×'+r.scoreCoefficient.toFixed(2)+'<br>'+distribution(r,config)+'</small>':''}`
        localize(info)
        const description=document.createElement('p')
        description.setAttribute('translate','no')
        info.append(description)
        TwentyWar.ui.regionGuide.describe(description,r,true)
      }
      function paintLayer(){
        host.classList.toggle('surveying',exploring)
        for(const el of host.querySelectorAll('[data-area],[data-city]')){
          const id=el.dataset.area??el.dataset.city
          if(!regions[id]?.selectable)continue
          el.style.setProperty('--visited',palette[band(visits(id))])
          if(el.dataset.city)el.dataset.visits=visits(id)
        }
      }
      const toggle=host.querySelector('[data-survey]')
      toggle.onchange=()=>{exploring=toggle.checked;paintLayer();describe(current)}
      describe(current)
      host.querySelectorAll('[data-city]').forEach(button=>{
        button.onclick=()=>commit('region',button.dataset.city)
        button.onpointerenter=()=>describe(button.dataset.city)
        button.onpointerleave=()=>describe(current)
      })
      // Keep map controls separate from the market's delegated actions.
      host.onclick=e=>{
        e.stopPropagation()
        if(!locked)teamCommand(e,host,p,commit,adjust)
      }
      try{
        source=TwentyWar.data.map
        sheet.innerHTML=source
        const svg=sheet.querySelector('svg')
        localize(svg.querySelector('.placeNames'))
        localize(svg.querySelector('.pins'))
        const {width:w,height:h}=svg.viewBox.baseVal
        if(focusPoint){
          x=focusPoint[0]-w/(2*scale)
          y=focusPoint[1]-h/(2*scale)
          focusPoint=null
        }
        const clamp=(n,max)=>Math.max(0,Math.min(n,max))
        function paint(){
          x=clamp(x,w-w/scale)
          y=clamp(y,h-h/scale)
          svg.setAttribute('viewBox',[x,y,w/scale,h/scale].join(' '))
        }
        function zoom(factor,u=.5,v=.5){
          const before=scale
          scale=Math.max(1,Math.min(10,scale*factor))
          x+=w*u*(1/before-1/scale)
          y+=h*v*(1/before-1/scale)
          paint()
        }
        paint()
        const [plus,minus,reset]=host.querySelectorAll('.tools button')
        plus.onclick=()=>zoom(1.5)
        minus.onclick=()=>zoom(1/1.5)
        reset.onclick=()=>zoom(0)
        svg.addEventListener('wheel',e=>{
          e.preventDefault()
          const box=svg.getBoundingClientRect()
          zoom(e.deltaY<0?1.25:.8,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
        },{passive:false})
        for(const shape of svg.querySelectorAll('[data-area]')){
          const id=shape.dataset.area
          const r=regions[id]
          shape.setAttribute('aria-label',t(r.name))
          if(!open(r)){
            shape.classList.add('closed')
            shape.setAttribute('aria-disabled','true')
            if(zoos.closed(p,id)){
              const label=t(r.name+' · 重建中')
              shape.setAttribute('aria-label',label)
              shape.querySelector('title').textContent=label
              shape.onpointerenter=()=>describe(id)
              shape.onpointerleave=()=>describe(current)
            }
            continue
          }
          if(id===current)shape.classList.add('chosen')
          shape.onpointerenter=()=>describe(id)
          shape.onpointerleave=()=>describe(current)
        }
        paintLayer()
        let drag
        svg.onpointerdown=e=>{
          if(e.button!==0||drag)return
          drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x,y,area:e.target.closest('[data-area]')?.dataset.area}
          svg.setPointerCapture(e.pointerId)
        }
        svg.onpointermove=e=>{
          if(drag?.id!==e.pointerId)return
          const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY
          if(!drag.moved&&Math.hypot(dx,dy)<5)return
          drag.moved=true
          const ratio=w/svg.getBoundingClientRect().width/scale
          x=drag.x-dx*ratio
          y=drag.y-dy*ratio
          paint()
        }
        svg.onlostpointercapture=svg.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
        svg.onpointerup=e=>{
          if(drag?.id!==e.pointerId)return
          const {area,moved}=drag
          drag=null
          if(!locked&&!moved&&open(regions[area]))commit('region',area)
        }
      }catch{
        sheet.textContent=t('底图加载失败，请使用上方选区列表或重新运行。')
      }
    }
  }

  return {mapView}
})()
