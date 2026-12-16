TwentyWar.ui.regionGuide = (() => {
  'use strict'
  const base=new URL('../../locales/',document.currentScript.src)
  const {t,currentLanguage}=TwentyWar.core.i18n
  const atlas=()=>TwentyWar.data.regionTexts[currentLanguage()]
  const requests=new Map()
  function load(lang,id){
    const key=lang+'/regions/'+id+'.js'
    if(!requests.has(key))requests.set(key,new Promise(resolve=>{
      const node=document.createElement('script')
      node.src=new URL(key,base)
      node.onload=node.onerror=()=>{
        node.remove()
        resolve(TwentyWar.data.regionTexts[lang].entries[id])
      }
      document.head.append(node)
    }))
    return requests.get(key)
  }
  async function describe(host,r,compact=false){
    const lang=currentLanguage()
    const entry=await load(lang,r.id)??await load('en',r.id)??await load('zh-CN',r.id)
    if(!entry||!host.isConnected||lang!==currentLanguage())return
    if(compact){host.textContent=entry.summary;return}
    const l=atlas().labels
    host.querySelector('.place').textContent=(r.capital?l.capital:l.place)+' · '+entry.place
    for(const key of ['summary','geography','history'])host.querySelector('.'+key).textContent=entry[key]
    if(entry.summary===entry.geography)host.querySelector('.geography').hidden=true
  }
  const refs={
    liaobei:['双辽','https://dfz.jl.gov.cn/zsjl/201806/t20180604_5216587.html'],
    xikang:['康定','https://www.cntv.cn/program/witness/topic/geography/C12888/20040907/100760.shtml'],
    map:['1948','https://www.loc.gov/resource/g7821f.ct003732/'],
    division:['1947','https://www.xzqh.org/old/lishi/12minguo/52.htm'],
    geography:['Geo','https://www.locpg.gov.cn/zggq/2014-01/04/c_125956300.htm']
  }
  function guide(config,p,history,category,btn){
    const l=atlas().labels
    const lang=currentLanguage()
    const chinese=lang.startsWith('zh-')||lang==='lzh-Hant'
    const collator=new Intl.Collator(chinese?'zh-CN-u-co-pinyin':lang)
    // 重庆的“重”读 chóng。中文版本共用简体排序键，避免繁简异体改变顺序。
    const sortName=r=>chinese?r.name.replace(/^重庆/,'崇庆'):t(r.name)
    const regions=Object.values(config.regions).sort((a,b)=>collator.compare(sortName(a),sortName(b)))
    const records=TwentyWar.systems.exploration.summarize(history,config)
    const open=regions.filter(r=>r.selectable)
    const count=open.filter(r=>records[r.id]).length
    const tabs=['all','provinces','municipalities','territories','special','others']
    const toolbar='<div class="atlas-progress">'+l.explored+' <b>'+count+' / '+open.length+'</b><progress value="'+count+'" max="'+open.length+'"></progress></div>'+
      '<nav>'+tabs.map(k=>btn(k==='all'?t('全部'):l[k],'areaGroup',k,k===category)).join('')+'</nav>'
    const body=regions.filter(r=>category==='all'||r.category===category).map(r=>{
      const row=records[r.id],z=TwentyWar.systems.zoos
      const available=z.open(p,r)
      const status=!r.selectable?t('不可用'):!available?t('重建中'):t(r.source?'野外':'动物园')
      const stats=row?'<dl>'+['first','last','battles','wins','retreats','kills','losses','best'].map(k=>'<div><dt>'+l[k]+'</dt><dd>'+row[k]+'</dd></div>').join('')+'</dl>'+
        '<b>'+l.sightings+'</b><p>'+(Object.entries(row.sightings).map(([id,n])=>t(config.tigers.species[id].name)+' × '+n).join(' · ')||'—')+'</p>':''
      return '<article translate="no" class="gazette" data-region="'+r.id+'" data-tags="'+r.id+' '+r.name+' '+r.landmark+'">'+
        '<div class="line"><small>'+l[r.category]+'</small><small>'+status+'</small></div>'+
        '<div class="plate">'+TwentyWar.ui.regionArt.art(r)+'</div><h3>'+t(r.name)+'</h3><small class="place"></small>'+
        '<div class="terrain">'+r.tags.filter(k=>l[k]).map(k=>l[k]).join(' · ')+'</div><p class="summary"></p>'+
        '<details><summary>'+l.geography+' / '+l.history+'</summary><p class="geography"></p><p class="history"></p>'+
        '<small>'+l.sources+' '+r.sources.map(k=>'<a target="_blank" rel="noopener" href="'+refs[k][1]+'">'+refs[k][0]+'</a>').join(' · ')+'</small></details>'+
        (row?'<details><summary>'+l.battles+' '+row.battles+' · '+l.kills+' '+row.kills+'</summary>'+stats+'</details>':'<small>'+l.unseen+'</small>')+
        '<button data-op="locateRegion" data-id="'+r.id+'" '+(available?'':'disabled')+'>'+l.map+'</button></article>'
    }).join('')
    return {toolbar,body}
  }
  return {guide,describe,atlas}
})()
