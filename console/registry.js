window.telegraphCommands=[]
window.telegraphRegistry=api=>{
  const commands=new Map(),aliases=new Map()
  let undo
  const check=(ok,msg='参数无效，请输入 help')=>{if(!ok)throw Error(msg)}
  const number=(s,min=0,max=Number.MAX_SAFE_INTEGER,integer=false)=>{
    const n=Number(s)
    check(/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)&&n>=min&&n<=max&&(!integer||Number.isSafeInteger(n)))
    return n
  }
  const unit=(p,id)=>{
    const card=p.cards.find(x=>api.rules.code(x)===id.replace(/^#/,'').toUpperCase())
    check(card,'找不到该编号')
    return card
  }
  function add(usage,alias,write,fn,choices){
    const [name,...args]=usage.split(' ')
    commands.set(name,{usage,alias,write,fn,choices,args})
    aliases.set(alias,name)
  }
  for(const register of window.telegraphCommands)register({...api,add,unit,check,number})
  add('help','帮助',false,()=>[...commands.values()].map(c=>(c.write?'* ':'  ')+c.usage+'  '+c.alias).join('\n')+'\nclear 清屏 · exit 退出 · * 修改存档，取消排名资格')
  add('undo','撤销',true,()=>{})
  function run(line){
    const [key,...args]=line.toLowerCase().split(/\s+/)
    const name=aliases.get(key)??key,c=commands.get(name)
    check(c,'未知指令，请输入 help')
    check(args.length<=c.args.length&&args.length>=c.args.filter(a=>!a.startsWith('[')).length,c.usage)
    const current=api.read()
    if(c.choices&&args.length&&c.usage.includes('ID')){
      const exact=c.choices(current.playerState).find(id=>id.toLowerCase()===args[0])
      if(exact)args[0]=exact
    }
    if(!c.write)return c.fn(current,...args)
    check(!current.playerState.challenge&&!current.playerState.result,'请先结束备战或完成结算')
    const rollback=name==='undo'
    if(rollback)check(undo?.after===current,'没有可撤销的修改，或战局已变化')
    const next=structuredClone(rollback?undo.before:current)
    const message=c.fn(next,...args)
    next.cheated=true
    api.validate(next.playerState)
    if(!current.cheated&&!confirm('修改后本战局将永久标记为作弊，不再参与本地排名。撤销也不会恢复资格。继续？'))return '已取消'
    api.commit(next,'控制台 · 已保存')
    undo=rollback?null:{before:current,after:api.read()}
    return message??'操作成功 · 已保存'
  }
  function complete(line){
    const parts=line.trimStart().toLowerCase().split(/\s+/),last=parts.pop()
    const c=commands.get(aliases.get(parts[0])??parts[0])
    const options=parts.length===0?[...commands.keys(),...aliases.keys(),'exit','clear']:parts.length===1?c?.choices?.(api.read().playerState)??[]:[]
    return options.filter(x=>x.toLowerCase().startsWith(last)).map(x=>[...parts,x].join(' '))
  }
  return {run,complete,reset:()=>{undo=null}}
}

