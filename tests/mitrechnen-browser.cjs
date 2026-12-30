/* In einer Partie gegen den Computer rechnet die App gespielte Stellungen leise mit (#300, 17d-mitrechnen.js). Danach ist die Auswertung
   ohne Warten da. Während der Partie verrät nichts einen Fehler, der Gegner wartet nie, und gegen Menschen rechnet nichts.
   Stockfish rechnet echt, nur mit weniger Zeit. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
// Weiß stellt die Dame ein
const ICH=['e2e4','f1c4','d1h5','a2a3','h2h3'],ER=['e7e5','g8f6','f6h5','h5f4','f4g2']
module.exports=async function mitrechnen(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:0,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:1000,eloN:9}})
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'}),errors=[],puts=[],rufe=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let partie=null
 try{
  await p.route(/\/api\/games(\?.*)?$/,r=>{if(r.request().method()!=='POST')return r.fulfill({json:{total:0,games:[]}});partie={id:77,...r.request().postDataJSON().record,analysis:null,summary:null};return r.fulfill({json:{id:77}})})
  await p.route(/\/api\/games\/77$/,r=>{if(r.request().method()==='PUT'){const b=r.request().postDataJSON();puts.push(b);Object.assign(partie,b);return r.fulfill({json:{ok:true}})}return r.fulfill({json:partie})})
  await p.route('**/api/analyse/**',r=>{rufe.push(r.request().url());return r.fulfill({json:{alive:true,games:[]}})})
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0','coach-on':'0'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{
   // Jede Anfrage an den Rechner mitschreiben, Zeiten kürzen
   window.go=[];window.stopp=0;const init=sfInit;sfInit=async()=>{const ok=await init();if(ok&&!SF.w.__mit){const s=SF.w.postMessage.bind(SF.w);SF.w.__mit=1;let fen='';SF.w.postMessage=m=>{if(m.startsWith('position fen '))fen=m.slice(13);if(m==='stop')stopp++;if(m.startsWith('go '))go.push([fen,m,mode]);s(m.replace(/movetime (\d+)/,(x,n)=>'movetime '+Math.ceil(n/8)))}}return ok}
   window.ant=[];charMove=()=>{const u=ant.shift();if(u)setTimeout(()=>{if(mode!=='play'||!game)return;mvUci(game,u);thinking=false;if(!afterMove())draw()},40)}
   window.ich=async u=>{mvUci(game,u);thinking=false;if(!afterMove()){draw();computer()}await new Promise(r=>setTimeout(r,90))}
   // Was man von der Partie sieht und hört
   window.sicht=()=>[...document.querySelectorAll('#sprech,#msg,#cobub,#board,#moves,#spsay,.zhead')].map(e=>e.outerHTML.replace(/\d+:\d\d/g,'')).join('|')
   window.neu=(col='w')=>{ls.set('ot-spsave','');MR.da.clear();MR.zwei.clear();go.length=0;CO.on=false;goTab('spielen');spStart(spOpp('lotte'),col,'off');CO.on=false;CO.pre=null;draw()}
   window.fertig=()=>!MR.an&&!mrNaechste(mrStand(game))})
  // 1 · Während der Partie: jede gespielte Stellung einmal, nie die, über die gerade nachgedacht wird
  await p.evaluate(E=>{neu();ant=E},ER);await p.waitForTimeout(400);assert.deepEqual(await p.evaluate(()=>[go.length,SF.ok]),[0,null],'Vor dem ersten Zug lädt und rechnet nichts')
  for(const [i,u] of ICH.slice(0,4).entries()){
   await p.evaluate(u=>ich(u),u);await p.waitForFunction(()=>game.turn()==='w'&&!thinking);const vor=await p.evaluate(()=>sicht());await p.waitForFunction(()=>fertig())
   const [am,da,n]=await p.evaluate(()=>[MR.da.has(game.fen()),mrStand(game).fens.slice(0,-1).every(f=>MR.da.has(f)),go.length]);assert.equal(am,false,'Die Stellung vor dir bleibt unberührt');assert.equal(da,true,'Zug '+(i+1))
   assert.equal(await p.evaluate(()=>sicht()),vor,'Nichts verrät einen Fehler');if(i===2)assert.ok(await p.evaluate(()=>go.some(x=>x[1].includes('1200'))),'Die verschenkte Dame wird genauer geprüft');assert.ok(n>0)
  }
  const einmal=await p.evaluate(()=>{const n={};for(const [f,m] of go){const k=f+m;n[k]=(n[k]||0)+1}return Math.max(...Object.values(n))});assert.equal(einmal,1,'Keine Stellung zweimal')
  // 2 · Der Gegner oder der Trainer braucht den Rechner: Leises Rechnen hört sofort auf und wird verworfen
  const vorrang=await p.evaluate(async()=>{const f=game.fen(),alt='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',s0=stopp;const leise=evalPos(alt,60000,40);SF.leise={ab:false};await new Promise(r=>setTimeout(r,150));const t=performance.now(),u=await sfMove(f,5,80),ms=performance.now()-t;await leise;SF.leise=null;return {ms,u:!!u,stopp:stopp-s0,weg:!MR.da.has(alt)}})
  assert.ok(vorrang.ms<1500&&vorrang.u&&vorrang.stopp===1&&vorrang.weg,JSON.stringify(vorrang))
  // Was der Trainer selbst rechnet, wird nicht noch einmal gerechnet
  assert.deepEqual(await p.evaluate(async()=>{const f=mrStand(game).fens[2];go.length=0;const a=await evalPos(f,300),b=await evalPos(f,300);a.pv.push('x');return [go.length,b.pv.includes('x'),(await evalPos(f,300)).pv.includes('x')]}),[0,false,false],'Gemerktes bleibt unverändert')
  // Ist die App nicht zu sehen, ruht alles
  assert.equal(await p.evaluate(async()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});MR.da.clear();const r=await mrLauf();delete document.hidden;return r}),false);await p.evaluate(()=>mrLauf())
  // 3 · Das Ende: gespeichert, dann liegt die Auswertung ohne Zutun auf dem Server
  await p.evaluate(u=>ich(u),ICH[4]);await p.waitForFunction(()=>game.turn()==='w'&&!thinking);await p.evaluate(()=>{PG.over={res:'0-1',why:'resign'};finishTrainerGame()})
  for(let i=0;i<60&&!puts.length;i++)await p.waitForTimeout(200);assert.equal(puts.length,1,'Ausgewertet, ohne dass jemand darauf wartet');assert.equal(puts[0].analysis.an.length,11);assert.equal(puts[0].analysis.eng,'Stockfish');assert.ok(puts[0].summary.blun>=1&&puts[0].summary.why.ix)
  // „Analysieren“ fragt den Rechner nicht mehr
  await p.evaluate(()=>{go.length=0;$('playan').onclick()});await p.waitForFunction(()=>view==='game'&&GV.cls.length>0&&!GV.busy);assert.deepEqual(await p.evaluate(()=>go),[],'Alles lag bereit');assert.ok(await p.evaluate(()=>keyMoves().some(k=>GV.san[k]==='Qh5')),'Die verschenkte Dame ist dabei')
  // 4 · Gegen Menschen rechnet nichts mit
  assert.deepEqual(await p.evaluate(async()=>{neu();for(const u of ['e2e4','e7e5','g1f3'])mvUci(game,u);await new Promise(r=>setTimeout(r,300));MR.da.clear();go.length=0;const r=[];for(const m of ['duo','match','lichess']){const alt=mode;mode=m;r.push(mrPartie(),await mrLauf());mode=alt}r.push(go.length);return r}),[false,false,false,false,false,false,0])
  assert.deepEqual(errors,[])
  console.log('PASS: Gespielte Stellungen werden leise mitgerechnet, der Gegner wartet nie, und nach der Partie ist die Auswertung sofort da')
 }catch(e){throw Object.assign(e,{message:e.message+' '+errors.join('\n')})}finally{await p.close()}
}
