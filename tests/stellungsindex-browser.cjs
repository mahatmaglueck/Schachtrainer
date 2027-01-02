/* Der Index: Merkmale je Partie und Fehler, Nachholen älterer Partien, Tipp auf „Heute“ und Üben nach Bauernstruktur (#300, #309) */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// Weiß hat ab dem siebten Zug den isolierten Damenbauern. 11. Sxd5 stellt den Springer ein.
const PGN='[White "Ada"]\n[Black "Ben"]\n[Result "0-1"]\n\n1. e4 c6 2. d4 d5 3. exd5 cxd5 4. c4 Nf6 5. Nc3 e6 6. Nf3 Be7 7. cxd5 Nxd5 8. Bd3 O-O 9. O-O Nc6 10. Re1 Bf6 11. Nxd5 Qxd5 12. Bxh7+ Kxh7 13. h3 b6 14. a3 Bb7 0-1'
module.exports=async function index(browser,out){
 seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:1200,eloN:9}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Index ordnet Partien und Fehler ein, holt Ältere nach, gibt einen Tipp und übt nach Struktur')
}
async function one(browser,out,width,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width,puts=[],next=[]
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),bild=n=>out&&p.screenshot({path:path.join(out,`stellungsindex-${n}-${lang}-${width}-${colorScheme}.jpg`),quality:84,fullPage:true})
 const passt=async w=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),w+' '+at)
 try{
  await p.route('**/api/gm/struct/**',r=>r.fulfill({status:502,json:{}}));await p.route('**/api/tactics/next**',r=>{next.push(new URL(r.request().url()).searchParams.get('theme'));return r.fallback()})
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{const s=lpLoad();s.minutes=0;s.probe={finished:hjToday(),level:1100};lpStore(s)})
  /* 1 · Eine bewertete Partie: Struktur der Partie, Merkmale und Zugtiefe je Fehler */
  const why=await p.evaluate(pgn=>{const G=parseGamePgn(pgn),an=G.fens.map(()=>({cp:20,mate:null,best:null,pv:[],src:'Stockfish'}));for(let i=23;i<an.length;i++)an[i]={...an[i],cp:-600};an[23]={...an[23],best:'g8h7',pv:['g8h7']};window.__an=an;return ixPartie(pgn,an,'w')},PGN)
  assert.equal(why.ix,await p.evaluate(()=>IX_V));assert.equal(why.bs.k,'iso');assert.equal(why.bs.o,1);assert.ok(why.bs.n>=10);assert.equal(why.e.length,1);const e=why.e[0];assert.deepEqual([e.p,e.bs,e.bo,e.z],[22,'iso',1,1]);assert.ok(e.w.includes('i'))
  assert.equal(await p.evaluate(()=>ixPartie('kaputt',[],'w')),null)
  // Beim Namen genannt: was man verpasst hat und womit der Gegner straft. Ein Name zählt nur, wenn die Zugfolge auch etwas gewinnt.
  assert.deepEqual(await p.evaluate(()=>{
   const F='rnbq1rk1/pppn1ppp/4p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1',matt=['d3h7','g8h7','f3g5','h7g8','d1h5','d7f6','e5f6','d8f6','h5h7'],an=(pv,best=pv[0])=>({cp:0,mate:null,best,pv});
   const v=(uci,a,b)=>{const g=new Chess(F);mvUci(g,uci);return ixNamen({fens:[F,g.fen()],uci:[uci],an:[a,b]},0)};
   return[v('e1g1',an(matt),an(['c7c5'])),v('e1g1',an(matt.slice(0,3)),an([])),v('e1g1',an(matt,'a2a3'),an([])),v('e1g1',an([]),undefined)]}),[{nm:'h7'},{},{},{}])
  /* 2 · Ältere Partien haben Ursachen, aber noch keine Merkmale: nachholen, und nur einmal */
  await p.route('**/api/games/71',async r=>r.request().method()==='PUT'?(puts.push(r.request().postDataJSON()),r.fulfill({json:{ok:true}})):r.fulfill({json:{id:71,pgn:PGN,my_color:'w',analysis:{an:await p.evaluate(()=>window.__an)},summary:puts.at(-1)?.summary||{blun:1,why:{v:1,e:[]}}}}))
  await p.evaluate(async()=>{prfRuhig=()=>true;await prfUrsachen([71]);await prfUrsachen([71])})
  assert.equal(puts.length,1,'einmal '+at);assert.deepEqual(puts[0].summary.why,why);assert.equal(puts[0].summary.blun,1)
  /* 3 · Tipp erst ab drei Partien mit Fehlern in derselben Struktur, Zeitnot zählt nicht */
  const partien=(L)=>p.evaluate(L=>{TV.data={...TV.data,games:L.map((c,i)=>({id:900+i,my_color:'w',result:i%2?'1-0':'0-1',played_at:1790000000-i*9000,summary:{why:{v:1,ix:1,bs:{k:'iso',o:1,n:20},e:c?[{p:22,k:'blun',c,bs:'iso',bo:1}]:[]}}}))};delete HJ.s.ix;MISTS.by=null;ls.set('ot-heute','null');HJ.s.tl=null;goTab('train');goTab('heute')},L)
  const karte=p.locator('[data-row="struktur"]')
  await partien(['offen','offen','zeit','']);assert.equal(await karte.count(),0,'Zwei reichen nicht '+at)
  await partien(['offen','offen','offen','','','','']);assert.equal(await karte.count(),0,'Drei von sieben ist kein Muster '+at)
  await partien(['offen','offen','offen','']);await karte.waitFor();const text=await karte.innerText();for(const x of [await T('bs.iso'),await T('ix.grund',{n:3,m:4})])assert.ok(text.includes(x),at+': '+x);await passt('Heute');await bild('heute')
  // Eine Ursache geht vor, es bleibt bei einem Tipp
  assert.equal(await p.evaluate(()=>{const G=TV.data.games;TV.data.games=[...G,{...G[0],id:950}].map(g=>({...g,summary:{why:{...g.summary.why,e:[{p:22,k:'blun',c:'miss',bs:'iso'}]}}}));utStand=null;ls.set('ot-heute','null');HJ.s.tl=null;goTab('train');goTab('heute');return !!document.querySelector('[data-row="ursache"]')&&!document.querySelector('[data-row="struktur"]')}),true)
  await partien(['offen','offen','offen','']);await karte.waitFor()
  /* 4 · Die Karte führt zum Plan, dort steht die Bilanz */
  await karte.locator('button').click();await p.locator('#bsOne .bsPlan').first().waitFor();assert.ok((await p.locator('#bsOne').innerText()).includes(await T('ix.mine',{n:4,w:2,f:3})));assert.equal(await p.locator('#bsGo').innerText(),await T('tr.practise'));await passt('Plan');await bild('plan')
  /* 5 · Üben: ohne eigene Stellungen Lernkarten mit dieser Struktur */
  await p.locator('#bsGo').click();await p.waitForFunction(()=>TC.p?.lp&&TC.state==='try'&&!TC.busy);assert.equal(await p.evaluate(()=>bsFind(TC.startFen)?.k),'iso');assert.equal(await p.evaluate(()=>lpFreeRound.cards.every(c=>IX_AUFGABEN.lp.iso.some(([id,i])=>id===c.id&&LP_DECK[id][i][0]===c.key))),true)
  assert.equal(await p.evaluate(()=>{goTab('heute');return !!document.querySelector('[data-row="struktur"] button')}),false,'Geübt, Zeile ruht '+at)
  // Eigene Stellungen kommen zuerst
  await p.evaluate(()=>{MISTS.by={other:[{t:'other',ply:22,game:900,opp:'Ben',fen:'r1bq1rk1/pp2bppp/2n1pn2/8/3P4/2NB1N2/PP3PPP/R1BQ1RK1 b - - 0 10',pre:'b7b6',best:'a2a3',mine:'h2h3',loss:12,ok:1,line:['a2a3'],why:{bs:'iso'}},{t:'other',ply:9,game:901,opp:'Cem',fen:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',pre:'e7e5',best:'g1f3',mine:'h2h3',loss:12,ok:1,line:['g1f3'],why:{}}]};ixUeben('iso')})
  await p.waitForFunction(()=>TC.p?.own&&TC.state==='try');assert.deepEqual(await p.evaluate(()=>[TC.own.list.length,TC.own.list[0].why.bs]),[1,'iso'])
  // Gibt es weder eigene noch Karten, kommt Taktik nach Struktur: drei Aufgaben, danach wieder gemischt
  await p.evaluate(()=>{MISTS.by=null;IX_AUFGABEN.lp.iso=[];ixUeben('iso')});await p.waitForFunction(()=>TC.p?.id==='fixture'&&TC.state==='try');next.length||assert.fail('keine Anfrage');assert.equal(next.at(-1),'bs-iso');assert.equal(await p.evaluate(()=>TC.mt),null)
  for(let i=0;i<3;i++){const n=next.length;await p.evaluate(()=>tacNext());while(next.length===n)await p.waitForTimeout(20)}
  assert.deepEqual(next.slice(-4).map(x=>x==='bs-iso'),[true,true,true,false]);await p.evaluate(()=>{ixUeben('iso');goTab('heute')});assert.equal(await p.evaluate(()=>TC.bs),null,'Verlassen beendet die Reihe')
  // Ohne passende Aufgaben bleibt das Thema wie bisher
  await p.evaluate(()=>bsOpen('igel'));assert.equal(await p.locator('#bsGo').innerText(),await p.evaluate(()=>T('bs.train',{t:T(LP_SKILLS[bsOf('igel').skill-1].label)})))
  /* 6 · „Verrechnet“ nennt die Zugtiefe, erst ab drei Belegen */
  const tief=z=>p.evaluate(z=>ixMeist('calc',[z.map(z=>({c:'calc',z}))]),z);assert.deepEqual([await tief([2,2]),await tief([1,2,4]),await tief([3,3,3,1])],[0,2,3])
  assert.deepEqual(errors,[])
 }catch(e){await bild('fehler').catch?.(()=>{});e.message=at+': '+e.message;throw e}finally{await p.close()}
}
