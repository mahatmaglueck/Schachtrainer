/* Warum ein Fehler passiert ist: Vermutung aus Brett und Uhr, Schlagwort am Brett, unter dem Brett, in der Zugliste und als Summe.
   Die eigene Wahl zählt mehr und bleibt. Muster gibt es erst ab drei von fünf Partien. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// [erwartet, Züge (der letzte ist der Fehler), Antwort, Bedenkzeit, Restzeit davor, Einstufung, Anfangsstellung]
const FAELLE=[
 ['rush','e4 e5 Nf3 Nc6 Nxe5','c6e5',2,500],['rush','e4 e5 Bc4 Nf6 Qh5','f6h5',1,480],['rush','e4 e5 Qh5 Nc6 Nf3','',2,400,'mmate'],
 ['miss','e4 g6 b3 Bg7 Nf3','g7a1',null],['miss','e4 e5 Nh3 Qh4 Ng5','h4g5',20,400],
 ['calc','e4 e5 Nf3 Nf6 Bc4 Nxe4 Bxf7+','e8f7',60,500],['calc','e4 e5 Nf3 d6 Bc4 h6 Bxf7+','e8f7',null],
 ['plan','e4 e5 Nf3 Nc6 a3','g8f6',20,500],['plan','d4 d5 Nf3 Nf6 h4','c7c5',null],
 ['wert','Rxd5','e6d5',30,400,'blun','6k1/5ppp/4p3/3n4/8/8/5PPP/3R2K1 w - - 0 1'],['wert','e4 e5 Nf3 Nc6 Bb5 a6 Bxc6','d7c6',null],
 ['zeit','e4 e5 Nf3 Nc6 Nxe5','c6e5',2,20],['zeit','e4 e5 Nf3 Nc6 a3','g8f6',5,50],
 // Hier vermutet der Trainer bewusst nichts: zwei Ursachen zugleich, sofort zurückgeschlagen, ausgelassenes Matt nach langem Nachdenken
 ['offen','e4 g6 b3 Bg7 Nf3','g7a1',1,500],['offen','e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 bxc6','d2d4',1,500,'mist'],['offen','e4 e5 Qh5 Nc6 Nf3','',40,400,'mmate'],['offen','e4 e5 Nf3 Nc6 Nxe5','c6e5',null],
]
const PGN=`[White "tester"]
[Black "Mila"]
[Result "0-1"]
[TimeControl "600+0"]

1. e4 {[%clk 0:09:58]} e5 {[%clk 0:09:58]} 2. Bc4 {[%clk 0:09:50]} Nf6 {[%clk 0:09:50]} 3. Nc3 {[%clk 0:09:30]} Bc5 {[%clk 0:09:30]} 4. Qh5 {[%clk 0:09:28]} Nxh5 {[%clk 0:09:20]} 5. a3 {[%clk 0:09:00]} d6 {[%clk 0:09:00]} 6. Nf3 {[%clk 0:08:40]} O-O {[%clk 0:08:40]} 7. d3 {[%clk 0:08:20]} Nf4 {[%clk 0:08:20]} 8. Nh4 {[%clk 0:08:00]} Qxh4 {[%clk 0:07:50]} 0-1`
module.exports=async function ursache(browser,out){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:834}})
 const seite=async(width,colorScheme='light',lang='de')=>{
  const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],puts=[]
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const g={id:41,source:'app',white:'tester',black:'Mila',result:'0-1',my_color:'w',played_at:1790000000,time_control:'600+0',pgn:PGN,analysis:null,summary:null,puzzles:null}
  await p.route('**/api/games?**',r=>r.fulfill({json:{total:1,games:[{...g,ready:true}]}}))
  await p.route('**/api/analyse/waiting',r=>r.fulfill({json:{alive:true,games:[],why:g.summary?.why?[]:[41]}}))
  await p.route(/\/api\/games\/\d+$/,r=>{if(r.request().method()!=='PUT')return r.fulfill({json:g});const b=r.request().postDataJSON();puts.push(b);Object.assign(g,b);r.fulfill({json:{ok:true}})})
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  const start=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)}
  await start()
  // Die Bewertung kommt aus fertigen Zahlen: drei grobe Patzer in Zug 4, 5 und 8
  g.analysis=await p.evaluate(pgn=>{const {fens,uci}=parseGamePgn(pgn),cp=[30,30,30,30,30,30,30,-900,-900,-1500,-1500,-1500,-1500,-1500,-1500,-2500,-2500]
   cp.length=fens.length;for(let i=9;i<fens.length;i++)cp[i]=i<15?20:-900
   const best={7:'f6h5',15:'d8h4'};return{an:fens.map((f,i)=>{const b=best[i]||new Chess(f).moves({verbose:true}).map(m=>m.from+m.to)[0];return{cp:cp[i],mate:null,best:b,pv:[b],depth:14,src:'Stockfish',stm:f.split(' ')[1]==='w'?1:-1}}),eng:'Stockfish'}},PGN)
  g.summary={blun:2,mist:0,inacc:0,mmate:0,src:'app'}
  return{p,errors,puts,g,start,auf:async()=>{await p.evaluate(()=>{goPartien();return loadList(true)});await p.locator('#glrows [data-an="41"]').click();await p.waitForFunction(()=>view==='game'&&GV.cls.length>0&&Z.open)}}
 }
 await Promise.all([
  // 1 · Die Vermutungen
  (async()=>{const {p,errors}=await seite(1280)
   const ist=await p.evaluate(F=>F.map(([soll,zuege,antwort,t,rest,art='blun',fen])=>{const g=new Chess(fen),fens=[g.fen()],uci=[];for(const s of zuege.split(' ')){const m=g.move(s);uci.push(m.from+m.to);fens.push(g.fen())}
    const i=uci.length-1,clocks={};if(t!=null){clocks[i-2]=rest;clocks[i]=rest-t}
    const an=fens.map(()=>({cp:0,best:null,pv:[]}));an[i+1]={cp:0,best:antwort||null,pv:antwort?[antwort]:[]}
    const L=uwListe({fens,uci,an,my:fens[i].split(' ')[1],clocks:t==null?{}:i<2?{[i]:600-t}:clocks,tc:'600+0'},k=>k===i?art:'')
    return[L[0].c,JSON.stringify(L[0])]}),FAELLE)
   assert.deepEqual(ist.map(x=>x[0]),FAELLE.map(f=>f[0]),JSON.stringify(ist,null,1))
   assert.equal('t' in JSON.parse(ist[3][1])||'r' in JSON.parse(ist[3][1]),false,'Ohne Uhr bleiben die Zeiten leer')
   const m=await p.evaluate(()=>{const e=(c,by)=>[{p:4,k:'blun',c,by}],o=[],M=uwMuster;return{zwei:M([e('miss'),e('miss'),o,o,o]),drei:M([e('miss','b'),o,e('miss','b'),o,e('miss','n')]),wahl:M([[{c:'miss',s:'calc'}],e('calc'),e('calc'),o,o]).c,wenig:M([e('miss'),e('miss'),e('miss')]),
    weg:M([o,o,o,o,o,e('rush'),e('rush'),e('rush'),o,o]),offen:M([e('offen'),e('offen'),e('offen'),e('offen'),e('offen')])}})
   assert.deepEqual(m,{zwei:null,drei:{c:'miss',n:3,art:'da',fig:'b'},wahl:'calc',wenig:null,weg:{c:'rush',n:0,art:'weg'},offen:null})
   // Auf dem Brett nur dort, wo keine Figur steht, auch gedreht
   assert.deepEqual(await p.evaluate(()=>[uwPlatz('8/8/8/8/3Q4/8/8/8 w - - 0 1','d4',3,false),uwPlatz('8/8/8/8/3Q1p2/8/8/8 w - - 0 1','d4',3,false),uwPlatz('8/8/8/8/3Q1p2/8/8/8 w - - 0 1','d4',3,true),uwPlatz('8/8/8/8/1p1Q1p2/8/8/8 w - - 0 1','d4',3,false)]),['rechts','links','rechts',null])
   assert.deepEqual(errors,[]);await p.close()})(),
  // 2 · Am Brett: an jedem groben Patzer, änderbar, bleibt nach dem Neuladen, die Summe folgt
  ...[[390,'light','de'],[390,'dark','ru'],[1280,'dark','de']].map(async([w,farbe,lang])=>{const s=await seite(w,farbe,lang),{p}=s;await s.auf()
   const brett=()=>p.locator('#zboard').evaluate(e=>{const r=e.getBoundingClientRect();return[r.left+scrollX,r.top+scrollY,r.width].map(Math.round)}),T=k=>p.evaluate(k=>T(k),k)
   const L=await p.evaluate(()=>uwPartie().map(e=>[e.p,e.k,e.c]));assert.deepEqual(L,[[6,'blun','rush'],[14,'blun','miss']])
   const sehen=async(k,wort)=>{await p.evaluate(k=>goMove(k),k);assert.equal(await p.locator('#uwKopf').innerText(),wort);assert.equal(await p.locator('#zvlbl .uw').innerText(),wort);assert.ok((await p.locator('#ztext .tsl .uw').allInnerTexts()).includes(wort))}
   await sehen(6,await T('uw.rush')+'?');const vor=await brett()
   if(out)await p.screenshot({path:path.join(out,`ursache-${lang}-${w}-${farbe}.png`)})
   await p.locator('#uwKopf').click();assert.equal(await p.locator('#uwWahl [data-uw]').count(),7);assert.deepEqual(await brett(),vor,'Das Brett bleibt stehen')
   if(out)await p.screenshot({path:path.join(out,`ursache-wahl-${lang}-${w}-${farbe}.png`)})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'nichts ragt hinaus');assert.ok((await p.locator('#uwWahl button').evaluateAll(B=>B.map(b=>b.getBoundingClientRect().height))).every(h=>h>=44))
   await p.locator('#uwWahl [data-uw=calc]').click();assert.equal(await p.locator('#uwWahl').count(),0);assert.equal(await p.locator('#uwKopf').innerText(),await T('uw.calc'),'Bestätigt: ohne Fragezeichen')
   await sehen(14,await T('uw.miss')+'?')
   for(let i=0;i<60&&!s.g.puzzles?.why;i++)await p.waitForTimeout(100);assert.deepEqual([s.g.puzzles.why,s.g.summary.why.e.map(e=>e.s||e.c)],[{6:'calc'},['calc','miss']])
   await p.evaluate(()=>zSchluss());assert.equal(await p.locator('#zsrc').innerText(),(await T('lb.arbeit')).replace('{l}',`1 × ${await T('uw.calc')}, 1 × ${await T('uw.miss')}`));assert.equal(await p.locator('#uwKopf').count(),0)
   if(out)await p.screenshot({path:path.join(out,`ursache-summe-${lang}-${w}-${farbe}.png`)})
   await p.evaluate(()=>localStorage.removeItem('ot-pz-'+GV.id));await s.start();await s.auf();await sehen(6,await T('uw.calc'))
   // Noch einmal getippt: die eigene Wahl ist wieder weg
   await p.locator('#uwKopf').click();await p.locator('#uwWahl [data-uw=calc]').click();assert.equal(await p.locator('#uwKopf').innerText(),await T('uw.rush')+'?')
   assert.deepEqual(s.errors,[]);await p.close()}),
  // 3 · Ältere Partien bekommen ihre Ursachen nebenher, ohne neue Bewertung. Im Profil steht das Muster.
  (async()=>{const s=await seite(390),{p}=s;await p.waitForFunction(()=>!!PRF.wecker);await p.evaluate(()=>PRF.wecker());await p.waitForFunction(()=>PRF.ohne.size===1&&!!PRF.wecker)
   assert.deepEqual(s.puts.map(b=>Object.keys(b)),[['summary']]);assert.deepEqual([s.g.summary.blun,s.g.summary.why.e.map(e=>[e.p,e.c,e.t])],[2,[[6,'rush',2],[14,'miss',20]]])
   // Die Trainerseite holt dieselben Zahlen noch einmal vom Server. Beide müssen gleich sein, sonst gewinnt, wer zuletzt kommt.
   const why={v:1,e:[{p:6,k:'blun',c:'miss',by:'b'}]},daten={games:[1,2,3,4,5].map(id=>({id,played_at:1790000000+id,my_color:'w',result:'0-1',source:'app',summary:{blun:1,why:id<4?why:{v:1,e:[]}}})),tac:{n:0,themes:{}},srv:{}}
   await p.route('**/api/insights',r=>r.fulfill({json:daten}));await p.evaluate(d=>{TV.data=d;setView('coach');tvDevelopment()},daten)
   assert.equal(await p.locator('#uwThema').textContent(),'Übersehen · In 3 von 5 Partien. Meist war es ein Läufer.')
   assert.deepEqual(s.errors,[]);await p.close()})(),
 ])
 console.log('PASS: Ursachen je Fehler: vermutet, änderbar, gezählt, Muster erst ab drei von fünf Partien')
}
