/* Teilen ist überall dasselbe Feld unter dem Brett: Rätsel, FEN und PGN. Offene Aufgaben verraten nichts, Namen nur auf Wunsch. */
const assert=require('node:assert/strict'),path=require('node:path')
const {Chess}=require('../src/vendor/chess.js'),{tippe,server,seed}=require('./browser-fixture.cjs')
const PGN='[Event "Vereinsabend"]\n[Site "https://lichess.org/abc"]\n[Date "2026.12.20"]\n[White "Ada"]\n[Black "Ben"]\n[Result "1-0"]\n\n1. f3 e5 2. g4 Nc6 3. e4 1-0'
const VOR='rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2',FEN='rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq g3 0 2'
const X={t:'mate',ply:3,fen:VOR,pre:'g2g4',best:'d8h4',mine:'b8c6',loss:900,game:7,at:1766000000,opp:'Ada',line:['d8h4'],ok:1}
// Ein anderes Schachprogramm liest Kopf und Züge ohne Fehler.
const lies=t=>{const g=new Chess();assert.ok(g.load_pgn(t),'PGN lesbar: '+t);return{kopf:g.header(),zuege:g.history(),fen:g.fen()}}
module.exports=async function teilen(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([[390,'light','de',true],[320,'dark','ru',true],[1280,'light','de',false]].map(async([width,theme,lang,handy])=>{
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',acceptDownloads:true}),errors=[],post=[],at=` ${lang} ${width}`
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/api/mistakes?*',r=>r.fulfill({json:r.request().url().includes('type=mate&')||r.request().url().endsWith('type=mate')?[X]:[]}))
  await p.route('**/api/games/7',r=>r.fulfill({json:{id:7,pgn:PGN,my_color:'b'}}))
  await p.route('**/api/players?*',r=>r.fulfill({json:[{id:'zoe',name:'Zoë <b>'}]}))
  await p.route('**/api/share',r=>{post.push(r.request().postDataJSON());return r.fulfill({json:{ok:true}})})
  await p.addInitScript(([l,handy])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:'erna','coach-on':'1',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)
   window.kopie=[];window.geteilt=[];Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{kopie.push(t)}},configurable:true});Object.defineProperty(navigator,'share',{value:handy?async d=>{geteilt.push(d)}:undefined,configurable:true})},[lang,handy])
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced&&document.querySelector('#tdLos'))
   const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),shot=n=>out&&p.screenshot({path:path.join(out,`teilen-${n}-${lang}-${width}.png`),fullPage:true})
   const kein=()=>p.evaluate(()=>document.querySelectorAll('.cedw:not(.hide)').length),kopie=async id=>{await p.locator(id).click();return p.evaluate(()=>kopie.at(-1))}
   const feld=async()=>{assert.equal(await kein(),0,'Kein Fenster'+at);assert.ok(await p.locator('#bdTool #sow').isVisible(),'Feld unter dem Brett'+at);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Breite'+at)
    for(const b of await p.locator('#sow button:visible').all())assert.ok((await b.boundingBox()).height>=44,'Knopf hoch genug'+at)}
   // 1 · Eigener Fehler, noch offen: nur die Stellung
   await p.evaluate(()=>{MISTS.by=null;goTab('train');tvGo('mist:mate')});await p.waitForFunction(()=>TC.own&&TC.state==='try'&&!TC.busy&&TC.p?.own)
   await tippe(p.locator('#prepshare'));await feld();assert.equal(await p.locator('#tlPgn-t').textContent(),await T('tl.pos'));assert.equal(await p.locator('#sow input[type=checkbox]').count(),0)
   assert.ok(!/h4/.test(await p.locator('#sow').innerText()),'Lösung verraten'+at);assert.equal(await kopie('#tlFenCopy'),FEN);let g=lies(await kopie('#tlPgnCopy'));assert.deepEqual([g.zuege,g.fen,g.kopf.White],[[],FEN,'?']);assert.ok(!/Ada|Ben|lichess/.test(await p.evaluate(()=>kopie.at(-1))))
   assert.equal((await p.locator('#tlPgnCopy').innerText()).trim(),await T('mx.copied'));assert.ok(!(await p.evaluate(()=>$('hjtoast')?.textContent||'')).includes(await T('mx.copied')),'Meldung auf dem Brett'+at)
   assert.equal(await p.locator('#tlFenMehr').count(),handy?1:0);if(handy){await p.locator('#tlFenMehr').click();await p.locator('#tlPgnMehr').click();assert.deepEqual(await p.evaluate(()=>[geteilt[0].text,geteilt[1].text===kopie.at(-1)]),[FEN,true])}
   // 2 · Als Rätsel schicken: Nachricht und Knopf erst, wenn jemand gewählt ist
   assert.equal(await p.locator('#sogo').isVisible(),false);await p.locator('#soq').fill('Zoe');await p.locator('#sores .chip').click();await p.locator('#sonote').fill('Siehst du es?');await feld();await shot('fehler');await p.locator('#sogo').click()
   await p.waitForFunction(()=>$('somsg').textContent);assert.equal(await p.locator('#somsg').textContent(),await T('tl.sent'));assert.deepEqual(post,[{to:['zoe'],fen:VOR,moves:'g2g4 d8h4',note:'Siehst du es?'}]);assert.equal(await p.locator('#sogo').isVisible(),false)
   // Derselbe Knopf schließt das Feld wieder.
   await tippe(p.locator('#prepshare'));assert.equal(await p.locator('#sow').count(),0)
   // 3 · Gelöst: die ganze Partie, Namen nur mit Haken
   await p.evaluate(()=>tacAttempt({u:'d8h4',mv:{san:'Qh4#'}}));await p.waitForFunction(()=>TC.state==='solved');await tippe(p.locator('#prepshare'));await feld();await p.waitForFunction(()=>!$('tlPgnCopy').disabled);assert.equal(await p.locator('#tlPgn-t').textContent(),await T('tl.game'))
   g=lies(await kopie('#tlPgnCopy'));assert.deepEqual([g.zuege,g.kopf.White,g.kopf.Black,g.kopf.Event,g.kopf.Result],[['f3','e5','g4','Nc6','e4'],'?','?','Schachtrainer','1-0']);assert.equal(await kopie('#tlFenCopy'),FEN)
   await p.locator('#tlNamen').check();const mit=await kopie('#tlPgnCopy');assert.ok(mit.includes('[Black "Ben"]')&&mit.includes('Ada')&&!mit.includes('lichess.org'));lies(mit)
   // Anführungszeichen im Namen machen die Datei nicht kaputt.
   assert.ok((await p.evaluate(()=>tlPgn({names:true,headers:{White:'Ada "A" \\ B'}}))).includes('[White "Ada \\"A\\" \\\\ B"]'))
   const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#tlPgnFile').click()]);assert.equal(d.suggestedFilename(),'Schachtrainer.pgn');assert.equal(require('node:fs').readFileSync(await d.path(),'utf8'),mit);await shot('partie')
   // 4 · Normale Taktik: gelöst mit den Zügen der Lösung, auch wenn Schwarz beginnt
   await p.evaluate(()=>soPlay({id:'t1',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 30',moves:'h7h6 d1d8 g8h7 d8d7',rating:900,themes:'fork',themes_de:['Gabel']}));await p.waitForFunction(()=>TC.p?.id==='t1'&&TC.state==='try'&&!TC.busy);await tippe(p.locator('#prepshare'));g=lies(await kopie('#tlPgnCopy'));assert.deepEqual([g.zuege,g.fen],[[],'6k1/5pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 31'])
   await p.evaluate(()=>{BD.open.__close();TC.state='solved';draw()});await tippe(p.locator('#prepshare'));assert.equal(await p.locator('#tlPgn-t').textContent(),await T('tl.task'));const auf=await kopie('#tlPgnCopy');assert.ok(auf.includes('31. Rd8+ Kh7 32. Rd7 *'),auf);assert.deepEqual(lies(auf).zuege,['Rd8+','Kh7','Rd7'])
   assert.equal(await p.evaluate(()=>tlPgn({fen:'6k1/8/8/8/8/8/5PPP/6K1 b - - 0 7',san:['Kf7','h3']}).split('\n').at(-2)),'7... Kf7 8. h3 *')
   // 5 · Partieanalyse: erst beim Üben, dann in der Übersicht
   await p.evaluate(require('./review-fixture.cjs'));await p.locator('#zshow').waitFor();await p.evaluate(()=>{HJ.off=1;evalPos=async()=>({pv:['d8h4'],mate:1})})
   // Schließt man das Feld wieder, steht die Seite wie vorher.
   await tippe(p.locator('#zshare'));await feld();await p.keyboard.press('Escape');assert.equal(await p.locator('#sow').count(),0,'Escape'+at);assert.equal(...await p.evaluate(()=>[scrollY,BD.von]),'Seite verschoben'+at)
   await tippe(p.locator('#zshare'));const o=await p.evaluate(()=>[Z.mode,P.state,Z.st,zFen(),GV.fens.at(-1)]);g=lies(await kopie('#tlPgnCopy'));assert.equal(await p.locator('#tlPgn-t').textContent(),await T('tl.game'),JSON.stringify(o));assert.deepEqual([g.zuege,g.kopf.White],[['f3','e5','g4','Nc6'],'?']);assert.equal(await kopie('#tlFenCopy'),o[3]);await shot('analyse')
   assert.deepEqual(errors,[],at)
  }catch(e){e.message+=at;if(out)await p.screenshot({path:path.join(out,`teilen-rot-${lang}-${width}.png`)}).catch(()=>{});throw e}finally{await p.close()}
 }))
 console.log('PASS: Teilen als Rätsel, FEN und PGN unter dem Brett, drei Breiten')
}
