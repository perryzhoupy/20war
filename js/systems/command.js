TwentyWar.systems.command = (() => {
  'use strict'
  const {deployed} = TwentyWar.systems.deployment

  function extraReturns(speed,opponent){
    if(!Number.isFinite(speed)||!Number.isFinite(opponent)||speed<=0||opponent<=0)return 0
    const multiple=Math.floor(speed/opponent)
    return Number.isSafeInteger(multiple)?Math.max(0,multiple-1):0
  }

  // Map estimate. Opening detention and friendly fire are resolved before the final check.
  function commanders(p,a){
    const team=deployed(p,a)
    return team.filter(x=>a.def(x).abilities.command&&x.hp!==0&&!team.some(v=>a.def(v).abilities.crewCommandEnabled===false&&v.instanceId===x.vehicleId)).length
  }

  function commandQueue({leader,allies,enemies,able,exposed,stats,strike,record,label,pick,withdrawn=new Set()}){
    const leaders=()=>allies.filter(leader).length
    let master=allies.filter(able),between=false
    let formation=master.slice(),waiting=formation.slice(),opponents=enemies.slice()
    let active=true,started=false,pending=null,current=null,last=null,allyTurn=true
    const played=new Set(),credits=new Map(),revealed=new Set()
    function release(reason){
      if(!active)return
      record(reason)
      active=false
      pending=null
    }
    const check=()=>{if(!leaders())release('失去微操资格，转为自动战斗')}
    check()
    function arrange(ids){
      if(!active||(started&&!between)||!Array.isArray(ids)||ids.length!==master.length||new Set(ids).size!==ids.length)
        throw Error('出兵队列无效')
      const next=ids.map(id=>master.find(x=>x.instanceId===id))
      if(next.some(x=>!x))throw Error('出兵队列无效')
      formation=next
      waiting=formation.slice()
    }
    function insert(index){
      if(!active||!pending||!able(pending)||!Number.isInteger(index)||index<0||index>waiting.length)
        throw Error('回队位置无效')
      waiting.splice(index,0,pending)
      credits.set(pending,credits.get(pending)-1)
      record(label(pending)+' · 回队位置 '+(index+1))
      pending=null
    }
    function reset(){
      played.clear()
      between=true
      credits.clear()
      master=allies.filter(able)
      waiting=formation.filter(able)
      // A formerly passive mount can gain an attack when its rider is lost.
      for(const x of master)if(!waiting.includes(x))waiting.push(x)
      formation=waiting.slice()
      opponents=enemies.slice()
      last=null
      allyTurn=true
      check()
    }
    // Capture the actual pair, including a replacement target when the last ally fell.
    let exchange=null
    function clash(ally,foe,side){
      const target=side==='ally'?foe:ally
      const hp=()=>side==='ally'?target.currentHp:target.hp
      const before=hp()
      strike(side==='ally'?ally:foe,target)
      exchange={ally,side,loss:before-hp()}
    }
    function act(){
      if(pending)throw Error('请先选择回队位置')
      started=true
      between=false
      if((allyTurn&&waiting.length)||!opponents.length){
        const x=waiting.shift()
        current=opponents[0]??enemies[0]
        revealed.add(current)
        if(!credits.has(x)){
          const n=extraReturns(stats(x).speed,current.actualStats.speed)
          credits.set(x,n)
          if(n)record(label(x)+' · 回队额度 '+n)
        }
        played.add(x)
        clash(x,current,'ally')
        if(!current.isAlive&&opponents[0]===current)opponents.shift()
        if(enemies.length&&able(x)&&credits.get(x)>0)pending=x
        last=x
        allyTurn=false
      }else{
        current=opponents.shift()
        revealed.add(current)
        played.add(current)
        clash(last&&exposed(last)?last:pick(allies.filter(exposed)),current,'enemy')
        waiting=waiting.filter(able)
        allyTurn=true
        check()
      }
    }
    function card(x){
      const attributes=stats(x)
      return {id:x.instanceId,cardId:x.cardId,leader:!!leader(x),name:label(x),hp:x.hp,max:x.stats.hp,
        stats:attributes,speed:attributes.speed,credits:credits.get(x)??null}
    }
    const tiger=x=>({type:x.tigerTypeId,name:label(x),hp:x.currentHp,stats:{...x.actualStats}})
    function view(){
      return {exchange:exchange?{side:exchange.side,loss:exchange.loss,ally:card(exchange.ally)}:null,
        active,started,between,leaders:leaders(),queue:waiting.map(card),defaults:master.map(x=>x.instanceId),
        pending:pending?card(pending):null,current:current?tiger(current):null,seen:[...revealed].map(tiger),
        count:enemies.length,team:allies.filter(x=>x.isAlive&&!withdrawn.has(x)).map(card),
        withdrawn:[...withdrawn].map(card)}
    }
    return {arrange,insert,act,reset,view,played,release,started:()=>started,active:()=>active,between:()=>between,waiting:()=>!!pending,
      empty:()=>!pending&&!waiting.length&&!opponents.length}
  }

  return {extraReturns, commanders, commandQueue}
})()
