/* Der erste Besuch: Gustav, erster Zug, Lernprobe, Kapitel 1. Nur für wirklich Neue. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function start(browser,out){
 const runs=[[320,568,'dark','de'],[390,844,'light','de'],[1280,800,'light','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 seed({state:{lm:{},endg:{}},hero:null})
 // Einmal mit schnellem und einmal mit langsamem Server: Der Anfang darf nicht vom Tempo abhängen.
 await Promise.all([...runs.map((r,i)=>one(browser,out,i*350,...r)),known(browser,0),known(browser,700)])
 console.log('PASS: Erster Besuch mit Gustav, Lernprobe und Kapitel 1, nur für wirklich Neue')
}
const url=(q='',hash='')=>'http://127.0.0.1:'+server.address().port+'/frame'+q+hash
// Jede Seite hat ihren eigenen Spielstand auf dem Server, sonst schreibt eine geschlossene Seite in die nächste.
async function open(browser,o,lang,hero,delay,ini={},q='',hash='',route){
 const p=await browser.newPage({reducedMotion:'reduce',locale:'de-DE',...o}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message));p.errors=errors
 await p.route('**/api/hero',async r=>{if(r.request().method()==='PUT')hero=r.request().postDataJSON();await new Promise(f=>setTimeout(f,delay));await r.fulfill({json:{me:{id:'tester',name:'René'},hero}}).catch(()=>{})})
 const state={lm:{},endg:{}};await p.route('**/api/state',async r=>{if(r.request().method()==='PUT'){const j=r.request().postDataJSON();state[j.k]=j.v}await r.fulfill({json:state}).catch(()=>{})})
 if(route)await route(p)
 await p.addInitScript(([l,ini])=>{localStorage.setItem('ot-lang',l);for(const k in ini)if(!localStorage.getItem('ot-'+k))localStorage.setItem('ot-'+k,ini[k])},[lang,ini])
 await p.goto(url(q,hash));return p
}
async function one(browser,out,delay,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await open(browser,{viewport:{width,height},colorScheme:theme},lang,null,delay,{},de?'':'?lang='+lang)
 const shot=n=>out&&p.screenshot({path:path.join(out,`start-${n}-${width}-${theme}.jpg`),quality:84})
 // Jede Szene passt in die Breite, ihr Hauptknopf ist erreichbar, und genau einer ist golden.
 const scene=async()=>{await p.locator('#hjpro').waitFor();assert.equal(await p.locator('#hjpro .btn.pri').count(),1);assert.ok(await p.locator('#hjpskip').isVisible());assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.hjpcard').scrollWidth<=document.querySelector('.hjpcard').clientWidth+1),true,at);assert.doesNotMatch(await p.locator('#hjpro').innerText(),/start\.|undefined|\{\w\}/)}
 const card=()=>p.locator('.hjpact').innerText()
 try{
  // Davor fragt ein Fenster, woher man kommt (tests/willkommen-browser.cjs). „Ich fange neu an“ führt zu Gustav.
  await p.locator('[data-from=new]').click()
  await p.locator('#hjpnext').waitFor();await scene();assert.match(await card(),/1\/3$/);await shot('brief');await p.locator('#hjpnext').click()
  // Der erste Zug: Gustavs Antwort und der Knopf sind danach im Bild, auch auf dem kleinsten Handy.
  await p.locator('#hjpboard cg-board').waitFor();const r=await p.locator('#hjpboard cg-board').boundingBox(),sq=async(f,q)=>{const b=await p.locator('#hjpboard cg-board').boundingBox();await p.mouse.click(b.x+(f+.5)*b.width/8,b.y+(7-q+.5)*b.height/8)}
  await sq(4,1);await sq(4,3);await p.waitForFunction(()=>!document.querySelector('#hjpnext').disabled);await p.waitForTimeout(80);assert.ok(await p.evaluate(()=>{const c=document.querySelector('.hjpcard').getBoundingClientRect();return['#hjpnext','#hjpsayt'].every(s=>{const q=document.querySelector(s).getBoundingClientRect();return q.top>=c.top-1&&q.bottom<=Math.min(c.bottom,innerHeight)+1})}),'Antwort sichtbar '+at)
  assert.equal(await p.locator('#hjpro-t').evaluate(e=>{e.focus();return getComputedStyle(e).outlineStyle}),'none');await p.locator('#hjpnext').click()
  await scene();assert.match(await card(),/3\/3$/);if(de)assert.match(await p.locator('#hjpro').innerText(),/sechs kleine Stellungen[\s\S]*keine Note/);await shot('angebot')
  // Los geht’s: direkt in die Probe. Unterbrechen ist erlaubt, der Anfang kommt nicht noch einmal.
  await p.locator('#hjpnext').click();await p.waitForFunction(()=>TC.p?.lp?.probe&&TC.state==='try');assert.deepEqual(await p.evaluate(()=>[!!HJ.s.pro0,!!HJ.s.pro,document.querySelectorAll('#hjpro').length]),[true,false,0])
  await p.evaluate(()=>goTab('heute'));await p.waitForTimeout(500);assert.equal(await p.locator('#hjpro').count(),0,'Mitten in der Probe kein Prolog');await p.locator('#tdLos').click();await p.waitForFunction(()=>TC.p?.lp?.probe&&TC.state==='try')
  const good=width!==320
  for(let i=0;i<14&&await p.evaluate(()=>view==='taktik');i++){await p.waitForFunction(()=>TC.state==='try'&&!TC.busy);await p.evaluate(async good=>{if(!good)TC.hinted=true;while(TC.state==='try'){if(!TC.busy){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4));document.querySelector('#lessonPromotion [data-promote=q]')?.click()}await new Promise(r=>setTimeout(r,20))}tacB()},good);await p.waitForTimeout(60)}
  // Danach „Heute“ mit Ergebnis. Wer kaum etwas löst, liest keine Zahl.
  await p.locator('#hjpnext').waitFor();assert.equal(await p.evaluate(()=>view),'heute');await scene();const sum=await p.locator('.hjpsum').innerText();if(good)assert.match(sum,/10/);else assert.doesNotMatch(sum,/\d/);await shot('ergebnis')
  assert.deepEqual(await p.evaluate(()=>tdPlan().tasks.map(t=>[t.action,!!t.done])),[['lp',true],['reise',false]],'Der Tag geht mit der Geschichte weiter')
  if(width===390){await p.locator('#hjplater').click();await p.waitForFunction(()=>document.activeElement===tdStart());assert.equal(await p.locator('#hjpro').count(),0);await shot('heute')}
  else{await p.locator('#hjpnext').click();await p.waitForFunction(()=>view==='held'&&HJ.open==='dorf');assert.equal(await p.locator('#hjpro').count(),0)}
  assert.equal(await p.evaluate(()=>!!HJ.s.pro&&![...document.body.children].some(e=>e.inert)),true)
  // Neuladen und Reise: nichts wiederholt sich. Der Server kennt den Stand.
  await p.waitForTimeout(900);await p.reload();await p.locator('#tdLos').waitFor();await p.waitForTimeout(500);assert.equal(await p.locator('#hjpro').count(),0);await p.evaluate(()=>{HJ.open=null;goTab('held')});await p.waitForTimeout(500);assert.equal(await p.locator('#hjpro').count(),0)
  // Das Profil ist offen, sonst fände niemand Neues Figuren und Töne.
  assert.equal(await p.locator('#sw .stgl').count(),0);assert.deepEqual(p.errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
// Alle anderen sehen den Anfang nicht noch einmal.
async function known(browser,delay){
 const o={viewport:{width:390,height:844}},day=()=>Math.floor(Date.now()/864e5)
 const quiet=async(name,hero,ini,hash,route)=>{const p=await open(browser,o,'de',hero,delay,ini,'',hash,route);try{await p.waitForFunction(()=>typeof startCheck==='function'&&document.querySelector('#today')?.childElementCount);await p.waitForTimeout(delay+800);assert.equal(await p.locator('#hjpro,#welw').count(),0,name);return await p.evaluate(()=>({pro:!!HJ.s.pro}))}finally{await p.close()}}
 await quiet('Schon in der Reise',{xp:40,done:{dorf1:1},stgV:1,stg:1})
 assert.equal((await quiet('Zweites Gerät, dort übersprungen, noch ohne Punkte',{xp:0,done:{},pro:5,stgV:1,stg:0})).pro,true)
 await quiet('Nur trainiert',{xp:0,done:{},trainDays:{[day()-3]:2},stgV:1,stg:0})
 await quiet('Link zu einer Partie',null,{},'#go=daily')
 await quiet('Server antwortet nicht',null,{},'',p=>p.route('**/api/hero',r=>r.abort()))
 await quiet('Partien auf dem Server',null,{},'',p=>p.route('**/api/insights',r=>r.fulfill({json:{games:[{id:1,played_at:Date.now()/1000-9e4,result:'1-0',mot:{}}],tac:{n:0,themes:{}},srv:{backend:'none'}}})))
 // „Später“: Heute mit der Probe als erster Karte, in der Reise nur noch die letzte Szene. Aktionstage erst nach der ersten Partie.
 let p=await open(browser,o,'de',null,delay)
 try{
  await p.locator('[data-from=new]').click();await p.locator('#hjpnext').waitFor();await p.evaluate(()=>hjProlog(2,'start'));await p.locator('#hjplater').click();await p.waitForFunction(()=>document.activeElement===tdStart());assert.equal(await p.evaluate(()=>tdPlan().tasks[0].action),'probe')
  assert.deepEqual(await p.evaluate(()=>{const f=hjSideOpen,h=narHave;try{narHave=()=>false;hjSideOpen=()=>[{id:'test',nar:1,t:'Tag',d:()=>new Date(),n:1,steps:[{k:'dorf1'}]}];const a=tdBrief([]).length;const s=HJ.s.stg;HJ.s.stg=1;const b=tdBrief([]).length;HJ.s.stg=s;return[a,b]}finally{hjSideOpen=f;narHave=h}}),[0,1])
  await p.evaluate(()=>goTab('held'));await p.locator('#hjpro').waitFor();assert.equal(await p.locator('.hjpdots i').count(),0);assert.equal(await p.locator('#hjplater').count(),0);await p.locator('#hjpnext').click();assert.equal(await p.evaluate(()=>HJ.open),'dorf')
 }finally{await p.close()}
 // Überspringen gilt für immer und wird gespeichert.
 p=await open(browser,o,'de',null,delay)
 try{await p.locator('[data-from=new]').click();await p.locator('#hjpskip').click();assert.equal(await p.evaluate(()=>!!HJ.s.pro&&view==='heute'),true);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.reload();await p.locator('#tdLos').waitFor();await p.waitForTimeout(delay+500);assert.equal(await p.locator('#hjpro').count(),0,'Gilt auch ohne den Speicher des Geräts')}finally{await p.close()}
 // Sofort auf „Reise“ getippt, bevor der Server geantwortet hat: Neue sehen den kurzen Anfang dort, Bekannte nichts.
 p=await open(browser,o,'de',null,delay)
 try{await p.evaluate(()=>goTab('held'));await p.locator('[data-from=new]').click();await p.locator('#hjpro').waitFor();assert.match(await p.locator('.hjpact').innerText(),/1\/3$/);assert.equal(await p.evaluate(()=>view),'held');await p.evaluate(()=>hjProlog(2,'start'));await p.locator('#hjplater').click();await p.waitForFunction(()=>HJP.run==='door'&&!!document.querySelector('#hjpro'))}finally{await p.close()}
 p=await open(browser,o,'de',{xp:0,done:{},pro:5,stgV:1,stg:0},delay)
 try{await p.evaluate(()=>goTab('held'));await p.waitForTimeout(delay+900);assert.equal(await p.locator('#hjpro').count(),0,'Bekannte auf neuem Gerät')}finally{await p.close()}
}
