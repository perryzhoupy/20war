window.telegraphCommands.push(({add,config,rules,unit})=>{
  const list=items=>Object.entries(items).map(([id,d])=>id+'  '+d.name).join('\n')
  add('cards','卡牌',false,()=>list(rules.items))
  add('regions','地区',false,()=>list(config.regions))
  add('inspect #编号','查看',false,({playerState:p},id)=>JSON.stringify(unit(p,id),null,2),
    p=>p.cards.map(c=>'#'+rules.code(c)))
  add('stats','统计',false,({playerState:p,cheated,rngSeed})=>[
    '回合 '+p.currentRound+' · 地区 '+(config.regions[p.selectedRegionId]?.name??'—'),
    '现金 '+p.cash+' · 黄金 '+p.gold.quantity+' · 卡牌 '+p.cards.length,
    '击杀 '+p.rawTigerKills+' · 得分 '+p.weightedScore,
    '种子 '+rngSeed+' · '+(cheated?'作弊存档':'普通存档')
  ].join('\n'))
})
