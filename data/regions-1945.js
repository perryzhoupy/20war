// The historical map and its credits are documented in README.md.
TwentyWar.data['regions-1945']=Object.create(null)
TwentyWar.data.registerRegion=r=>{
  const regions=TwentyWar.data['regions-1945']
  if(!/^[a-z]+$/.test(r.id)||regions[r.id])throw Error('地区 ID 重复或无效 '+r.id)
  regions[r.id]=r
}
TwentyWar.data.regionTexts=Object.create(null)
