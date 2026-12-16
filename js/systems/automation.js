TwentyWar.systems.automation = (() => {
  'use strict'
  const {plan,recordPlan} = TwentyWar.systems.logistics

  const phases=['round','region']
  const modes=['off','on','paused']
  const actions=['heal','repair','equip']

  const scopeCache=new WeakMap()
  function scopes(config,job){
    const cache=scopeCache.get(config.cards)??new Map()
    if(cache.has(job))return cache.get(job)
    const groups=job==='heal'?{all:'人物与动物',people:'人物',animals:'动物'}:
      job==='repair'?{all:'全部载具'}:{all:'全部闲置装备'}
    for(const [id,card] of Object.entries(config.cards.items)){
      if(job==='heal'?['人物','动物'].includes(card.type):
        job==='repair'?card.type==='载具':config.cards.options.slots[card.type]){
        groups[id]=card.name
        for(const k of card.tags)groups['tag-'+k]='# '+(TwentyWar.data.abilities.tagLabels[k]??k)
      }
    }
    cache.set(job,Object.freeze(groups))
    scopeCache.set(config.cards,cache)
    return groups
  }

  function validRule(rule,config){
    return !!rule&&actions.includes(rule.job)&&phases.includes(rule.phase)&&typeof rule.enabled==='boolean'&&
      typeof rule.fieldOnly==='boolean'&&typeof rule.scope==='string'&&/^[a-zA-Z0-9_-]+$/.test(rule.scope)&&
      (!config||Object.hasOwn(scopes(config,rule.job),rule.scope))&&
      Number.isSafeInteger(rule.threshold)&&rule.threshold>0&&(rule.job==='equip'||rule.threshold<=100)
  }

  function validateAutomation(p,config){
    const state=p.logistics?.automation
    if(!state||!modes.includes(state.mode)||!Array.isArray(state.rules)||state.rules.some(r=>!validRule(r,config))||
      !Array.isArray(state.used)||state.used.some(id=>!Number.isSafeInteger(id)||id<=0||id>=p.nextId)||
      new Set(state.used).size!==state.used.length||p.logistics.log.some(x=>x.rule!==undefined&&
        (!validRule(x.rule,config)||x.job!==x.rule.job||!Number.isSafeInteger(x.priority)||x.priority<1)))throw Error('后勤规则无效')
  }

  function changeRules(p,command){
    if(p.result||p.challenge)throw Error('本回合编组已锁定')
    const state=p.logistics.automation
    const {op,index,rule}=command
    const list=state.rules
    if(op==='mode')state.mode=command.mode
    else if(op==='add')list.push(rule)
    else{
      if(!Number.isInteger(index)||!list[index])throw Error('后勤规则无效')
      if(op==='edit')list[index]=rule
      else if(op==='toggle')list[index].enabled=!list[index].enabled
      else if(op==='delete'){
        list.splice(index,1)
        if(!list.length)state.mode='off'
      }
      else{
        const to=index+(op==='up'?-1:op==='down'?1:0)
        if(to===index||!list[to])throw Error('后勤规则无效')
        list.splice(to,0,list.splice(index,1)[0])
      }
    }
    // army.apply validates the complete draft before publishing the edit.
  }

  function matches(rule,a,c){
    if(rule.fieldOnly&&c.reserve)return false
    if(rule.scope==='people')return a.person(c)
    if(rule.scope==='animals')return a.def(c).type==='动物'
    return rule.scope==='all'||c.cardId===rule.scope||a.def(c).tags.some(k=>'tag-'+k===rule.scope)
  }

  // Preview and automatic runs simulate the very same ordered transactions.
  function runRules(p,a,config,phase,preview=false){
    const state=p.logistics.automation
    if(p.challenge||p.result||(!preview&&state.mode!=='on'))return p
    const used=new Set(state.used)
    let draft=p
    for(const [index,rule] of state.rules.entries()){
      if(!rule.enabled||rule.phase!==phase)continue
      const filter=c=>matches(rule,a,c)&&c.hp*100<c.stats.hp*rule.threshold
      const gear=c=>rule.scope==='all'||rule.scope===c.cardId||a.def(c).tags.some(k=>'tag-'+k===rule.scope)
      const options=rule.job==='equip'?{gear,minStock:rule.threshold,fieldOnly:rule.fieldOnly}:{filter,used}
      const result=plan(draft,a,config,rule.job,{},options)
      const entry={...result.entry,rule:{...rule},priority:index+1}
      for(const row of entry.rows)if(row.restored)used.add(row.restored)
      draft=recordPlan(result.draft,entry,a)
    }
    if(draft===p)return p
    draft.logistics.automation={...state,used:[...used]}
    return draft
  }

  return {phases, modes, actions, scopes, validRule, validateAutomation, changeRules, runRules}
})()
