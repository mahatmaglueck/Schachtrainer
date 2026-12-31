/* Partien werden von selbst geprüft, wenn es der Server nicht tut: leise nebenher, neueste zuerst, „Jetzt prüfen“ geht vor.
   Danach zeigt das Analysebrett die Fehler sofort. Stockfish rechnet echt, nur mit wenig Zeit. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const PGN='[White "tester"]\n[Black "Mila"]\n[Result "0-1"]\n\n1. e4 e5 2. Bc4 Nf6 3. Nc3 Bc5 4. Qh5 Nxh5 5. a3 Nf4 6. h3 Nxg2+ 0-1'
module.exports=async function pruefen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:834}})
 const seite=async(width,colorScheme='light')=>{
  const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],puts=[],W={alive:false,fragen:0}
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const G=new Map([31,32,33,34].map((id,i)=>[id,{id,source:'lichess',white:'tester',black:'Gegner '+id,result:'0-1',my_color:'w',played_at:1790000000-i*86400,time_control:'600+0',pgn:PGN,analysis:null,summary:null}]))
  Object.assign(G.get(33),{summary:{blun:7,mist:0,inacc:0,mmate:0,src:'lichess'}})
  Object.assign(G.get(34),{summary:{blun:1,mist:0,inacc:0,mmate:0,src:'app'},analysis:{an:[1],eng:'x'}})
  const zeile=({pgn,analysis,...g})=>({...g,ready:!!analysis?.an})
  await p.route('**/api/analyse/waiting',r=>{W.fragen++;r.fulfill({json:{alive:W.alive,games:[...G.values()].filter(g=>!g.analysis).map(g=>({id:g.id,sum:!!g.summary}))}})})
  await p.route('**/api/games?**',r=>r.fulfill({json:{total:G.size,games:[...G.values()].map(zeile)}}))
  await p.route('**/api/insights',r=>r.fulfill({json:{games:[...G.values()].map(zeile),tac:{n:0,themes:{}},srv:{backend:'none',sf:false,alive:false,open:2,cron:'cron'}}}))
  await p.route(/\/api\/games\/\d+$/,r=>{const id=+r.request().url().split('/').pop(),g=G.get(id);if(r.request().method()!=='PUT')return r.fulfill({json:g});const b=r.request().postDataJSON();puts.push([id,b]);if(!(b.auto&&g.analysis))for(const k of ['analysis','summary'])if(b[k])g[k]=b[k];r.fulfill({json:{ok:true}})})
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  // Wartezeiten überspringen
  const weiter=async()=>{await p.waitForFunction(()=>!!PRF.wecker);await p.evaluate(()=>PRF.wecker())}
  const liste=async()=>{await p.evaluate(()=>{goPartien();return loadList(true)});await p.evaluate(()=>{L.show=9;renderList()})}
  return{p,errors,puts,W,G,weiter,liste,knopf:id=>p.locator(`#glrows [data-id="${id}"] .tgb button`).first(),stand:id=>p.locator(`#glrows [data-id="${id}"] .gl-bs`)}
 }
 await Promise.all([
  // 1 · Von selbst, während man in der Liste blättert. Danach sind die Fehler ohne Wartezeit da.
  (async()=>{const s=await seite(390),{p}=s;await s.liste()
   assert.deepEqual([await s.knopf(31).innerText(),await s.knopf(33).innerText(),await s.knopf(34).innerText()],['Jetzt prüfen','Jetzt prüfen','Analysieren'],'Nur was offen ist, lässt sich prüfen')
   assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#glrows .tgb button')].filter(b=>{const r=document.createRange();r.selectNodeContents(b);const t=r.getBoundingClientRect(),k=b.getBoundingClientRect();return Math.abs(t.top+t.bottom-k.top-k.bottom)>5||Math.abs(t.left+t.right-k.left-k.right)>3}).length),0,'Schrift in der Mitte der Knöpfe')
   assert.notEqual(await s.stand(33).locator('.gl-b').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)','Die Fehlerzahl steht auf Farbe, sonst sieht man sie nicht')
   if(out)await p.locator('#glrows').screenshot({path:path.join(out,'pruefen-liste-390.png')})
   await s.weiter();await p.waitForFunction(()=>L.rows.find(g=>g.id===31).ready)
   assert.equal(await s.knopf(31).innerText(),'Analysieren');assert.match(await s.stand(31).innerText(),/\?\?/,'Die Fehlerzahl steht in der Zeile')
   const [id,b]=s.puts[0];assert.deepEqual([id,b.auto,b.analysis.an.length,b.summary.blun>=1,s.puts.length],[31,true,13,true,1]);assert.ok(b.analysis.an.every(e=>'cp' in e&&'mate' in e&&Array.isArray(e.pv)))
   await s.weiter();await p.waitForFunction(()=>L.rows.find(g=>g.id===32).ready);await s.weiter();await p.waitForFunction(()=>L.rows.find(g=>g.id===33).ready)
   assert.deepEqual([s.puts[2][0],s.puts[2][1].summary.src,s.G.get(33).summary.blun,s.G.get(33).summary.why.v],[33,'lichess',7,1],'Zahlen von Lichess bleiben stehen')
   await s.knopf(31).click();await p.waitForFunction(()=>view==='game'&&GV.cls.length>0)
   assert.equal(await p.locator('#gstart').isVisible(),false,'Kein zweites „Analysieren“ am Brett');assert.ok(await p.evaluate(()=>keyMoves().some(k=>GV.san[k]==='Qh5')),'Die verschenkte Dame ist dabei')
   if(out)await p.screenshot({path:path.join(out,'pruefen-brett-390.png')})
   assert.deepEqual(s.errors,[]);await p.close()})(),
  // 2 · „Jetzt prüfen“ geht vor, das Laufende wartet. Ein offenes Menü bleibt stehen, geöffnet wird dort auch ohne Prüfung.
  (async()=>{const s=await seite(1280,'dark'),{p}=s
   await p.evaluate(()=>{window.langsam=true;const alt=evalPos;evalPos=async(...a)=>{while(window.langsam)await new Promise(r=>setTimeout(r,20));return alt(...a)}});await s.liste()
   await s.weiter();await p.waitForFunction(()=>PRF.jetzt?.id===31);assert.match(await s.stand(31).innerText(),/wird geprüft · 0 %/);assert.equal(await s.knopf(31).isDisabled(),true)
   await s.knopf(33).click();assert.equal(await s.stand(33).innerText(),'kommt als Nächstes dran')
   if(out)await p.locator('#glrows').screenshot({path:path.join(out,'pruefen-vorgezogen-1280.png')})
   await p.locator('#glrows [data-id="32"] .glopt').click();const menue=p.locator('#glrows .gl-menu');assert.match(await menue.innerText(),/^Öffnen/)
   await p.evaluate(()=>{window.langsam=false});await p.waitForFunction(()=>L.rows.find(g=>g.id===33).ready);assert.deepEqual([s.puts.map(x=>x[0]),s.puts[0][1].auto,await menue.count()],[[33],true,1],'Zuerst die gewünschte, das Menü bleibt offen')
   await menue.locator('[data-a=auf]').click();await p.waitForFunction(()=>view==='game'&&GV.srvId===32);assert.equal(await p.locator('#gstart').isVisible(),true,'Ungeprüft öffnen geht auch')
   // Am Brett denkt jemand nach: Im Hintergrund rechnet nichts.
   await p.evaluate(()=>PRF.wecker?.());await p.waitForTimeout(400);assert.deepEqual([s.puts.length,await p.evaluate(()=>PRF.jetzt)],[1,null])
   await p.evaluate(()=>goPartien());await s.weiter();await p.waitForFunction(()=>L.rows.find(g=>g.id===31).ready,null,{timeout:15000})
   assert.deepEqual(s.errors,[]);await p.close()})(),
  // 4 · Eine eigene Startstellung (Vorgabe, Schach960) kann der Server nicht lesen: Die prüft das Gerät auch dann, wenn der Server sonst alles übernimmt.
  (async()=>{const s=await seite(390),{p}=s,uci=[],offen=[31,32];s.W.alive=true
   await p.route('**/api/games/pending**',r=>r.fulfill({json:offen.filter(id=>!s.G.get(id).summary).map(id=>({id,pgn:s.G.get(id).pgn}))}));await p.route('**/api/games/uci',r=>{uci.push(...r.request().postDataJSON().items);r.fulfill({json:{saved:1}})})
   s.G.get(32).pgn='[Variant "Chess960"]\n[SetUp "1"]\n[FEN "rk5r/pppppppp/8/8/8/8/PPPPPPPP/RK5R w KQkq - 0 1"]\n[Result "1-0"]\n\n1. O-O O-O-O 2. e4 e5 3. d4 exd4 1-0'
   await s.liste();await s.weiter();await p.waitForFunction(()=>L.rows.find(g=>g.id===32).ready);assert.deepEqual([s.puts.map(x=>x[0]),uci.map(x=>x.id)],[[32],[31]]);assert.equal(s.puts[0][1].analysis.an.length,7)
   assert.deepEqual(s.errors,[]);await p.close()})(),
  // 3 · Prüft der Server von selbst, rechnet der Browser nichts. Was sich nicht lesen lässt, hält die anderen nicht auf.
  (async()=>{const s=await seite(390),{p}=s;s.W.alive=true;await s.liste();await s.weiter();await p.waitForFunction(()=>!!PRF.wecker);assert.deepEqual([s.puts.length,s.W.fragen],[0,1])
   s.W.alive=false;s.G.get(31).pgn='kaputt';await s.weiter();await p.waitForFunction(()=>PRF.aus.has(31));await s.weiter();await p.waitForFunction(()=>L.rows.find(g=>g.id===32).ready);assert.deepEqual(s.puts.map(x=>x[0]),[32])
   await s.knopf(31).click();await p.waitForFunction(()=>/nicht geklappt/.test($('glmsg').textContent));assert.equal(await s.knopf(31).innerText(),'Jetzt prüfen')
   assert.deepEqual(s.errors,[]);await p.close()})(),
 ])
 console.log('PASS: Partien werden nebenher geprüft, „Jetzt prüfen“ geht vor, das Brett zeigt die Fehler sofort')
}
