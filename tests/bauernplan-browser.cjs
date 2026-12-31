/* Schwache Bauern mit eigener Seite, Tipp und Übung, dazu der Plan zur Bauernstruktur während der Partie gegen den Computer (#309) */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// Weiß hat ab dem siebten Zug den isolierten Damenbauern
const ISO='1. e4 c6 2. d4 d5 3. exd5 cxd5 4. c4 Nf6 5. Nc3 e6 6. Nf3 Be7 7. cxd5 Nxd5 8. Bd3 O-O 9. O-O Nc6 10. Re1 Bf6'
module.exports=async function bauernplan(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Fünf Arten schwacher Bauern mit Seite, Tipp und Übung, und der Plan des Trainers in der Partie')
}
async function one(browser,out,width,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width,gm=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),bild=n=>out&&p.screenshot({path:path.join(out,`bauernplan-${n}-${lang}-${width}-${colorScheme}.jpg`),quality:84,fullPage:n!=='partie'})
 const passt=async w=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' '+at);assert.doesNotMatch(await p.locator('main').innerText(),/\b(bs|bp|ix)\.[a-z]|\{\w\}|undefined|NaN/,w+' '+at)}
 try{
  await p.route('**/api/gm/struct/**',r=>{gm.push(r.request().url());return r.fulfill({status:502,json:{}})});await p.route('**/api/gm/line**',r=>r.fulfill({json:{ready:false,plies:[],games:{}}}))
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  /* 1 · Welcher Bauer verloren geht: nur wenn der erste Schlag ihn trifft und es beim Bauern bleibt */
  const weg=(fen,line,my='w')=>p.evaluate(([fen,line,my])=>ixVerlust(wegLauf(fen,line.split(' ')),my),[fen,line,my])
  for(const [soll,...a] of [
   ['i','3r2k1/5ppp/8/8/3P4/8/5PPP/6K1 b - - 0 1','d8d4'],
   ['d','2r3k1/5ppp/8/8/2P5/2P5/5PPP/6K1 b - - 0 1','c8c4'],
   ['r','3r2k1/5ppp/8/2p1p3/2P1P3/3P4/5PPP/6K1 b - - 0 1','d8d3'],
   ['f','3r2k1/5ppp/8/3PP3/8/8/5PPP/6K1 b - - 0 1','d8d5'],
   ['','3r2k1/5ppp/8/3P4/4P3/8/5PPP/6K1 b - - 0 1','d8d5 e4d5'], // kostet den Turm, also kein Bauerngewinn
   ['','3r2k1/ppp2ppp/8/8/3P4/2P1P3/5PPP/6K1 b - - 0 1','d8d4 c3d4'],
   ['','3r2k1/5ppp/8/8/3N4/8/5PPP/6K1 b - - 0 1','d8d4'], // eine Figur
   ['','3r2k1/4pppp/8/8/3P4/4P3/2P2PPP/6K1 b - - 0 1','g8f8'],
  ])assert.equal(await weg(...a),soll,a.join(' | ')+' '+at)
  assert.equal(await weg('6k1/5ppp/8/3p4/8/8/5PPP/3R2K1 w - - 0 1','d1d5','b'),'i','auch für Schwarz')
  const e=await p.evaluate(pgn=>{const G=parseGamePgn(pgn),an=G.fens.map(()=>({cp:20,mate:null,best:null,pv:[],src:'Stockfish'}));an[21]={...an[21],cp:-250,best:'c6d4',pv:['c6d4','f3d4','f6d4']};return ixPartie(pgn,an,'w').e},'[White "Ada"]\n[Black "Ben"]\n[Result "0-1"]\n\n'+ISO+' 11. a3 0-1')
  assert.deepEqual(e.map(x=>[x.p,x.ws]),[[20,'i']],'in der gespeicherten Auswertung '+at)
  /* 2 · Eine Seite je Art: das Bild zeigt sie, Pläne für beide Seiten, keine Anfrage nach Großmeisterpartien */
  const arten=await p.evaluate(()=>BSW.map(b=>[b.k,new Chess().validate_fen(b.fen+' w - - 0 1').valid,ixSchwach(b.fen+' w - - 0 1','w').includes(b.k[1]),LP_DECK[b.skill].length>0,['','.is','.a','.b','.own','.foe'].every(x=>T('bs.'+b.k+x)!=='bs.'+b.k+x)]))
  assert.deepEqual(arten,['sd','si','sr','sf','sn'].map(k=>[k,true,true,true,true]))
  await p.evaluate(()=>{goTab('train');bsPage()});await p.locator('.bsLv').nth(3).waitFor();assert.equal(await p.locator('.bsList').nth(3).locator('li').count(),5);await passt('Liste');await bild('liste')
  await p.locator('[data-bs=sd]').click();await p.locator('#bsOne .bsPlan').nth(1).waitFor();const seite=await p.locator('#bsOne').innerText();for(const k of ['bs.sd.is','bs.sd.own','bs.sd.foe'])assert.ok(seite.includes(await T(k)),k+' '+at);await passt('Seite');await bild('seite')
  assert.equal(await p.locator('#bsGo').innerText(),await p.evaluate(()=>T('bs.train',{t:T(LP_SKILLS[44].label)})));assert.deepEqual(gm,[],'keine Anfrage');assert.equal(await p.evaluate(()=>lqOf('sd')),null,'keine spätere Abfrage')
  /* 3 · Tipp auf „Heute“: ab drei Partien, eine Struktur geht vor, Inseln nur ohne auffällige Art */
  const partien=L=>p.evaluate(L=>{TV.data={...TV.data,games:L.map((x,i)=>({id:900+i,my_color:'w',result:'0-1',played_at:1790000000-i*9000,summary:{why:{v:1,ix:3,e:x?[{p:22,k:'blun',c:x.c||'offen',...x}]:[]}}}))};delete HJ.s.ix;MISTS.by=null;goTab('train');goTab('heute')},L),karte=p.locator('#tdRow-struktur'),D={ws:'d',w:'dn'}
  await partien([D,D,0,{...D,c:'zeit'}]);assert.equal(await karte.count(),0,'Zwei reichen nicht '+at)
  await partien([D,D,D,0,0,0,0,0]);await karte.waitFor();const t=await karte.innerText();for(const x of [await T('bs.sd'),await T('ix.weg',{n:3,m:8})])assert.ok(t.includes(x),at+': '+x);await passt('Heute');await bild('heute')
  assert.equal(await p.evaluate(()=>ixMuster().k),'sd');await partien([D,{ws:'i',w:'in'},{ws:'r',w:'rn'}]);assert.equal(await p.evaluate(()=>ixMuster().k),'sn')
  await partien([D,D,D].map(x=>({...x,bs:'iso',bo:1})));assert.equal(await p.evaluate(()=>{for(const g of TV.data.games)g.summary.why.bs={k:'iso',o:1,n:20};return ixMuster().k}),'iso')
  // Von der Karte zur Seite und zu den eigenen Stellungen
  await partien([D,D,D]);await karte.waitFor();await p.evaluate(()=>{const x=(id,why)=>({t:'other',ply:22,game:id,opp:'Ben',fen:'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1 b - - 0 10',pre:'b7b6',best:'a2a3',mine:'h2h3',loss:12,ok:1,line:['a2a3'],why});MISTS.by={other:[x(900,{ws:'d'}),x(901,{ws:'i'})]}})
  await (width<851?karte.locator('.tdBrett,.tdIcon'):karte.locator('.tdFix .tdCard')).first().click();await p.locator('#bsOne .bsPlan').first().waitFor();assert.ok((await p.locator('#bsOne').innerText()).includes(await T('ix.weg',{n:3,m:3})));assert.equal(await p.locator('#bsGo').innerText(),await T('tr.practise'))
  await p.locator('#bsGo').click();await p.waitForFunction(()=>TC.p?.own&&TC.state==='try');assert.deepEqual(await p.evaluate(()=>TC.own.list.map(x=>x.why.ws)),['d'])
  /* 4 · In der Partie: einmal, wenn die Struktur steht. x: was anders ist */
  const zug=(x={})=>p.evaluate(async({pgn,x,m})=>{
   Math.random=()=>.99;evalPos=async()=>({cp:x.cp||0,mate:null,best:null,pv:[],src:'Stockfish',depth:16});strategyElo=()=>x.elo||1200;if(!x.selbe)HJ.s.bp=null;if(x.gestern)HJ.s.bp={d:hjToday(-1),k:['iso1']}
   $('hjtoast')?.classList.remove('on');ls.set('ot-spsave','');goTab('spielen');CO.on=!x.ohne;spStart(spOpp('lotte'),x.my||'w','off');side=x.my||'w';flip=side==='b';CO.on=!x.ohne;game.load_pgn(x.pgn||pgn);draw();coSay('')
   if(x.crit)evalPos=async f=>({cp:f===game.fen()&&game.turn()!==side?-600:0,mate:null,best:null,pv:[],src:'Stockfish',depth:16})
   if(x.exam)EX.on=true
   const spiel=async m=>{const fb=game.fen(),r=game.move(m);await coReview(fb,r)};await spiel(x.m||m)
   const o=[$('cobub').classList.contains('hide')?'':$('cotext').textContent]
   if(x.zwei){game.move('b6');await spiel('h3');o.push($('cobub').classList.contains('hide')?'':$('cotext').textContent)}
   EX.on=false;return o},{pgn:ISO,x,m:'a3'})
  const wer=await p.evaluate(()=>coach().id),auf=await T('bp.auf.'+wer),plan=await T('bp.iso.own')
  assert.deepEqual(await zug({zwei:1}),[auf+' '+plan,''],'einmal je Partie '+at);assert.deepEqual(await zug(),[auf+' '+plan]);await passt('Partie');await bild('partie')
  assert.deepEqual(await zug({selbe:1}),[''],'am selben Tag nicht noch einmal '+at);assert.deepEqual(await zug({gestern:1}),[auf+' '+plan],'am nächsten Tag wieder')
  assert.deepEqual(await zug({my:'b',pgn:ISO+' 11. a3',m:'b6'}),[auf+' '+await T('bp.iso.foe')],'von der anderen Seite '+at)
  assert.deepEqual(await zug({ohne:1}),[''],'ohne Trainer');assert.deepEqual(await zug({exam:1}),[''],'Prüfung');assert.deepEqual(await zug({elo:800}),[''],'noch zu schwer');assert.deepEqual(await zug({cp:900}),[''],'schon entschieden')
  assert.deepEqual(await zug({pgn:ISO.split(' 8.')[0],m:'Bd3'}),[''],'steht noch nicht lange genug');assert.ok(!(await zug({crit:1}))[0].includes(plan),'Kritik geht vor')
  // Gegen Menschen ist mode ein anderer: kein Satz
  assert.equal(await p.evaluate(()=>{const m=mode;mode='match';HJ.s.bp=null;game.__bp=0;coSay('');bpSag(game);const o=$('cobub').classList.contains('hide');mode=m;return o}),true)
  // Jeder Trainer hat einen eigenen Anfang, jede Struktur zwei Pläne, ohne Feld und Zug
  const saetze=await p.evaluate(()=>[COACHES.map(c=>T('bp.auf.'+c.id)),BS.flatMap(b=>['.own','.foe'].map(x=>T('bp.'+b.k+x)))]);assert.equal(new Set(saetze[0]).size,5);assert.equal(new Set(saetze[1]).size,24);for(const s of saetze.flat())assert.doesNotMatch(s,/bp\.|\b[a-h][1-8]\b|\{/,s)
  if(lang==='de')for(const a of saetze[0])for(const b of saetze[1])assert.ok((a+' '+b).length<=125,a+' '+b)
  assert.deepEqual(errors,[])
 }catch(e){await bild('fehler').catch?.(()=>{});e.message=at+': '+e.message;throw e}finally{await p.close()}
}
