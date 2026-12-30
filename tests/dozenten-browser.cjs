/* Dozenten-Bereich: Der Zugang steht im Kopf des Profils, nur für Gruppenadministration. Dahinter die eigenen Gruppen mit Mitgliedern. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const G=[{id:'a',name:'Schach-AG Mittwoch <b>',more:false,members:[{uid:'ben',name:'Ben Beispiel'},{uid:'zoe',name:'Zoë mit einem ausgesprochen langen Namen, der umbrechen muss'}]},{id:'b',name:'Leere Gruppe',more:false,members:[]},{id:'c',name:'Große Gruppe',more:true,members:[{uid:'x',name:'Xaver'}]}]
module.exports=async function dozenten(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([[390,'light','de',true],[320,'dark','ru',true],[1280,'light','de',true],[390,'light','de',false]].map(async([width,theme,lang,teach])=>{
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce'}),errors=[],asked=[],at=` ${lang} ${width} ${teach}`;let status=200
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/api/groups',r=>{asked.push(1);return r.fulfill({status,json:status===200?{groups:G}:{detail:'nein'}})})
  await p.addInitScript(([l,teach])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,teach}},configurable:true})},[lang,teach])
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced);await p.evaluate(()=>goTab('trainer'));await p.locator('#prTrainer').waitFor()
   if(!teach){assert.equal(await p.locator('#prDozent').count(),0);assert.ok(!(await p.locator('#tvgrid').innerText()).includes(await p.evaluate(()=>T('dz.title'))));assert.equal(asked.length,0,'Ohne Gruppe keine Abfrage');return}
   const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),k=p.locator('#prDozent'),[b,kopf]=await p.waitForFunction(()=>{const L=['#prDozent','.prHead.cp-me'].map(q=>{const r=document.querySelector(q)?.getBoundingClientRect();return r?.width&&{x:r.x,y:r.y,width:r.width,height:r.height}});return L.every(Boolean)&&L}).then(h=>h.jsonValue());assert.ok(b.height>=44&&b.x>=kopf.x&&b.x+b.width<=kopf.x+kopf.width&&b.y+b.height<=kopf.y+kopf.height,'im Titelbild'+at)
   assert.equal(await p.locator('#prName').evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length}),1,'Name in einer Zeile'+at);assert.ok((await k.getAttribute('title'))===await T('dz.title')&&(await k.innerText()).trim()===await T('dz.title'),'Name für Vorleser'+at)
   const n=await p.locator('#prName').evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return{r:b.right,t:b.top}});assert.ok(n.r<=b.x||n.t>=b.y+b.height,'Name liegt unter dem Knopf'+at)
   if(out)await p.screenshot({path:path.join(out,`dozenten-profil-${lang}-${width}.png`)})
   await k.click();await p.locator('#dozw .dzGruppe').nth(2).waitFor();assert.deepEqual(await p.locator('#dozw h3').allTextContents(),[await T('da.row'),...G.map(g=>g.name)]);assert.deepEqual(await p.locator('#dozw .dzListe li>span:last-child').allTextContents(),G.flatMap(g=>g.members.map(m=>m.name)))
   assert.deepEqual(await p.locator('#dozw .tdGroupH small').allTextContents(),[await T('dz.count',{n:2}),await T('dz.count',{n:0}),await T('dz.count',{n:'1+'})]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at);assert.equal(await p.locator('#dozw [data-dzneu]').count(),2,'Eine leere Gruppe bekommt keine Aufgabe'+at);assert.equal(await p.locator('#dozw h3').evaluateAll(L=>new Set(L.map(h=>{const c=getComputedStyle(h);return c.fontFamily+c.fontSize})).size),1,'gleiche Überschriften'+at)
   await p.waitForTimeout(150);if(out)await p.screenshot({path:path.join(out,`dozenten-gruppen-${lang}-${width}.png`)})
   // Zurück führt ins Profil. Lehnt der Server ab, steht dort ein Satz statt einer leeren Seite.
   await p.locator('#dozw .pgBack').click();await k.waitFor();status=403;await k.click();await p.locator('#dozw [role=alert]').waitFor();assert.equal(await p.locator('#dozw .ced-b').innerText(),await T('dz.fail'));assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Dozenten-Bereich nur mit eigener Gruppe, drei Breiten')
}
