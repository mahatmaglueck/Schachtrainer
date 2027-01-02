/* Übungen im Index: Jeder Bereich liefert nach einer echten Runde genau einen Eintrag in derselben Form wie ein Fehler aus einer Partie,
   und der Bedarf entsteht aus beidem (#300) */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function uebungsindex(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:1200,eloN:12}})
 await Promise.all([[390,'light','de'],[320,'dark','ru'],[1280,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Alle Übungsbereiche liefern Einträge, der Bedarf entsteht aus Spiel und Übung')
}
async function one(browser,out,width,colorScheme,lang){
 const p=await browser.newPage({viewport:{width,height:844},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width,gesehen=new Set
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 // Was seit dem letzten Aufruf dazukam
 const neu=async(q,was)=>{const L=await p.evaluate(()=>{const L=HJ.s.ixe||[];HJ.s.ixe=[];return L});assert.equal(L.length,1,was+' '+at+': '+JSON.stringify(L));const e=L[0];assert.equal(e.q,q,was);assert.ok(e.a>1e9&&[0,1].includes(e.ok),was);gesehen.add(q);return e}
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>HJ.synced&&MEHR.da)
  await p.evaluate(()=>{HJ.s.ixe=[];const s=lpLoad();s.minutes=0;s.probe={finished:hjToday(),level:1100};lpStore(s)})
  const zug=u=>p.evaluate(u=>{const m=TC.g.moves({verbose:true}).find(m=>m.from+m.to===u.slice(0,4));tacAttempt({u,mv:m})},u),
   aufgabe=async(o={})=>{await p.evaluate(o=>{TC.own=TC.mt=null;tacLeer();TC.inject={id:'ix-1',rating:900,themes:'fork',themes_de:['Gabel'],fen:'4k3/pp3ppp/8/3q4/8/2N5/PP3PPP/4K3 b - - 0 1',moves:'g7g6 c3d5',...o};if(view==='taktik')tacNext();else setView('taktik')},o);await p.waitForFunction(()=>TC.p?.id==='ix-1'&&TC.state==='try'&&!TC.busy&&!TC.done)}
  /* 1 · Taktik: glatt gelöst, dann mit einem hastigen Fehlversuch */
  await aufgabe();await zug('c3d5');await p.waitForFunction(()=>TC.done);let e=await neu('taktik','Taktik');assert.deepEqual([e.ok,e.id,e.th,e.c],[1,'ix-1','fork',undefined])
  await aufgabe();await zug('c3b5');await zug('c3d5');await p.waitForFunction(()=>TC.done);e=await neu('taktik','Taktik mit Fehlversuch');assert.equal(e.ok,0)
  // Die Ursache nennt nur, was der Zug belegt: sofort bestraft und in drei Sekunden gezogen, sonst nichts
  assert.deepEqual(await p.evaluate(()=>{const f='4k3/pp3ppp/8/3q4/8/2N5/PP3PPP/3RK3 w - - 0 1',ruhig='4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1';return[ixUrsache(f,'d1d5',['c3d5'],2),ixUrsache('3rk3/8/8/8/8/8/3R4/4K3 w - - 0 1','d2d7',['d2d8'],2),ixUrsache(ruhig,'a2a3',['h2h3'],2),ixUrsache(ruhig,'a2a3',['h2h3'],20)]}).then(L=>[L[1].c,L[2],L[3]]),['rush',{},{}],at)
  /* 2 · Lernkarte */
  await p.evaluate(()=>{goTab('train');lpFree(8)});await p.waitForFunction(()=>TC.p?.lp?.id===8&&TC.state==='try'&&!TC.busy&&!TC.done);await p.evaluate(()=>{for(let n=0;n<9&&TC.state==='try';n++)tacA()});await p.waitForFunction(()=>TC.done);e=await neu('karte','Lernkarte');assert.deepEqual([e.ok,e.th],[0,'safety.hanging'])
  /* 3 · Eigener Fehler */
  await p.evaluate(()=>{const x={t:'other',ply:22,game:900,opp:'Ben',fen:'4k3/pp3ppp/8/3q4/8/2N5/PP3PPP/4K3 b - - 0 1',pre:'g7g6',best:'c3d5',mine:'c3b5',line:['c3d5'],cpl:300};MISTS.by={other:[x]};TC.inject=TC.mt=null;tacLeer();TC.own={t:'other',list:[x],i:0};tacOpen()})
  await p.waitForFunction(()=>TC.p?.own&&TC.state==='try'&&!TC.busy);await zug('c3d5');await p.waitForFunction(()=>TC.done);e=await neu('eigen','Eigener Fehler');assert.deepEqual([e.ok,e.th],[1,'other'])
  /* 4 · Endspiel: geschafft, dann verschenkt. Je Versuch ein Eintrag */
  await p.evaluate(()=>{TC.own=null;setView('endspiel');EG.i=ENDG.findIndex(e=>e.id==='krk');endStart(0);EG.decision=EG.g.fen();endFinish(true,'');endFinish(true,'')});e=await neu('ende','Endspiel');assert.deepEqual([e.ok,e.id],[1,'krk'])
  await p.evaluate(()=>{endStart(0);EG.hinted=true;EG.decision=EG.g.fen();endFinish(false,'')});assert.equal((await neu('ende','Endspiel verloren')).ok,0)
  /* 5 · Eröffnung: ansehen zählt nicht, auswendig schon. p: der Halbzug des Fehlers */
  await p.evaluate(()=>{tdEvent('opening',{name:'X',side:'w',count:4,stage:'see',passed:true});tdEvent('opening',{name:'X',side:'w',count:4,stage:'recall',passed:false,p:'6'})});e=await neu('zug','Eröffnung');assert.deepEqual([e.ok,e.id,+e.p],[0,'X',6])
  /* 6 · Lernrunde und Wiederholung */
  await p.evaluate(()=>{studyStart('intro');tap('a1');tap('a6')});await p.waitForFunction(()=>STUDY.done);e=await neu('runde','Lernrunde');assert.equal(e.ok,1);assert.ok(e.id)
  await p.evaluate(()=>{studyAgain().k1={id:'k1',s:0,next:hjToday()};studyAgainDone('k1',true)});assert.deepEqual(await neu('wieder','Wiederholung').then(e=>[e.ok,e.id]),[1,'k1'])
  /* 7 · Bauernstruktur, Minispiel, Fehler am Analysebrett */
  await p.evaluate(()=>{(HJ.s.lw||={}).iso=hjToday(-1);lqDone('iso',false)});e=await neu('struktur','Bauernstruktur');assert.deepEqual([e.ok,e.bs],[0,'iso'])
  await p.evaluate(()=>{mgStart(Object.keys(MG).find(id=>mgOpen(id)&&!MG[id].na));mgEnd('b')});e=await neu('mini','Minispiel');assert.equal(e.ok,0);assert.ok(e.id)
  await p.evaluate(()=>{const f='4k3/pp3ppp/8/8/3P4/2N5/PP3PPP/4K3 w - - 0 1',alt=[GV.fens,GV.id,GV.my,P.k];GV.fens=[f];GV.id='g7';GV.my='w';P.k=0;ixPuzzle('ok');[GV.fens,GV.id,GV.my,P.k]=alt});e=await neu('partie','Analysebrett');assert.deepEqual([e.ok,e.id,e.w],[1,'g7/0','ifn'])
  /* 7b · Kurze Frage beim Ansehen, Ausspielen zu zweit. Die ganzen Abläufe prüft tests/ausspielen-browser.cjs */
  await p.evaluate(()=>{const v=mode;mode='learn';MO.f={fen:'4k3/pp3ppp/8/8/3P4/2N5/PP3PPP/4K3 w - - 0 1',wahl:['a','b'],gut:0,was:'a',ab:null};const m0=moMalen;moMalen=()=>{};moAntwort(1);moMalen=m0;MO.f=null;mode=v});e=await neu('frage','Frage beim Ansehen');assert.equal(e.ok,0)
  await p.evaluate(async()=>{const e0=evalPos,f='4k3/pp3ppp/8/8/3P4/2N5/PP3PPP/4K3 w - - 0 1',g=new Chess();g.load(f);CO.on=true;evalPos=async()=>({cp:0,mate:null,best:'a2a3',pv:[],depth:16,src:'Stockfish'});Object.assign(ZZ,{fen:f,g,ich:'w',lern:null,fern:null});mvUci(g,'a2a3');Object.assign(AP,{k:'x',ab:0,P:{w:apPerson(),b:apPerson()}});await apBilanz();evalPos=e0;ZZ.fen=''});e=await neu('zweit','Ausspielen zu zweit');assert.deepEqual([e.ok,e.mg],[1,1])
  assert.deepEqual([...gesehen].sort(),await p.evaluate(()=>Object.keys(IX_QUELLEN).sort()),'Kein Bereich fehlt '+at)
  /* 8 · Begrenzt, und zwei Geräte ergänzen sich */
  assert.deepEqual(await p.evaluate(()=>{for(let i=0;i<160;i++)ixNotiz('mini',true,{id:'m'+i});const n=HJ.s.ixe.length,a={a:1,q:'mini',ok:1,id:'x'},b={a:2,q:'mini',ok:0,id:'y'};ixNotiz('quatsch',true);return[n,HJ.s.ixe.length,ixVereint([a],[b,a]),ixVereint(null,[b])]}),[150,150,[{a:1,q:'mini',ok:1,id:'x'},{a:2,q:'mini',ok:0,id:'y'}],[{a:2,q:'mini',ok:0,id:'y'}]])
  /* 9 · Bedarf: Übungstage ergänzen Partien. Ein schwacher Tag allein reicht nicht, Partien gehen vor */
  const bedarf=(spiele,tage)=>p.evaluate(([S,G])=>{const jetzt=Date.now()/1000;HJ.s.ixe=G.flatMap(([c,d,n])=>Array.from({length:n},(_,i)=>({a:Math.round(jetzt-d*86400)+i,q:'taktik',ok:0,id:'a'+d+i,c})));const m=ixBedarf(S.map(c=>c?[{p:9,k:'blun',c}]:[]));return m?.art==='da'?[m.c,m.n,m.t]:null},[spiele,tage])
  assert.equal(await bedarf(['calc','','','',''],[['calc',0,5]]),null,'ein Übungstag und eine Partie '+at)
  assert.deepEqual(await bedarf(['calc','','','',''],[['calc',0,2],['calc',1,2]]),['calc',1,2])
  assert.equal(await bedarf(['','','','',''],[['calc',0,1],['calc',1,1],['calc',2,1],['calc',3,1]]),null,'Einzelne Fehlversuche sind kein Bedarf '+at)
  assert.equal(await bedarf(['','','','',''],[['calc',15,3],['calc',16,3],['calc',17,3]]),null,'Altes zählt nicht '+at)
  assert.equal((await bedarf(['miss','miss','miss','',''],[['calc',0,9],['calc',1,9],['calc',2,9]]))[0],'miss','Partien gehen vor '+at)
  /* 10 · Karte auf „Heute“ mit beiden Zahlen */
  await p.evaluate(()=>{HJ.s.ut=null;const jetzt=Date.now()/1000;HJ.s.ixe=[0,1].flatMap(d=>[1,2].map(i=>({a:Math.round(jetzt-d*86400)-i,q:'taktik',ok:0,id:'a'+d+i,c:'miss'})));TV.data={...TV.data,games:[1,0,0,0,0].map((x,i)=>({id:900+i,my_color:'w',result:'0-1',played_at:1790000000-i*9000,summary:{why:{v:1,ix:IX_V,e:x?[{p:9,k:'blun',c:'miss'}]:[]}}}))};ls.set('ot-heute','null');HJ.s.tl=null;goTab('heute');tdRender()})
  const karte=p.locator('[data-row="ursache"]');await karte.waitFor();const text=(await karte.innerText()).replace(/\s+/g,' '),soll=await p.evaluate(()=>T('ix.beides',{n:1,t:2}));assert.ok(text.includes(soll),text+' '+at)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+at);await karte.scrollIntoViewIfNeeded();if(out)await p.screenshot({path:path.join(out,`uebungsindex-${lang}-${width}-${colorScheme}.jpg`),quality:88})
  /* 11 · Was zum Bedarf passt, kommt bei den eigenen Fehlern zuerst */
  assert.deepEqual(await p.evaluate(()=>{const x=(fen,c)=>({t:'other',fen,pre:'a7a6',best:'a2a3',mine:'h2h3',line:['a2a3'],cpl:200,at:1790000000,why:c?{c}:undefined});MISTS.by={other:[x('f1'),x('f2','calc'),x('f3','miss')]};return[mistDue()[0].fen,ixPasst()(x('f','miss')),ixPasst()(x('f'))]}),['f3',true,false])
  assert.deepEqual(errors,[])
 }catch(e){if(out)await p.screenshot({path:path.join(out,`uebungsindex-fehler-${lang}.jpg`)}).catch(()=>{});e.message=at+': '+e.message;throw e}finally{await p.close()}
}
