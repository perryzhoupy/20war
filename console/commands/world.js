window.telegraphCommands.push(({add,config,number,check,rules})=>{
  add('region ID','选区',true,(game,id)=>{
    game.playerState=rules.apply(game.playerState,'region',id)
  },p=>Object.keys(config.regions).filter(id=>TwentyWar.systems.zoos.open(p,config.regions[id])))
  add('seed 数字','种子',true,(game,n)=>{game.rngSeed=number(n,0,0xffffffff,true)})
  add('round 回合','回合',true,({playerState:p},n)=>{
    p.currentRound=number(n,p.currentRound,Number.MAX_SAFE_INTEGER-1,true)
    return '已调整回合编号，未补发预算或结算事件'
  })
  add('zoo rebuild all','动物园',true,({playerState:p},op,id)=>{
    check(op==='rebuild'&&id==='all','zoo rebuild all')
    check(p.closedZoos.length,'没有关闭的动物园')
    p.closedZoos=[]
  },()=>['rebuild all'])
  add('event ID','事件',true,(game,id)=>{
    const p=game.playerState
    const e=config.events.events.find(x=>x.id===id)
    check(e,'未知事件')
    let target
    if(e.crisis){
      check(!p.crisisRound,'危机已发生')
      p.crisisRound=p.currentRound
    }else{
      const choices=p.cards.filter(c=>e.effect==='remove'?rules.def(c).abilities.eventSusceptibility?.includes(id):
        rules.def(c).type===e.target&&!(c.disabledUntilRound>=p.currentRound))
      check(choices.length,'没有有效目标')
      target=choices[Math.floor(TwentyWar.core.gameState.random(game)*choices.length)]
      if(e.effect==='remove')rules.removeCard(p,target)
      else target.disabledUntilRound=p.currentRound+e.duration-1
    }
    const event={id,cardId:target?.cardId??null,target:target?.instanceId??null,code:target?.callSign??null,forced:true}
    const s=TwentyWar.ui.financeView.settlement(p)
    if(s)s.events.push(event)
    else p.eventHistory.push({action:'consoleEvent',round:p.currentRound,events:[event]})
    return TwentyWar.ui.financeView.eventLabel(event,config)
  },()=>config.events.events.map(e=>e.id))
})
