/* Spielersuche im echten Browser: Enter, drei Fundorte, Breiten und Farbschemata. Anbieter sind nachgestellt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function search(browser,out){
 for(const width of [320,390,430,1280])for(const theme of ['light','dark']){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],urls=[]
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const json=(route,body,status=200)=>route.fulfill({status,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(body)})
  await p.route(/^https:\/\/(lichess\.org|api\.chess\.com)\//,route=>{
   const u=route.request().url();urls.push(u)
   if(u.includes('autocomplete'))return json(route,{result:[{id:'carlsen_fan',name:'Carlsen_Fan'},{id:'carlsenschueler',name:'CarlsenSchueler_aus_Berlin_2026',title:'WFM'}]})
   if(u.endsWith('/api/users'))return json(route,[{id:'carlsen_fan',username:'Carlsen_Fan',perfs:{rapid:{rating:1540}},seenAt:1766300000000},{id:'carlsenschueler',username:'CarlsenSchueler_aus_Berlin_2026',title:'WFM',perfs:{blitz:{rating:2105}},seenAt:1766200000000}])
   if(u.endsWith('/titled/GM'))return json(route,{players:['magnuscarlsen','carlsson_gm','hikaru']})
   return json(route,{},404)
  })
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame')
   await p.locator('#tdgo').waitFor()
   await p.evaluate(()=>{engHint=()=>{SPV.eng='ok'};goTab('spielen');spSetup(null);SPV.grp='spezial';SPV.eng='ok';spRender()})
   await p.evaluate(()=>{SPV.eng='ok';spEngPaint();spBuildOpen(document.querySelector('[data-spbuild=import]'))})
   const field=p.locator('#personw #bname')
   const frei=p.locator('#personw [data-i18n="find.free"]');assert.equal(await frei.innerText(),'Schachtrainer gehört nicht zu Lichess oder Chess.com.','Hinweis beim Nachbauen')
   await field.pressSequentially('carls')
   assert.equal(urls.length,0,'Tippen fragt keinen Anbieter ab')
   await field.press('Enter')
   await p.waitForFunction(()=>PF.groups&&Object.keys(PF.groups).length===3&&Object.values(PF.groups).every(g=>g.done))
   assert.equal(await frei.isVisible(),true,'Der Hinweis bleibt nach der Suche stehen')
   assert.deepEqual(await p.locator('#bfound h4').allTextContents(),['Lichess','Chess.com','Großmeisterliste'])
   assert.equal(await p.locator('#bfound [data-find]').count(),3)
   if(out)await p.screenshot({path:path.join(out,'suche-'+width+'-'+theme+'.jpg'),quality:84})
   assert.deepEqual(await p.locator('#personw .ced').evaluate(el=>[el,...el.querySelectorAll('#bfound .pfrow,#bfound button,#bgo,#bname')].filter(b=>{
    const r=b.getBoundingClientRect()
    return r.right>innerWidth+1||b.tagName!=='INPUT'&&b.scrollWidth>b.clientWidth+1||b.tagName==='BUTTON'&&r.height<44
   }).map(b=>[b.id||b.className,b.scrollWidth,b.clientWidth,Math.round(b.getBoundingClientRect().height)])),[],'Trefferliste passt bei '+width)
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Spielersuche nach Enter, gruppiert nach Fundort, vier Breiten')
}
