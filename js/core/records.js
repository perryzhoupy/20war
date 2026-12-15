TwentyWar.core.records = (() => {
  'use strict'
  const key='twenty-war-records'
  const valid=n=>Number.isFinite(n)&&n>=0

  function validateHistory(game){
    const {roundHistory,playerState:p}=game
    if(typeof game.gameId!=='string'||typeof game.createdAt!=='string'||
       (game.settings.sortBy!==undefined&&!['weightedScore','rawTigerKills'].includes(game.settings.sortBy))||
       (game.settings.title!==undefined&&typeof game.settings.title!=='string'))throw Error('存档名称或设置无效')
    let previous=0
    for(const h of roundHistory){
      if(!Number.isSafeInteger(h?.round)||h.round<=previous||h.round>p.currentRound||
        !Number.isSafeInteger(h.count)||!Number.isSafeInteger(h.kills)||h.kills<0||h.kills>h.count||!valid(h.score)||
        typeof h.outcome!=='string'||!Array.isArray(h.log)||!Array.isArray(h.units)||
        h.log.some(row=>!Array.isArray(row)||!valid(row[0])||typeof row[1]!=='string')||
        h.units.some(u=>typeof u?.name!=='string'||!valid(u.end)||!valid(u.start)))throw Error('回合历史损坏')
      previous=h.round
    }
  }

  function summary(game){
    const p=game.playerState
    return {id:game.gameId,customTitle:!!game.settings.title,title:game.settings.title||'战局 '+game.gameId.slice(0,8).toUpperCase(),
      rounds:game.roundHistory.length,rawTigerKills:p.rawTigerKills,weightedScore:p.weightedScore,
      date:game.createdAt.slice(0,10)}
  }

  function rankings(storage,game,sortBy){
    const saved=JSON.parse(storage.getItem(key)??'[]')
    if(!Array.isArray(saved)||saved.some(r=>typeof r?.id!=='string'||typeof r.title!=='string'||
      !valid(r.rounds)||!valid(r.rawTigerKills)||!valid(r.weightedScore)))throw Error('本地排行榜数据无效')
    const rows=saved.filter(r=>r.id!==game.gameId)
    if(game.roundHistory.length)rows.push(summary(game))
    return rows.sort((a,b)=>b[sortBy]-a[sortBy])
  }

  function archive(storage,game){
    if(game?.roundHistory.length)storage.setItem(key,JSON.stringify(rankings(storage,game,'weightedScore')))
  }

  return {validateHistory, summary, rankings, archive}
})()
