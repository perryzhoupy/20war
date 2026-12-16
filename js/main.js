(() => {
  'use strict'
  const {openCommand} = TwentyWar.ui.commandView
  const {executePlan} = TwentyWar.systems.logistics
  const {languagePicker,loadLanguages,localize,t,format} = TwentyWar.core.i18n
  const {archive} = TwentyWar.core.records
  const {menuView} = TwentyWar.ui.menu
  const {random} = TwentyWar.core.gameState
  const {challengeModes,skipRound,fight,startBattle,nextRound,validateResult} = TwentyWar.systems.combat
  const {prepare,cancelPreparation,validateChallenge} = TwentyWar.systems.challenge
  const {army} = TwentyWar.systems.army
  const {dashboard} = TwentyWar.ui.dashboard
  const {loadConfig} = TwentyWar.core.config
  const {newGame} = TwentyWar.core.gameState
  const {decode,saves} = TwentyWar.core.saveManager
  const el=id=>document.getElementById(id)
  const report=text=>el('message').textContent=t(text)
  async function run(fn){
    try{await fn()}catch(error){report('操作失败 · '+error.message)}
  }
  run(()=>{
    const dict=loadLanguages(),config=loadConfig()
    let state
    languagePicker(dict,localStorage,document,globalThis.navigator,()=>{
      if(state)draw(state.playerState,state.settings.developer)
      report('已切换语言')
    })
    const rules=army(config)
    const validate=p=>{rules.validate(p);validateChallenge(p,config,rules);validateResult(p,config)}
    const store=saves(localStorage,validate)
    const draw=dashboard(config,rules,()=>state.roundHistory,(...args)=>run(()=>{
      if(args[0]==='skip')return commit(skipRound(state,config),'已跳过战斗 · 新回合已结算')
      if(args[0]==='fight'){
        const mode=state.playerState.challenge?null:challengeModes(state.playerState,config,rules).find(m=>m.id===args[1])
        const ready=state.playerState.challenge?state:prepare(state,config,rules,mode?.count)
        if(args[2]&&mode){
          return openCommand(startBattle(ready,config,rules,random,true),result=>commit(result,'战斗结束 · 已自动保存'))
        }
        return commit(fight(ready,config,rules),'战斗结束 · 已自动保存')
      }
      if(args[0]==='advance')return commit(nextRound(state,config),'新回合已结算 · 请查看财政与事件并重新选区')
      if(args[0]==='cancel')return commit(cancelPreparation(state),'已撤销备战并恢复随机种子')
      if(args[0]==='logistics')return commit({...state,playerState:executePlan(state.playerState,rules,config,args[1])},'后勤操作已记录')
      const cursor={rngSeed:state.rngSeed}
      const playerState=rules.apply(state.playerState,args[0],args[1],args[2],()=>random(cursor),state.settings.developer)
      commit({...state,...cursor,playerState},args[0]==='rules'?'后勤规则已保存':'操作成功 · 已自动保存')
    }))
    const panel=el('panel')
    function openMenu(tab='主页',value){
      if(!state)throw Error('请先导入有效存档或新建游戏')
      el('menuContent').innerHTML=menuView(state,config,tab,localStorage,value)
      localize(el('menuContent'))
      if(!panel.open)panel.showModal()
    }
    function show(next,msg){
      const changed=state&&state.gameId!==next.gameId
      const betrayal=changed||state?.playerState.currentRound!==next.playerState.currentRound
        ?TwentyWar.ui.financeView.betrayalNotice(next.playerState,config):''
      const count=state&&!changed?next.playerState.logistics.log.slice(state.playerState.logistics.log.length).filter(e=>e.rule).length:0
      state=next
      el('rank').textContent=state.cheated?'作弊存档 · 不计排名':'本地排行'
      draw(state.playerState,state.settings.developer,changed?'总览':null)
      el('params').hidden=!state.settings.developer
      el('params').textContent=JSON.stringify({seed:state.rngSeed,...config},null,2)
      report((betrayal?betrayal+'　':'')+msg+(count?' · 已检查规则 '+count:''))
    }
    const commit=(next,msg)=>show(store.write(next),msg)
    let resetTerminal
    const settings=TwentyWar.data.console
    if(settings?.console===true){
      const script=document.createElement('script')
      script.src='./console/console.js'
      script.onload=()=>run(async()=>{
        resetTerminal=await window.startTelegraph({config,rules,validate,read:()=>state,commit},settings)
      })
      script.onerror=()=>report('控制台加载失败')
      document.head.append(script)
    }
    function replace(next,msg){
      resetTerminal?.()
      if(state&&state.gameId!==next.gameId)archive(localStorage,state)
      commit(next,msg)
    }
    const bind=(id,fn)=>el(id).onclick=()=>run(fn)
    const more=el('more')
    more.onclick=e=>{if(e.target.tagName==='BUTTON')more.open=false}
    more.onfocusout=e=>{if(!more.contains(e.relatedTarget))more.open=false}
    more.onkeydown=e=>{if(e.key==='Escape'){more.open=false;more.querySelector('summary').focus()}}
    bind('menu',()=>openMenu())
    bind('history',()=>openMenu('历史'))
    bind('rank',()=>openMenu('排行'))
    bind('closeMenu',()=>panel.close())
    panel.onclick=e=>run(()=>{
      const op=e.target.dataset.menu
      if(!op)return
      if(['主页','历史','排行','规则','设置'].includes(op))return openMenu(op)
      if(op==='命名'){
        const title=el('gameTitle').value.trim()
        commit({...state,settings:{...state.settings,title}},'战局名称已保存')
        return openMenu()
      }
      panel.close()
      if(op==='图鉴')draw(state.playerState,state.settings.developer,'图鉴')
      const id={'调试':'debug','新局':'fresh','导出':'download','导入':'upload'}[op]
      if(id)el(id).click()
    })
    panel.onchange=e=>run(()=>{
      if(e.target.id==='roundPicker')openMenu('历史',Number(e.target.value))
      if(e.target.id==='rankPicker'){
        commit({...state,settings:{...state.settings,sortBy:e.target.value}},'已保存排名方式')
        openMenu('排行')
      }
    })
    bind('fresh',()=>{if(confirm(t('重新开始？本地榜单保留成绩，当前进度会被覆盖。')))replace(newGame(config),'新游戏已保存')})
    bind('resume',()=>{resetTerminal?.();show(store.read()??newGame(config),'已读取进度')})
    bind('save',()=>commit(state,'已保存'))
    bind('debug',()=>commit({...state,settings:{...state.settings,developer:!state.settings.developer}},'开发模式已切换'))
    bind('download',()=>{
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
      link.download='twenty-war-R'+state.playerState.currentRound+'-'+Date.now()+'.json'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    })
    bind('upload',()=>el('file').click())
    el('file').onchange=()=>run(async()=>{
      const file=el('file').files[0]
      el('file').value=''
      if(!file)return
      const next=decode(await file.text(),validate)
      const p=next.playerState
      if(confirm(format('导入第 {0} 回合、击杀 {1}、得分 {2} 的存档？当前进度会被覆盖。',p.currentRound,p.rawTigerKills,p.weightedScore)))replace(next,'导入成功')
    })
    const previous=store.read()
    show(previous??store.write(newGame(config)),previous?'已继续上次进度':'新游戏已自动保存')
    if(!previous)openMenu()
  })
})()
