/* Fragen an den Trainer mitten in der Partie: Man kommt immer zurück zum Spiel. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function frage(browser,out){
 for(const [width,theme] of [[320,'dark'],[390,'light'],[1280,'dark']]){
  seed({state:{lm:{},endg:{}},hero:{pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Übernimmt der Trainer, liegen seine Knöpfe über dem Brett (#moG, Ticket 304). Im Gespräch stehen sie wieder in seiner Blase.
  const ort='#moG .moB .btn,body:not(.moD) #cobtns .btn',B=()=>p.locator(ort).allInnerTexts(),btn=t=>p.locator(ort,{hasText:t})
  // Ein grober Fehler: Die Bewertung ist vorgegeben, die KI antwortet erst, wenn der Test es will.
  const fehler=()=>p.evaluate(async()=>{window.__n=0;computer=()=>{window.__n++};SAMPLE=()=>new Promise(r=>{window.__ja=()=>r({text:'Weil dein Läufer danach allein steht.'})});evalPos=async f=>f.includes(' w ')?{cp:60,mate:null,best:'e2e4'}:{cp:-900,mate:null,best:null}
   ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');const fb=game.fen(),r=game.move('f3');await coReview(fb,r)})
  try{
   await fehler();assert.deepEqual(await B(),['Zurücknehmen','Besserer Zug?','Warum?','Weiterspielen'])
   // „Warum?“ nimmt die Knöpfe nicht mit, weder beim Nachdenken noch bei der Antwort.
   await btn('Warum?').click();assert.deepEqual(await B(),['Zurücknehmen','Weiterspielen']);await p.evaluate(()=>__ja());await p.locator('#cotext',{hasText:'Läufer'}).waitFor();assert.deepEqual(await B(),['Zurücknehmen','Weiterspielen']);assert.ok(await p.locator('#coask').isVisible())
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));for(const b of await p.locator('#cobtns .btn').all()){const r=await b.boundingBox();assert.ok(r.height>=36&&r.x>=0&&r.x+r.width<=width)}
   // Alles liegt frei, nichts unter der Navigation.
   await p.waitForTimeout(150);const frei=s=>p.locator(s).evaluateAll(L=>L.filter(b=>b.getClientRects().length).map(b=>{const r=b.getBoundingClientRect(),o=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return b===o||b.contains(o)}));assert.deepEqual([...new Set(await frei('#cobtns .btn,#cosend,#coqin,#cobub .sayx'))],[true],'verdeckt bei '+width)
   if(out)await p.screenshot({path:path.join(out,`frage-${width}-${theme}.jpg`),quality:84})
   await btn('Weiterspielen').click();assert.deepEqual(await p.evaluate(()=>[CO.wait,CO.chat,$('cobub').classList.contains('hide'),__n]),[false,false,true,1],'Der Gegner ist wieder dran')
   await fehler();await btn('Warum?').click();await btn('Zurücknehmen').click();await p.evaluate(()=>__ja());await p.waitForTimeout(50);assert.deepEqual(await p.evaluate(()=>[CO.wait,game.history().length,$('cotext').textContent]),[false,0,'Gut, versuch es nochmal.'],'Die späte Antwort stört nicht')
   // Das kleine Kreuz: Wartet die Partie, geht sie damit weiter. Beim Gegner verschwindet nur der Spruch, nicht wer am Zug ist.
   const x=p.locator('#cobub .sayx');await fehler();await btn('Warum?').click();const g=await x.boundingBox(),i=await x.locator('svg').boundingBox();assert.ok(g.width>=44&&g.height>=44&&i.width<=16,'klein zu sehen, gut zu treffen');await x.click();assert.deepEqual(await p.evaluate(()=>[CO.wait,$('cobub').classList.contains('hide'),__n]),[false,true,1])
   await p.evaluate(()=>{__ja();game.undo();SP.say='Mampf!';draw()});const o=p.locator('#otext .obub');assert.match(await o.innerText(),/Mampf!/);await o.locator('.sayx').click();assert.doesNotMatch(await o.innerText(),/Mampf!/);assert.match(await o.innerText(),/am Zug/);assert.equal(await o.locator('.sayx').count(),0)
   // Die KI schweigt: Nach der Wartezeit sagt Erna es, und es geht trotzdem weiter. Auch die nächste Frage wird angenommen.
   await p.evaluate(()=>{TS.max=120});await fehler();await btn('Warum?').click();await p.waitForFunction(()=>$('cotext').textContent===coach().off);assert.deepEqual(await B(),['Zurücknehmen','Weiterspielen']);await btn('Weiterspielen').click();assert.equal(await p.evaluate(()=>__n),1)
   await p.evaluate(()=>{TS.max=60000});await fehler();await btn('Warum?').click();await btn('Zurücknehmen').click();assert.deepEqual(await p.evaluate(()=>[TS.busy,TS.stop]),[false,null]);await fehler();await btn('Warum?').click();await p.locator('#coqline',{hasText:'Warum war mein Zug'}).waitFor();await p.evaluate(()=>__ja());await p.locator('#cotext',{hasText:'Läufer'}).waitFor();await btn('Weiterspielen').click()
   // Eine freie Frage: Der Knopf führt zurück, auch wenn die Antwort noch aussteht.
   await p.evaluate(()=>coChat());assert.deepEqual(await B(),['Zurück zum Spiel']);await p.locator('#coqin').fill('Was nun?');await p.locator('#cosend').click();await btn('Zurück zum Spiel').click();await p.evaluate(()=>__ja());await p.waitForTimeout(50)
   assert.equal(await p.locator('#cobub').isVisible(),false);assert.equal(await p.evaluate(()=>{coChat();return CO.chat}),true,'Fragen geht weiter');await x.click();assert.equal(await p.evaluate(()=>CO.chat),false);assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS Fragen in der Partie: Aus jeder Antwort führt ein Weg zurück zum Spiel')
}
