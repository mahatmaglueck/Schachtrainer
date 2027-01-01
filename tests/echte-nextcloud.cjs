/* Benutzt die App in einer echten Nextcloud: erst über die Schnittstellen mit zwei Nutzern, dann im Browser mit Anmeldung.
   Aufruf durch echte-nextcloud.sh. „vorher“ legt mit dem alten Release Daten an, „geloescht“ prüft nach dem Löschen eines Nutzers. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const URL0=process.env.NC_URL,PASS=process.env.NC_PASS,OUT=process.env.NC_OUT,art=process.argv[2]||'',MERK=path.join(OUT,'merker.json')
// schach.test zeigt auf diesen Rechner. fetch fragt localhost und nennt den Namen im Host.
const u0=new URL(URL0),http=require('node:http')
const ruf=(wer,m,p,body,h={})=>new Promise((ok,nein)=>{
 const d=body===undefined?null:JSON.stringify(body)
 const q=http.request({host:'127.0.0.1',port:u0.port,method:m,path:u0.pathname.replace(/\/$/,'')+'/index.php/apps/schachtrainer'+p,
  headers:{Host:u0.host,'OCS-APIRequest':'true',Accept:'application/json',...(wer?{Authorization:'Basic '+Buffer.from(wer+':'+PASS).toString('base64')}:{}),...(d?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}:{}),...h}},r=>{
   let s='';r.setEncoding('utf8');r.on('data',c=>s+=c);r.on('end',()=>{let j=null;try{j=JSON.parse(s)}catch{}ok({code:r.statusCode,j,s})})})
 q.on('error',nein);if(d)q.write(d);q.end()})
const gut=async(wer,m,p,b,h)=>{const r=await ruf(wer,m,p,b,h);assert.equal(r.code,200,`${m} ${p} als ${wer}: ${r.code} ${r.s.slice(0,300)}`);return r.j}
// Kalender: WebDAV mit eigenen Methoden und XML
const dav=(wer,m,p,xml='')=>new Promise((ok,nein)=>{const q=http.request({host:'127.0.0.1',port:u0.port,method:m,path:u0.pathname.replace(/\/$/,'')+'/remote.php/dav/'+p,headers:{Host:u0.host,Depth:'1',Authorization:'Basic '+Buffer.from(wer+':'+PASS).toString('base64'),'Content-Type':'application/xml; charset=utf-8','Content-Length':Buffer.byteLength(xml)}},r=>{let s='';r.setEncoding('utf8');r.on('data',c=>s+=c);r.on('end',()=>ok({code:r.statusCode,s}))});q.on('error',nein);q.end(xml)})
// Jeder Abschnitt läuft für sich. Am Ende stehen alle Fehler auf einmal da.
const mist=[],teil=async(name,f)=>{try{await f();console.log('  ok  '+name)}catch(e){mist.push(name);console.log('ROT   '+name+': '+String(e.stack||e).split('\n').slice(0,14).join('\n      '))}}
// Nextcloud merkt sich seine App-Liste einige Sekunden, bis dahin kennt der Server die Adressen einer neuen App nicht.
const bereit=async()=>{const t=Date.now();for(;;){const r=await ruf('anna','GET','/frame',undefined,{Accept:'text/html'});if(r.code===200)return console.log('  App antwortet nach',Date.now()-t,'ms');if(Date.now()-t>20000)throw Error('Die App antwortet nicht: '+r.code+' '+r.s.slice(0,300));await new Promise(r=>setTimeout(r,500))}}
const PGN='[Event "Prüfung"]\n[White "Ännchen Müller"]\n[Black "Борис 王"]\n[Result "1-0"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0'
const partie=(ext,x={})=>({source:'pgn',ext_id:ext,pgn:PGN,white:'Ännchen Müller',black:'Борис 王',result:'1-0',my_color:'w',played_at:1766000000,uci:'e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7',...x})
const HELD={xp:120,name:'Änna ♞',done:{dorf1:1,dorf2:2},stars:{},pro:true,stgV:1,stg:6,last:1766000000,ngp:0}

async function anlegen(){
 const g=(await gut('anna','POST','/api/games/bulk',{records:[partie('alt-1')]}))
 await gut('anna','PUT','/api/hero',HELD)
 const m=await gut('anna','POST','/api/matches',{opponent:'bodo',color:'w'})
 await gut('anna','POST',`/api/matches/${m.id}/move`,{uci:'e2e4',n:0,fen:'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'})
 fs.writeFileSync(MERK,JSON.stringify({match:m.id,g}))
 console.log('Altes Release: Partie, Reise und Freundespartie angelegt')
}
async function schnittstellen(){
 const vor=art==='update'?1:0
 if(vor)await teil('Daten von vor dem Update',async()=>{
  const {match}=JSON.parse(fs.readFileSync(MERK,'utf8')),l=await gut('anna','GET','/api/games')
  assert.equal(l.total,1,'Die Partie von vor dem Update ist noch da');assert.equal(l.games[0].black,'Борис 王')
  assert.equal((await gut('anna','GET','/api/hero')).hero.xp,120);const m=await gut('bodo','GET','/api/matches/'+match);assert.deepEqual(m.uci,['e2e4'])
  await gut('bodo','POST',`/api/matches/${match}/move`,{uci:'e7e5',n:1})
 })
 // Alles, was die App beim Öffnen und in ihren Bereichen liest
 for(const p of ['/api/me','/api/state','/api/hero','/api/hero/board','/api/human','/api/calendar','/api/games','/api/games/pending','/api/mistakes?type=hang','/api/insights','/api/imports','/api/shadow','/api/bots','/api/chars','/api/engines','/api/tactics/status','/api/daily','/api/inbox','/api/matches','/api/pairs','/api/players?q=bodo','/api/alerts','/api/content','/api/champions','/api/stories','/api/voices/stories','/api/wm','/api/lichess','/api/l10n?lang=fr'])await teil('Lesen '+p,()=>gut('anna','GET',p))
 await teil('Dozenten-Bereich nur mit eigener Gruppe',async()=>{const g=(await gut('anna','GET','/api/groups')).groups;assert.deepEqual(g.map(x=>[x.id,x.members.map(m=>m.uid)]),[['klasse',['anna','bodo']]],JSON.stringify(g));for(const u of ['bodo','chef'])assert.equal((await ruf(u,'GET','/api/groups')).code,403,u);for(const [u,x] of [['anna',true],['bodo',false]])assert.match((await ruf(u,'GET','/frame',undefined,{Accept:'text/html'})).s,new RegExp('"teach":'+x),u)})
 await teil('Was der Gruppe schwerfällt, nur für die eigene Gruppe und erst ab fünf Personen',async()=>{assert.deepEqual((await gut('anna','GET','/api/groups/weak')).groups,[{id:'klasse',weak:null}]);for(const u of ['bodo','chef'])assert.equal((await ruf(u,'GET','/api/groups/weak')).code,403,u)})
 await teil('Partie zeigen, anmerken, lesen, zurücknehmen',async()=>{
  const pgn='[White "Bodo"]\n[Black "王"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 1-0',eigene=(await gut('bodo','POST','/api/games',{record:{pgn,ext_id:'besprechen-1',source:'pgn',white:'Bodo',black:'王',result:'1-0',my_color:'w'}})).id,game={white:'Bodo',black:'王',event:'',date:'',result:'1-0',side:'w',moves:'e2e4 e7e5 g1f3'},partien=async()=>(await gut('anna','GET','/api/groups')).groups[0].talks
  assert.deepEqual(await partien(),[],'Ohne Zeigen sieht Anna nichts');assert.equal((await ruf('bodo','POST','/api/talks',{id:eigene,to:'chef',game})).code,400,'Chef ist nicht der Dozent');assert.equal((await ruf('anna','POST','/api/talks',{id:eigene,to:'anna',game})).code,400,'nicht Annas Partie')
  const x=await gut('bodo','POST','/api/talks',{id:eigene,to:'anna',game});assert.deepEqual([x.game,x.from.uid,x.black,x.notes],[eigene,'anna','王',[]],JSON.stringify(x));assert.deepEqual((await partien()).map(t=>[t.id,t.by.uid,t.moves]),[[x.id,'bodo',game.moves]])
  assert.deepEqual((await gut('anna','POST','/api/groups/talks/'+x.id,{ply:3,text:'Schön ♞ 好'})).notes,[[3,'Schön ♞ 好']]);assert.equal((await ruf('bodo','POST','/api/groups/talks/'+x.id,{ply:1,text:'ich'})).code,404,'Bodo schreibt nicht für Anna');assert.deepEqual((await gut('bodo','GET','/api/tasks')).talks.map(t=>t.notes),[[[3,'Schön ♞ 好']]])
  await gut('bodo','POST',`/api/talks/${x.id}/seen`,{});assert.deepEqual((await gut('bodo','GET','/api/tasks')).talks,[]);assert.equal((await gut('bodo','GET','/api/talks')).talks.length,1);assert.equal((await ruf('anna','DELETE','/api/talks/'+x.id)).code,404);await gut('bodo','DELETE','/api/talks/'+x.id);assert.deepEqual(await partien(),[])
  // Wer die Partie löscht, nimmt sie auch zurück.
  await gut('bodo','POST','/api/talks',{id:eigene,to:'anna',game});assert.equal((await partien()).length,1);await gut('bodo','DELETE','/api/games/'+eigene);assert.deepEqual(await partien(),[]);assert.deepEqual((await gut('bodo','GET','/api/talks')).talks,[])
 })
 await teil('Analyse vorbereiten, geben, lesen, zurücknehmen',async()=>{
  const info={white:'王',black:'Ada',event:'',date:'2026.12.29',result:'1-0',op:'',pic:'',last:''},nodes=[[-1,'','','Worum es geht ♞ 好',''],[0,'e2e4','!','**fett**','Ge4 Gd2d4'],[1,'e7e5','','',''],[1,'c7c5','?!','','']],neu=x=>({id:0,rev:0,talk:0,info,nodes,...x})
  for(const u of ['bodo','chef'])assert.ok((await ruf(u,'POST','/api/groups/sheets',neu())).code>=400,u+' verwaltet keine Gruppe')
  assert.equal((await ruf('anna','POST','/api/groups/sheets',neu({nodes:[[-1,'','','',''],[5,'e2e4','','','']]}))).code,400,'Ein Zug ohne Vorgänger')
  const {id,rev}=await gut('anna','POST','/api/groups/sheets',neu());assert.deepEqual((await gut('anna','GET','/api/groups/sheets/'+id)).nodes,nodes);assert.deepEqual((await gut('bodo','GET','/api/sheets')).sheets,[]);assert.equal((await ruf('bodo','GET','/api/sheets/'+id)).code,404,'noch nicht gegeben')
  assert.deepEqual((await gut('anna','POST',`/api/groups/sheets/${id}/give`,{group:'klasse',on:true})).groups,['klasse']);assert.deepEqual((await gut('bodo','GET','/api/tasks')).sheets.map(x=>[x.id,x.white,x.from.uid,x.new]),[[id,'王','anna',true]]);assert.deepEqual((await gut('bodo','GET','/api/sheets/'+id)).nodes,nodes);assert.equal((await ruf('chef','GET','/api/sheets/'+id)).code,404,'Chef ist nicht in der Gruppe')
  await gut('bodo','POST',`/api/sheets/${id}/seen`,{});assert.deepEqual((await gut('bodo','GET','/api/tasks')).sheets,[]);assert.equal((await gut('bodo','GET','/api/sheets')).sheets.length,1)
  const zwei=await gut('anna','POST','/api/groups/sheets',neu({id,rev}));assert.equal((await ruf('anna','POST','/api/groups/sheets',neu({id,rev}))).code,409,'veralteter Stand '+zwei.rev);assert.ok((await ruf('bodo','DELETE','/api/groups/sheets/'+id)).code>=400)
  assert.deepEqual((await gut('anna','POST',`/api/groups/sheets/${id}/give`,{group:'klasse',on:false})).groups,[]);assert.equal((await ruf('bodo','GET','/api/sheets/'+id)).code,404);await gut('anna','DELETE','/api/groups/sheets/'+id);assert.deepEqual((await gut('anna','GET','/api/groups/sheets')).sheets,[])
 })
 await teil('Gemeinsam lösen: zeigen, ziehen, auflösen, beenden',async()=>{
  const los={group:'klasse',fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',last:'g8f6',line:'h5f7'};assert.equal((await ruf('bodo','POST','/api/groups/live',los)).code,400,'Bodo verwaltet keine Gruppe')
  const alt=(await gut('anna','POST','/api/groups/live',los)).id;await gut('bodo','POST','/api/live/'+alt,{move:'h5e5'});const {id}=await gut('anna','POST','/api/groups/live',{...los,last:''});assert.notEqual(id,alt);assert.equal((await ruf('bodo','POST','/api/live/'+alt,{move:'h5f7'})).code,404,'die vorige ist beendet')
  let x=(await gut('bodo','GET','/api/live')).live;assert.deepEqual(x,[{id,fen:los.fen,last:'',shown:false,mine:'',from:{uid:'anna',name:'Anna Probe'}}],JSON.stringify(x));assert.deepEqual((await gut('bodo','GET','/api/tasks')).live,x);for(const u of ['anna','chef'])assert.deepEqual((await gut(u,'GET','/api/live')).live,[],u)
  await gut('bodo','POST','/api/live/'+id,{move:'c4f7'});await gut('bodo','POST','/api/live/'+id,{move:'h5f7'});x=await gut('anna','GET','/api/groups/live/'+id);assert.deepEqual([x.n,x.shown,x.moves,x.line],[1,false,undefined,undefined]);assert.deepEqual((await gut('anna','GET','/api/groups')).groups[0].live,x);assert.equal((await ruf('bodo','POST',`/api/groups/live/${id}/show`,{})).code,404)
  x=await gut('anna','POST',`/api/groups/live/${id}/show`,{});assert.deepEqual([x.moves,x.line],[[['h5f7',1]],'h5f7'],JSON.stringify(x));assert.equal((await ruf('bodo','POST','/api/live/'+id,{move:'c4f7'})).code,404,'zu spät');x=(await gut('bodo','GET','/api/live')).live[0];assert.deepEqual([x.moves,x.mine],[[['h5f7',1]],'h5f7'])
  await gut('anna','DELETE','/api/groups/live/'+id);assert.deepEqual((await gut('bodo','GET','/api/live')).live,[]);assert.equal((await gut('anna','GET','/api/groups')).groups[0].live,null)
 })
 await teil('Partie gegen einen Bot live teilen, zusehen, beenden',async()=>{
  const los=x=>({bot:'Lotte ♞',side:'w',fen:'',moves:'e2e4 e7e5',scope:'public',target:'',...x}),sieht=(wer,l,t=l.token)=>ruf(wer,'GET','/watch/bot/'+l.id,undefined,{'X-Chess-View':t});assert.equal((await ruf('','POST','/api/botlive',los())).code,401,'ohne Anmeldung')
  const a=await gut('anna','POST','/api/botlive',los());let x=await sieht('',a);assert.deepEqual([x.code,x.j],[200,{white:'Anna Probe',black:'Lotte ♞',start:'',moves:['e2e4','e7e5'],result:'*',delay:false}],x.s.slice(0,300));assert.equal((await sieht('',a,'0'.repeat(64))).code,404,'falsches Ticket')
  await gut('anna','POST','/api/botlive/'+a.id,{moves:'f2f3 e7e5 g2g4 d8h4',result:'0-1'});x=(await sieht('',a)).j;assert.deepEqual([x.moves.length,x.result],[4,'0-1']);await gut('anna','POST','/api/botlive/'+a.id,{moves:'',result:'*'});assert.deepEqual((await sieht('',a)).j.moves,[],'zurück bis zum Anfang')
  assert.equal((await ruf('bodo','POST','/api/botlive/'+a.id,{moves:'d2d4',result:'*'})).code,404,'fremde Partie');await gut('bodo','DELETE','/api/botlive/'+a.id);assert.equal((await sieht('',a)).code,200,'Bodo beendet sie nicht')
  const b=await gut('anna','POST','/api/botlive',los({scope:'group',target:'klasse',side:'b'}));assert.equal((await sieht('bodo',a)).code,404,'die vorige ist beendet');assert.deepEqual([(await sieht('bodo',b)).code,(await sieht('chef',b)).code,(await sieht('',b)).code],[200,404,404],'nur die Gruppe');assert.equal((await ruf('anna','POST','/api/botlive',los({scope:'user',target:'gibtsnicht'}))).code,403)
  const c=await gut('anna','POST','/api/botlive',los({scope:'user',target:'bodo'}));assert.deepEqual([(await sieht('bodo',c)).code,(await sieht('chef',c)).code],[200,404],'nur Bodo');await gut('anna','DELETE','/api/botlive/'+c.id);assert.equal((await sieht('bodo',c)).code,404,'beendet')
 })
 await teil('Lernende erfahren, wer sie im Dozenten-Bereich sieht',async()=>{assert.deepEqual((await gut('bodo','GET','/api/tasks')).teachers,[{group:'klasse',uid:'anna',name:'Anna Probe'}]);for(const u of ['anna','chef'])assert.deepEqual((await gut(u,'GET','/api/tasks')).teachers,[],u)})
 await teil('Aufgabe verteilen, lösen, zurücknehmen',async()=>{
  const due=new Date(Date.now()+7*864e5).toISOString().slice(0,10),gabel={group:'klasse',to:['bodo'],kind:'tac',item:'fork',goal:3,due}
  assert.equal((await ruf('bodo','POST','/api/groups/tasks',{...gabel,to:['anna']})).code,403,'Bodo verwaltet keine Gruppe');assert.equal((await ruf('anna','POST','/api/groups/tasks',{...gabel,to:['chef']})).code,400,'Chef ist nicht in der Gruppe')
  const {id}=await gut('anna','POST','/api/groups/tasks',gabel),weg=(await gut('anna','POST','/api/groups/tasks',{...gabel,kind:'pos',item:'',goal:1,fen:'5k2/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1',moves:'f8g8 d1d8'})).id
  let t=(await gut('bodo','GET','/api/tasks')).tasks;assert.deepEqual(t.map(x=>[x.id,x.kind,x.n,x.goal,x.due,x.from.uid,x.from.name]),[[id,'tac',0,3,due,'anna','Anna Probe'],[weg,'pos',0,1,due,'anna','Anna Probe']],JSON.stringify(t));assert.equal((await gut('anna','GET','/api/tasks')).tasks.length,0)
  await gut('bodo','POST','/api/tasks/'+id,{n:2});await gut('bodo','POST','/api/tasks/'+id,{n:1});assert.equal((await gut('bodo','GET','/api/tasks')).tasks[0].n,2,'Der Stand wächst nur');assert.equal((await ruf('anna','POST','/api/tasks/'+id,{n:3})).code,404,'Annas Aufgabe ist es nicht')
  assert.equal((await ruf('bodo','DELETE','/api/groups/tasks/'+weg)).code>=400,true,'Bodo nimmt nichts zurück');await gut('anna','DELETE','/api/groups/tasks/'+weg);t=(await gut('bodo','GET','/api/tasks')).tasks;assert.deepEqual(t.map(x=>x.id),[id]);assert.deepEqual((await gut('anna','GET','/api/groups')).groups[0].tasks.map(x=>[x.id,x.to,x.begun,x.done]),[[id,['bodo'],['bodo'],[]]]);await gut('bodo','POST','/api/tasks/'+id,{n:3});assert.deepEqual((await gut('anna','GET','/api/groups')).groups[0].tasks.map(x=>[x.begun,x.done]),[[[],['bodo']]],'Bodo ist fertig');assert.equal((await gut('bodo','GET','/api/tasks')).tasks.length,0)
 })
 await teil('Partie mit Fragen aufgeben, beantworten, lesen',async()=>{
  const due=new Date(Date.now()+7*864e5).toISOString().slice(0,10),quiz={white:'Ännchen',black:'王',event:'Prüfung',date:'2026',result:'1-0',moves:'e2e4 e7e5 g1f3',q:[{at:1,k:'pick',t:'Was greift e4 an?',o:[['d5',true],['e5',false]]},{at:2,k:'move',t:'Und jetzt?',m:['g1f3']},{at:3,k:'text',t:'Was nimmst du mit?'}]},auf={group:'klasse',to:['bodo'],kind:'game',due,quiz}
  assert.equal((await ruf('anna','POST','/api/groups/tasks',{...auf,quiz:{...quiz,q:[]}})).code,400,'ohne Fragen');const {id}=await gut('anna','POST','/api/groups/tasks',auf),t=(await gut('bodo','GET','/api/tasks')).tasks.find(x=>x.id===id);assert.deepEqual([t.goal,t.answers,t.quiz],[3,[],quiz],JSON.stringify(t))
  await gut('bodo','POST','/api/tasks/'+id,{n:1,answers:[[0]]});assert.equal((await ruf('bodo','POST','/api/tasks/'+id,{n:2,answers:[[0],'Sf3']})).code,404,'kein Zug');const L=[[0],'g1f3','Früh entwickeln ♞ «ok»'];await gut('bodo','POST','/api/tasks/'+id,{n:3,answers:L})
  const g=(await gut('anna','GET','/api/groups')).groups[0].tasks.find(x=>x.id===id);assert.deepEqual([g.to,g.done,g.answers],[['bodo'],['bodo'],[L]],JSON.stringify(g));await gut('anna','DELETE','/api/groups/tasks/'+id)
 })
 await teil('Verwaltung nur für die Verwaltung',async()=>{for(const p of ['/api/admin/voices','/api/admin/ai-status']){await gut('chef','GET',p);assert.equal((await ruf('anna','GET',p)).code,403,p)}assert.equal((await ruf('','GET','/api/hero')).code,401,'Ohne Anmeldung kein Stand')})
 await teil('Partien: neu, doppelt, lesen, ausführen, löschen',async()=>{
  const neu=await gut('anna','POST','/api/games/bulk',{records:[partie('n-1'),partie('n-2',{played_at:1766000500}),partie('n-1')]});assert.deepEqual([neu.new,neu.dup],[2,1],JSON.stringify(neu))
  const l=await gut('anna','GET','/api/games?limit=2');assert.equal(l.total,2+vor);assert.equal(l.games[0].played_at,1766000500);assert.equal(l.games[0].white,'Ännchen Müller')
  const id=l.games[0].id;assert((await gut('anna','GET','/api/games/'+id)).pgn.includes('Борис 王'));assert.equal((await ruf('bodo','GET','/api/games/'+id)).code,404,'Fremde Partie')
  const ex=await ruf('anna','GET','/api/export.pgn');assert.equal(ex.code,200);assert(ex.s.includes('Ännchen Müller'))
  await gut('anna','DELETE','/api/games/'+id);assert.equal((await gut('anna','GET','/api/games')).total,1+vor)
 })
 await teil('Zu zweit am Brett: steht unter Partien, zählt aber nirgends mit',async()=>{
  const {id}=await gut('anna','POST','/api/games',{record:partie('duo-1',{source:'duo',white:'Änna',black:'Mila',my_color:'w',played_at:1766001000})}),l=(await gut('anna','GET','/api/games?source=duo')).games;assert.deepEqual(l.map(g=>[g.id,g.source,g.black]),[[id,'duo','Mila']]);assert.ok((await gut('anna','GET','/api/games')).games.some(g=>g.id===id))
  const i=(await gut('anna','GET','/api/insights')).games;assert.ok(i.length&&!i.some(g=>g.id===id),'nicht in der Leistung');const s=(await gut('anna','GET','/api/shadow')).games.length;await gut('anna','DELETE','/api/games/'+id);assert.equal((await gut('anna','GET','/api/shadow')).games.length,s,'nicht im Schatten')
 })
 await teil('Spielstand mit Umlauten und Schachzeichen',async()=>{
  await gut('anna','PUT','/api/hero',{...HELD,xp:150});const h=(await gut('anna','GET','/api/hero')).hero;assert.deepEqual([h.xp,h.name],[150,'Änna ♞'])
  await gut('anna','PUT','/api/state',{k:'lm',v:{'ital':{b:1,d:5}}});assert.deepEqual((await gut('anna','GET','/api/state')).lm,{ital:{b:1,d:5}})
  await gut('anna','PUT','/api/ui',{lang:'de'});await gut('anna','PUT','/api/calendar',{})
 })
 await teil('Partie unter Freunden bis zum Matt',async()=>{
  const m=await gut('anna','POST','/api/matches',{opponent:'bodo',color:'w'}),zuege=['f2f3','e7e5','g2g4','d8h4']
  assert([400,409].includes((await ruf('anna','POST',`/api/matches/${m.id}/move`,{uci:'e2e5',n:0})).code),'Unerlaubter Zug')
  for(let i=0;i<4;i++)await gut(i%2?'bodo':'anna','POST',`/api/matches/${m.id}/move`,{uci:zuege[i],n:i})
  const ende=await gut('anna','GET','/api/matches/'+m.id);assert.deepEqual([ende.status,ende.result],['done','0-1'],JSON.stringify(ende).slice(0,300))
  assert.equal((await ruf('anna','GET',`/match/${m.id}/board.svg`)).code,200,'Bild zur Partie')
  const o=await gut('anna','POST','/api/matches',{});await gut('bodo','POST',`/api/matches/${o.id}/join`,{})
 })
 await teil('Schach960 unter Freunden mit Rochade und Datei',async()=>{
  for(const neun of [-1,960,'335'])assert.equal((await ruf('anna','POST','/api/matches',{opponent:'bodo',neun})).code,400,'Aufstellung '+neun)
  const {neunFen}=require('./neun-960.cjs'),{Chess}=require('../src/vendor/chess.js'),m=await gut('anna','POST','/api/matches',{opponent:'bodo',color:'w',neun:596}),g=new Chess(neunFen(596));assert.equal(m.start,neunFen(596),JSON.stringify(m).slice(0,300));assert.equal(m.fen,m.start)
  // Aufstellung RBBQNKRN: Der König auf f1 rochiert mit dem Turm auf g1
  assert([400,409].includes((await ruf('anna','POST',`/api/matches/${m.id}/move`,{uci:'f1h1',n:0})).code),'Rochade über den Springer')
  const zuege=['h1g3','h8g6','f1g1','f8g8'];let d;for(const [i,u] of zuege.entries()){assert.ok(g.move({from:u.slice(0,2),to:u.slice(2,4)}),u);d=await gut(i%2?'bodo':'anna','POST',`/api/matches/${m.id}/move`,{uci:u,n:i});assert.equal(d.fen,g.fen(),u)}
  assert.deepEqual(g.history().slice(2),['O-O','O-O']);assert.equal((await ruf('anna','GET',`/match/${m.id}/board.svg`)).code,200);await gut('bodo','POST',`/api/matches/${m.id}/resign`,{});const r=await gut('anna','GET','/api/review/match-'+m.id);assert.deepEqual([r.fen,r.moves],[neunFen(596),zuege]);assert.equal((await gut('anna','POST','/api/matches',{opponent:'bodo',color:'w'})).start,'','normale Partie')
 })
 await teil('Rätsel verschicken und Tagesrätsel',async()=>{
  await gut('anna','POST','/api/share',{to:['bodo'],fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',moves:'d1d8 g8h8',note:'Grüße ♜'})
  const post=(await gut('bodo','GET','/api/inbox')).in[0];assert.equal(post.note,'Grüße ♜');await gut('bodo','POST',`/api/inbox/${post.id}/result`,{ok:true})
  await gut('anna','POST','/api/daily',{ok:true,ms:5000});assert.equal((await gut('bodo','GET','/api/daily')).board.length,1)
 })
 await teil('Taktikpaket einlesen und lösen',async()=>{const t0=Date.now();await gut('chef','POST','/api/tactics/load',{});console.log('  eingelesen in',Date.now()-t0,'ms');const t=await gut('anna','GET','/api/tactics/next');assert(t.fen&&t.moves,JSON.stringify(t));await gut('anna','POST','/api/tactics/result',{id:t.id,ok:true})})
 await teil('Meldung an die Verwaltung und Antwort',async()=>{
  await gut('anna','POST','/api/content',{scope:'@',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',move:'e2e4',text:'Prüfung ä',version:'1.0'})
  const x=(await gut('chef','GET','/api/content')).items[0];await gut('chef','PUT','/api/content',{id:x.id,scope:x.scope_id,revision:x.revision,text:'Antwort'})
 })
 await teil('Turnier mit Einladung, Partie und Tabelle',async()=>{
  assert.equal((await ruf('bodo','POST','/api/cups',{to:['gibtsnicht']})).code,400);const {id}=await gut('bodo','POST','/api/cups',{to:['anna','chef'],me:true,mode:'swiss',rounds:3,days:3})
  let x=(await gut('anna','GET','/api/tasks')).cups;assert.deepEqual(x.map(c=>[c.id,c.state,c.status,c.by.name]),[[id,'ask','invite','Bodo Probe']],JSON.stringify(x));assert.equal((await ruf('anna','POST',`/api/cups/${id}/start`,{})).code,404,'Anna leitet nicht')
  await gut('anna','POST',`/api/cups/${id}/me`,{join:true});await gut('chef','POST',`/api/cups/${id}/me`,{join:false});assert.equal((await ruf('chef','GET','/api/cups/'+id)).code,404);x=await gut('bodo','POST',`/api/cups/${id}/start`,{});assert.deepEqual([x.status,x.round,x.rounds,x.all],['run',1,1,1],JSON.stringify(x))
  await gut('bodo','POST',`/api/cups/${id}/extend`,{});const m=x.match.id,wer=x.match.my==='w'?['bodo','anna']:['anna','bodo'];for(const [i,u] of ['f2f3','e7e5','g2g4','d8h4'].entries())await gut(wer[i%2],'POST',`/api/matches/${m}/move`,{uci:u,n:i})
  x=await gut('anna','GET','/api/cups/'+id);assert.deepEqual([x.status,x.games.map(g=>g.r),x.table.map(t=>t.points)],['done',['b'],[1,0]],JSON.stringify(x));assert.equal((await gut('anna','GET',`/api/cups/${id}/games/${x.games[0].id}`)).moves,'f2f3 e7e5 g2g4 d8h4');await gut('anna','POST',`/api/cups/${id}/seen`,{})
 })
 await teil('Gemeinsam üben: Einladung, Züge, Pause, und Fehler bleiben bei jedem selbst',async()=>{
  const linie='e4|Italienisch (Giuoco Piano)',{id}=await gut('anna','POST','/api/pairs',{to:'bodo',line:linie,half:6,stage:'guide',side:'w'});assert.equal((await ruf('anna','POST','/api/pairs',{to:'gibtsnicht',line:linie,half:6,stage:'guide',side:'w'})).code,400)
  let x=(await gut('bodo','GET','/api/tasks')).pairs;assert.deepEqual(x.map(p=>[p.id,p.status,p.own,p.my,p.with.name]),[[id,'ask',false,'b','Anna Probe']],JSON.stringify(x));for(const [m,w] of [['GET',''],['POST','/me'],['POST','/move'],['DELETE','']])assert.equal((await ruf('chef',m,`/api/pairs/${id}${w}`,m==='POST'?{}:undefined)).code,404,'Chef gehört nicht dazu')
  await gut('bodo','POST',`/api/pairs/${id}/me`,{join:true});await gut('anna','POST',`/api/pairs/${id}/note`,{run:1,note:{f:{0:3},t:[0],h:'viel'}});assert.deepEqual((await gut('anna','GET','/api/pairs/'+id)).note,{f:{0:3},t:[0]});assert.deepEqual((await gut('bodo','GET','/api/pairs/'+id)).help,['','viel']);assert(!/"[ft]":/.test((await ruf('bodo','GET','/api/pairs/'+id)).s),'Bodo erfährt nichts davon')
  for(const [i,u] of ['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5'].entries())x=await gut(i%2?'bodo':'anna','POST',`/api/pairs/${id}/move`,{move:u,run:1,n:i,note:{f:{},t:[]}});assert.equal((await ruf('anna','POST',`/api/pairs/${id}/move`,{move:'d2d3',run:1,n:6})).code,409)
  // Ein Brett für beide (#302): Nach der Zusage meldet Annas Gerät auch Bodos Züge. Was er falsch macht, bekommt nur er.
  await gut('anna','POST',`/api/pairs/${id}/table`,{how:2});assert.equal((await ruf('chef','POST',`/api/pairs/${id}/table`,{how:1})).code,404);x=await gut('bodo','POST',`/api/pairs/${id}/table`,{how:1});assert.deepEqual(x.table,[1,2],JSON.stringify(x))
  x=await gut('anna','POST',`/api/pairs/${id}/next`,{stage:'recall',swap:true,rev:x.rev});assert.deepEqual([x.stage,x.my,x.moves,x.run],['recall','b',[],2],JSON.stringify(x));await gut('bodo','POST',`/api/pairs/${id}/table`,{how:2});await gut('anna','POST',`/api/pairs/${id}/table`,{how:2});x=await gut('anna','POST',`/api/pairs/${id}/move`,{move:'e2e4',run:2,n:0,note:{f:{},t:[]},beside:{f:{0:1},m:'d2d4'}});assert.deepEqual([x.moves,x.turn,x.note.f[0]],[['e2e4'],true,undefined],JSON.stringify(x));assert.deepEqual([(await gut('bodo','GET','/api/pairs/'+id)).note.m,(await gut('bodo','GET','/api/pairs/'+id)).note.f[0]],['d2d4',1]);await gut('bodo','DELETE','/api/pairs/'+id);assert.deepEqual([(await gut('anna','GET','/api/pairs')).pairs,(await gut('anna','GET','/api/pairs/'+id)).status],[[],'end'])
 })
 await teil('Partie zu zweit nachspielen: geratene Züge bleiben bis zur Auflösung geheim, Pause und Abzweig',async()=>{
  const game={white:'Paul Morphy',black:'Herzog Karl & Graf ä',event:'Paris',date:'1858',result:'1-0',from:'',moves:'e2e4 e7e5 g1f3 d7d6',keys:[[2,0]]},neu=g=>ruf('anna','POST','/api/pairs',{to:'bodo',stage:'master',side:'w',game:g});assert.equal((await neu({...game,moves:'e2e4 e7e4'})).code,400);assert.equal((await neu()).code,400)
  const {id}=await gut('anna','POST','/api/pairs',{to:'bodo',stage:'master',side:'w',game});let x=(await gut('bodo','GET','/api/tasks')).pairs.find(p=>p.id===id);assert.deepEqual([x.stage,x.half,x.game.black,x.game.moves],['master',4,game.black,undefined],JSON.stringify(x));x=await gut('bodo','POST',`/api/pairs/${id}/me`,{join:true});assert.deepEqual([x.game.moves,x.game.keys],[game.moves.split(' '),[[2,0]]],JSON.stringify(x))
  const zug=(u,move,n,run=1)=>ruf(u,'POST',`/api/pairs/${id}/move`,{move,run,n,note:{}});assert.equal((await zug('anna','d2d4',0)).code,409,'nur der gespielte Zug');for(const [n,u] of ['e2e4','e7e5'].entries())assert.equal((await zug(n%2?'bodo':'anna',u,n)).code,200)
  await gut('anna','POST',`/api/pairs/${id}/note`,{run:1,note:{g:{2:'f1c4'}}});assert.deepEqual((await gut('anna','GET','/api/pairs/'+id)).guess,[{2:'f1c4'},{}]);assert(!(await ruf('bodo','GET','/api/pairs/'+id)).s.includes('f1c4'),'Bodo erfährt es noch nicht');assert.equal((await zug('anna','g1f3',2)).code,200);x=await gut('bodo','GET','/api/pairs/'+id);assert.deepEqual(x.guess,[{},{2:'f1c4'}],JSON.stringify(x))
  x=await gut('bodo','POST',`/api/pairs/${id}/next`,{stage:'free',rev:x.rev,at:1});assert.deepEqual([x.stage,x.moves,x.run],['free',['e2e4'],2],JSON.stringify(x));assert.equal((await zug('bodo','c7c5',1,2)).code,200);x=await gut('anna','GET','/api/pairs/'+id);x=await gut('anna','POST',`/api/pairs/${id}/next`,{stage:'master',rev:x.rev});assert.deepEqual([x.stage,x.moves,x.guess[0]],['master',['e2e4','e7e5','g1f3'],{2:'f1c4'}],JSON.stringify(x));await gut('anna','DELETE','/api/pairs/'+id)
 })
 await teil('Klassenrunde: zwei Leute an einem Brett, Wechsel für beide, und nur wer die Gruppe verwaltet, startet',async()=>{
  const O=[['e4|Italienisch (Giuoco Piano)',12],['d4|London-System',10]],los={group:'klasse',boards:[{a:'bodo',b:'',one:true}],openings:O,turns:2,minutes:10};for(const u of ['bodo','chef'])assert.equal((await ruf(u,'POST','/api/groups/rounds',los)).code,400,u+' verwaltet die Gruppe nicht')
  let x=await gut('anna','POST','/api/groups/rounds',los);const {id}=x;assert.deepEqual([x.turn,x.turns,x.boards],[0,2,[{a:{uid:'bodo',name:'Bodo Probe'},b:null,one:true,line:O[0][0],next:O[1][0]}]],JSON.stringify(x));assert(x.left>590&&x.left<=600);assert.equal((await gut('anna','GET','/api/groups')).groups.find(g=>g.id==='klasse').round.id,id)
  for(const w of ['/api/tasks','/api/live']){const [r]=(await gut('bodo','GET',w)).rounds;assert.deepEqual([r.id,r.board,r.line,r.my,r.one,r.with],[id,1,O[0][0],'w',true,null],JSON.stringify(r))}assert.equal((await ruf('bodo','GET','/api/groups/rounds/'+id)).code,404)
  x=await gut('anna','POST',`/api/groups/rounds/${id}/next`,{turn:0});assert.deepEqual([x.turn,x.boards[0].line,x.boards[0].next],[1,O[1][0],'']);assert.deepEqual((await gut('bodo','GET','/api/live')).rounds.map(r=>[r.turn,r.line,r.my]),[[1,O[1][0],'b']]);await gut('anna','DELETE','/api/groups/rounds/'+id);assert.deepEqual((await gut('bodo','GET','/api/live')).rounds,[])
 })
 await teil('Turniertermin im Kalender aller Beteiligten',async()=>{
  const wo=u=>`calendars/${u}/app-generated--schachtrainer--turniere/`,tag=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),alle=async u=>{const r=await dav(u,'PROPFIND',`calendars/${u}/`);assert.equal(r.code,207,r.s.slice(0,300));return r.s}
  assert(!(await alle('chef')).includes('schachtrainer--turniere'),'ohne Turnier kein Kalender')
  const at=Math.floor(Date.parse(tag(9)+'T15:00:00Z')/1000),{id}=await gut('anna','POST','/api/cups',{to:['bodo'],me:true,mode:'ort',begins:tag(9),at}),plan=await gut('anna','POST','/api/cups',{to:['bodo'],me:true,mode:'swiss',rounds:3,days:3,begins:tag(20)})
  for(const u of ['anna','bodo'])assert((await alle(u)).includes('app-generated--schachtrainer--turniere'),'Kalender von '+u);assert((await alle('anna')).includes('/personal/'),'die eigenen Kalender sind noch da')
  // So fragt die Kalender-App: alles in einem Zeitraum
  const frage=(von,bis)=>`<?xml version="1.0"?><c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop><d:getetag/><c:calendar-data/></d:prop><c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:time-range start="${von.replace(/-/g,'')}T000000Z" end="${bis.replace(/-/g,'')}T000000Z"/></c:comp-filter></c:comp-filter></c:filter></c:calendar-query>`
  let r=await dav('bodo','REPORT',wo('bodo'),frage(tag(8),tag(11)));assert.equal(r.code,207,r.s.slice(0,400));assert(r.s.includes('cup-'+id+'.ics')&&!r.s.includes('cup-'+plan.id+'.ics'),r.s.slice(0,1500));assert(r.s.includes('DTSTART:'+tag(9).replace(/-/g,'')+'T150000Z')&&r.s.includes('STATUS:TENTATIVE'),r.s.slice(0,1500))
  await gut('bodo','POST',`/api/cups/${id}/me`,{join:true});r=await dav('bodo','GET',wo('bodo')+`cup-${id}.ics`);assert.equal(r.code,200);assert(r.s.includes('STATUS:CONFIRMED'),r.s)
  assert((await dav('bodo','DELETE',wo('bodo')+`cup-${id}.ics`)).code>=400,'nur lesen');assert((await dav('anna','PROPFIND',wo('bodo'))).code>=400,'Anna sieht Bodos Kalender nicht')
  await gut('anna','POST',`/api/cups/${plan.id}/plan`,{begins:tag(30)});r=await dav('bodo','GET',wo('bodo')+`cup-${plan.id}.ics`);assert(r.s.includes('DTSTART;VALUE=DATE:'+tag(30).replace(/-/g,'')),r.s)
  // Abgesagt heißt weg, bei allen. Das vorher gespielte Turnier bleibt als vergangener Termin stehen.
  for(const x of [id,plan.id]){await gut('anna','DELETE','/api/cups/'+x);for(const u of ['anna','bodo'])assert.equal((await dav(u,'GET',wo(u)+`cup-${x}.ics`)).code,404,'abgesagt, aber noch im Kalender von '+u)}
  r=await dav('bodo','PROPFIND',wo('bodo'));assert.equal(r.code,207);assert.equal((r.s.match(/cup-\d+\.ics/g)||[]).length,1,r.s.slice(0,1500))
 })
 await teil('Turnier und Seiten',async()=>{
  // Leitung lädt ein, ein Gast ohne Konto tritt bei
  const X={'X-Tournament':'1'},an=await gut('anna','POST','/turnier/leitung',{op:'sync'},X),ein=await gut('anna','POST','/turnier/leitung',{op:'invite',v:an.state.v},X)
  const gast=await gut('','POST','/turnier/spiel',{op:'join',room:ein.room,token:ein.state.join,name:'Zoë ♟'},X);assert(gast.ticket,'Gast bekommt sein Ticket')
  assert((await gut('anna','POST','/turnier/leitung',{op:'sync'},X)).state.players.some(p=>p.name==='Zoë ♟'))
  for(const p of ['/turnier','/turnier/gast','/watch','/pgn','/frame','/']){const r=await ruf('anna','GET',p,undefined,{Accept:'text/html'});assert.equal(r.code,200,p)}
 })
}
async function browser(){
 const {chromium}=require('playwright'),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--host-resolver-rules=MAP schach.test 127.0.0.1']})
 const fehler=[]
 try{
  const seite=async(wer,groesse)=>{
   const c=await b.newContext({viewport:groesse,locale:'de-DE'}),p=await c.newPage();p.setDefaultTimeout(30000);const netz=[];p.on('response',r=>netz.push(r.status()+' '+r.request().method()+' '+r.url().slice(0,110)));p.on('requestfailed',r=>netz.push('X '+r.failure()?.errorText+' '+r.url().slice(0,110)));p.on('console',m=>m.type()==='error'&&netz.push('K '+m.text().slice(0,160)))
   const eigen=s=>/schachtrainer/.test(s)
   p.on('pageerror',e=>eigen(e.stack||'')&&fehler.push('Fehler im Programm: '+(e.stack||e.message).slice(0,400)))
   p.on('console',m=>{const wo=m.location().url||'';if(m.type()==='error'&&(eigen(wo)||eigen(m.text())))fehler.push('Konsole: '+m.text().slice(0,300)+' '+wo.slice(-80))})
   p.on('response',r=>{if(r.status()>=400&&eigen(r.url()))fehler.push(r.status()+' '+r.request().method()+' '+r.url())})
   await p.goto(URL0+'/index.php/login');await p.locator('#user').fill(wer);await p.locator('#password').fill(PASS);await p.locator('button[type=submit]').first().click();await p.waitForURL(u=>!/\/login/.test(u.pathname),{waitUntil:'commit'}).catch(async e=>{await p.screenshot({path:path.join(OUT,'anmeldung.png')});throw Error('Anmeldung bleibt bei '+p.url()+' | '+(await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,500)+' | '+netz.slice(-12).join(' ; '))});return p
  }
  for(const [name,g] of [['rechner',{width:1280,height:900}],['handy',{width:390,height:844}]]){
   const p=await seite('anna',g),t=Date.now();await p.goto(URL0+'/index.php/apps/schachtrainer/')
   const rahmen=p.frameLocator('iframe[src*="schachtrainer"]')
   await rahmen.locator('#sw').waitFor();const f=p.frames().find(f=>/schachtrainer\/frame/.test(f.url()));assert(f,'Rahmen der App')
   await f.waitForFunction(()=>HJ.synced);await f.waitForFunction(()=>!!document.querySelector('#ladeBild')===false||getComputedStyle(document.querySelector('#ladeBild')).display==='none');console.log(name,'offen nach',Date.now()-t,'ms, sicher:',await f.evaluate(()=>isSecureContext))
   await p.screenshot({path:path.join(OUT,name+'-heute.png')})
   assert.equal(await f.evaluate(()=>HJ.s.xp),150,'Spielstand vom Server')
   // Partie gegen einen Bot: Stockfish läuft im Browser, wenn der Server keine Engine hat
   await f.evaluate(()=>{setView('spiel');spStart(spOpp('lotte'),'w','off');const m=game.move('e4');draw();return m});
   await f.evaluate(()=>{window.__zug=game.history().length})
   await p.screenshot({path:path.join(OUT,name+'-brett.png')})
   await p.context().close()
  }
  const a=await seite('chef',{width:1280,height:900});await a.goto(URL0+'/index.php/settings/admin/schachtrainer');await a.locator('#st-save').waitFor();await a.waitForTimeout(1500);await a.screenshot({path:path.join(OUT,'verwaltung.png'),fullPage:true})
  await a.goto(URL0+'/index.php/settings/user/schachtrainer');await a.waitForTimeout(1500);assert(/schachtrainer/i.test(await a.locator('#app-content,main').first().innerText()));await a.screenshot({path:path.join(OUT,'persoenlich.png')})
 }finally{await b.close()}
 assert.deepEqual([...new Set(fehler)],[],'Meldungen im Browser');console.log('Im Browser geöffnet, ohne Fehler')
}
;(async()=>{
 await bereit()
 if(art==='vorher')return anlegen()
 if(art==='geloescht')await teil('Nutzer gelöscht, Partien bleiben ohne Namen',async()=>{assert(!JSON.stringify(await gut('anna','GET','/api/groups')).includes('bodo'),'Bodo ist auch aus Gruppe und Aufgaben weg');const l=await gut('anna','GET','/api/matches');assert(l.length);assert(!JSON.stringify(l).includes('bodo'),JSON.stringify(l).slice(0,600));await gut('anna','GET','/api/hero/board');await gut('anna','GET','/api/inbox')})
 else{await schnittstellen();await teil('Im Browser anmelden und öffnen',browser)}
 if(mist.length){console.log('\n'+mist.length+' Abschnitte rot: '+mist.join(', '));process.exit(1)}
})().catch(e=>{console.error(e.stack||e);process.exit(1)})
