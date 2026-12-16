TwentyWar.core.i18n = (() => {
  'use strict'
  const languages=['zh-CN', 'zh-TW', 'lzh-Hant', 'en', 'de', 'fr', 'es', 'ja', 'ko', 'ru', 'mn-Cyrl', 'la']
  const preference='twenty-war-language'
  let locale='zh-CN',packs={}
  function detectLanguage(saved,preferred=[]){
    if(languages.includes(saved))return saved
    for(const tag of preferred){
      if(/^zh(-|$)/i.test(tag))return /-(Hant|HK|TW|MO)(-|$)/i.test(tag)?'zh-TW':'zh-CN'
      const base=String(tag).split('-')[0].toLowerCase()
      if(base==='mn'&&!/-Mong(?:-|$)/i.test(tag))return 'mn-Cyrl'
      if(base==='lzh')return 'lzh-Hant'
      // Latin is a manual Easter egg. A saved choice always wins.
      if(base!=='la'&&languages.includes(base))return base
    }
    return 'en'
  }

  function loadLanguages(){
    return TwentyWar.locales
  }

  function setLanguage(code,dictionaries=packs){
    packs=dictionaries
    locale=detectLanguage(code)
  }

  const phrase=key=>packs[locale]?.[key]??packs.en?.[key]??packs['zh-CN']?.[key]??key
  const numberFormats=new Map()
  function displayNumbers(text){
    // Keep unit codes, seeds and dates unchanged. Preserve all visible decimal places.
    return text.replace(/(?<![\w#.])(\d+\.\d+|(?<=¥)\d{4,}|(?<=¥ )\d{4,}|\d{4,}(?=\s*%))(?![\w.])/g,raw=>{
      const digits=raw.split('.')[1]?.length??0
      if(digits>12)return raw
      const key=locale+'-'+digits
      if(!numberFormats.has(key))numberFormats.set(key,new Intl.NumberFormat(locale==='lzh-Hant'?'zh-Hant':locale==='la'?'it-IT':locale,{
        minimumFractionDigits:digits,maximumFractionDigits:digits
      }))
      return numberFormats.get(key).format(Number(raw))
    })
  }
  function format(key,...values){
    return phrase(key).replace(/\{(\d+)\}/g,(_,i)=>typeof values[i]==='number'?displayNumbers(String(values[i])):String(values[i]))
  }

  // Save v1 stores Chinese log lines. Translate at display time, including old replays.
  function t(source){
    if(locale==='zh-CN'||!/[一-鿿]/.test(source))return source
    const raw=source.trim()
    if(Object.hasOwn(packs['zh-CN']??{},raw))return source.replace(raw,()=>phrase(raw))
    const text=source
      .replace(/命中 −(\d+)，剩余 (\d+)/g,(_,loss,hp)=>format('命中 −{0}，剩余 {1}',loss,hp))
      .replace(/第 (\d+) (轮|回合)(?!起)/g,(_,n,unit)=>format('第 {0} '+unit,n))
      .replace(/(?<![\d.])1 (只|人|张|轮|辆|条|座|份|分)(?![一-鿿])/g,key=>phrase(key))
      .replace(/删除第(\d+)个预设/g,(_,n)=>format('删除第{0}个预设',n))
      .replace(/本局已使用过 #([A-Z0-9]+)，请换一个编号/g,(_,id)=>format('本局已使用过 #{0}，请换一个编号',id))
      .replace(/(#[A-Z0-9]+) 击杀 /g,(_,id)=>format('{0} 击杀 {1}',id,''))
      .replace(/[一-鿿]+(?:[，。、；：！？（][一-鿿]+)*/g,chunk=>
        Object.hasOwn(packs['zh-CN']??{},chunk)?phrase(chunk):chunk.replace(/[一-鿿]+/g,phrase))
    if(locale==='zh-TW'||locale==='lzh-Hant'||locale==='ja')return text
    return text.replace(/[，、]/g,', ').replace(/。/g,'. ').replace(/？/g,'? ')
      .replace(/（/g,' (').replace(/）/g,')').replace(/ +([,.?])/g,'$1')
      .replace(/([.?]) +$/g,'$1').replace(/ +/g,' ')
  }

  // Only visit visible copy. Keep identifiers, form values and player text untouched.
  const originals=new WeakMap()
  function localize(root){
    if(!root||root.getAttribute?.('translate')==='no')return
    if(root.nodeType===3){
      if(!originals.has(root)){
        if(!/[一-鿿]|\d\.\d|¥\s*\d{4}/.test(root.data))return
        originals.set(root,root.data)
      }
      const next=displayNumbers(t(originals.get(root)))
      if(next!==root.data)root.data=next
      return
    }
    for(const key of ['aria-label','placeholder','title']){
      const attr=root.getAttributeNode?.(key)
      if(!attr)continue
      if(!originals.has(attr))originals.set(attr,attr.value)
      attr.value=t(originals.get(attr))
    }
    for(const child of root.childNodes??[])localize(child)
  }

  function languagePicker(dict,storage,doc,browser,change){
    const input=doc.getElementById('language')
    const initial=detectLanguage(storage.getItem(preference),browser?.languages??[browser?.language])
    function apply(code){
      setLanguage(code,dict)
      input.value=locale
      if(doc.documentElement)doc.documentElement.lang=locale
      localize(doc.querySelector?.('title'))
      localize(doc.querySelector?.('header'))
      localize(doc.getElementById('panel'))
    }
    apply(initial)
    input.onchange=()=>{
      apply(input.value)
      change()
      storage.setItem(preference,locale)
    }
  }

  return {currentLanguage:()=>locale,languages, detectLanguage, loadLanguages, setLanguage, format, t, displayNumbers, localize, languagePicker}
})()
