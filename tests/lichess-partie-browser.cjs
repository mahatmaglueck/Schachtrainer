/* Live-Partie gegen Lichess-Gegner: suchen, herausfordern, ziehen, Uhr, Remis, Ende, Verbindungsabbruch, Neuladen.
   Vor allem Fair Play: Solange die Partie läuft, öffnet sich kein anderer Bereich und am Brett gibt es keine Hilfe.
   Lichess ist als kleiner Server auf der Loopback-Adresse nachgestellt, weil die Kanäle offen bleiben müssen. */
const assert=require('node:assert/strict'),path=require('node:path'),http=require('node:http')
const {tippe,server,seed}=require('./browser-fixture.cjs')
function fake(){
 const S={log:[],ev:null,seek:null,game:null,moves:[],status:'started',winner:null,extra:{},clock:{w:600000,b:600000},fail:'',ask:null,me:'white',held:new Set()}
 const nd=(res,j)=>res&&!res.writableEnded&&res.write(j?JSON.stringify(j)+'\n':'\n')
 S.state=()=>({type:'gameState',moves:S.moves.join(' '),wtime:S.clock.w,btime:S.clock.b,winc:5000,binc:5000,status:S.status,...(S.winner?{winner:S.winner}:{}),...S.extra})
 S.full=()=>({type:'gameFull',id:'abcd1234',variant:{key:'standard'},clock:{initial:600000,increment:5000},speed:'rapid',perf:{name:'Rapid'},rated:false,createdAt:1,initialFen:'startpos',
  [S.me]:{id:'mahatma',name:'Mahatma',rating:1500},[S.me==='white'?'black':'white']:{id:'fuchs',name:'<b>Fuchs</b>',rating:1523,provisional:true},state:S.state()})
 S.push=j=>nd(S.game,j||S.state());S.start=()=>nd(S.ev,{type:'gameStart',game:{fullId:'abcd1234wxyz',gameId:'abcd1234',speed:'rapid',compat:{board:true}}})
 S.end=(status,winner)=>{S.status=status;S.winner=winner;S.push();S.game?.end()}
 S.srv=http.createServer(async(q,r)=>{
  let b='';for await(const c of q)b+=c
  const h={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS'},ok=(j,s=200)=>{r.writeHead(s,{...h,'Content-Type':'application/json'});r.end(JSON.stringify(j))}
  if(q.method==='OPTIONS'){r.writeHead(204,h);return r.end()}
  S.log.push({m:q.method,p:q.url,b,a:q.headers.authorization||''})
  const open=()=>{r.writeHead(200,{...h,'Content-Type':'application/x-ndjson'});r.write('\n')}
  if(q.url==='/api/stream/event'){open();S.ev=r;return nd(r,{type:'gameStart',game:{gameId:'fern0001',speed:'correspondence',compat:{board:true}}})}
  if(q.url==='/api/board/seek'){if(S.fail==='seek')return ok({error:'x'},429);open();S.seek=r;r.on('close',()=>{S.seek=null});return}
  if(q.url.startsWith('/api/board/game/stream/')){if(S.fail==='stream')return q.socket.destroy();open();S.game=r;return nd(r,S.full())}
  const mv=/\/move\/(\w+)$/.exec(q.url)
  if(mv){if(S.fail==='move')return ok({error:'Not your turn'},400);S.moves.push(mv[1]);S.extra={};ok({ok:true});return S.push()}
  if(/\/api\/challenge\/\w+$/.test(q.url)){if(/niemand$/.test(q.url))return ok({error:'No such user'},404);open();S.ask=r;return nd(r,{id:'abcd1234',status:'created'})}
  if(/\/draw\/yes$/.test(q.url)){S.extra={wdraw:true};ok({ok:true});return S.push()}
  if(/\/resign$/.test(q.url)){ok({ok:true});return S.end('resign',S.me==='white'?'black':'white')}
  if(/\/abort$/.test(q.url)){ok({ok:true});return S.end('aborted',null)}
  if(/\/claim-victory$/.test(q.url)){ok({ok:true});return S.end('timeout',S.me)}
  ok({ok:true})
 })
 // Lebenszeichen wie bei Lichess
 S.beat=setInterval(()=>{for(const r of [S.ev,S.seek,S.game,S.ask])nd(r)},3000)
 return S
}
module.exports=async function live(browser,out){
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[768,1024,'dark','de'],[1280,800,'light','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Live-Partie gegen Lichess-Gegner mit Sperre, Uhr, Abbruch und Neuladen, vier Breiten')
}
async function one(browser,out,width,height,theme,lang){
 const F=fake();await new Promise(r=>F.srv.listen(0,'127.0.0.1',r))
 const li='http://127.0.0.1:'+F.srv.address().port,de=lang==='de'
 seed({state:{lm:{},endg:{}},hero:{xp:40,done:{dorf1:1},pro:true,stgV:1,stg:99}})
 const ctx=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE',hasTouch:width<700}),p=await ctx.newPage(),errors=[],outside=[]
 p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let access={token:'lio_geheim123',exp:Math.floor(Date.now()/1000)+9e5,id:'mahatma',name:'Mahatma',scope:'board:play'}
 await ctx.route('**/api/lichess',r=>r.fulfill({json:r.request().method()==='GET'?{access}:{ok:true}}))
 await ctx.route('https://lichess.org/**',r=>{outside.push(r.request().url());return r.abort()})
 // Die App spricht mit https://lichess.org, der Test leitet nur diese Adresse auf den nachgestellten Server um.
 await ctx.addInitScript(([l,li])=>{
  for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)
  const f0=fetch;window.fetch=(u,o)=>f0(String(u).startsWith('https://lichess.org/')?li+String(u).slice(19):u,o)
 },[lang,li])
 const load=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#sw').waitFor()}
 const shot=n=>out&&p.screenshot({path:path.join(out,'live-'+n+'-'+width+'-'+theme+'.jpg'),quality:84})
 const fits=async what=>assert.deepEqual(await p.evaluate(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth+1)o.push('Seite zu breit')
  for(const b of document.querySelectorAll('#lgBody :is(button,a.btn,input[type=text]),#preprow button,.lgBar')){const r=b.getBoundingClientRect();if(r.width&&(r.height<43.5||r.right>innerWidth+1||r.left<-1||b.tagName==='BUTTON'&&(b.dataset.kurz&&!b.matches('.krText')?/* Kreis: Das Wort steht darunter und darf breiter sein, aber nicht gekürzt */parseFloat(getComputedStyle(b,'::before').width)>=84:b.scrollWidth>b.clientWidth+1)))o.push((b.id||b.textContent)+' '+Math.round(r.height))}
  if(/\b(lg|li|mt|mx|ng)\.[a-z]|\{\w\}|undefined|NaN/.test(document.querySelector('main').innerText))o.push('Schlüssel statt Text')
  return o}),[],what+' passt bei '+lang+' '+width)
 const tap=async sq=>{const b=await p.locator('#board cg-board').boundingBox(),flip=await p.evaluate(()=>flip),f=sq.charCodeAt(0)-97,r=+sq[1]-1;await p.mouse.click(b.x+((flip?7-f:f)+.5)*b.width/8,b.y+((flip?r:7-r)+.5)*b.height/8)
  // Das Brett verarbeitet Klicks einen Takt später. Ein Mensch ist langsamer, der Test muss warten.
  await p.evaluate(()=>new Promise(r=>setTimeout(r,20)));await p.waitForFunction(()=>!document.getElementById('board').__cgQ)}
 const fen=()=>p.evaluate(()=>LG.g.fen().split(' ')[0]),label=()=>p.locator('#olabel').innerText(),find=()=>p.evaluate(()=>{goTab('spielen');lgPage()})
 const waitLog=async(re,n=1)=>{for(let i=0;i<100&&F.log.filter(x=>re.test(x.m+' '+x.p)).length<n;i++)await p.waitForTimeout(30);assert.ok(F.log.filter(x=>re.test(x.m+' '+x.p)).length>=n,'Anfrage '+re)}
 try{
  await load();await p.evaluate(()=>goTab('spielen'));await p.locator('#spPlat [data-td=plat-lichess]').click();await p.locator('#lgGo').waitFor();await fits('Gegnersuche');await shot('suche')
  assert.equal(F.log.length,0,'Ohne Klick keine Anfrage');assert.equal(await p.locator('#lgBody .btn.pri').count(),1);assert.equal(await p.locator('#lgRated').isChecked(),false,'Gewertet nur auf Wunsch')
  assert.equal(await p.locator('[data-tc="3+2"]').count(),0,'Kein Blitz bei der Suche')
  // Suchen, Seite verlassen: Die Suche endet wirklich
  await p.locator('[data-tc="15+10"]').click();await p.locator('#lgGo').click();await waitLog(/POST \/api\/board\/seek/);await p.locator('#lgStop').waitFor();await fits('Warten')
  assert.ok(F.log.findIndex(x=>x.p==='/api/stream/event')<F.log.findIndex(x=>x.p==='/api/board/seek'),'Erst zuhören, dann suchen')
  const seek=new URLSearchParams(F.log.find(x=>x.p==='/api/board/seek').b);assert.deepEqual([seek.get('time'),seek.get('increment'),seek.get('rated')],['15','10','false']);assert.equal(F.log[0].a,'Bearer lio_geheim123')
  assert.equal(await p.evaluate(()=>LG.id),null,'Laufendes Fernschach startet nichts');await p.locator('#lgw .pgBack').click()
  for(let i=0;i<60&&F.seek;i++)await p.waitForTimeout(30);assert.equal(F.seek,null,'Beim Verlassen endet die Suche')
  // Suchen und Gegner finden
  await find();await p.locator('#lgGo').click();await waitLog(/seek/,2);F.start();await p.waitForFunction(()=>LG.on)
  assert.equal(await p.locator('#lgw').count()?await p.locator('#lgw').isVisible():false,false);assert.match(await p.locator('#lgTop').innerText(),/<b>Fuchs<\/b>\s*1523\?/);assert.match(await p.locator('#lgBot').innerText(),/Mahatma/)
  if(de)assert.equal(await label(),'Du bist am Zug')
  // Ziehen: sofort sichtbar, einmal gesendet, Antwort kommt über den Kanal
  await tap('e2');await tap('e4');await waitLog(/move\/e2e4/);assert.match(await fen(),/4P3/);F.moves.push('e7e5');F.clock={w:590000,b:580000};F.push();await p.waitForFunction(()=>LG.moves.length===2)
  assert.equal(F.log.filter(x=>/move/.test(x.p)).length,1);await p.waitForTimeout(450);const c=await p.evaluate(()=>[lgLeft('w'),lgLeft('b')]);assert.ok(c[0]<590000&&c[0]>585000&&c[1]===580000,'Nur die Uhr am Zug läuft '+c)
  await fits('Partie');await p.evaluate(()=>scrollTo(0,0));await shot('partie')
  const inView=await p.evaluate(()=>['lgTop','board','lgBot'].map(i=>document.getElementById(i).getBoundingClientRect()).every(r=>r.top>=0&&r.bottom<=innerHeight));if(height>600)assert.ok(inView,'Beide Uhren und das Brett zugleich im Bild')
  /* ---------- Fair Play: nichts führt vom Brett weg, nichts hilft ---------- */
  for(const v of ['heute','train','spielen','held','trainer']){await p.locator('#sw [data-v="'+v+'"]').click();assert.deepEqual(await p.evaluate(()=>[view,mode,LG.on]),['spiel','lichess',true],'Bereich '+v+' bleibt zu')}
  if(de)assert.match(await p.locator('#otext').innerText(),/läuft noch/)
  for(const f of ["setView('game')","setMode('play',true)","spBack()","extEnter('prep')","setView('auto')","openPrep&&setView('gegner')","goPartien()"]){await p.evaluate(s=>{try{eval(s)}catch(e){}},f);assert.deepEqual(await p.evaluate(()=>[view,mode,LG.on]),['spiel','lichess',true],f+' öffnet nichts')}
  await p.evaluate(()=>{pgClear();draw()})
  assert.deepEqual(await p.evaluate(()=>['cohint','hint','playan','undo','corow','cobub','botNotes','spback','gmPanel','mtchat','legend','zshow'].filter(i=>document.getElementById(i)?.getClientRects().length)),[],'Keine Hilfe am Brett')
  assert.equal(await p.locator('#ov *').count(),0,'Keine Pfeile');assert.equal(await p.evaluate(()=>extArrows().length),0)
  // Zurückblättern geht, ziehen dabei nicht
  await p.locator('#bp').click();assert.equal(await p.evaluate(()=>vwOk()),true);await tap('d2');await tap('d4');assert.equal(F.log.filter(x=>/move/.test(x.p)).length,1);await p.evaluate(()=>vwSet(99))
  // Abgelehnter Zug geht zurück
  F.fail='move';const before=await fen();await tap('g1');await tap('f3');await waitLog(/move\/g1f3/);await p.waitForFunction(()=>!LG.busy);assert.equal(await fen(),before);assert.equal(await p.evaluate(()=>LG.moves.length),2);F.fail=''
  // Verbindung weg: Hinweis, kein Zug möglich, danach derselbe Stand mit dem neuen Zug
  F.fail='stream';F.moves.push('g1f3','b8c6');F.game.destroy();await p.waitForFunction(()=>LG.lost);await shot('verbindung');assert.equal(await p.evaluate(()=>lgLive()),true,'Auch ohne Netz bleibt gesperrt')
  F.fail='';await p.waitForFunction(()=>!LG.lost&&LG.moves.length===4);assert.match(await fen(),/^r1bqkbnr/)
  // Remis: angeboten, dann Angebot des Gegners
  await tippe(p.locator('#prepb'));await waitLog(/draw\/yes/);await p.waitForFunction(()=>document.getElementById('prepb').disabled);F.extra={bdraw:true};F.push();await p.waitForFunction(()=>!document.getElementById('prepb').disabled);await fits('Remisangebot');assert.equal(await p.locator('#prepb').isVisible(),true,'Ein Remisangebot steht offen da')
  if(de){assert.match(await p.locator('#otext').innerText(),/<b>Fuchs<\/b> bietet Remis an/);assert.equal(await p.locator('#prepb').innerText(),'Remis annehmen')}
  // Neu laden: dieselbe Partie, wieder gesperrt
  await load();await p.waitForFunction(()=>typeof LG!=='undefined'&&LG.on&&LG.moves.length===4);assert.deepEqual(await p.evaluate(()=>[view,mode]),['spiel','lichess'])
  // Rochade in beiden Schreibweisen
  F.extra={};F.moves.push('f1c4','f8c5','e1h1','g8f6');F.push();await p.waitForFunction(()=>LG.moves.length===8);assert.match(await fen(),/RNBQ1RK1$/)
  // Aufgeben fragt nach. Danach ist alles wieder offen.
  await tippe(p.locator('#prepa'));assert.equal(F.log.filter(x=>/resign/.test(x.p)).length,0);await tippe(p.locator('#prepa'));await waitLog(/resign/);await p.waitForFunction(()=>!LG.on);if(de)assert.equal(await label(),'Verloren · Aufgabe')
  await fits('Ende');await shot('ende');assert.equal(await p.evaluate(()=>ls.get('ot-lg')),'null');await p.locator('#sw [data-v="heute"]').click();assert.equal(await p.evaluate(()=>view),'heute');assert.equal(await p.locator('.lgBar:visible').count(),0)
  if(width===390){
   const fresh=()=>Object.assign(F,{moves:[],status:'started',winner:null,extra:{},clock:{w:600000,b:600000},fail:''})
   // Herausfordern: unbekannt, abgelehnt, zurückgenommen, angenommen mit Schwarz
   fresh();await p.evaluate(()=>{goTab('spielen');lgPage('niemand')});await p.locator('#lgUser').waitFor();assert.equal(await p.locator('[data-tc="3+2"]').count(),1,'Blitz nur bei direkter Herausforderung')
   await p.locator('#lgGo').click();await p.locator('#lgNote').filter({hasText:/gibt es bei Lichess nicht/}).waitFor();assert.equal(await p.evaluate(()=>document.activeElement.id),'lgUser')
   await p.locator('#lgUser').fill('fuchs');await p.locator('#lgGo').click();await p.waitForFunction(()=>LG.ask==='abcd1234');await shot('warten');F.ask.write('{"done":"declined"}\n');await p.locator('#lgNote').filter({hasText:/abgelehnt/}).waitFor()
   const n=F.log.filter(x=>/cancel/.test(x.p)).length;await p.locator('#lgGo').click();await p.waitForFunction(()=>LG.ask);await p.locator('#lgStop').click();await waitLog(/challenge\/abcd1234\/cancel/,n+1)
   F.me='black';await p.locator('#lgGo').click();await p.waitForFunction(()=>LG.ask);F.ask.end('{"done":"accepted"}\n');await p.waitForFunction(()=>LG.on);assert.deepEqual(await p.evaluate(()=>[LG.me,flip]),['b',true]);assert.equal(await p.locator('#prepa').getAttribute('aria-label'),'Partie abbrechen')
   await tap('e7');await tap('e5');assert.equal(await p.evaluate(()=>LG.moves.length),0,'Nur ziehen, wenn man dran ist')
   // Gegner weg: Sieg erst nach Ablauf
   F.moves=['e2e4','e7e5','g1f3'];F.push();F.push({type:'opponentGone',gone:true,claimWinInSeconds:2});await p.locator('#otext').filter({hasText:/In \d Sekunden/}).waitFor();assert.notEqual(await p.locator('#prepb').innerText(),'Sieg beanspruchen')
   await p.locator('#prepb').filter({hasText:/Sieg beanspruchen/}).click();await waitLog(/claim-victory/);await p.waitForFunction(()=>!LG.on);assert.equal(await label(),'Gewonnen · Partie verlassen')
   // Abbrechen vor dem ersten Zug zählt nicht
   fresh();F.me='white';await p.evaluate(()=>lgOpen('abcd1234'));await p.waitForFunction(()=>LG.on);await tippe(p.locator('#prepa'));await waitLog(/abort/);await p.waitForFunction(()=>!LG.on);assert.match(await label(),/abgebrochen/)
   // Analyse erst nach dem Ende, über den vorhandenen Import
   await p.evaluate(()=>{window.did=[];L.names={lichess:'Mahatma'};const a=api;api=(u,o)=>u==='api/import'?(did.push(o.body),Promise.resolve({})):/api\/games\?source=lichess/.test(u)?Promise.resolve({games:[{id:77,white:'Mahatma',black:'<b>Fuchs</b>'}]}):a(u,o);pvAnalyse=async id=>did.push(id)})
   await tippe(p.locator('#prepa'));await p.waitForFunction(()=>did.length===2);assert.deepEqual(await p.evaluate(()=>did),['{"sources":["lichess"]}',77])
   await p.evaluate(()=>{L.names={lichess:'anderer'}});await tippe(p.locator('#prepa'));await p.locator('#lgSite').waitFor();assert.match(await p.locator('#lgSite').getAttribute('href'),/lichess\.org\/abcd1234$/)
   // Zu viele Anfragen: verständlich und ohne Dauerschleife
   F.fail='seek';await tippe(p.locator('#prepb'));await p.locator('#lgWho0').click();await p.locator('#lgGo').click();await p.locator('#lgNote').filter({hasText:/Zu viele Anfragen/}).waitFor()
   // Beendete oder fremde Partie nach dem Neuladen sperrt nichts
   await p.evaluate(()=>ls.set('ot-lg','{"id":"../../x","at":'+Date.now()+'}'));await load();await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>lgLive()),false)
   // Ohne Spielrecht: erst fragen
   access={...access,scope:''};await load();await find();await p.locator('#lgAllow').waitFor();assert.equal(await p.locator('#lgGo').count(),0);await fits('Erlaubnis');await shot('erlauben')
   await p.evaluate(()=>{liTop=()=>({location:{assign:u=>{window.went=u}}})});await p.locator('#lgAllow').click();await p.waitForFunction(()=>window.went);assert.equal(await p.evaluate(()=>new URL(went).searchParams.get('scope')),'board:play');assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.getItem('ot-lichess-wait')).to),'play')
  }
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[])
 }finally{await ctx.close();clearInterval(F.beat);F.srv.closeAllConnections();F.srv.close()}
}
