(()=>{
  'use strict'
  const base=new URL('.',document.currentScript.src)
  const parts=['registry','commands/query','commands/army','commands/economy','commands/world']
  const css=document.createElement('link')
  css.rel='stylesheet'
  css.href=new URL('console.css',base)
  document.head.append(css)
  const scripts=parts.map(path=>new Promise((resolve,reject)=>{
    const tag=document.createElement('script')
    tag.src=new URL(path+'.js',base)
    tag.async=false
    tag.onload=resolve
    tag.onerror=()=>reject(Error('无法加载 '+path))
    document.head.append(tag)
  }))
  window.startTelegraph=async (api,settings)=>{
    await Promise.all(scripts)
    const cli=window.telegraphRegistry(api)
    const dialog=document.createElement('dialog')
    dialog.id='telegraph'
    dialog.setAttribute('aria-label','軍用電報終端')
    dialog.innerHTML='<header><b>軍用電報終端 · TELEGRAPH</b><button type="button">关闭 Esc</button></header><pre role="log" tabindex="0"></pre><form><span>›</span><input aria-label="电文" autocomplete="off" spellcheck="false" maxlength="512"><button>发送</button></form>'
    document.body.append(dialog)
    const input=dialog.querySelector('input'),log=dialog.querySelector('pre')
    const print=text=>{
      log.append(document.createTextNode(text+'\n'))
      while(log.childNodes.length>300)log.firstChild.remove()
      log.scrollTop=log.scrollHeight
    }
    let active,history,cursor
    function reset(){
      active=false
      history=[]
      cursor=0
      cli.reset()
      log.textContent=''
      input.value=''
      print('民國三十四年  /  電訊處\n線路已接通。 CONNECTION ESTABLISHED.\n')
    }
    reset()
    dialog.querySelector('button').onclick=()=>dialog.close()
    dialog.onclose=()=>{input.value='';cursor=history.length}
    document.addEventListener('keydown',e=>{
      if(e.isComposing||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
      if(dialog.open&&e.target===input){
        if(e.key==='Tab'&&active&&!e.shiftKey&&input.value.trim()){
          e.preventDefault()
          const options=cli.complete(input.value)
          if(options.length===1)input.value=options[0]+' '
          else if(options.length)print(options.join('   '))
          return
        }
        if(active&&['ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault()
          cursor=Math.min(history.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)))
          input.value=history[cursor]??''
          return
        }
      }
      if(e.target===input&&!active&&settings.activationCode?.trim?.().startsWith(e.key))return
      if(!['~','`'].includes(e.key)||e.target.isContentEditable)return
      if(e.target.closest('input,textarea,select')&&(e.target!==input||input.value))return
      if(!dialog.open&&document.querySelector('dialog[open]'))return
      e.preventDefault()
      if(dialog.open)return dialog.close()
      dialog.showModal()
      input.focus()
    })
    dialog.querySelector('form').onsubmit=e=>{
      e.preventDefault()
      const line=input.value.trim()
      input.value=''
      input.focus()
      if(!line)return
      const key=typeof settings.activationCode==='string'?settings.activationCode.trim().toLowerCase():''
      if(key&&line.toLowerCase()===key){
        active=true
        print('ACCESS GRANTED · 控制台已启用。输入 help 查看指令。')
        return
      }
      if(!active)return print('電文已發送。')
      if(['exit','退出'].includes(line.toLowerCase()))return reset()
      if(['clear','清屏'].includes(line.toLowerCase())){log.textContent='';return}
      history.push(line)
      if(history.length>100)history.shift()
      cursor=history.length
      print('› '+line)
      try{print(cli.run(line))}catch(error){print('× '+error.message)}
    }
    return ()=>{dialog.close();reset()}
  }
})()

