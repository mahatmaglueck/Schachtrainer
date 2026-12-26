/* Der Schachtrainer ohne Server (geraet/geraet.js), so wie ihn die Apps für Android, iOS, Windows, Mac und Steam einpacken.
   Der kleine Server hier liefert nur Dateien aus geraet/www. Fragt die App ihn nach api/…, ist das ein Fehler. */
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{execFileSync}=require('node:child_process')
const R=path.join(__dirname,'..'),W=path.join(R,'geraet/www')
const TYP={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.jpg':'image/jpeg'}
module.exports=async function geraet(browser,out){
 execFileSync('python3',[path.join(R,'geraet/bauen.py')])
 const fehlt=[],s=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,f=path.join(W,u==='/'?'index.html':decodeURIComponent(u));if(!f.startsWith(W+path.sep)||!fs.existsSync(f)){if(u!=='/favicon.ico')fehlt.push(q.method+' '+u);r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYP[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)})
 await new Promise(r=>s.listen(0,'127.0.0.1',r));const wo='http://127.0.0.1:'+s.address().port+'/'
 try{await Promise.all([one(browser,out,wo,390,844,'de'),one(browser,out,wo,1280,900,'en')]);assert.deepEqual(fehlt,[],'Jede Datei liegt bei, keine Anfrage an einen Server')}finally{s.close()}
 console.log('PASS: Ohne Server: Start, Bot, Partie, Taktik, Tagesrätsel, Fehlerliste und Neustart mit allem Gespeicherten')
}
async function one(browser,out,wo,width,height,lang){
 // Ein eigener Kontext ist wie ein eigenes Gerät. Er überlebt das Schließen der Seite.
 const c=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',locale:lang==='de'?'de-DE':'en-GB'}),errors=[],netz=[],at=` bei ${lang} ${width}`
 const start=async()=>{const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message));p.on('console',m=>{if(m.type()==='error'||/Content Security/.test(m.text()))errors.push(m.text())});p.on('request',q=>{if(/^https?:/.test(q.url())&&!q.url().startsWith(wo))netz.push(q.url())})
  await p.goto(wo);await p.waitForFunction(()=>!document.getElementById('ladeBild')&&typeof HJ!=='undefined'&&HJ.synced);return p}
 const api=(p,u,o)=>p.evaluate(async([u,o])=>{const r=await fetch(u,o&&{...o,body:JSON.stringify(o.body)});return[r.status,await r.json()]},[u,o])
 try{
  let p=await start()
  // 1 · Alle Seiten öffnen sich, in der Sprache des Geräts, nichts läuft über den Rand
  assert.equal(await p.evaluate(()=>LANG),lang);if(out)await p.screenshot({path:path.join(out,`geraet-start-${lang}-${width}.jpg`),quality:84})
  await p.evaluate(()=>{ls.set('ot-stgall','1');ls.set('ot-hjlock','0');ls.set('ot-fx','aus')});await p.close();p=await start()
  for(const t of ['heute','train','spielen','held']){await p.evaluate(t=>goTab(t),t);await p.waitForTimeout(250);assert.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth+1,document.querySelector('main').innerText.trim().length>200]),[true,true],t+at)}
  // 2 · Freunde und Nextcloud brauchen einen Server: Ohne ihn steht dort nichts, was ins Leere führt
  await p.evaluate(()=>goTab('spielen'));assert.deepEqual(await p.evaluate(()=>[!!document.querySelector('[data-td=invite]'),spPlats().map(x=>x.id)]),[false,['lichess','chesscom']]);if(out)await p.screenshot({path:path.join(out,`geraet-spielen-${lang}-${width}.jpg`),quality:84})
  // 3 · Eine Partie gegen einen Bot, der im Gerät rechnet. Sie steht danach unter den eigenen Partien
  await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off');doHuman({from:'e2',to:'e4'})});await p.waitForFunction(()=>game.history().length===2,null,{timeout:20000})
  assert.deepEqual(await p.evaluate(async()=>{const e=await evalPos('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',300);return[e.src,e.best,e.mate]}),['Stockfish','h5f7',1],'Stockfish rechnet im Gerät')
  await p.evaluate(()=>{game.load_pgn('1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6');thinking=false;draw();doHuman({from:'h5',to:'f7'})});await p.waitForFunction(()=>game.in_checkmate())
  await p.waitForFunction(async()=>(await(await fetch('api/games')).json()).total===1);const [,L]=await api(p,'api/games?source=trainer');assert.deepEqual([L.total,L.games[0].result,L.games[0].my_color],[1,'1-0','w']);await p.waitForFunction(()=>HJ.s.opp?.lotte?.w===1);const stand=()=>p.evaluate(()=>[HJ.s.xp,HJ.s.opp.lotte.w,HJ.s.eloN||0]);await p.evaluate(()=>{HJ.s.xp=(HJ.s.xp||0)+30;hjSave()});const vorher=await stand()
  const id=L.games[0].id,[,G]=await api(p,'api/games/'+id);assert.match(G.pgn,/Qxf7#/);assert.equal(G.uci.split(' ').length,7)
  // 4 · Dieselbe Partie noch einmal ändert nichts. Eine Auswertung bleibt an ihr hängen und liefert Fehler zum Üben
  assert.deepEqual((await api(p,'api/games',{method:'POST',body:{record:G}}))[1],{id,new:false});await api(p,'api/games/'+id,{method:'PUT',body:{summary:{blun:1,ex:[{t:'hang',fen:'x',best:'e2e4'}]}}});assert.deepEqual((await api(p,'api/mistakes?type=hang'))[1].map(x=>[x.game,x.t,x.opp===G.black]),[[id,'hang',true]]);assert.equal((await api(p,'api/insights'))[1].games[0].summary.ex,undefined)
  // 5 · Taktik: passende Aufgabe, Wertung steigt, keine Aufgabe zweimal, falsche Angaben werden abgelehnt
  const [,st]=await api(p,'api/tactics/status');assert.ok(st.count>10000);const [,a]=await api(p,'api/tactics/next?level=auto');assert.ok(a.rating>=1100&&a.rating<=1400,'Passend zu 1200: '+a.rating);const [,r]=await api(p,'api/tactics/result',{method:'POST',body:{id:a.id,ok:true,help:false}});assert.ok(r.delta>0);assert.equal((await api(p,'api/tactics/result',{method:'POST',body:{id:a.id,ok:true}}))[1].delta,0,'Zählt nur einmal')
  assert.equal(await p.evaluate(async()=>{for(const n of [2,3,5,8]){const j=await(await fetch('api/tactics/next?moves='+n)).json();if(j.moves.split(' ').length>>1!==n)return n}return 0}),0);assert.equal((await api(p,'api/tactics/next?theme=quatsch'))[0],400);assert.equal((await api(p,'api/games/999'))[0],404)
  // 6 · Tagesrätsel: am selben Tag immer dasselbe, die Serie zählt einmal
  const [,d]=await api(p,'api/daily');assert.ok(d.p.rating>=1150&&d.p.rating<=1650);assert.equal((await api(p,'api/daily'))[1].p.id,d.p.id);assert.equal((await api(p,'api/daily',{method:'POST',body:{ok:true,ms:9}}))[1].streak,1);assert.equal((await api(p,'api/daily',{method:'POST',body:{ok:true}}))[1].already,true)
  // 7 · Was einen Server braucht, sagt das ruhig und bringt die App nicht durcheinander
  assert.deepEqual([(await api(p,'api/matches'))[1],(await api(p,'api/play/move',{method:'POST',body:{}}))[0],(await api(p,'api/toString'))[0]],[[],503,503])
  await p.evaluate(()=>fetch('api/ui',{method:'PUT',body:JSON.stringify({pieces:'klar',lichess:'muster'})}));await p.evaluate(()=>hjSave());await p.waitForTimeout(1500)
  // 8 · Neustart: Alles ist noch da, auch wenn der schnelle Zwischenspeicher fehlt
  await p.close();p=await c.newPage();await p.goto(wo+'data/puzzles-lang.json');await p.evaluate(()=>localStorage.removeItem('ot-hero'));await p.close();p=await start()
  assert.deepEqual(await stand(),vorher,'Erfahrung, Bilanz und Elo nach dem Neustart');assert.deepEqual(await p.evaluate(()=>[__NC.ui.pieces,document.documentElement.dataset.pieces||document.body.dataset.pieces]),['klar','klar']);assert.deepEqual([(await api(p,'api/games'))[1].total,(await api(p,'api/tactics/status'))[1].me.rating,(await api(p,'api/me'))[1].user.lichess,(await api(p,'api/daily'))[1].streak],[1,r.rating,'muster',1])
  await p.evaluate(()=>goTab('profil'));await api(p,'api/games/'+id,{method:'DELETE',body:{}});assert.equal((await api(p,'api/games'))[1].total,0)
  // Nur Lichess und Chess.com sind erlaubt, von selbst fragt die App nicht einmal dort
  assert.deepEqual(errors.filter(e=>!/status of (400|404|503)/.test(e)),[],'Keine Fehler'+at);assert.deepEqual(netz.filter(u=>!/^https:\/\/(lichess\.org|explorer\.lichess\.ovh|tablebase\.lichess\.org|api\.chess\.com)\//.test(u)),[]);console.log('Netz'+at+':',[...new Set(netz.map(u=>new URL(u).host))].join(', ')||'keine Anfrage')
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.slice(0,3).join('\n')})}finally{await c.close()}
}
