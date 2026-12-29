/* Ist ein Gegner in der Reise gerade dran, ist jede Partie gegen ihn die Partie der Geschichte, egal wo sie beginnt (René, 27.12.2026):
   Texte, Bedenkzeit und Sieg wie aus dem Kapitel. Vorgaben bleiben Übung, alle anderen Gegner bleiben frei. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function reisepartie(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5},pro:1,stgV:1,stg:99}})
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>one(browser,out,...r)))
 console.log('PASS: Reisepartie aus Spielen: Karte, Einrichtung, Heute, Texte, Uhr, Sieg, Niederlage, Revanche und Vorgabe')
}
async function one(browser,out,width,height,theme,lang){
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1',tc:'5+3'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  await p.evaluate(()=>{charMove=()=>{};window.__alt=JSON.stringify(HJ.s);window.bis=k=>{const all=HCH.flatMap(c=>c.steps);HJ.s=JSON.parse(__alt);HJ.s.done={};for(const s of all.slice(0,all.findIndex(s=>s.k===k)))HJ.s.done[s.k]=1;HJ.s.duel=null;ls.set('ot-spsave','');CK.tc='5+3';setView('coach');goTab('spielen')}})
  const stand=()=>p.evaluate(()=>[HJ.s.duel?.k||null,SP.c,CK.tc,curChar().elo]),fits=async w=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' passt'+at)
  // 1 · Von der Karte des Gegners: Ben ist dran, die Karte sagt es, die Partie beginnt mit den Sätzen der Geschichte
  // Die erste Kachel führt direkt ans Brett, seine Karte liegt auf der Gegnerseite.
  await p.evaluate(()=>bis('bru2'));assert.equal(await p.locator('#spside [data-td=bot-ben]').count(),0,'Ben steht nur einmal da'+at);await p.locator('#spside [data-td=next]').click();await p.waitForFunction(()=>mode==='play'&&!SPV.sel);assert.deepEqual((await stand()).slice(0,2),['bru2','ben'],'Die Kachel startet das Duell'+at)
  await p.evaluate(()=>bis('bru2'));await p.locator('#spBots [data-td=more]').click();await p.locator('#spsetup [data-spc=ben]').click();assert.ok((await p.locator('#prStand').innerText()).startsWith(await p.evaluate(()=>T('tab.hero')+' · ')),'Karte nennt die Reise'+at);await fits('Karte');if(out)await p.screenshot({path:path.join(out,`reisepartie-karte-${lang}-${width}.png`)})
  await p.locator('#cpw [data-pract=play]').click();await p.waitForFunction(()=>mode==='play'&&!SPV.sel);const [k,c,tc]=await stand();assert.deepEqual([k,c,tc],['bru2','ben','off'],'Partie der Geschichte, ohne Uhr wie dort'+at)
  assert.deepEqual(await p.evaluate(()=>hjSay(curChar(),'start')),await p.evaluate(()=>{const d=HJ_DS.bru2;return(d[HJ_DE()?'start':'start_en']||d.start).map(t=>t.replace(/\{n\}/g,hjName()))}),'Der Gegner spricht wie in der Geschichte')
  await p.waitForFunction(()=>$('cobub').innerText.includes(hjNm(HL(hjStep('bru2').task,'say')).slice(0,25)));if(out)await p.screenshot({path:path.join(out,`reisepartie-brett-${lang}-${width}.png`)})
  // Gewonnen: Die Szene ist geschafft, Gold führt zurück ins Kapitel, die eigene Bedenkzeit gilt wieder
  await p.evaluate(()=>{side='w';['e4','e5','Qh5','Nc6','Bc4','Nf6','Qxf7#'].forEach(m=>game.move(m));hjGameEnd()});assert.deepEqual(await p.evaluate(()=>[!!HJ.s.done.bru2,HJ.s.duel,game.__story,CK.tc,ls.get('ot-tc','')]),[true,null,'bruecke','5+3','5+3'],'Der Sieg zählt für die Reise'+at)
  // Danach ist Ben wieder ein freier Gegner
  assert.deepEqual(await p.evaluate(()=>{ls.set('ot-spsave','');spStart(spOpp('ben'),'w','5+3');return[HJ.s.duel,CK.tc,hjSay(curChar(),'start')]}),[null,'5+3',null],'Nach dem Sieg wieder frei'+at)
  // 2 · Aus der Einrichtung: Szene steht da, die Uhr der Geschichte ist die einzige Wahl. Kai spielt mit Uhr
  await p.evaluate(()=>{bis('gew2');cpOpen('kai')});assert.equal(await p.locator('[data-spstep]').getAttribute('data-spstep'),'gew2');assert.deepEqual(await p.locator('#prUhr').evaluate(b=>[b.textContent,b.disabled]),['10+5',true],'Die Zeit der Geschichte steht fest');await fits('Farbe und Zeit');if(out)await p.screenshot({path:path.join(out,`reisepartie-zeit-${lang}-${width}.png`)})
  await p.locator('#cpw [data-pract=play]').click();await p.waitForFunction(()=>mode==='play'&&!SPV.sel);assert.deepEqual((await stand()).slice(0,3),['gew2','kai','10+5'])
  // Verloren: Die Szene bleibt offen, die nächste Partie zählt wieder
  await p.evaluate(()=>{side='w';['f3','e5','g4','Qh4#'].forEach(m=>game.move(m));hjGameEnd()});assert.deepEqual(await p.evaluate(()=>[!!HJ.s.done.gew2,HJ.s.duel,spStep('kai').k]),[false,null,'gew2'],'Niederlage'+at)
  // Ein anderer Gegner bleibt frei und vergisst eine abgebrochene Station
  await p.evaluate(()=>{bis('gew2');HJ.s.duel={k:'gew2',bot:'kai'};spStart(spOpp('ben'),'w','10+5')});assert.deepEqual((await stand()).slice(0,3),[null,'ben','10+5'],'Ein anderer Gegner bleibt frei'+at);await p.evaluate(()=>{bis('gew2');cpOpen('ben')});assert.deepEqual([await p.locator('[data-spstep]').count(),await p.locator('#cpw [data-sptc]').count()],[0,1])
  // 3 · Vorgabe und Lernpartie zählen nicht für die Reise
  for(const x of ['queen','learn']){await p.evaluate(x=>{bis('bru2');HJ.s.duel={k:'bru2',bot:'ben'};spStart(spOpp('ben'),'w','off',x)},x);assert.equal((await stand())[0],null,'Übung bleibt Übung: '+x+at)}
  // 4 · Angenommene Revanche: höhere Stärke, der Sieg zählt für beides
  const ohne=await p.evaluate(()=>{bis('bru2');return spOpp('ben').elo});await p.evaluate(()=>{HJ.s.riv={ben:{lv:0,on:1,next:1}};spStart(spOpp('ben'),'w','off')});assert.deepEqual(await stand(),['bru2','ben','off',ohne+200],'Revanche'+at);assert.equal(await p.evaluate(()=>RV.active),'ben')
  await p.evaluate(()=>{side='w';['e4','e5','Qh5','Nc6','Bc4','Nf6','Qxf7#'].forEach(m=>game.move(m));hjGameEnd();rvAfter()});assert.deepEqual(await p.evaluate(()=>[!!HJ.s.done.bru2,HJ.s.riv.ben.lv]),[true,1],'Sieg zählt für Reise und Revanche'+at)
  // Neue Reise: Karte, Liste und Partie nennen dieselbe Stärke. Eine Übung bleibt bei der gewohnten.
  assert.deepEqual(await p.evaluate(()=>{bis('bru2');HJ.s.ngp=1;const vorher=spOpp('ben').elo;spStart(spOpp('ben'),'w','off');const partie=curChar().elo;bis('bru2');HJ.s.ngp=1;spStart(spOpp('ben'),'w','off','learn');return[vorher,partie,curChar().elo]}),[ohne+150,ohne+150,ohne],'Neue Reise'+at)
  // 5 · Von „Heute“: Ohne Uhr geht es sofort los, mit Uhr nennt ein Hinweis die Zeit, und sie läuft erst mit dem ersten Zug
  await p.evaluate(()=>{bis('bru2');window.tdOpp=()=>spOpp('ben');tdPlay()});assert.equal((await stand())[0],'bru2')
  await p.evaluate(()=>{bis('gew2');window.tdOpp=()=>spOpp('kai');tdPlay()});await p.waitForFunction(()=>document.querySelector('#hjtoast.on')?.innerText.includes('10 + 5'));await p.waitForFunction(()=>HJ.s.duel?.k==='gew2'&&mode==='play');assert.equal((await stand())[2],'10+5')
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
