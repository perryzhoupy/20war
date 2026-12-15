TwentyWar.ui.dashboard = (() => {
  'use strict'
  const {automationPanel} = TwentyWar.ui.automationView
  const {logisticsPanel,bindLogistics} = TwentyWar.ui.logisticsView
  const {overviewView} = TwentyWar.ui.overview
  const {tigerArt} = TwentyWar.ui.duelArt
  const {cardArt} = TwentyWar.ui.cardArt
  const {localize,t,format} = TwentyWar.core.i18n
  const {rosterControls} = TwentyWar.ui.rosterControls
  const {deploymentState} = TwentyWar.ui.deploymentView
  const {money,doseState} = TwentyWar.systems.economy
  const {financeView,percent} = TwentyWar.ui.financeView
  const {resultView} = TwentyWar.ui.resultView
  const {available} = TwentyWar.systems.challenge
  const {mapView} = TwentyWar.ui.mapView
  function dashboard(config,a,commit){
    const map=mapView(config,commit,a)
    const rosterView=rosterControls(config,a)
    const root=document.getElementById('game')
    const overview=document.getElementById('overview')
    const {items,def,person,allowed,crew,owner,get,price,sale}=a
    let expanded=false,automationOpen=false
    let page='总览',filter='全部'
    const pages=['总览','采购市场','部队管理','合成工坊','卡牌图鉴','战略地图','财政与事件']
    const [home,marketPage,rosterPage,workshopPage,guidePage,mapPage,financePage]=pages
    const btn=(label,op,id='',active=false)=>`<button class="${active?'active':''}" data-op="${op}" data-id="${id}">${label}</button>`
    const name=a.name
    const recipe=obj=>Object.entries(obj).filter(([k])=>k!=='provisional').map(([k,n])=>items[k].name+' × '+n).join(' ＋ ')
    const selector=(list,op,c,label)=>list.length?`<label>${label} <select aria-label="${name(c)}${label}" data-op="${op}" data-id="${c.instanceId}"><option value="">选择对象</option>${list.map(x=>`<option value="${x.instanceId}">${name(x)}</option>`).join('')}</select></label>`:''
    return function draw(p,developer=false,openPage){
      const previousRules=root.querySelector('.automation')
      if(typeof previousRules?.open==='boolean')automationOpen=previousRules.open
      const previousPanel=root.querySelector('.logistics')
      if(typeof previousPanel?.open==='boolean')expanded=previousPanel.open
      if(openPage){page=openPage;filter='全部'}
      if(p.result)page='战斗结果'
      else if(p.challenge||page==='战斗结果')page=mapPage
      const selection=rosterView(p,page===rosterPage)
      const list=p.cards
      const people=list.filter(person)
      const count=id=>list.filter(x=>x.cardId===id).length
      const stat=(k,v)=>`<div>${k}<b>${v}</b></div>`
      overview.innerHTML=stat('战略回合',String(p.currentRound).padStart(2,'0'))+stat('现金余额','¥ '+p.cash)+
        stat(p.crisisRound?'高通胀':'通胀',percent(p.inflation))+stat('黄金市值','¥ '+money(p.gold.quantity*p.gold.unitPrice))+stat('累计击杀',p.rawTigerKills)+stat('加权得分',p.weightedScore)+stat('本回合预算','¥ '+config.economy.budget)+stat('部队人数',people.length)+stat('持有卡牌',list.length)+
        `<label>编组区域<select id="region" ${(p.challenge||p.result)?"disabled":""}><option value="">未选区域</option>${Object.entries(config.regions).map(([k,v])=>`<option value="${k}" ${p.selectedRegionId===k?'selected':''} ${TwentyWar.systems.zoos.open(p,v)?"":"disabled"}>${v.name}${TwentyWar.systems.zoos.closed(p,k)?' · 重建中':''}</option>`).join('')}</select></label>`
      overview.querySelector('select').onchange=e=>commit('region',e.target.value||null)
      const types=['全部',...new Set(Object.values(items).map(d=>d.type))]
      if(page===guidePage)types.push('老虎')
      function frame(id,body,serial='',editor=''){
        const d=items[id]
        const s=config.combat.profiles[d.profile??id]
        const bonus=config.combat.equipment[id]
        const preview=s?`基准 · 生命 ${s.hp}　攻 ${id==="dogcart"?config.combat.profiles.dog.attack*d.emptyPower:s.attack}　防 ${s.defense}　速 ${s.speed}`:bonus?(bonus.attack?"攻击 +"+bonus.attack:"防御 +"+bonus.defense):""
        const amount=price(p,id)
        return `<article><div class="line"><small>${d.type}　${serial}</small><em>${d.recipe?'材料 ¥'+amount.toFixed(2):'¥'+amount}</em></div>
          <h3 class="card-title">${cardArt(id)}${d.name}${editor}</h3>${d.seats?`<small>标准 ${d.seats} 人 · 超载 +${d.over??0}${d.min?' · 启动 ≥ '+d.min+' 人':''}</small>`:''}
          ${preview&&!serial?"<small>"+preview+"</small>":""}
          ${body}
          ${page===guidePage?'<small>持有 '+count(id)+(d.recipe?' · 拆解返还 '+recipe(d.returns):'')+'</small>':''}</article>`
      }
      function roster(c){
        const d=def(c),id=c.instanceId
        const parent=owner(p,c)
        const status=deploymentState(p,a,c)
        let info=status?`<div class="line"><b>${status}</b>${btn(c.reserve?'设为出战':'设为留守',c.reserve?'deploy':'reserve',id)}</div>`:''
        if(person(c)){
          info+=allowed(p,c)?'在编':'区域禁用'
          if(c.cardId==='mei')info+=a.support(p,c)?' · 辅助有效':' · 超编，无辅助'
          if(c.cardId==='young'&&p.conversions)info+=btn('转化 +¥'+price(p,c.cardId),'convert',id)
          if(c.vehicleId)info+=' · '+name(get(p,c.vehicleId))+btn('下车','leave',id)
          else if(allowed(p,c))info+=selector(list.filter(x=>def(x).seats&&available(p,x)),'board',c,'上车')
        }
        if(c.doseEffect)info+=c.doseEffect==='boost'?' · 本回合强化':' · 本回合副作用'
        if(d.seats){
          if(c.disabledUntilRound>=p.currentRound)info+='<b>'+format('故障停用至第 {0} 回合',c.disabledUntilRound)+'</b><br>'
          const passengers=crew(p,c),n=passengers.length,cap=a.seats(p,c)
          info+=`乘员 ${n}/${cap} ${n>cap?'⚠ 超载':!a.ready(p,c)?' · 未达启动人数':d.min&&available(p,c)?' · 可启动':''}<br>`+passengers.map(name).join('、')
          if(c.cardId==='horse'&&n)info+=' · 马匹攻击归零'
          if(d.returns?.provisional)info+=" · 拆解返还待定"
          if(d.recipe)info+=btn('拆解','split',id)
        }
        for(const ref of c.equipmentIds)info+='<div>'+name(get(p,ref))+btn('卸下','detach',ref)+'</div>'
        if(parent)info+='已装至 '+name(parent)+btn('卸下','detach',id)
        else if(config.cards.options.slots[d.type])info+=selector(people.filter(x=>allowed(p,x)),'equip',c,'装备给')||'暂无可用人物'
        else if(d.extra)info+=selector(list.filter(x=>def(x).attachment===c.cardId),'equip',c,'安装至')||'需要摩托车'
        if(d.attachment&&c.equipmentIds.length)info+=" · 侧兜事故风险增加"
        if(c.condition==='injured'||c.condition==='damaged')info+=' · '+(c.condition==='injured'?'受伤':'受损')
        if(c.hp!==null)info+='<div>生命 / 耐久 '+c.hp+' / '+c.stats.hp+'</div>'
        if(c.cardId==='mei'&&a.support(p,c)&&available(p,c)&&(c.supportUses??0)<config.combat.support.uses)
          info+=selector(list.filter(a.needsSupport),'heal',c,'治疗或维修')
        if(d.exempt)info+=' · 免折旧'
        let sellable=true
        if(c.cardId==="dose"){
          const life=doseState(p,c,config)
          sellable=life.stage==="fresh"
          info+=sellable?" · 保质期剩 "+life.left+" 回合":" · 禁售，失效前剩 "+life.left+" 回合，副作用 "+percent(life.risk)
          info+='<div>攻击 +'+config.economy.prototype.dose.attackBonus+'，副作用改为攻击 ×'+config.economy.prototype.dose.penalty+'</div>'
          info+=selector(people.filter(x=>available(p,x)&&allowed(p,x)&&!x.doseEffect),"dose",c,"本回合使用")
        }else if(!person(c)&&!d.exempt){
          info+="<div>折旧 ¥"+money(price(p,c.cardId)-sale(p,c))+"</div>"
        }
        const editor=status?`<span class="unit-code"># <input name="code" data-rename="${id}" value="${a.code(c)}"
          aria-label="${name(c)} 的编号" title="英文字母或数字，回车保存，Esc 取消" autocomplete="off" spellcheck="false"></span>`:''
        return frame(c.cardId,`<section>${info}</section>`+(sellable?btn(person(c)?'解雇 · ¥0':'出售 +¥'+sale(p,c),'sell',id):''),selection.checkbox(c)+(status?'':' #'+a.code(c)),editor)
      }
      let body='',note=''
      if(page===home){
        body=overviewView(p,config,a,btn)
      }else if(page===financePage){
        note='黄金独立于卡牌。可在此查看金价、交易记录和回合结算。'
        body=financeView(p,config,a)
      }else if(p.result){
        note="战后结算 · 进入下一回合时更新物价、黄金保管费和随机事件。"
        body=resultView(p,a,config)
      }else if(page===mapPage){
        // The interactive map is mounted after the navigation is rendered.
      }else if(page===rosterPage){
        note=`美龄 ${count('mei')} / 辅助名额 ${a.limit(p)}　代际转化额度 ${p.conversions}　从装备卡分配装备，从人物卡上车。`
        body=selection.visible.map(roster).join('')||(list.length?'<p>没有符合条件的卡牌，请调整筛选。</p>':'<p>暂无卡牌。请先到采购市场购买。</p>')
      }else{
        const workshop=page===workshopPage,market=page===marketPage
        note=workshop?'只使用未装备、未载人的材料。合成后到部队管理拆解。':market?'卡面右上为现价。人物解雇无补偿，旧资产的实际售价见部队管理。':'卡牌规则与基础属性。'
        for(const [id,d] of Object.entries(items)){
          if(workshop){
            if(!d.recipe)continue
            body+=frame(id,`<p>${recipe(d.recipe)}</p>拆解返还${d.returns.provisional?'（待定）':''}<br>${recipe(d.returns)}<p>空闲材料 ${a.materials(p,id).length} / ${a.required(id)}</p>`+btn('合成','craft',id))
          }else if((filter==='全部'||filter===d.type)&&(!market||!d.recipe)){
            body+=frame(id,`<p>${d.rule}</p>`+(d.recipe?recipe(d.recipe):`<small>初价 ¥${d.price} · ${d.type==='人物'?'解雇 ¥0':(d.exempt?'免折旧':'每轮折旧 '+percent(config.economy.prototype.depreciation[id]))+' · 可售 ¥'+sale(p,{cardId:id})}</small>`)+
              (market?`<div class="line"><span>持有 ${count(id)}</span>${btn('购买','buy',id)}</div>`:''))
          }
        }
        if(page===guidePage&&(filter==='全部'||filter==='老虎')){
          for(const [id,{name,baseStats:s,fluctuationRate}] of Object.entries(config.tigers.species)){
            body+=`<article><div class="line"><small>老虎</small></div>
              <h3 class="card-title">${tigerArt(id)}${name}</h3>
              <small>基准 · 生命 ${s.hp}　攻 ${s.attack}　防 ${s.defense}　速 ${s.speed}</small>
              <p>各项属性独立浮动 ±${percent(fluctuationRate)}</p></article>`
          }
        }
      }
      root.innerHTML='<nav class="tabs">'+((p.challenge||p.result)?[page]:pages).map(x=>btn(x,'page',x,x===page)).join('')+'</nav>'+
        (p.crisisRound&&page===marketPage?btn('金圆券危机 · 以物换钱','page',financePage):'')+
        (note?'<p>'+note+'</p>':'')+([marketPage,guidePage].includes(page)?'<nav>'+types.map(x=>btn(x,'filter',x,x===filter)).join('')+'</nav>':'')+
        (page===guidePage?'<label class="lookup">检索图鉴 <input type="search" name="lookup" placeholder="输入名称、类别或规则关键词"><span role="status" id="matches"></span></label>':'')+
        (page===rosterPage?automationPanel(p,config,automationOpen)+logisticsPanel(p,config,expanded)+selection.toolbar():'')+'<div class="grid">'+body+'</div>'
      if(page===rosterPage){
        bindLogistics(root,p,a,config,commit)
      }
      localize(overview)
      localize(root)
      if(page===mapPage)map(root.querySelector(".grid"),p,developer,()=>{page=rosterPage;draw(p,developer)})
      root.oninput=e=>{
        const input=e.target
        if(input.name==='lookup'){
          let n=0
          for(const card of root.querySelectorAll('article')){
            card.hidden=!card.textContent.toLowerCase().includes(input.value.trim().toLowerCase())
            if(!card.hidden)n++
          }
          root.querySelector('#matches').textContent=t(n?'找到 '+n+' 张':'没有匹配的卡牌')
          return
        }
        if(input.name!=='code')return
        const {selectionStart:start,selectionEnd:end}=input
        input.value=input.value.replace(/[a-z]/g,x=>x.toUpperCase())
        input.setSelectionRange(start,end)
      }
      root.onkeydown=e=>{
        const input=e.target
        if(input.name!=='code'||e.isComposing)return
        if(e.key==='Escape')input.value=input.defaultValue
        if(e.key==='Enter'||e.key==='Escape'){
          e.preventDefault()
          input.blur()
        }
      }
      root.onfocusout=e=>{
        const input=e.target
        if(input.name!=='code'||input.value===input.defaultValue)return
        const value=input.value
        input.value=input.defaultValue
        commit('rename',Number(input.dataset.rename),value)
      }
      root.onclick=e=>{
        if(e.target.tagName!=='BUTTON')return
        if(page===rosterPage&&selection.handle(e,root,()=>draw(p,developer),commit))return
        const {op,id}=e.target.dataset
        if(op==='advance'){page=financePage;return commit(op)}
        if(op==='goldBuy'||op==='goldSell')return commit(op,root.querySelector('#goldQty').valueAsNumber)
        if(op==='goldAll')return commit('goldSell',p.gold.quantity)
        if(op==='page'){page=id;filter='全部';draw(p,developer)}
        else if(op==='filter'){filter=id;draw(p,developer)}
        else{
          if(op==='sell'&&person(get(p,+id))&&!confirm(t('解雇该人物？不会返款或产生转化额度。')))return
          if(op==='split'&&!confirm(t('拆解返还 '+recipe(def(get(p,+id)).returns)+'？')))return
          commit(op,['buy','craft'].includes(op)?id:+id)
        }
      }
      root.onchange=e=>{
        if(page===rosterPage&&selection.handle(e,root,()=>draw(p,developer),commit))return
        if(!e.target.dataset.op)return
        const {op,id}=e.target.dataset
        const value=e.target.value
        e.target.value=''
        if(value)commit(op,+id,+value)
      }
    }
  }

  return {dashboard}
})()
