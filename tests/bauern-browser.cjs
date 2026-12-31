/* Bauernstrukturen: gleiche Erkennung wie auf dem Server, Pläne für beide Seiten, Vorbildpartien und der Hinweis nach der eigenen Partie. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,server,seed}=require('./browser-fixture.cjs'),FEN=require('./bauern-fixture.json')
const G=(id,own,side,result)=>({id,white:'Carlsen, Magnus',black:'Caruana, Fabiano',white_elo:2830,black_elo:2790,result,date:'2024.05.01',event:'Turnier',own,side,ply:18,url:'',evals:true})
// Tarrasch: Schwarz hat ab dem neunten Zug den Isolani
const TARR='1. d4 d5 2. c4 e6 3. Nc3 c5 4. cxd5 exd5 5. Nf3 Nc6 6. g3 Nf6 7. Bg2 Be7 8. O-O O-O 9. dxc5 Bxc5 10. Bg5 Be6 11. Rc1 Bb6 12. b3 Re8 13. e3 h6 14. Bxf6 Qxf6'
module.exports=async function pawns(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[1280,800,'dark','en']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all((await Promise.all(runs.map(r=>one(browser,out,...r)))).map(f=>f()))
 console.log('PASS: Zwölf Bauernstrukturen mit Plänen, Bilanz, Vorbildern und Hinweis nach der Partie, drei Breiten und drei Sprachen')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[];let stat=500
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route('**/api/gm/struct/**',r=>stat===500?r.fulfill({status:502,json:{}}):r.fulfill({json:stat}));await p.route('**/api/gm/line**',r=>r.fulfill({json:{ready:false,plies:[],games:{}}}))
 await p.route('**/api/gm/game/**',r=>r.fulfill({json:{id:'vorbild1',white:'Carlsen, Magnus',black:'Caruana, Fabiano',white_id:1,black_id:2,result:'1-0',date:'2024.05.01',event:'x',san:'d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5'.split(' '),eval:[20,20,20,20,20,20,20,20],pgn:'',source:{},url:''}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 const shot=x=>out&&p.screenshot({path:path.join(out,`bauern-${x}-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true}),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const fits=async w=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,w+' passt bei '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(bs|tr)\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.pg:not(.hide) .btn')].filter(b=>b.getClientRects().length&&(b.getBoundingClientRect().height<44||b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent)),[],w+' '+at)}
 return async()=>{try{
  // 1 · Dieselben Stellungen, dieselben Antworten wie auf dem Server, auch mit vertauschten Farben.
  assert.deepEqual(await p.evaluate(L=>L.map(([f])=>{const s=bsFind(f);return[s?.k||null,s?.side||null]}),FEN),FEN.map(x=>[x[1],x[2]]))
  assert.deepEqual(await p.evaluate(L=>L.map(([f])=>{const m=f.split('/').reverse().map(r=>[...r].map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join('')).join('/'),s=bsFind(m);return[s?.k||null,s?.side||null]}),FEN),FEN.map(x=>[x[1],x[2]&&(x[2]==='w'?'b':'w')]))
  assert.deepEqual(await p.evaluate(()=>BS.map(b=>[bsFind(b.fen)?.k===b.k,new Chess().validate_fen(b.fen+' w - - 0 1').valid,!!(b.o?DATA.flatMap(g=>g.lines).some(l=>l.name===b.o):REP[b.rep]),LP_DECK[b.skill].length>0])),Array(12).fill([true,true,true,true]))
  // 2 · Zugang unter „Trainieren“ und, ohne Wischen, über den Lernpfad. Zwölf Strukturen mit ihrer Eröffnung, von leicht nach schwer.
  await p.locator('#sw [data-v=train]').click();await alleUebungen(p);const card=p.locator('#trPhases [data-td=lernpfad]');await card.waitFor();assert.equal(await p.locator('[data-td=bauern]').count(),0,'Eine Karte für alle Eröffnungen');await card.click();await p.locator('#lwBs').click();await p.locator('.bsList li').first().waitFor();await p.locator('#bsW .pgBack').click();await p.locator('.lwList').waitFor();await p.locator('#lwBs').click();await p.locator('.bsList li').first().waitFor();assert.equal(await p.locator('.bsList li').count(),17);await fits('Liste');await shot('liste')
  // 3 · Pläne für beide Seiten. Ohne Großmeisterpartien fehlen Zahlen und Partien, sonst nichts.
  await p.locator('[data-bs=iso]').click();await p.locator('#bsOne .bsPlan').first().waitFor();assert.equal(await p.locator('#bsOne .bsPlan').count(),2);assert.ok((await p.locator('#bsOne').innerText()).includes(await T('bs.iso.own'))&&(await p.locator('#bsOne').innerText()).includes(await T('bs.iso.foe')));await p.waitForTimeout(150);assert.equal(await p.locator('#bsGm').innerText(),'');assert.equal(await p.locator('.pg:not(.hide):not(.pgUnder) .btn.pri:visible').count(),1);await fits('Plan')
  // Zurück führt zur Liste, dann nach „Trainieren“
  await p.locator('#bsOne .pgBack').click();assert.ok(await p.locator('.bsList').first().isVisible())
  // 4 · Mit Partien: Prozente ergeben 100, beide Seiten haben ein Vorbild. Nachspielen und zurück zur selben Struktur.
  stat={n:300,won:100,drawn:101,games:[G('vorbild1',true,'w','1-0'),G('vorbild2',false,'w','0-1')]};await p.locator('[data-bs=iso]').click();await p.locator('.bsGames li').first().waitFor();const gm=await p.locator('#bsGm p').innerText();assert.equal(gm,await T('bs.gm',{n:'300',a:await T('bs.iso.a'),w:33,d:34,l:33}));assert.equal(await p.locator('.bsGames li').count(),2)
  assert.ok((await p.locator('[data-bsg="1"]').innerText()).includes(await T('bs.iso.b')));await fits('Mit Partien');await shot('plan')
  await p.locator('[data-bsg="1"]').click();await p.waitForFunction(()=>mode==='gm'&&GMR);assert.equal(await p.evaluate(()=>GMR.side),'b','Aus Sicht des Gewinners');await p.locator('#spback').click();await p.locator('#bsOne .bsPlan').first().waitFor();assert.equal(await p.evaluate(()=>view),'training')
  // Üben startet Karten zum passenden Thema
  await p.locator('#bsGo').click();await p.waitForFunction(()=>TC.p?.lp?.id===30);await p.locator('#trainingBack').click();await p.locator('.bsList li').first().waitFor();assert.equal(await p.locator('.bsList li').count(),17,'Zurück zur Liste: zwölf Strukturen und fünf Arten einzelner Bauern');assert.deepEqual(await p.locator('.bsLv').allInnerTexts(),await Promise.all(['bs.l1','bs.l2','bs.l3','bs.l4'].map(k=>T(k))));assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.bsList')].map(u=>u.children.length)),[3,5,4,5])
  // Jede Struktur ist vollständig: Kennzeichen, zwei Pläne mit eigener Überschrift, und die Frage danach nennt nur Vorhandenes.
  assert.deepEqual(await p.evaluate(()=>BS.flatMap(b=>['','.is','.a','.b','.own','.foe'].map(k=>'bs.'+b.k+k)).filter(k=>T(k)===k)),[]);assert.equal(await p.evaluate(()=>new Set(BS.map(b=>T('bs.'+b.k+'.own'))).size),12)
  // 5 · Nach der eigenen Partie: Die Karte nennt die Struktur, die sie prägte, und zählt mit. Kurz Dagewesenes zählt nicht.
  const end=(pgn,res='0-1')=>p.evaluate(([pgn,res])=>{$('hjtoast')?.classList.remove('on');ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');side='w';flip=false;game.load_pgn(pgn);draw();PG.over={res,why:'resign'};finishTrainerGame()},[pgn,res])
  await end(TARR,'1-0');await p.locator('#geMore').click();await p.locator('#geBs').waitFor();assert.ok((await p.locator('.geCard').innerText()).includes(await T('bs.end',{s:await T('bs.iso')})));assert.deepEqual(await p.evaluate(()=>[bsHeld(game).side,HJ.s.bs]),['b',{iso:{n:1,w:1}}]);await fits('Ergebniskarte');await shot('karte')
  const before=await p.locator('.geCard').innerText();await p.locator('#geBs').click();await p.locator('.bsGames li').first().waitFor();assert.ok((await p.locator('#bsOne').innerText()).includes(await T('bs.mine',{n:1,w:1})));await p.locator('[data-bsg="0"]').click();await p.waitForFunction(()=>mode==='gm');await p.locator('#spback').click();await p.locator('.geCard').waitFor();assert.equal(await p.locator('.geCard').innerText(),before);assert.equal(await p.evaluate(()=>document.activeElement.id),'geBs')
  await p.locator('#geBs').click();await p.locator('#bsOne .pgBack').click();assert.ok(await p.locator('.geCard').isVisible(),'Zurück zur eigenen Karte')
  await end(TARR);await p.locator('.geCard').waitFor();assert.deepEqual(await p.evaluate(()=>HJ.s.bs),{iso:{n:2,w:1}});await end(TARR.split(' 13.')[0]);await p.locator('.geCard').waitFor();assert.equal(await p.locator('#geBs').count(),0,'Acht Halbzüge reichen nicht');assert.deepEqual(await p.evaluate(()=>HJ.s.bs.iso.n),2)
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
}
