TwentyWar.ui.rosterControls = (() => {
  'use strict'
  const {localize,t,format} = TwentyWar.core.i18n
  const {available} = TwentyWar.systems.challenge
  const {unit} = TwentyWar.systems.deployment
  const {teamPanel,teamCommand,deploymentState} = TwentyWar.ui.deploymentView
  const {doseState,money} = TwentyWar.systems.economy

  function rosterControls(config,a){
    const {items,def,person,owner,allowed}=a
    const slots=config.cards.options.slots
    const picked=new Set()
    let category='',kind='',status='',previous
    const statuses={
      '出战':(c,p)=>deploymentState(p,a,c)==='出战',
      '留守':(c,p)=>deploymentState(p,a,c)==='留守',
      '不可出战':(c,p)=>['不可出战','待乘员'].includes(deploymentState(p,a,c)),
      '徒步':c=>person(c)&&!c.vehicleId,
      '已上车':c=>!!c.vehicleId,
      '已装备或安装':(c,p)=>!!owner(p,c),
      '闲置装备':(c,p)=>(slots[def(c).type]||def(c).extra)&&!owner(p,c),
      '受伤或受损':c=>['injured','damaged'].includes(c.condition),
      '不可用':(c,p)=>!allowed(p,c)||!available(p,c)
    }
    const types=[...new Set(Object.values(items).map(item=>item.type))]
    const matches=c=>!category||def(c).type===category
    const option=(key,text,current,disabled=false)=>
      `<option value="${key}" ${current===key?'selected':''} ${disabled?'disabled':''}>${text}</option>`
    const action=(op,label,disabled=false)=>`<button data-op="bulk" data-id="${op}" ${disabled?'disabled':''}>${label}</button>`

    function view(p,active){
      if(previous!==p||!active)picked.clear()
      previous=p
      const inKind=c=>!kind||kind===c.cardId||kind.startsWith('tag-')&&def(c).tags.includes(kind.slice(4))
      if(kind&&!p.cards.some(inKind))kind=''
      const visible=p.cards.filter(c=>matches(c)&&inKind(c)&&(!status||statuses[status](c,p)))
      const selected=()=>visible.filter(c=>picked.has(c.instanceId))
      const name=a.name
      const total=cards=>money(cards.reduce((sum,c)=>sum+a.sale(p,c),0))
      function controls(){
        const cards=selected()
        const n=cards.length
        const head=`<div class="line"><b aria-live="polite">显示 ${visible.length} / ${p.cards.length}　已选 ${n}</b><nav>
          ${action('all','全选当前',!visible.length||n===visible.length)}${action('clear','清空选择',!n)}</nav></div>`
        if(!n)return head
        let commands=cards.every(x=>unit(a,x))?action('deploy','批量出战')+action('reserve','批量留守'):''
        if(cards.every(person)){
          if(cards.every(c=>!c.vehicleId&&allowed(p,c)&&available(p,c))){
            let hasRide=false
            const rides=p.cards.filter(x=>def(x).seats&&available(p,x)).map(x=>{
              const baseline=a.seats(p,x)-a.crew(p,x).length
              const free=baseline+(def(x).over??0)
              if(free>=n)hasRide=true
              return option(x.instanceId,name(x)+' · 余 '+free+' 座'+(free>=n&&baseline<n?'（将超载）':''),null,free<n)
            })
            if(rides.length)commands+='<select id="bulkRide" aria-label="批量上车目标">'+rides.join('')+'</select>'+action('board','批量上车',!hasRide)
          }
          if(cards.every(x=>x.vehicleId))commands+=action('leave','批量下车')
          if(cards.some(x=>x.equipmentIds.length))commands+=action('strip','卸下全部装备')
          let hasGear=false
          const gear=Object.entries(items).filter(([,d])=>slots[d.type]).map(([id,d])=>{
            const stock=p.cards.filter(x=>x.cardId===id&&!owner(p,x)).length
            const fits=cards.every(c=>allowed(p,c)&&c.equipmentIds.filter(ref=>def(a.get(p,ref)).type===d.type).length<a.slots(c)[d.type])
            if(fits&&stock>=n)hasGear=true
            return stock?option(id,d.name+' × '+stock+(!fits?'（槽位或区域受限）':stock<n?'（不足）':''),null,!fits||stock<n):''
          }).filter(Boolean)
          if(gear.length)commands+='<select id="bulkGear" aria-label="批量分配装备">'+gear.join('')+'</select>'+action('issue','每人装备一件',!hasGear)
          commands+=action('dismiss','批量解雇')
        }else if(cards.every(c=>!person(c))){
          if(cards.every(c=>owner(p,c)))commands+=action('detach','批量卸下')
          const blocked=cards.some(c=>def(c).economy.sellable===false||def(c).abilities.consumable&&doseState(p,c,config).stage!=='fresh')
          commands+=action('sell',blocked?'含禁售卡牌':'批量出售 +¥'+total(cards),blocked)
        }else if(!commands)commands='<small>请选择人物、动物或载具调整出战队伍。</small>'
        return head+'<nav class="commands">'+commands+'</nav>'
      }
      function toolbar(){
        const categories=['',...types].map(type=>{
          const count=p.cards.filter(x=>!type||def(x).type===type).length
          return `<button data-op="category" data-id="${type}" aria-pressed="${category===type}" class="${category===type?'active':''}">${type||'全部'} ${count}</button>`
        }).join('')
        const tags=[...new Set(p.cards.filter(matches).flatMap(c=>def(c).tags))]
          .map(k=>option('tag-'+k,'# '+t(TwentyWar.data.abilities.tagLabels[k]??k),kind)).join('')
        const kinds=Object.entries(items).map(([id,d])=>{
          const count=p.cards.filter(x=>x.cardId===id).length
          return count&&(!category||d.type===category)?option(id,d.name+' × '+count,kind):''
        }).join('')
        return teamPanel(p,a)+`<nav class="categories">${categories}</nav><nav class="narrow">
          <label>卡牌 <select data-op="kind">${option('','全部卡牌',kind)}${kinds}${tags}</select></label>
          <label>状态 <select data-op="status">${option('','全部状态',status)}${Object.keys(statuses).map(s=>option(s,s,status)).join('')}</select></label>
          <button data-op="resetRoster">重置筛选</button></nav>
          <div id="bulkBar">${controls()}</div>`
      }
      function checkbox(c){
        return `<label class="pick"><input type="checkbox" data-op="pick" data-id="${c.instanceId}" aria-label="选择 ${name(c)}" ${picked.has(c.instanceId)?'checked':''}> 选择</label>`
      }
      function handle(event,root,redraw,commit){
        const input=event.target
        if(teamCommand(event,root,p,commit))return true
        const {op,id}=input.dataset
        if(op==='deploy'||op==='reserve'){
          commit('deployment',{op,ids:[+id]})
          return true
        }
        if(op==='pick'){
          if(!visible.some(c=>c.instanceId===+id))return true
          if(input.checked)picked.add(+id)
          else picked.delete(+id)
          const bar=root.querySelector('#bulkBar')
          bar.innerHTML=controls()
          localize(bar)
          return true
        }
        if(op==='bulk'){
          if(id==='all'||id==='clear'){
            picked.clear()
            if(id==='all')visible.forEach(c=>picked.add(c.instanceId))
            redraw()
            return true
          }
          const cards=selected()
          if(!cards.length)return true
          const ids=cards.map(c=>c.instanceId)
          if(id==='deploy'||id==='reserve'){
            commit('deployment',{op:id,ids})
            return true
          }
          let target
          if(id==='board')target=Number(root.querySelector('#bulkRide').value)
          if(id==='issue')target=root.querySelector('#bulkGear').value
          const names=cards.map(name).join('、')
          if(id==='dismiss'&&!confirm(format('解雇 {0} 人？无返款，不产生转化额度。',ids.length)+'\n'+t(names)))return true
          if(id==='sell'&&!confirm(format('出售 {0} 张资产，合计 ¥{1}？关联装备会卸下，乘员会下车。',ids.length,total(cards))+'\n'+t(names)))return true
          commit('batch',{op:id,ids,target})
          return true
        }
        if(op==='category'){category=id;kind=''}
        else if(op==='kind')kind=input.value
        else if(op==='status')status=input.value
        else if(op==='resetRoster')category=kind=status=''
        else return false
        picked.clear()
        redraw()
        return true
      }
      return {visible,toolbar,checkbox,handle}
    }
    return view
  }

  return {rosterControls}
})()
