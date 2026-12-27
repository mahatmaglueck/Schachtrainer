/* Führung (René, 27.12.2026): „Heute“ nennt einen nächsten Schritt im Kopfbild, das Menüband zeigt sich beim ersten Brett, das Tagesziel steht nach jeder Aufgabe am Brett, und nichts steht doppelt da. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const HERO={xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5},pro:true,stgV:1,stg:99,elo:1150,eloN:14}
module.exports=async function fuehrung(browser,out){
 await Promise.all([[390,844,'de'],[320,568,'ru'],[1280,900,'de']].map(s=>heute(browser,out,...s)));await band(browser);await ziel(browser,out);await reise(browser)
 console.log('PASS: Ein nächster Schritt auf „Heute“, Menüband beim ersten Brett offen, Tagesziel am Brett, Überspringen im Kapitel, nichts doppelt')
}
async function seite(browser,{width=390,height=844,lang='de',hero=HERO,kreise='zu'}={}){
 seed({state:{lm:{},endg:{}},hero});const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message));await p.clock.setFixedTime(new Date(2026,11,27,14))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame?kreise='+kreise+(lang==='de'?'':'&lang='+lang));await p.locator('#tdgo').waitFor({state:'attached'});await p.waitForFunction(()=>HJ.synced);await p.waitForTimeout(250);return{p,errors}
}
async function heute(browser,out,width,height,lang){
 const at=` bei ${lang} ${width}`,{p,errors}=await seite(browser,{width,height,lang});try{
  const los=p.locator('#tdLos');assert.equal(await p.locator('#today .pri').evaluateAll(L=>L.filter(e=>e.checkVisibility()).length),1,'Genau ein goldener Knopf'+at);await los.waitFor()
  const r=await p.evaluate(()=>{const b=e=>e.getBoundingClientRect(),k=document.querySelector('.tdMorgen'),d=document.createRange();d.selectNodeContents(k.querySelector('.tddate'));const x=b(k.querySelector('.tdStreak')),drin=[...k.querySelectorAll('.tddate,.tdhi,.tdsub,.btn,.tdStreak')].every(e=>b(e).left>=b(k).left&&b(e).right<=b(k).right+1&&b(e).bottom<=b(k).bottom+1),l=b(k.querySelector('#tdLos'))
   return{drin,frei:[...d.getClientRects()].every(r=>r.right<=x.left||r.top>=x.bottom||r.bottom<=x.top),gross:l.height>=43.5&&x.height>=43.5,sicht:l.bottom<innerHeight-60,schritt:k.querySelector('.tdsub').textContent,soll:tdPlan().tasks.find(t=>!t.done).t,breit:document.documentElement.scrollWidth<=innerWidth+1,karten:document.querySelectorAll('#today .tdNow .btn.pri').length,name:document.querySelector('.tdStreak').innerText}})
  assert.deepEqual([r.drin,r.frei,r.gross,r.sicht,r.breit,r.karten],[true,true,true,true,true,0],'Kopf ordentlich, Karten ohne Knopf'+at+' '+JSON.stringify(r));assert.ok(r.schritt.startsWith(r.soll),'Der Kopf nennt die nächste Aufgabe'+at)
  if(width<700)assert.equal(await p.locator('#tdFeed .tdNow h4').allInnerTexts().then(L=>L.includes(r.soll)),false,'Die Karte wiederholt sie nicht'+at)
  if(out)await p.screenshot({path:path.join(out,`fuehrung-heute-${lang}-${width}.png`)})
  // Ein Tipp genügt
  await los.click();await p.waitForFunction(()=>[...document.querySelectorAll('cg-board')].some(e=>e.checkVisibility()));assert.notEqual(await p.evaluate(()=>view),'heute')
  // Training geschafft: Die Karte ist weg, der Knopf nennt die nächste. Karte für Karte, bis nur das Zeichen mit dem Haken bleibt.
  await p.evaluate(()=>{const t=tdPlan();t.tasks.forEach(x=>(x.done=true));tdPlan=()=>t;goTab('heute');tdRender()});await p.waitForFunction(()=>TDL.da);assert.equal(await p.locator('#tdRow-train,#tdAlles').count(),0,'Es ist noch etwas offen'+at)
  const oben=()=>p.evaluate(()=>{const u=[...document.querySelectorAll('#today .tdRow')];return{karten:u.map(x=>x.dataset.row),titel:u[0]?.querySelector('h4').textContent,tut:u[0]?.querySelector('.tdFix b').textContent,kopf:document.querySelector('#tdnext')?.textContent,knopf:document.querySelector('#tdLos')?.textContent}})
  let o=await oben(),n=o.karten.length;assert(n>=2,'Mehrere Karten: '+o.karten+at);const start=n
  while(n){assert.deepEqual([o.kopf,o.knopf],[o.titel,o.tut],'Der Knopf gehört zur obersten Karte'+at)
   await p.evaluate(id=>{const E=epTasks,B=tdBrief,W=tdWaiting,N=tdNews,T=tdTrip,weg=L=>L.map(x=>x.id===id?{...x,done:true}:x);if(id==='news')tdNews=()=>null;else if(id==='trip')tdTrip=()=>null;else{tdBrief=t=>weg(B(t));tdWaiting=t=>weg(W(t))}tdListPaint()},o.karten[0])
   o=await oben();assert.equal(o.karten.length,--n,'Erledigtes verschwindet'+at)}
  assert.equal(await p.locator('#tdLos').count(),0);const ende=p.locator('#tdAlles');assert.equal(await ende.innerText(),await p.evaluate(()=>T('today.alldone')));assert.equal(await ende.locator('svg .tdHaken').count(),1)
  assert.deepEqual(await ende.evaluate(e=>{const a=e.getBoundingClientRect(),s=e.querySelector('svg').getBoundingClientRect(),h=e.querySelector('h3').getBoundingClientRect(),u=document.querySelector('#sw').getBoundingClientRect(),unten=u.top>innerHeight/2?u.top:innerHeight;return[Math.abs((s.left+s.right)/2-innerWidth/2)<30,s.width>150,innerHeight<700||h.bottom<=unten,document.documentElement.scrollWidth<=innerWidth]}),[true,true,true,true],'Zeichen mittig und ganz zu sehen'+at)
  if(out)await p.screenshot({path:path.join(out,`fuehrung-fertig-${lang}-${width}.png`)});assert(start>=2);assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
async function band(browser){
 const {p,errors}=await seite(browser);try{
  const auf=()=>p.evaluate(()=>document.body.classList.contains('krAuf')),bot=()=>p.evaluate(()=>{goTab('spielen');spStart(spOpp('lotte'),'w','off')})
  await bot();assert.equal(await p.locator('#cohint').isVisible(),true,'Beim ersten Brett ist der Tipp zu sehen');await p.evaluate(()=>{const k=document.getElementById('spKreise');k.style.display='none';krPaint();k.style.display=''});assert.equal(await auf(),true,'Kurz leere Reihe schließt es nicht');await p.evaluate(()=>tvGo('end'));assert.equal(await auf(),true,'Von Brett zu Brett bleibt es offen')
  await p.evaluate(()=>goTab('heute'));assert.deepEqual([await auf(),await p.evaluate(()=>ls.get('ot-kreise'))],[false,'0']);await bot();assert.equal(await p.locator('#cohint').isVisible(),false,'Danach hinter ⋯')
  await p.locator('#nav .krMehr').click();await p.evaluate(()=>goTab('heute'));await bot();assert.equal(await auf(),true,'Die eigene Wahl gilt');assert.deepEqual(errors,[])
 }finally{await p.close()}
}
async function ziel(browser,out){
 const {p,errors}=await seite(browser);try{
  const z=p.locator('#tagesziel');await p.evaluate(()=>{goTab('train');tvGo('tac')});await p.waitForFunction(()=>TC.state==='try');assert.equal(await z.isVisible(),false,'Vorher steht nichts da')
  assert.equal(await p.locator('#trainingLabel').textContent(),'')
  for(const n of [1,2,3]){await p.evaluate(()=>{hjTick();draw()});assert.equal(await z.locator('span').innerText(),`Tagesziel · ${n} von 3`);assert.equal(await z.locator('.on').count(),n)}
  if(out)await p.screenshot({path:path.join(out,'fuehrung-ziel.png')});await p.evaluate(()=>{hjTick();draw()});assert.equal(await z.isVisible(),false,'Mehr als das Ziel wird nicht gezählt')
  await p.evaluate(()=>{HJ.s.day.n=0;hjTick();draw()});assert.equal(await z.isVisible(),true);await p.evaluate(()=>{TC.p={...TC.p,id:'andere'};draw()});assert.equal(await z.isVisible(),false,'Mit der nächsten Aufgabe ist es weg')
  // Farbe am Zug nur einmal
  await p.evaluate(()=>{goTab('train');lpStart?.click?.();$('trAll')?.click();document.querySelector('[data-td=lpStart]').click()});await p.waitForFunction(()=>TC.p?.lp);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>{const f=$('oside').textContent.trim(),t=document.querySelector('#otext .cotx p')?.textContent||'';return !!f&&t.startsWith(f)}),false)
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
async function reise(browser){
 const {p,errors}=await seite(browser);try{
  await p.evaluate(()=>goTab('held'));await p.locator('#hjAtlas .stop').first().waitFor();assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('#hjAtlas .key').length,document.querySelectorAll('#hview [data-hjskip],#hjskip').length]),[0,0],'Karte ohne Legende und ohne Überspringen')
  assert.equal(await p.evaluate(()=>hjCanSkip(HCH.find(c=>c.id==='bruecke'))),true);await p.evaluate(()=>hjStory('bruecke'));await p.locator('#hjskip').click();const ja=p.locator('#askw [data-yes]');if(await ja.isVisible().catch(()=>false))await ja.click();await p.waitForFunction(()=>hjChDone(HCH.find(c=>c.id==='bruecke')));assert.deepEqual(errors,[])
 }finally{await p.close()}
}
