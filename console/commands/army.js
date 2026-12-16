window.telegraphCommands.push(({add,rules,check,unit,number})=>{
  const codes=p=>p.cards.map(c=>'#'+rules.code(c))
  add('give ID|all [数量]','发放',true,({playerState:p},id,count='1')=>{
    const n=number(count,1,1000,true)
    const ids=id==='all'?Object.keys(rules.items):[id]
    check(ids.length*n<=1000,'每次最多发放 1000 张')
    const used=new Set(p.eventHistory.filter(e=>e.action==='rename').map(e=>e.target))
    function make(key){
      const recipe=rules.items[key].recipe
      const parts=recipe?Object.entries(recipe).flatMap(([part,num])=>Array.from({length:num},()=>make(part))):null
      return rules.createCard(p,key,parts?{parts}:{},used)
    }
    for(const key of ids){
      check(Object.hasOwn(rules.items,key),'未知卡牌 ID')
      for(let i=0;i<n;i++)p.cards.push(make(key))
    }
    return '已发放 '+ids.length*n+' 张'
  },()=>['all',...Object.keys(rules.items)])
  add('heal #编号|all','恢复',true,({playerState:p},id)=>{
    const targets=id==='all'?p.cards:[unit(p,id)]
    let count=0
    for(const card of targets){
      if(!rules.def(card).combat?.baseStats)continue
      if(card.hp!==null)card.hp=card.stats.hp
      card.condition='healthy'
      delete card.injuredUntil
      card.disabledUntilRound=null
      count++
    }
    check(count,'没有可恢复单位')
    return '恢复 '+count+' 个单位'
  },p=>['all',...codes(p)])
  add('remove #编号','移除',true,({playerState:p},id)=>{
    const c=unit(p,id)
    rules.removeCard(p,c)
    return '移除 '+rules.name(c)
  },codes)
})
