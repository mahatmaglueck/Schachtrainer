/* Was der Gruppe schwerfällt: drei Kacheln ohne Namen, ein Tipp führt zu „Neue Aufgabe“ mit gewähltem Thema. Zusammengezählt wird am Server (tests/aufgaben.php). */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const M=['Ada','Ben','Clara','David','Emil','Finn'].map(n=>({uid:n.toLowerCase(),name:n}))
module.exports=async function schwaechen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','de']].map(async([width,theme,lang])=>{
  const x=await browser.newContext({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce'}),p=await x.newPage(),errors=[],posts=[],at=` ${lang} ${width}`;p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  let netz=true,frei,warte=new Promise(r=>(frei=r))
  await p.route(/\/api\/groups/,async r=>{if(r.request().url().endsWith('/api/groups/sheets'))return r.fulfill({json:{sheets:[]}});const q=r.request(),u=new URL(q.url()).pathname
   if(u==='/api/groups/weak'){await warte;return netz?r.fulfill({json:{groups:[{id:'ag',weak:[{item:'mateIn2',of10:3},{item:'hangingPiece',of10:4},{item:'pin',of10:6},{item:'kenntdieappnicht',of10:6}]},{id:'neu',weak:null},{id:'gut',weak:[]}]}}):r.abort()}
   if(u==='/api/groups/tasks'){posts.push(q.postDataJSON());return r.fulfill({json:{id:1}})}
   return r.fulfill({json:{groups:[{id:'ag',name:'Schach-AG',more:false,members:M,tasks:[]},{id:'neu',name:'Anfänger',more:false,members:M.slice(0,2),tasks:[]},{id:'gut',name:'Verein',more:false,members:M,tasks:[]},{id:'leer',name:'Leer',more:false,members:[],tasks:[]}]}})})
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,teach:true,uid:'jana'}},configurable:true})},lang)
  const shot=n=>out&&p.waitForTimeout(150).then(()=>p.screenshot({path:path.join(out,`schwaechen-${n}-${lang}-${width}.png`),fullPage:true})),breit=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Querrollen'+at),T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o])
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced&&TDL.da);await p.evaluate(()=>goTab('trainer'));await p.locator('#prDozent').click()
   // Die Übersicht wartet nicht auf das Zusammenzählen.
   await p.locator('[data-dzneu="0"]').waitFor();assert.equal(await p.locator('[data-dzub]').count(),0);frei();await p.locator('[data-dzub]').first().waitFor()
   assert.deepEqual(await p.locator('#dozw [data-dzub]').evaluateAll(L=>L.map(b=>[b.dataset.dzub,b.querySelector('.tdtx b').textContent,b.querySelector('.tdtx small').textContent])),await Promise.all([['mateIn2',3],['hangingPiece',4],['pin',6]].map(async([i,n])=>[i,await T('theme.'+i),await T('dz.weak.r',{n})])),'nur bekannte Themen, das schwerste zuerst'+at)
   assert.ok(await p.locator('#dozw [data-dzub]').evaluateAll(L=>L.every(b=>{const k=b.getBoundingClientRect(),s=b.querySelector('.tdtx small').getBoundingClientRect();return b.querySelector('.tdArt svg,.tdArt img,.tdArt')&&s.height>0&&s.bottom<=k.bottom+1})),'der Wert ist auf jeder Kachel ganz zu sehen'+at)
   // Zu wenige Personen: ein Satz dazu. Fällt nichts schwer oder ist die Gruppe leer, fehlt die Reihe.
   assert.equal(await p.locator('[data-dzweak="1"] .hint').innerText(),await T('dz.weak.few'));assert.equal(await p.locator('[data-dzweak="1"] button').count(),0);assert.equal((await p.locator('[data-dzweak="2"]').innerText()).trim(),'');assert.equal(await p.locator('[data-dzweak="3"]').count(),0)
   await breit();await shot('gruppe')
   await p.locator('[data-dzub=mateIn2]').click();await p.locator('#dznw').waitFor();const an=s=>p.locator(`#dznw ${s}[aria-pressed=true]`);assert.equal(await an('[data-dzkind]').getAttribute('data-dzkind'),'tac');assert.equal(await an('[data-dzitem]').getAttribute('data-dzitem'),'mateIn2','das Thema ist gewählt und zu sehen'+at);assert.equal(await an('[data-dzto]').count(),6);await shot('neu')
   await p.locator('#dzGeben').click();await p.locator('#dznw').waitFor({state:'hidden'});assert.deepEqual([posts[0].group,posts[0].kind,posts[0].item,posts[0].to.length],['ag','tac','mateIn2',6])
   // Ohne Netz bleibt stehen, was da war, und die Übersicht geht weiter. Kurze Themen brauchen kein „Mehr“.
   netz=false;await p.waitForFunction(()=>document.querySelectorAll('#dozw [data-dzub]').length===3);await p.locator('[data-dzub=pin]').click();assert.equal(await an('[data-dzitem]').getAttribute('data-dzitem'),'pin');assert.equal(await p.locator('#dznw [data-dzitem="+"]').count(),1);await p.locator('#dznw .pgBack').click()
   // „Neue Aufgabe“ selbst beginnt wie bisher.
   await p.locator('[data-dzneu="0"]').click();assert.equal(await an('[data-dzitem]').getAttribute('data-dzitem'),'fork');assert.deepEqual(errors,[],at)
  }finally{frei();await x.close()}
 }))
 console.log('PASS: Was der Gruppe schwerfällt, ohne Namen und mit einem Tipp zur Aufgabe')
}
