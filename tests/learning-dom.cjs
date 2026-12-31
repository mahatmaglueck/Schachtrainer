/* DOM integration test with real packaged scripts and mocked Nextcloud API. Requires jsdom. */
process.env.TZ||='Europe/Berlin' // Zeitumstellung in den Datumsprüfungen
// Der Test legt Aufgaben „für heute“ an und dauert ein paar Minuten. Über Mitternacht wäre mittendrin morgen, deshalb kurz vorher abwarten.
{const now=new Date(),rest=new Date(now).setHours(24,0,0,0)-now;if(rest<5*60000){console.log('Gleich ist Mitternacht, es geht in '+Math.ceil(rest/1000)+' Sekunden weiter');Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,rest+1000)}}
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');const root=path.resolve(__dirname,'..');let state={lm:{},endg:{}},hero=null,requests=[];
// Synthetisches Beispiel im Chessnut-Format, mit FEN und Zeitstempeln.
const chessnut='[Event "Clock Match"]\n[Site "https://www.chessnutech.com"]\n[Date "2020.01.01"]\n[Time "12:00.00"]\n[Round "1"]\n[White "White"]\n[Black "Black"]\n[Result "1-0"]\n[FEN "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"]\n[TimeControl "?"]\n[WhiteTime "120000"]\n[BlackTime "130000"]\n[WhiteElo "*"]\n[BlackElo "*"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 d6 4. O-O Bg4 5. Nc3 Nd4 6. Nxe5 Bxd1 7. Bxf7+ Ke7 8. Nd5# 1-0'
const stored=[],posted=[]
let failWrite=false,ownRows=null
const server=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://localhost');let body='';for await(const c of req)body+=c;
 if(u.pathname.startsWith('/api/')){requests.push(req.url);let out={};const p=u.pathname;
  if(p==='/api/state'){if(req.method==='PUT'){const j=JSON.parse(body);state[j.k]=j.v}out=state}
  else if(p==='/api/hero'){if(req.method==='PUT')hero=JSON.parse(body);out={me:{id:'tester',name:'René'},hero}}
  else if(p==='/api/me')out={user:{name:'tester'},claude:{enabled:false,used:0,limit:0},engine:{remote:false}};
  else if(p==='/api/insights')out={games:[],tac:{n:0,themes:{}},srv:{backend:'none'}};
  else if(p==='/api/games'&&req.method==='POST'){
   const {record}=JSON.parse(body)
   if(failWrite||!record){res.writeHead(503,{'Content-Type':'application/json'});res.end('{"detail":"offline"}');return}
   posted.push(record)
   const prev=stored.find(g=>g.ext_id===record.ext_id)
   if(!prev)stored.push({...record,id:stored.length+1})
   out={id:prev?.id||stored.length,new:!prev}
  }else if(p==='/api/games'){
   const src=u.searchParams.get('source'),start=Number(u.searchParams.get('offset'))||0
   const rows=stored.filter(g=>!src||g.source===src).sort((a,b)=>b.played_at-a.played_at||b.id-a.id)
   out={games:rows.slice(start,start+20),total:rows.length}
  }else if(/^\/api\/games\/\d+$/.test(p))out=stored.find(g=>g.id===Number(p.split('/').pop()))||{};
  else if(p==='/api/hero/board')out={list:[]};
  else if(p==='/api/mistakes')out=ownRows;
  else if(p==='/api/tactics/status')out={count:1,job:{running:false},themes:{fork:'Gabel',pin:'Fesselung'},levels:['leicht','mittel','stark','profi'],me:{rating:1000,n:0}};
  else if(p==='/api/tactics/next')out={id:'fixture',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',moves:'e2e4 e7e5',rating:1000,themes:u.searchParams.get('theme')||'fork',themes_de:['Gabel']};
  res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(out));return;
 }
 if(u.pathname==='/frame'){let html=fs.readFileSync(path.join(root,'templates/frame.html'),'utf8').replaceAll('__NCCFG__',JSON.stringify({rt:'test',tournament:'/nc/apps/schachtrainer/turnier',name:'René',lang:'de',img:'/img/hero/',sf:'/js/stockfish-19-lite-single.js',ui:{}})).replaceAll('__NONCE__','test').replaceAll('__STLEARNING__','/js/learning.js').replaceAll('__STJS__','/js/st-app.js').replaceAll('__STCSS__','/css/st-frame.css');html=html.replace(/ data-mehr="\w+"><\/script>/,'></script><script src="/js/st-mehr.js"></script>');res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return}
 const f=path.join(root,decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.jpg')?'image/jpeg':'application/octet-stream'});fs.createReadStream(f).pipe(res);
});

function checkTop(w,expected){
 const q=s=>w.document.querySelector(s)
 assert.equal(q('#head #zmenub,#head .brand,#head h1,#jrSettings,#tvc-prefs'),null)
 const buttons=[...w.document.querySelectorAll('#head .ztopb:not(.hide)')]
 assert.deepEqual(buttons.map(b=>b.id),expected?[expected]:[])
 assert.equal(q('#zmenub,#bellSettings,#jrPrefs'),null)
 if(expected)assert.ok(buttons[0].getAttribute('aria-label'))
}
function checkHome(w,lang){
 checkTop(w,null)
 const q=s=>w.document.querySelector(s)
 assert.ok(q('#today .tdhero .tdhead'),lang+' greeting')
 assert.ok(q('#tdTrain #tdgo'))
 assert.equal(q('#tdnext').textContent,w.eval("tdPlan().tasks.find(t=>!t.done).t"))
 assert.equal(q('#tdcoach').closest('button'),null)
 assert.equal(w.document.querySelectorAll('.tdco button').length,0)
 assert.equal(w.document.querySelectorAll('#today .tdhero #tdcoachname').length,1)
 const portrait=q('#tdcoach').style.getPropertyValue('--ui-background-image')
 for(const key of ['lesson.hint','lesson.improved','lesson.repeat','lesson.retry','own.empty','own.unavailable']){
  const text=w.eval("T('"+key+"',{n:2,move:'e5'})")
  assert.ok(text&&text!==key&&!text.includes('{'),lang+' '+key)
 }
 const intro=w.eval("tdFocus({action:'opening',lesson:{stage:'see',count:3,side:'w',name:'Testlinie'}})")
 assert.ok(intro.includes('Testlinie')&&intro.includes('3')&&!intro.includes('focus.'))
 assert.notEqual(intro,w.eval("tdFocus({action:'opening',lesson:{stage:'guide',count:3,side:'w',name:'Testlinie'}})"))
 assert.notEqual(intro,w.eval("tdFocus({action:'opening',lesson:{stage:'recall',count:3,side:'w',name:'Testlinie'}})"))
 assert.equal(w.eval("tdFocus({action:'tac',solved:0,target:5,f:'fallback'})"),'fallback')
 const progress=w.eval("tdFocus({action:'tac',theme:'hangingPiece',solved:2,target:5})")
 assert.ok(progress.includes('2')&&progress.includes('5')&&!progress.includes('{'))
 assert.ok(w.eval("FX_ID.every(id=>spInvitation({id}).includes(T('invite.'+id))&&T('invite.'+id)!=='invite.'+id)"))
 assert.equal(w.eval("spInvitation({id:'schatten'})"),'')
 assert.equal(w.eval("spInvitation({id:'lotte',bot:true})"),'')
 assert.equal(q('#tdgo .tdtx b').textContent,w.eval("tdPlan().tasks.some(t=>!t.done)?(tdPlan().tasks.some(t=>t.done)||tdPlan().tasks.find(t=>!t.done).solved?T('train.continue'):stT(['Training beginnen','Start training'])):T('tab.train')"))
 assert.equal(w.document.querySelectorAll('#tdTrain [data-td]').length,w.eval("tdPlan().tasks.filter(t=>!t.done).length-1"),'Alle weiteren offenen Aufgaben stehen auf Heute')
 q('#sw [data-v="train"]').click()
 assert.equal(w.eval('view'),'training')
 // Trainieren: Auswahl in Reihen, ohne zweiten Tagesplan, zweite Begrüßung oder zweite Bildfläche
 assert.ok(q('#sw [data-v="train"].on'))
 assert.equal(q('#today .tdhero .trHead h2')!==null&&w.document.querySelectorAll('.tdhero').length,1,'Ein Kopf wie auf Heute');assert.equal(q('#today .tdNow,#tdStreak,#tdcount'),null,'Der Tagesplan steht nur auf Heute')
 assert.equal(q('#today .trHead h2').textContent,w.eval("T('tab.train')"))
 assert.ok(w.document.querySelectorAll('#today .btn.pri').length<=1);assert.equal(w.document.querySelectorAll('#trPick [data-td]').length,3,'Drei Karten zur Wahl');assert.equal(q('#trainingFree'),null)
 q('#trAll').click();assert.deepEqual([...w.document.querySelectorAll('#trRules [data-td]:not([data-td^=trip-])')].map(b=>b.dataset.td),['lpStart','free-study',...(q('#trRules [data-td=lpProbe]')?['lpProbe']:[])])
 assert.equal(q('#trainingFree select'),null)
 // Vom Profil zum Plan: Heute, mit dem Fokus auf dem Start
 w.eval('tdGoPlan()');assert.equal(w.eval('view'),'heute');assert.equal(w.document.activeElement.id,'tdLos');assert.ok(portrait)
 assert.ok(q('#today .tdGroupH').textContent.includes(w.eval("T('today.duration',{m:tdPlan().tasks.filter(t=>!t.done).reduce((a,t)=>a+t.min,0)})")))
 // Kalender: unter der Serie auf Heute
 if(q('#tdStreak')){
  q('#tdStreak').click();assert.equal(w.document.querySelectorAll('#classWeek .trWeek>span').length,7);q('#classWeek').click()
  assert.ok(q('#grid.hide'))
  q('.trainingScroll [aria-current]').click()
  assert.ok(!q('.trDay'),'Antippen wählt nur')
  assert.ok(q('.trainingScroll [aria-current]').classList.contains('trChosen'))
  q('.trSelected').click()
  assert.ok(q('#classYear .trDay').textContent.length>3,'Der Tag steht unter dem Kalender');assert.equal(w.document.querySelector('.cedw:not(.hide)'),null)
  q('.trSelected').click();assert.equal(q('.trDay').childElementCount,0,'Zweiter Druck räumt ihn weg')
  assert.equal(w.document.querySelectorAll('.trainingScroll [data-heat]').length,365)
  q('#classYear [data-x]').click();assert.ok(q('#tdgo'));q('#tdStreak').click()
 }
 const plan=w.eval('tdPlan()')
 assert.ok(plan.tasks.length<=3 && !plan.extras)
 q('#sw [data-v="heute"]').click()
 q('#sw [data-v="train"]').click()
 assert.equal(w.eval('view'),'training')
 q('#sw [data-v="heute"]').click()
 assert.match(q('#today .tdhero').getAttribute('style'),/dorf3\.jpg/)
 assert.match(q('#today .tdcolumns #tdreise .tdArt').getAttribute('style'),/atlas-s\.jpg/)
 assert.equal(q('#today .hjAtlas'),null)
 assert.equal(q('#tdcoachname').dataset.stg,undefined)
 if(lang!=='de')assert.doesNotMatch(q('#today .tdsay').textContent,/Apfelkuchen/)
}
function checkSkills(w){
 const run=code=>w.eval(code),q=s=>w.document.querySelector(s)
 assert.equal(w.document.querySelectorAll('#tvf [data-f]').length,5)
 assert.equal(q('#tvskills [data-f="tac"] .tvmsv'),null)
 assert.equal(q('#tvDevTitle'),null,'Stärken und Fortschritte stehen im Verlauf')
 assert.equal(q('#tvStats .trainingHero,#tvStats .tvWeek'),null,'Woche und Kalender stehen nicht noch einmal im Verlauf')
 assert.ok(q('#tvStats .hint'))
 assert.equal(q('#tvStats [data-tvc]'),null)
 run("TV.data.tac.hist={'2026-03-03':1000};tvProg();tvDevelopment()")
 assert.equal(q('#tvStats [data-tvc]'),null)
 run("TV.data.games=[{played_at:1773100800,summary:{acc:75}},{played_at:1772496000,summary:{acc:70}}];tvProg();tvDevelopment()")
 assert.equal(q('#tvHistory').open,false)
 q('#tvHistory summary').click()
 run('tvDevelopment()')
 assert.equal(q('#tvHistory').open,true)
 assert.equal(q('#tvStats .tvValues').textContent,'70 % → 75 %')
 // Im Profil liegt der Verlauf auf einer eigenen Seite, die Kurve darüber
 run("goTab('trainer');prMine()");q('#growWeek').click();assert.ok(q('#prCard #tvStats')&&q('#tvHistory').open)
 q('#tvStats [data-tvc]').click()
 assert.match(q('#tvpw .tvpg').textContent,/70 % → 75 %/)
 q('#tvpw [data-x]').click()
 assert.equal(w.document.activeElement,q('#tvStats [data-tvc]'))
 q('#tvStats [data-tvc]').click()
 assert.equal(w.document.activeElement,q('#tvpw [data-x]'))
 w.document.activeElement.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 assert.ok(q('#tvpw.hide'))
 assert.equal(w.document.activeElement,q('#tvStats [data-tvc]'))
 q('#prCard [data-x]').click();assert.ok(q('#prStore #tvStats'),'Der Baustein kehrt zurück');assert.equal(w.document.body.classList.contains('pgOn'),false)
 assert.equal(q('#tvBreakdown').open,false)
 q('#tvBreakdown summary').click()
 assert.ok(q('#tvBreakdown').open)
 assert.equal(q('#tvskills [data-f="tac"]').dataset.measured,'no')
 assert.equal(run("tvRecallTrend([{t:1,passed:true},{t:2,passed:false},{t:2,passed:true}]).join(',')"),'100,50')
 assert.ok(run("tvRecalls(lmGet()[REP[0].line.name],REP[0]).length>0"))
 assert.equal(run("tvRecalls(lmGet()[REP[0].line.name],REP[0]).every(a=>a.stage==='recall')"),true)
 run(`TV.data={games:[1,3,2,4].map(t=>({played_at:t,summary:{ph:{o:[0,0,t,9],m:[0,t,0,10],e:[0,0,1,7]},mot:{hang:t,mated:0,mate:0,other:1}}})),tac:{hist:{'2026-03-03':1010,'2026-03-01':980},n:4,rating:1010,themes:{}}};tvRender()`)
 assert.equal(run("tvGameHistory(TV.data.games).safe.length"),2)
 assert.equal(q('#tvStats .tvValues').textContent,'980 → 1010')
 assert.equal(q('#tvStats .hint'),null)
 assert.equal(q('#tvskills [data-f="tac"]').dataset.measured,'yes')
 assert.ok(q('#tvBreakdown').open)
 assert.equal(q('#tvtro').open,false)
 q('#tvtro summary').click()
 assert.ok(q('#tvtro').open)
 assert.equal(w.document.querySelectorAll('#tvskills [data-f] svg').length,5)
 assert.equal(w.document.querySelectorAll('#tvc-net').length,1)
 assert.match(q('#tvskills [data-f="tac"] b').textContent,/1010.*\+30/)
 for(const key of ['end','tac','safe','open','mid']){
  const filter=q('#tvf.seg [data-f="'+key+'"]'),tile=q('#tvskills [data-f="'+key+'"]')
  assert.ok(filter.textContent.trim())
  filter.click()
  assert.equal(w.document.querySelectorAll('#tvlist [data-goal^="'+key+'-"]').length,2)
  if(key==='open')assert.match(q('#tvlist').textContent,/26 von 36 eigenen Zügen/)
  assert.equal(q('#tvf .on'),filter)
  assert.equal(q('#tvskills .on'),tile)
  assert.equal(run("ls.get('ot-tvf')"),key)
  assert.equal(!!q('#tvlist [data-go^="repi:"]'),key==='open')
  assert.equal(w.document.querySelectorAll('#tvf .on').length,1)
 }
 q('#tvskills [data-f="tac"]').click()
 assert.equal(q('#tvf .on').dataset.f,'tac')
 q('#tvf [data-f="mid"]').click()
 assert.equal(q('#tvf [data-f="mid"]').getAttribute('aria-pressed'),'true')
 assert.ok(q('#tvlist .tvr'))
 assert.match(run("tdWelcome('theo',null,null)"),/10×/)
 assert.doesNotMatch(run("tdWelcome('theo',null,{action:'opening'})"),/10×/)
 assert.match(run("tdWelcome('theo',null,{action:'tac',theme:'hangingPiece'})"),/10×/)
 assert.equal(run("HJ.s.learningCrests['mid-ph']"),1)
 assert.equal(run("HJ.s.learningCrests['mid-midClean']||0"),0)
 assert.equal(run("HJ.s.learningCrests['safe-hang']||0"),0)
 q('[data-goal="mid-ph"]').click()
 assert.equal(w.document.querySelectorAll('#learningW .goalCard').length,2)
 q('#learningW [data-x]').click()
 q('#tvc-learning').click()
 assert.equal(w.document.querySelectorAll('#learningW .goalCard').length,10)
 q('#learningW [data-x]').click()
 run("TV.data={games:Array.from({length:31},(_,i)=>({summary:{ph:{m:[0,0,0,i<5||i===30?10:4]}}}))};tvRender()")
 assert.equal(run("tvLearningGoals().find(g=>g.id==='mid-ph').value"),5)
 assert.equal(run("HJ.s.learningCrests['mid-ph']"),2)
 assert.equal(run("tvLearningGoals().find(g=>g.id==='safe-hang').value"),null)
 run("TV.data={games:[]};TV.sk=null;tvList()")
 assert.equal(run("HJ.s.learningCrests['mid-ph']"),2)
 assert.equal(run("JSON.parse(ls.get('ot-hero')).learningCrests['mid-ph']"),2)
 assert.doesNotMatch(run("tdWelcome('theo',null,null)"),/10×/)
}
async function checkAutoFetch(w,wait){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),H=12*3600e3
 // Anbieter simulieren: nur api/import wird abgefangen, alles andere geht an den Test-Server
 w.__calls=[];w.__impResult={new:{},errors:{}}
 run(`window.__realApi=api;api=async(p,o)=>{if(String(p).includes('api/import')){__calls.push((JSON.parse(o.body).sources||[]).join());if(window.__impHold)await window.__impHold;const r=window.__impResult;if(r instanceof Error)throw r;return r}return __realApi(p,o)}`)
 Object.defineProperty(w.document,'visibilityState',{value:'visible',configurable:true})
 const reset=imp=>run(`window.__NCIMP=true;L.importing=false;L.names={lichess:'Mahatma_Glueck',chesscom:'Bauernhain64'};ls.set('ot-implock','');ls.set('ot-imp',JSON.stringify(${JSON.stringify(imp||{})}))`)
 const settle=()=>wait(()=>!run('L.importing')&&!run('L.busy'))
 // Automatik aus: kein Abruf, auch wenn noch nie geholt wurde
 reset({});run('pvAuto()');await settle()
 assert.equal(w.__calls.length,0)
 // Erster Start nach dem Einschalten: nur aktivierte Konten
 reset({lichess:{name:'Mahatma_Glueck',auto:true,try:0},chesscom:{name:'Bauernhain64',auto:false}})
 assert.equal(run('impDue().join()'),'lichess')
 // 11:59 Stunden: noch nicht fällig, genau 12 Stunden: fällig
 reset({lichess:{name:'Mahatma_Glueck',auto:true,try:Date.now()-H+60e3}})
 assert.equal(run('impDue().length'),0)
 reset({lichess:{name:'Mahatma_Glueck',auto:true,try:Date.now()-H}})
 assert.equal(run('impDue().join()'),'lichess')
 // Kontoname geändert: alte Aktivierung gilt nicht für den neuen Namen
 reset({lichess:{name:'AlterName',auto:true,try:0}})
 assert.equal(run('impDue().length'),0)
 // Erfolgreicher Lauf ohne neue Partie setzt trotzdem den Erfolgszeitpunkt
 reset({lichess:{name:'Mahatma_Glueck',auto:true,try:0}})
 w.__impResult={new:{lichess:0},errors:{}}
 run('pvAuto()');await settle()
 assert.equal(w.__calls.at(-1),'lichess')
 let st=JSON.parse(run("ls.get('ot-imp')")).lichess
 assert.ok(st.ok>0&&st.try>0&&st.n===0&&st.err==='')
 run('PV.on=true;pvRender()')
 assert.match(q('#pvstat').textContent,/Heute um \d\d:\d\d geprüft/)
 assert.match(q('#pvstat').textContent,/Keine neuen Partien/)
 assert.equal(run('impDue().length'),0)
 // Offline: kein Versuch wird verbucht
 reset({lichess:{name:'Mahatma_Glueck',auto:true,try:0}})
 Object.defineProperty(w.navigator,'onLine',{value:false,configurable:true})
 const n0=w.__calls.length;run('pvAuto()');await settle()
 assert.equal(w.__calls.length,n0)
 assert.equal(JSON.parse(run("ls.get('ot-imp')")).lichess.try,0)
 Object.defineProperty(w.navigator,'onLine',{value:true,configurable:true})
 // Zweiter Tab: laufende Sperre verhindert einen parallelen Start
 reset({lichess:{name:'Mahatma_Glueck',auto:true,try:0}})
 run("ls.set('ot-implock',String(Date.now()))")
 run('pvAuto()');await settle()
 assert.equal(w.__calls.length,n0)
 // Teilerfolg: Lichess neu, Chess.com fällt aus – „Erneut versuchen“ fragt nur Chess.com
 reset({})
 w.__impResult={new:{lichess:2},errors:{chesscom:'Chess.com: Fehler 500'}}
 run('pvFetch(null,false)');await settle()
 assert.equal(w.__calls.at(-1),'lichess,chesscom')
 assert.match(q('#pvstat').textContent,/Chess\.com nicht erreichbar/)
 assert.match(q('#pvstat').textContent,/Lichess · 2 neu heute um/)
 assert.equal(q('#pvgo').textContent,'Erneut versuchen')
 w.__impResult={new:{chesscom:1},errors:{}}
 q('#pvgo').click();await settle()
 assert.equal(w.__calls.at(-1),'chesscom')
 assert.equal(q('#pvgo').textContent,'Partien holen')
 assert.match(q('#pvstat').textContent,/geholt/)
 // Totalausfall: gespeicherte Partien bleiben, letzter Erfolg bleibt erhalten
 const okBefore=JSON.parse(run("ls.get('ot-imp')")).lichess.ok
 w.__impResult=new w.Error('offline')
 run('pvFetch(null,false)');await settle()
 assert.match(q('#pvstat').textContent,/Abruf fehlgeschlagen/)
 assert.equal(JSON.parse(run("ls.get('ot-imp')")).lichess.ok,okBefore)
 // Konto während des Abrufs geändert: die Antwort wird nicht dem neuen Namen zugeordnet
 reset({});w.__impResult={new:{lichess:5},errors:{}}
 run('window.__impHold=new Promise(r=>window.__impGo=r)')
 run('pvFetch(["lichess"],false)')
 await wait(()=>w.__calls.length&&run('!!L.importing'))
 run("L.names.lichess='NeuerName';window.__impGo();window.__impHold=null")
 await settle()
 assert.ok(!JSON.parse(run("ls.get('ot-imp')")).lichess)
 run('api=__realApi;PV.on=false;pvApply()')
}
// Gold startet eine freie Partie
function quickStart(w){
 w.document.querySelector('#scur [data-sp=quick]').click()
}
async function checkBoardKeyboard(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 run("ls.set('ot-spsave','');ls.set('ot-ngcol','w');CK.tc='off';setView('spiel')")
 quickStart(w)
 await new Promise(r=>setTimeout(r,20))
 const b=q('#board')
 assert.ok(b.__cg,"Brett ohne Chessground")
 assert.equal(b.tabIndex,0)
 assert.ok(b.getAttribute('aria-label'))
 const key=k=>b.dispatchEvent(new w.KeyboardEvent('keydown',{key:k,bubbles:true}))
 b.focus();b.dispatchEvent(new w.FocusEvent('focus'))
 assert.equal(b.__kbSq,'e2')
 assert.match(b.querySelector('.cgkbl').textContent,/e2, Bauer \(weiß\)/)
 // Auswahl und Escape
 key('Enter');await new Promise(r=>setTimeout(r,10))
 assert.equal(run('sel'),'e2')
 key('Escape');await new Promise(r=>setTimeout(r,10))
 assert.ok(!run('sel'))
 // Zug e2–e4 nur mit der Tastatur
 key('Enter');await new Promise(r=>setTimeout(r,10))
 key('ArrowUp');key('ArrowUp')
 assert.equal(b.__kbSq,'e4')
 key('Enter');await new Promise(r=>setTimeout(r,30))
 assert.equal(run("game.history()[0]"),'e4')
 // Gedrehtes Brett: Pfeil nach oben geht Richtung Reihe 1
 b.__cgFlip=true;b.__kbSq='e4';key('ArrowUp');assert.equal(b.__kbSq,'e3');b.__cgFlip=false
 run("reqId++;ls.set('ot-spsave','');setView('coach')")
}
async function checkTodayEntries(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 // Restdauer: 4 + 6 = 10, nach erster Aufgabe 6, halbe zweite Aufgabe 3, unbekannte Dauer → keine Schätzung
 assert.equal(run("tdMinsLeft([{min:4},{min:6}])"),10)
 assert.equal(run("tdMinsLeft([{min:6}])"),6)
 assert.equal(run("tdMinsLeft([{min:6,target:4,solved:2}])"),3)
 assert.equal(run("tdMinsLeft([{min:4},{}])"),null)
 assert.equal(run("tdMinsLeft([])"),null)
 run("goTab('heute')")
 const open=run("tdPlan().tasks.filter(t=>!t.done).length")
 if(open){assert.equal(q('#tddur').textContent,run("T('today.duration',{m:tdMinsLeft(tdPlan().tasks.filter(t=>!t.done))})"))}else assert.equal(q('#tddur'),null)
 // Nur der Knopf öffnet den Plan, Hintergrund und Gruß lösen nichts aus
 q('.tdhero').click();q('.tdhead').click()
 assert.equal(run('view'),'heute')
 // Reisevorschau: genau ein Knopf, kein verschachtelter Link
 assert.equal(q('#tdreise').tagName,'BUTTON')
 assert.equal(q('#tdreise').querySelectorAll('a,button').length,0)
 assert.equal(w.document.querySelectorAll('#today .tdHome .btn').length,0,'„Heute“ kommt ohne Knöpfe aus')
}
async function checkDevObservation(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const ev0=run("ls.get('ot-training-events','')"),today0=run("ls.get('ot-today','')"),rst0=run('HJ.s.rst||0')
 run("ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));ls.set('ot-today','');HJ.s.rst=0")
 run(`window.__g=(id,d,mot)=>({id,my_color:'w',played_at:Math.floor((Date.now()-d*864e5)/1000),summary:{src:'app',mot:Object.assign({mate:0,hang:0,mated:0,other:0},mot),ph:{o:[0,0,0,1],m:[0,0,0,1],e:[0,0,0,0]}}})`)
 const show=games=>{run(`TV.data={games:${games},tac:null};tvRender()`);const f=q('#tvDevelopment .tvFrom');return f?f.textContent.replace(/\s+/g,' ').trim():''}
 // 0, 1, 2 Partien: nur der Zähler
 assert.match(show('[]'),/· 0\/3$/)
 assert.match(show('[__g(1,1,{mate:1}),__g(2,2,{mate:1})]'),/· 2\/3$/)
 assert.equal(q('#tvDevelopment .tvFrom h3'),null)
 // Historische Daten ohne Motive: vorhanden, aber nicht geeignet – kein Datenverlust-Eindruck
 // 1.76.0 (08): eine Aussage zur Datenlage, Berechnung und Zähler hinter „Wie wird das ermittelt?“
 assert.match(show("[Object.assign(__g(1,1,{}),{summary:{src:'app',acc:70,ph:{o:[0,0,0,1]}}}),Object.assign(__g(2,2,{}),{summary:{src:'app',acc:70,ph:{o:[0,0,0,1]}}})]"),/^Für einen Trend fehlen noch 3 ausgewertete Partien\.Wie wird das ermittelt\?.*0\/3.*Meine Partien/)
 assert.ok(q('#tvDevelopment .tvFromWhy summary'))
 // Nur gültige Partien, aber zu wenige: nur der Zähler
 assert.equal(show('[__g(1,1,{mate:1})]').includes('Neue Partien holst du'),false)
 // Drei gültige ohne Muster: nichts
 assert.equal(show('[__g(1,1,{}),__g(2,2,{}),__g(3,3,{})]'),'')
 // Zwei Fehler in derselben Partie: keine Aussage
 assert.equal(show('[__g(1,1,{mate:2}),__g(2,2,{}),__g(3,3,{})]'),'')
 // Zwei Treffer in zwei von drei Partien
 assert.match(show('[__g(1,1,{mate:1}),__g(2,2,{mate:1}),__g(3,3,{})]'),/In 2 von 3 ausgewerteten Partien der letzten 28 Tage hast du eine Mattchance verpasst\./)
 // Sechs gültige Partien: nur die jüngsten fünf; Duplikat zählt einmal
 assert.match(show('[__g(1,1,{mate:1}),__g(1,1,{mate:1}),__g(2,2,{mate:1}),__g(3,3,{}),__g(4,4,{}),__g(5,5,{}),__g(6,6,{mate:1})]'),/In 2 von 5 /)
 // Genau 28 Tage zählt, ältere, fehlerhafte und vor dem Reset nicht
 assert.match(show('[__g(1,1,{mate:1}),__g(2,27.999,{mate:1}),__g(3,3,{})]'),/In 2 von 3 /)
 assert.match(show('[__g(1,1,{mate:1}),__g(2,28.01,{mate:1}),__g(3,3,{})]'),/fehlt noch 1 ausgewertete Partie\..*· 2\/3.*Meine Partien/)
 assert.match(show("[__g(1,1,{mate:1}),Object.assign(__g(2,2,{mate:1}),{bad:1}),__g(3,3,{})]"),/fehlt noch 1 ausgewertete Partie.*· 2\/3/)
 run('HJ.s.rst=Date.now()-2.5*864e5')
 assert.match(show('[__g(1,1,{mate:1}),__g(2,2,{mate:1}),__g(3,3,{})]'),/fehlt noch 1 ausgewertete Partie.*· 2\/3/)
 run('HJ.s.rst=0')
 // Planverweis nur bei belegter Übereinstimmung, Profilbesuch ändert ot-today nicht
 // Partien einmal anlegen: sonst kann ein Sekundenwechsel zwischen Plan und Anzeige played_at verschieben.
 run('window.__G0=[__g(1,1,{mate:1}),__g(2,2,{mate:1}),__g(3,3,{})]');const G='__G0'
 run("ls.set('ot-today','')");show(G)
 assert.equal(q('#devPlan'),null)
 assert.equal(run("ls.get('ot-today','')"),'')
 run(`window.__r=ST_LEARNING.tacticFocus([],Date.now(),${G},tvPuzzleRating(),0)`)
 const plan=JSON.stringify({v:2,d:run('hjToday()'),coach:run('tdMentor().id'),tasks:[{id:'tac',action:'tac',theme:run('__r.theme'),practice:run('__r'),target:5,solved:0}],base:{games:0},seq:0,started:Date.now()})
 run(`ls.set('ot-today',${JSON.stringify(plan)})`);show(G)
 assert.ok(q('#devPlan'))
 assert.equal(run("ls.get('ot-today','')"),plan)
 q('#devPlan').click();assert.deepEqual([run('view'),w.document.activeElement.id],['heute','tdLos'],'Der Tagesplan steht auf Heute');run("goTab('coach')")
 // Widersprüchliche Zahlen im offenen Plan: Beobachtung ausblenden
 const bad=JSON.parse(plan);bad.tasks[0].practice.hits=3
 run(`ls.set('ot-today',${JSON.stringify(JSON.stringify(bad))})`)
 assert.equal(show(G),'')
 // Alter Plan ohne Stichprobennachweis: Beobachtung ja, Link nein
 const old=JSON.parse(plan);delete old.tasks[0].practice.ids
 run(`ls.set('ot-today',${JSON.stringify(JSON.stringify(old))})`)
 assert.match(show(G),/In 2 von 3 /);assert.equal(q('#devPlan'),null)
 run(`ls.set('ot-training-events',${JSON.stringify(ev0)});ls.set('ot-today',${JSON.stringify(today0)});HJ.s.rst=${rst0};TV.data=null;setView('coach')`)
}
async function checkSameRemaining(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const keep=run("ls.get('ot-today','')")
 const setPlan=tasks=>run(`ls.set('ot-today',JSON.stringify({v:2,d:hjToday(),coach:tdMentor().id,tasks:${JSON.stringify(tasks)},base:tdCnt(),seq:tdEvents().seq,started:Date.now()}))`)
 const left=()=>{run("goTab('train');goTab('heute')");return q('#tddur')?q('#tddur').textContent:''}
 const tac=solved=>({id:'tac',ic:'tac',action:'tac',theme:'fork',target:5,solved,min:5,t:'Taktik',s:''}),end={id:'end',ic:'end',action:'end',eg:'kq',min:5,t:'Endspiel',s:''}
 for(const [solved,m] of [[0,10],[3,7],[5,5]]){
  setPlan([tac(solved),end]);const want=run(`T('today.duration',{m:${m}})`)
  assert.equal(left(),want,'Heute '+solved+'/5')
  assert.equal(JSON.parse(run("ls.get('ot-today','')")).tasks[0].solved,solved)
 }
 // Begonnene Aufgabe: Restzeit in der Zeile
 setPlan([tac(3),end]);left()
 {const t=[...w.document.querySelectorAll('.tdmin')].map(e=>e.textContent);assert.ok(t.includes('Noch 2 Min.'),JSON.stringify(t))}
 // 2 Aufgaben in 3 Minuten, 1 gelöst → 2 (1,5 aufgerundet)
 assert.equal(run("tdMinsLeft([{min:3,target:2,solved:1}])"),2)
 // Fehlende Dauer oder alles erledigt: keine Schätzung
 setPlan([tac(0),Object.assign({},end,{min:0})]);assert.equal(left(),'')
 setPlan([Object.assign(tac(5),{done:true}),Object.assign({},end,{done:true})]);assert.equal(left(),'')
 run(`ls.set('ot-today',${JSON.stringify(keep)});goTab('heute')`)
}
async function checkPackC(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)]
 // 09: genau ein aktueller Hauptbereich, synchron zur sichtbaren Klasse
 for(const v of ['heute','train','spielen','held','trainer']){run(`goTab('${v}')`)
  const cur=all('#sw [aria-current="page"]'),on=all('#sw button.on');assert.equal(cur.length,1,v);assert.equal(cur[0],on[0],v)}
 // 08: erste Handlung nach Modus und Farbe, vor der Namensgeschichte
 run("goTab('train');setView('auto');side='w';setMode('learn',true);ply=0;draw()")
 assert.equal(q('#otext details.openingMore').open,false)
 assert.ok(q('#krSeite [data-kr=rep]'))
 {const t=q('#otext').textContent;assert.ok(t.startsWith('Schau dir den ersten Zug an'),t.slice(0,60));const nm=t.indexOf('Woher kommt der Name');if(nm>=0)assert.ok(nm>t.indexOf('ersten Zug'))}
 run("side='w';setMode('drill',true)");assert.ok(q('#otext').textContent.includes('Du spielst Weiß. Zieh den ersten Zug.'))
 run("side='b';setMode('drill',true)");assert.ok(q('#otext').textContent.includes('Du spielst Schwarz. Weiß zieht zuerst'))
 run("side='w';setMode('learn',true)")
 assert.equal(run("tacOutcome(true,{})"),'clean')
 assert.equal(run("tacOutcome(true,{help:true})"),'retry')
 assert.equal(run("tacOutcome(true,{hinted:true,help:true})"),'clue')
 assert.equal(run("tacOutcome(true,{hinted:true,pieceShown:true,hintStage:0})"),'piece')
 assert.equal(run("tacOutcome(false,{hinted:true,pieceShown:true})"),'shown')
 assert.equal(run(`(()=>{const t={theme:'fork',target:4};tdTacticEvidence(t,['clean','retry','clue','piece'].map((result,i)=>({result,kind:'tac',puzzle:i+1,themes:['fork']})));return t.evidence.map(x=>x.result).join()})()`),'clean,retry,clue,piece')
 // 12: neue Wertung ohne leere Statistik; vier feste Stufen plus „Passend“
 run("TC.info={count:1,levels:['leicht','mittel','stark','profi'],themes:{fork:'Gabel'},me:{rating:1000,n:0,ok:0}};mode='tactic';TC.own=null;tacRate()")
 assert.equal(q('#tacrate').textContent.trim(),run("T('tac.rate')")+' 1000')
 run("TC.info.me={rating:1008,n:1,ok:1};tacRate()");assert.ok(q('#tacrate').textContent.includes(run("T('tac.solved',{n:1,m:1})")))
 run("TC.savedState=TC.state;TC.state='try';tacRate()")
 assert.ok(q('#tacrate').classList.contains('hide'))
 run("TC.state='solved';TC.info.me={rating:1000,n:2,ok:0,outcomes:{retry:1,piece:1}};tacRate()")
 assert.ok(!q('#tacrate').classList.contains('hide'))
 for(const key of ['proof.corrected','grade.piece'])assert.ok(q('#tacrate').textContent.includes(run("T('"+key+"')")))
 run("TC.state=TC.savedState;delete TC.savedState")
 run("TC.own={t:'x'};tacRate()");assert.ok(q('#tacrate').classList.contains('hide'));run("TC.own=null;TC.info=null;setMode('learn',true)")
 // 10: Partie ohne zweite Gegnerkarte; Fortsetzen ohne erneuten Begrüßungssatz
 run("ls.set('ot-spsave','');ls.set('ot-ngcol','w');CK.tc='off';setView('spiel')");quickStart(w)
 assert.equal(q('#scur .ocur'),null)
 const id=run('SP.c'),save=JSON.stringify({c:id,side:'w',m:['e2e4','e7e5'],ck:null,tc:'off',say:'Hallo, schön dass du da bist!',ts:Date.now()})
 run(`ls.set('ot-spsave',${JSON.stringify(save)})`);q('#spback').click();q('#spside [data-td=resume],#scur [data-sp=resume]').click()
 assert.equal(run('SP.say'),'')
 run("reqId++;ls.set('ot-spsave','');setView('coach')")
}
// Paket C (1.64.0): Orientierung im Training, belegter Grund, Bilanz am Gegner, Karte, Figurenzeilen.
async function checkOrientC(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)]
 const keep={hero:run("JSON.stringify(HJ.s)"),lm:run("ls.get('ot-lm','{}')"),endg:run("ls.get('ot-endg','{}')"),sp:run("ls.get('ot-spsave','')")}
 // 10 · Wiederholen, freies Training in drei Gruppen, Kalender dahinter, Sprunglink bei der Planaktion
 run("HJ.s.study=HJ.s.study||{};HJ.s.study.retry={id:'r1',fen:START_FEN,line:['e2e4'],day:hjToday()};goTab('heute');goTab('train')")
 assert.equal(q(':is(.trAdvice,#trPick) [data-td*=study-retry]'),null,'Fälliges steht in „Heute“, nicht oben in „Trainieren“');assert.ok(run("tdPlan().tasks.some(t=>t.action==='again')||!!tdFaellig(tdFaelligAlle(tdPlan().tasks))"),'In „Heute“ steht es');run('trAll()');assert.ok(q('#trRules [data-td=lpProbe]')&&!q('#trRules [data-td=lpProbe]').closest('details,.stgl,.hide'),'Lernprobe bei den Lernkarten')
 assert.deepEqual(qa('#trRules [data-td]:not([data-td^=trip-])').map(b=>b.dataset.td),['lpStart','free-study',...(q('#trRules [data-td=lpProbe]')?['lpProbe']:[])])
 assert.equal(q(':is(#today,#trAllW) :is(details,select,[role=menu])'),null)
 for(const id of ['[data-td=lpStart]','[data-td=free-study]'])assert(q(id)&&!q(id).closest('details,.stgl,.hide'),'Karten direkt erreichbar '+id)
 assert.equal(q('#today :is(#classTrip,#classImport,#classFile,.lpBudget,.vgbox)'),null)
 // Ohne gewählten Gegner gibt es keine Vorgabepartien, sonst kämen sie als sechste Reihe dazu.
 const gegner=run('SP.c');run("SP.c=null;trAll()")
 assert.deepEqual(qa('#trainingFree .tdGroup').map(g=>g.id),['trRepeat','trGames','trTactics','trPhases','trRules'],'Unter „Alle Übungen“ steht das Fällige vorn');run(`SP.c=${JSON.stringify(gegner)}`)
 assert.ok(q('.trAdvice [data-td=advice]')&&q('#trRepeat [data-td=study-retry]'))
 assert.equal(q('.trStart #lpProbe'),null,'Fälliges geht vor: Die Lernprobe steht bei den Lernkarten')
 q('#trRepeat [data-td=study-retry]').click();assert.equal(run("view+':'+STUDY.kind"),'study:retry')
 run("goTab('train')");assert.equal(w.document.activeElement.dataset.td,'study-retry','Zurück zur selben Karte')
 assert.equal(run("HJ.s.study.retry===undefined&&HJ.s.study.again.r1.next===hjToday()"),true,'Die alte einzelne Merkung zieht in die Warteschlange um')
 run("delete HJ.s.study.again;goTab('heute')")

 // 11 · belegter Grund, neutral ohne Daten, „Gestern“ nur am passenden lokalen Tag
 const R=o=>run(`tdReason(${JSON.stringify(o)})`)
 run("HJ.s.study.intro=hjToday(1)");assert.equal(R({action:'study',set:'later'}),run("T('reason.study.yday')"))
 run("HJ.s.study.intro=hjToday(2)");{const t=R({action:'study',set:'later'});assert.ok(t.startsWith('Am ')&&!t.includes('Gestern'),t)}
 run("delete HJ.s.study.intro");assert.equal(R({action:'study',set:'later'}),'')
 assert.equal(R({action:'study',set:'intro'}),'')
 const lesson={name:'Italienisch (Giuoco Piano)',side:'w',count:3,stage:'guide'}
 const lateYday=run("(()=>{const d=new Date();d.setDate(d.getDate()-1);d.setHours(23,59,0,0);return d.getTime()})()")
 const earlyToday=run("(()=>{const d=new Date();d.setHours(0,1,0,0);return d.getTime()})()")
 run(`ls.set('ot-lm',JSON.stringify({'${lesson.name}':{learning:{'w:3':{last:${lateYday}}}}}))`)
 assert.equal(R({action:'opening',lesson}),run(`T('reason.open.yday',{line:trRaw('${lesson.name}')})`),'23:59 gestern ist gestern')
 run(`ls.set('ot-lm',JSON.stringify({'${lesson.name}':{learning:{'w:3':{last:${earlyToday}}}}}))`)
 assert.equal(R({action:'opening',lesson}),run(`T('reason.open.today',{line:trRaw('${lesson.name}')})`),'00:01 heute ist nicht gestern')
 run(`ls.set('ot-lm',JSON.stringify({'${lesson.name}':{learning:{'b:3':{last:${lateYday}}}}}))`);assert.equal(R({action:'opening',lesson}),'','andere Farbe zählt nicht')
 run("ls.set('ot-lm','{}')");assert.equal(R({action:'opening',lesson}),'')
 run("ls.set('ot-endg',JSON.stringify({kq:{help:true}}))");assert.equal(R({action:'end',eg:'kq'}),run("T('reason.end.help')"))
 run("ls.set('ot-endg',JSON.stringify({kq:{help:false}}))");assert.equal(R({action:'end',eg:'kq'}),'','gelöst ohne Hilfe: keine Behauptung')
 run("ls.set('ot-endg','{}')");assert.equal(R({action:'end',eg:'kq'}),run("T('reason.end.new')"))
 run(`ls.set('ot-spsave',JSON.stringify({c:'lotte',side:'w',m:['e2e4'],ck:null,tc:'off',ts:${lateYday}}))`)
 assert.equal(R({action:'resume'}),run("T('reason.resume.yday',{n:allOpp().find(c=>c.id==='lotte').n})"))
 run("ls.set('ot-spsave','')");assert.equal(R({action:'resume'}),'')
 assert.equal(R({action:'game'}),'');assert.equal(R({action:'reise',step:'dorf1'}),'')
 // Heute und Training nennen denselben Grund und starten dieselbe gespeicherte Aufgabe
 const today0=run("ls.get('ot-today','')")
 run("{const o=olSpec(undefined,tdMentor().id,true);ls.set('ot-today',JSON.stringify({v:2,d:hjToday(),coach:tdMentor().id,tasks:[{id:'opening',ic:'rep',action:'opening',lesson:o,min:3}],base:tdCnt(),seq:tdEvents().seq,started:Date.now()}))}")
 {const P=JSON.parse(run("ls.get('ot-today','null')")),first=P.tasks.find(t=>!t.done)
  assert.equal(first?.action,'opening','Testplan beginnt mit einer Eröffnung')
  {
   run(`ls.set('ot-lm',JSON.stringify({[${JSON.stringify(first.lesson.name)}]:{learning:{'${first.lesson.side}:${first.lesson.count}':{last:${lateYday}}}}}))`)
   const why=run(`T('reason.open.yday',{line:trRaw(${JSON.stringify(first.lesson.name)})})`)
   run("goTab('train');goTab('heute')");assert.ok(q('.tdsay p').textContent.includes(why),q('.tdsay p').textContent)
   assert.equal(q('#tdnext').textContent,run("tdPlan().tasks.find(t=>!t.done).t"),'Titel steht genau einmal, der Mentor nennt den Grund')
assert.equal(run("tdPlan().tasks.find(t=>!t.done).id"),first.id)
  }}
 run(`ls.set('ot-lm',${JSON.stringify(keep.lm)});ls.set('ot-endg',${JSON.stringify(keep.endg)});ls.set('ot-today',${JSON.stringify(today0)})`)

 // 13 · Bilanz oder Wertungsvergleich am gewählten Gegner, sonst keine Behauptung; Fortsetzen hat Vorrang
 run("ls.set('ot-spsave','');ls.set('ot-ngcol','w');CK.tc='off';SP.rec={};SP.gegen={};TV.rt={};setView('spiel')")
 assert.equal(q('#scur #sprec'),null,'ohne Daten keine Aussage')
 const cand=run('spFrei().id'),cn=run('spFrei().n'),key=run("(c=>c.bot?c.n+'-Bot':c.n)(spFrei())")
 run(`SP.rec={[${JSON.stringify(key)}]:{w:2,d:1,l:3}};renderChars()`)
 if(run('!!spNext()'))assert.ok(!q('#scur #sprec'),'Unter dem Bild steht keine Bilanz');assert.ok(!q('#scur .spKr'),'Ohne gespeicherte Partien keine Kreise')
 run(`SP.gegen={[${JSON.stringify(key)}]:[{id:7,result:'1-0',my_color:'w',played_at:1},{id:8,result:'1-0',my_color:'b',played_at:1}]};renderChars()`)
 assert.deepEqual(qa('#scur .spKr button').map(b=>[b.dataset.spkr||b.dataset.kr,b.textContent]),[[cand,''],['7','1'],['8','0']],'Lupe, dann die Partien');if(run('!!spNext()'))assert.ok(!q('#scur .spbtns'),'Kein weiterer Knopf unter dem Bild')
 run("SP.rec={};SP.gegen={};TV.rt={}")
 // Der Vergleich mit der eigenen Wertung steht auf der Karte unter „Spielstärke“
 run(`TV.rt={li:{rapid:{r:2400,n:20}}};cpOpen('${cand}');document.querySelector('#cpw [data-prcard=strength]').click()`);assert.ok(q('#prCard #sprec').textContent.startsWith(run(`T('sp.cmp.down',{n:${JSON.stringify(cn)},r:''})`).split('(')[0]))
 run("TV.rt={}")
 // Ein anderer Gegner hat seinen eigenen Text
 run(`SP.rec={[${JSON.stringify(key)}]:{w:1,d:0,l:0}};cpOpen('${cand}');document.querySelector('#cpw [data-prcard=strength]').click()`);assert.ok(q('#prCard #sprec').textContent.includes(cn))
 run('spSetup()');{const other=qa('#spsetup [data-spc]').find(b=>b.dataset.spc!==cand&&!b.disabled);if(other){other.click();assert.ok(!q('#cpw #sprec')||!q('#cpw #sprec').textContent.includes(cn+':'));run("$('cpw').__close()")}}
 run("spSeiteZu()")
 run(`ls.set('ot-spsave',JSON.stringify({c:'${cand}',side:'w',m:['e2e4'],ck:null,tc:'off',ts:Date.now()}));renderChars()`)
 assert.ok(q('#spside [data-td=resume],#scur [data-sp=resume]'));assert.equal(q('#scur #sprec'),null,'Fortsetzen hat Vorrang');assert.equal(q('#scur [data-sp=quick]'),null)
 assert.ok(run("ls.get('ot-spsave','')").includes('e2e4'),'Spielstand bleibt erhalten')
 run(`ls.set('ot-spsave',${JSON.stringify(keep.sp)});SP.rec={};setView('coach')`)

 // 15 · Figurenzeilen der fünf Minispiele, dieselbe Liste in Karte und Kapitel, Standardgegner sagt sie beim Start
 assert.equal(run('MG_IDS.filter(id=>MG[id].line&&MG[id].line.length===2).length'),5)
 assert.equal(run("mgT(MG.bauern.line)"),'Diesmal komme ich mit meinen Bauern durch!')
 run("ls.set('ot-mgopp-bauern','');mgStart('bauern')");assert.equal(run('mode'),'mini');{assert.equal(run('MGS.opp'),'lotte');assert.equal(run('MGS.say'),'Diesmal komme ich mit meinen Bauern durch!')}
 run("setView('coach')")
 assert.ok(run("MG_IDS.every(id=>{const el=document.createElement('div');document.body.append(el);nbIntro(el,id);const ok=el.querySelector('.nbLineD')?.textContent.includes(mgT(MG[id].line));el.remove();return ok})"))
 run(`HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave()`)
 run("goTab('heute')")
}
// Vorher-Nachher-Bericht Paket B (nur mit BREPORT=1). Nutzt nur Schnittstellen, die es schon in 1.62.0 gab.
async function reportB(w){
 if(!process.env.BREPORT)return
 const run=s=>{try{return w.eval(s)}catch(e){return'ERR '+e.message}},q=s=>w.document.querySelector(s),txt=s=>(q(s)||{}).textContent||''
 const out=(n,ok,info)=>console.log((ok?'OK   ':'FAIL ')+n+' · '+String(info).slice(0,160))
 const tap=sq=>run(`tap('${sq}')`)
 run("ls.set('ot-hjlock','1');for(const s of HSTEPS)HJ.s.done[s.k]=1;HJ.s.exam={__init:1};HJ.s.study={}")
 run("studyStart('intro');STUDY.i=1;studyLoad()")
 out('06 Leitfrage in der Lernprobe',/\?/.test(txt('#otext')),txt('#otext'))
 tap('a1');tap('a6')
 out('08 erst nach dem Rückschlag fragen',txt('#otext').startsWith('Wer könnte auf a6 zurückschlagen?'),txt('#otext'))
 tap('a1');tap('a6');tap('a1');tap('a6')
 out('08 übersehene Wirkung zuerst benennen',txt('#otext').startsWith('Der Bauer auf b7 deckt a6'),txt('#otext'))
 run("studyStart('erna')");const a=run("JSON.stringify(STUDY.ids)");run("studyStart('erna')");const b=run("JSON.stringify(STUDY.ids)")
 out('09 neuer Versuch mit anderer Stellung',a!==b,a+' → '+b)
 run("STUDY={kind:'irina',base:['defend'],ids:['defend'],extra:[],res:[],phase:'base',i:0,retry:false};setView('study')")
 tap('d8');tap('e7')
 out('09 andere erlaubte Abwehr (Dame e7) zählt',run('STUDY.done&&!STUDY.help')===true,txt('#olabel'))
 run("STUDY_BANK.__alt=['6k1/5ppp/8/8/8/8/8/R3R1K1 w','e1e8','mate'];studyStart('intro');STUDY.ids=STUDY.base=['__alt'];STUDY.i=0;studyLoad()")
 tap('a1');tap('a8');out('08 alternatives Matt anerkannt',run('STUDY.done&&!STUDY.help')===true,txt('#olabel'));run("delete STUDY_BANK.__alt")
 run("ls.set('ot-spsave','');ls.set('ot-ngcol','w');CK.tc='off';setView('spiel')");quickStart(w)
 run("CO.on=true;CO.used=0;window.__ev=evalPos;evalPos=()=>Promise.resolve({best:'e2e4',src:'test'});coUi()");q('#cohint').click();await new Promise(r=>setTimeout(r,20))
 out('06 Botspiel: erst Denkfrage, kein Tipp verbraucht',run('CO.used')===0,'CO.used='+run('CO.used')+' · '+txt('#cotext'))
 run("evalPos=window.__ev;reqId++;ls.set('ot-spsave','');setView('coach')")
}
// Paket B (1.63.0): Denkroutine, Mentoren, Fehler erklären, Trainerprüfungen mit Varianten.
async function checkThinkB(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),txt=s=>(q(s)||{}).textContent||''
 const keep={hero:run("JSON.stringify(HJ.s)"),coach:run("trainingCoach?trainingCoach.id:''")}
 const tap=sq=>run(`tap('${sq}')`),A=()=>q('#prepa').click(),B=()=>q('#prepb').click()
 const pick=fen=>run(`thinkPick(new Chess('${fen} - - 0 1'))`)
 // 1.65: Die Drohung und die tatsächliche Gegenantwort prüfen.
 run("STUDY={kind:'irina',base:['defend'],ids:['defend'],extra:[],res:[],phase:'base',i:0,retry:false};setView('study')")
 assert.equal(run("studyOk('d8g5')"),false,'Dame kann ersatzlos geschlagen werden')
 assert.equal(run("studyOk('d8h4')"),false)
 assert.equal(run("thinkPick(STUDY.g)"),7)
 assert.equal(txt('#studyco'),run("exCo('fridolin').n"))
 tap('d8');tap('g5')
 assert.ok(run("!STUDY.done&&STUDY.help&&STUDY.err.join()==='d8g5,h5g5'"))
 run("STUDY={kind:'irina',base:['defend2'],ids:['defend2'],extra:[],res:[],phase:'base',i:0,retry:false};setView('study')")
 assert.equal(run("thinkPick(STUDY.g)"),7)
 assert.ok(run("studyOk('h7h6')"))
 run("STUDY={kind:'irina',base:['defend', 'finish'],ids:['defend', 'finish'],extra:[],res:[],phase:'base',i:0,retry:false};setView('study');studyAnswer('d8g5');studyAnswer('g7g6');studyNext();studyAnswer('h5f7')")
 assert.ok(run("STUDY.retry"),'Fehler in der ersten Stellung verhindert Bestehen der Runde')
 {
  run("window.__prior174=HJ.s.study;HJ.s.study={sched:{hold:{next:hjToday(),last:'help'}}}")
  assert.equal(run("tdReason({action:'study',set:'due'})"),run("T('reason.due.help',{goal:T('skill.hold')})"))
  assert.equal(run("tdReason({action:'study',set:'intro'})"),'')
  run("HJ.s.study=window.__prior174")
 }
 assert.ok(run("(()=>{const m=HJ.s.mg;HJ.s.mg={};const ok=MG_IDS.every(id=>nbCard({kind:'mini',id}).r===T('mini.'+id));HJ.s.mg=m;return ok})()"),'Vor dem ersten Start steht das Lernziel auf der Karte')
 assert.equal(run("spLearningResult(new Chess(),'w','mate')"),'')
 assert.equal(run("(()=>{const g=new Chess('6k1/8/n7/8/8/8/8/R5K1 w - - 0 1');mvUci(g,'a1a6');return spLearningResult(g,'w','take')})()"),run("T('bot.take',{sq:'a6'})"))
 assert.equal(run("(()=>{const g=new Chess('6k1/1p6/n7/8/8/8/8/R5K1 w - - 0 1');mvUci(g,'a1a6');return spLearningResult(g,'w','take')})()"),'')
 // 06 · eine passende Leitfrage je Situation
 assert.equal(pick('k7/8/8/8/8/8/1q6/K7 w'),2,'Schach: Abwehr zuerst')
 assert.equal(pick('k7/8/8/3p4/4N3/8/8/K7 w'),2,'bedrohte Figur')
 assert.equal(pick('6k1/8/n7/8/8/8/8/R5K1 w'),3,'ungedecktes Ziel')
 assert.equal(pick('6k1/1p6/n7/8/8/8/8/R5K1 w'),5,'gedeckter Schlag: Gegenantwort')
 assert.equal(run("thinkPick(new Chess())"),4,'ohne vorherigen Zug keine Frage 1')
 assert.equal(run("(()=>{const g=new Chess();g.move('e4');return thinkPick(g)})()"),1)
 for(const id of ['gustav','erna','theo','fridolin','irina'])assert.equal(run(`thinkText(new Chess('k7/8/8/8/8/8/1q6/K7 w - - 0 1'),'${id}')`),run(id==='fridolin'?"T('think.q2.sie')":"T('think.q2')"),'Abwehr vor Schwerpunkt: '+id)
 // 07 · gleiche Stellung, verschiedene Mentoren, gleiche Lösung
 {const seen={}
  for(const id of ['gustav','erna','theo','fridolin','irina']){
   run(`studyStart('intro');trainingCoach=COACHES.find(c=>c.id==='${id}');STUDY.i=1;studyLoad()`)
   seen[id]=txt('#otext .thinkQ')
   assert.equal(run('STUDY.move'),'a1a6');assert.ok(run('STUDY.plan.sol.length>0'));assert.ok(!txt('#otext').includes(run('STUDY.plan.sol')))
  }
  assert.equal(seen.erna,'Wer könnte dir den Turm danach wegnehmen, Kind?');assert.equal(seen.theo,'Welche Züge fallen dir hier ein?')
  assert.equal(seen.fridolin,'Was hätte Ihr Gegner gegen Ihren Plan einzuwenden?');assert.equal(seen.irina,'Rechne den Tausch zu Ende. Was steht danach noch da?')
  assert.equal(seen.gustav,run("T('think.q5')"),'Gustav ohne vorherigen Zug: Situationsfrage')
  assert.equal(new Set(Object.values(seen)).size,5)
  assert.equal(run("(()=>{const g=new Chess();g.move('e4');return thinkText(g,'gustav')})()"),'Hör mal hin: Was ist jetzt anders als eben noch?')
  assert.equal(run("thinkText(new Chess('7k/8/5KQ1/8/8/8/8/8 w - - 0 1'),'theo')"),run("T('think.q6')"))
  assert.equal(run("thinkText(new Chess('k7/8/8/8/8/8/8/K6R w - - 0 1'),'theo')"),'Welche Züge fallen dir hier ein?','Zahl nur, wenn sie passt')
  run(keep.coach?`trainingCoach=COACHES.find(c=>c.id==='${keep.coach}')`:'trainingCoach=null')
 }
 // 06 · Hilfen nach selbstständigen Lösungen zurücknehmen, auf Wunsch wieder einblenden
 run("HJ.s.guidance={};studyStart('intro');STUDY.i=2;studyLoad()")
 for(let i=0;i<5;i++){run("STUDY.i=2;studyLoad()");tap('g6');tap('g7')}
 assert.equal(run("thinkState('mate').off"),false,'dieselbe Stellung genügt nicht')
 run("for(const id of ['mateB','finish','finish2','mateC'])thinkCount(true,'mate',STUDY_BANK[id][0]+' - - 0 1')")
 assert.equal(run("thinkState('mate').off"),true)
 run("STUDY.i=1;studyLoad()");assert.ok(!q('#otext .thinkShow'),'andere Fähigkeit bleibt sichtbar')
 run("STUDY.i=2;studyLoad()");assert.ok(q('#otext .thinkShow'))
 q('#otext .thinkShow').click();assert.equal(run("thinkState('mate').off"),false)
 run("thinkState('mate').off=true;studyLoad()");A();tap('g6');tap('g7')
 assert.equal(run("thinkState('mate').off"),false,'Hilfe reaktiviert die Frage')
 // Endspiel zeigt die Frage, solange kein Hinweis aktiv ist
 run("setView('endspiel')");assert.equal(run("EG.state"),'try');assert.ok(q('#otext .thinkQ'),txt('#otext'))
 // Trainer im Botspiel: erst die Denkfrage, sie verbraucht keinen Tipp
 run("ls.set('ot-spsave','');ls.set('ot-ngcol','w');CK.tc='off';setView('spiel')");quickStart(w)
 run("CO.on=true;CO.used=0;CO.qf=null;window.__ev=evalPos;evalPos=()=>Promise.resolve({best:'e2e4',src:'test'});coUi()")
 assert.ok(run("game.turn()===side&&!$('cohint').disabled"));{
  q('#cohint').click();assert.equal(txt('#cotext'),run("thinkText(game,coach().id)"));assert.equal(run('CO.used'),0)
  q('#cohint').click();await new Promise(r=>setTimeout(r,20));assert.equal(run('CO.used'),1)
  assert.equal(run('hintSq'),'e2')
  assert.equal(run('CO.arrows.length'),0)
  q('#cohint').click()
  assert.equal(run('CO.arrows[0][1]'),'e2e4')
  assert.equal(run('CO.used'),1)
 }
 run("evalPos=window.__ev;reqId++;ls.set('ot-spsave','');setView('coach')")

 // 08 · übersehene Wirkung benennen, legal nachspielbar, Gegenprobe ohne Deckung
 const ex=(fen,u)=>JSON.parse(run(`JSON.stringify(errExplain(new Chess('${fen} - - 0 1'),'${u}'))`))
 {const x=ex('6k1/1p6/n7/8/8/8/8/R5K1 w','a1a6');assert.equal(x.text,'Der Bauer auf b7 deckt a6. Was passiert nach deinem Schlag?');assert.equal(x.line.join(),'a1a6,b7a6')
  assert.ok(run(`(()=>{const g=new Chess('6k1/1p6/n7/8/8/8/8/R5K1 w - - 0 1');return ${JSON.stringify(x.line)}.every(u=>mvUci(g,u))})()`))}
 assert.equal(ex('6k1/8/n7/8/8/8/8/R5K1 w','a1a6'),null,'ohne deckenden Bauern keine Behauptung')
 assert.equal(ex('6k1/1p6/R7/8/8/8/8/6K1 w','a6c6').text,'Der Bauer auf b7 greift c6 an. Was passiert nach deinem Zug?')
 assert.equal(ex('6k1/8/8/8/8/8/1q6/K7 b','b2b1').text,'Der König auf a1 greift b1 an. Was passiert nach deinem Zug?')
 // Konkrete Antwort des Gegners: Matt vor Materialverlust, Gegenschläge abgezogen, sonst keine Behauptung
 const reply=(fen,u)=>JSON.parse(run(`JSON.stringify(replyExplain('${fen} - - 0 1','${u}'))`))
 {const x=reply('6k1/8/8/3r4/8/8/3Q4/3K4 w','d1c1');assert.equal(x.text,'Nach Kc1 kommt Txd2, und deine Dame ist weg.');assert.equal(x.line.join(),'d1c1,d5d2')}
 assert.equal(reply('6k1/5ppp/8/8/8/8/r4PPP/1R4K1 w','b1c1'),null,'gedeckte Grundreihe')
 assert.match(reply('1r4k1/5ppp/8/8/8/4P3/5PPP/6K1 w','e3e4').text,/^Nach e4 kommt Tb1#, und du bist matt\.$/)
 assert.equal(reply('r5k1/5ppp/8/8/8/8/5PPP/1R4K1 w','b1b7'),null,'Der Turm kehrt nach b1 zurück, kein Matt')
 assert.equal(reply('6k1/1p6/n7/8/8/8/8/R5K1 w','a1a6').text,'Nach Txa6 kommt bxa6, und dein Turm ist weg.')
 assert.equal(reply('6k1/1p6/r7/8/8/8/8/R5K1 w','a1a6'),null,'Turmtausch ist kein Verlust')
 assert.equal(reply('6k1/8/n7/8/8/8/8/R5K1 w','a1a6'),null,'ohne Deckung keine Behauptung')
 assert.equal(reply('6k1/1p6/8/2P5/8/8/8/6K1 w','c5c6'),null,'Ein einzelner Bauer reicht nicht')
 for(const id of ['erna','gustav','theo','irina','fridolin'])assert.match(run(`mentorRetry('1r4k1/5ppp/8/8/8/4P3/5PPP/6K1 w - - 0 1','e3e4','${id}')`),/Tb1#/,id)
 // Falscher Zug in der Lernprobe: Erklärung, keine doppelte Buchung, neuer Versuch
 run("HJ.s.study={};ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));studyStart('erna')")
 {const v=run('STUDY.id'),fr=v==='save'?['a6','c6']:['a4','c4'],att=v==='save'?'b7':'b3'
  tap(fr[0]);tap(fr[1]);assert.ok(txt('#otext').startsWith(run("T('why.attack',{t:'"+fr[1]+"'})")));assert.ok(!txt('#otext').includes(att))
  tap(fr[0]);tap(fr[1]);assert.ok(txt('#otext').startsWith(`Der Bauer auf ${att} greift ${fr[1]} an.`),txt('#otext'));assert.ok(run('!STUDY.done&&STUDY.help'))
  q('#otext .studyFollow').click();assert.equal(run("STUDY.g.history().length"),2);B();assert.equal(run("STUDY.g.history().length"),0)
  assert.equal(run("tdEvents().items.length"),0)}
 // Alternatives Matt wird anerkannt, wenn das Ziel Matt lautet
 run("STUDY_BANK.__alt=['6k1/5ppp/8/8/8/8/8/R3R1K1 w','e1e8','mate'];STUDY={kind:'intro',base:['__alt'],ids:['__alt'],extra:[],res:[],phase:'base',i:0};setView('study');HJ.s.study={}")
 tap('a1');tap('a8');assert.ok(run('STUDY.done&&!STUDY.help&&STUDY.g.in_checkmate()'));assert.ok(txt('#otext').includes(run("T('err.altmate')")))
 assert.equal(txt('#olabel'),run("T('learn.clean')"))
 run("delete STUDY_BANK.__alt")
 // Repertoireabweichung klar benennen
 run("side='w';setMode('drill',true)")
 for(let i=0;i<50&&!run('myDrill()&&!busy');i++)await new Promise(r=>setTimeout(r,20))
 assert.ok(run('myDrill()&&!busy'));{
const u=run('line.uci[ply]'),wrong=run(`(()=>{const g=new Chess(curFen());return g.moves({verbose:true}).map(m=>m.from+m.to).find(x=>x!=='${u.slice(0,4)}')})()`.replace('new Chess(curFen())',"new Chess(curFen()+' '+(ply%2?'b':'w')+' - - 0 1')"))
  run(`tap('${wrong.slice(0,2)}',parse(curFen()));tap('${wrong.slice(2,4)}',parse(curFen()))`)
  assert.equal(txt('#msg'),run("T('err.rep',{v:trRaw(line.name)})"))
 }
 run("setMode('learn',true)")

 // 09 · Trainerprüfungen: zwei Varianten, stabile IDs, alle erlaubten Antworten, beide Farben
 const variants=JSON.parse(run('JSON.stringify(STUDY_EXAM)'))
 for(const [k,list] of Object.entries(variants)){
  assert.ok(list.length>=2,k);assert.equal(new Set(list.map(v=>v[0])).size,list.length)
  assert.ok(list.every(v=>v[0].startsWith(k+'-')))
 }
 const ok=(id,u,step=0)=>run(`(()=>{STUDY={kind:'erna',base:['${id}'],ids:['${id}'],extra:[],res:[],phase:'base',i:0};studyLoad();for(let i=0;i<${step};i++){mvUci(STUDY.g,STUDY.line[STUDY.step]);mvUci(STUDY.g,STUDY.line[STUDY.step+1]);STUDY.step+=2;STUDY.move=STUDY.line[STUDY.step]}return studyOk('${u}')})()`)
 const legal=(id)=>JSON.parse(run(`JSON.stringify(new Chess(STUDY_BANK['${id}'][0]+' - - 0 1').moves({verbose:true}).map(m=>m.from+m.to+(m.promotion||'')))`))
 const accepted=id=>legal(id).filter(u=>ok(id,u)).sort().join()
 assert.equal(accepted('save'),'a6a1,a6a2,a6a3,a6a4,a6a5,a6a7,a6a8,a6b6,a6d6,a6e6,a6f6,a6g6,a6h6')
 assert.equal(accepted('saveB'),'a4a1,a4a2,a4a3,a4a5,a4a6,a4a7,a4a8,a4b4,a4d4,a4e4,a4f4,a4g4,a4h4')
 assert.equal(accepted('defend2'),'f7f5,f7f6,g7g5,g7g6,g8f8,h7h5,h7h6')
 {const d=accepted('defend').split(',');for(const u of ['g7g6','d8e7','d8f6','g8h6'])assert.ok(d.includes(u),u);for(const u of ['a7a6','g8f6','b7b6'])assert.ok(!d.includes(u),u)}
 assert.equal(accepted('finish'),'h5f7');assert.equal(accepted('finish2'),'e1e8')
 for(const id of ['promote2','promote2B']){
  const line=run(`JSON.stringify(STUDY_BANK['${id}'][1])`),L=JSON.parse(line)
  assert.ok(run(`(()=>{const g=new Chess(STUDY_BANK['${id}'][0]+' - - 0 1');for(let i=0;i<${L.length};i++){if(i===1&&g.moves().length!==1)return false;if(!mvUci(g,${line}[i]))return false}return!g.in_stalemate()&&!g.in_draw()})()`),id+': Gegenzug erzwungen, keine Pattfalle')
  assert.ok(ok(id,L[2],1));assert.ok(!ok(id,L[0].slice(0,2)+'xx',1))
 }
 // Orientierung beider Farben und Wechsel der Variante bei jedem Versuch
 run("ls.set('ot-hjlock','1');for(const s of HSTEPS)HJ.s.done[s.k]=1;HJ.s.exam={__init:1};HJ.s.exVar={}")
 for(const k of Object.keys(variants)){
  const seen=[]
  for(let i=0;i<3;i++){run(`studyStart('${k}')`);seen.push(run('STUDY.variant')+':'+run('flip'));assert.equal(run('flip'),run("STUDY.g.turn()==='b'"))}
  assert.notEqual(seen[0].split(':')[0],seen[1].split(':')[0],k);assert.equal(seen[0].split(':')[0],seen[2].split(':')[0])
  assert.equal(run('HJ.s.exVar.'+k),seen[2].split(':')[0])
 }
 // Jede Prüfung: drei Aufgaben, mit den Musterzügen allein gelöst ist sie bestanden. Mehrzügige Lösungen enden mit Matt oder Materialgewinn.
 for(const [k,list] of Object.entries(variants))for(const [id,ids] of list){
  assert.equal(ids.length,3,id);assert.equal(new Set(ids).size,3)
  run(`HJ.s.exam={__init:1};for(const x of Object.keys(STUDY_EXAM))if(x!=='${k}')HJ.s.exam[x]='alt';HJ.s.exVar={${k}:'${list.find(v=>v[0]!==id)[0]}'};studyStart('${k}')`)
  assert.equal(run('STUDY.variant'),id);assert.equal(txt('#otitle'),run("T('exam.title')"));assert.ok(txt('#otext').includes(run("T('exam.rule')")))
  for(let i=0;i<3;i++){
   assert.equal(run('STUDY.i'),i);assert.equal(run("exPassed('"+k+"')"),false,id+' erst am Ende bestanden')
   const goal=run('STUDY.goal'),before=run("STUDY.g.fen().split(' ')[0]")
   run("while(!STUDY.done)studyAnswer(STUDY.goal==='hold'?'pass':STUDY.line?STUDY.line[STUDY.step]:STUDY.move)")
   assert.ok(run('!STUDY.help'),id+' '+i);assert.equal(txt('#olabel'),run("T('learn.clean')"));assert.doesNotMatch(txt('#otext'),/learn\./)
   if(/^mate/.test(goal))assert.ok(run('STUDY.g.in_checkmate()'),id+' endet mit Matt')
   if(goal==='win2'){const v=f=>[...f].reduce((n,c)=>n+({p:1,n:3,b:3,r:5,q:9}[c.toLowerCase()]||0)*(c===c.toUpperCase()?1:-1),0),me=run('flip')?-1:1;assert.ok(me*(v(run("STUDY.g.fen().split(' ')[0]"))-v(before))>=2,id+' gewinnt Material')}
   if(i<2)B()
  }
  assert.equal(run("exPassed('"+k+"')"),true,id)
 }
 // Mattprüfungen in mehreren Zügen verlangen den ersten Zug genau. Ein Fehler macht daraus eine Übungsrunde.
 run("STUDY={kind:'fridolin',base:['twoW'],ids:['twoW'],extra:[],res:[],phase:'base',i:0,retry:false};setView('study');studyAnswer('f7f8')");assert.equal(run('STUDY.step'),2);run("studyAnswer('f8f7')");assert.ok(run('!STUDY.done&&STUDY.help'));assert.equal(txt('#otitle'),run("T('exam.practice')"))
 // Hinweise bei Irina 2 und Theo stimmen mit der Stellung
 run("STUDY={kind:'irina',base:['defend2'],ids:['defend2'],extra:[],res:[],phase:'base',i:0};studyLoad()")
 assert.equal(run('JSON.stringify(STUDY.plan.tips)'),JSON.stringify(['Was droht die Figur auf e1?','Welches Feld fehlt dem König zur Flucht?','Versuche es mit dem Bauern auf h7.']))
 run("STUDY={kind:'irina',base:['finish2'],ids:['finish2'],extra:[],res:[],phase:'base',i:0};studyLoad()")
 assert.equal(run('JSON.stringify(STUDY.plan.tips)'),JSON.stringify(['Welche Fluchtfelder hat der schwarze König?','Welche Fluchtfelder versperren dem König seine eigenen Figuren?','Versuche es mit dem Turm auf e1.']))
 run("STUDY={kind:'theo',base:['promote2'],ids:['promote2'],extra:[],res:[],phase:'base',i:0};studyLoad()")
 assert.equal(run('JSON.stringify(STUDY.plan.tips)'),JSON.stringify(['Welches Feld braucht dein Bauer noch zur Umwandlung?','Erreicht der gegnerische König das Feld e8 rechtzeitig?','Versuche es mit dem Bauern auf e6.']))
 tap('e6');tap('e7');assert.equal(run('STUDY.g.fen().split(" ")[0]'),'8/k1K1P3/8/8/8/8/8/8','Gegenzug Ka7 aus der Bibliothek')
 assert.equal(run("STUDY.move"),'e7e8q');tap('e7');tap('e8')
 assert.equal(run('STUDY.done'),false,'Die Umwandlungsfigur wählt man selbst')
 q('#lessonPromotion [data-promote=q]').click();assert.ok(run("STUDY.done&&STUDY.g.get('e8').type==='q'"))

 run(`HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave()`)
 run("goTab('heute')")
}
// Paket B (1.69.0): offene Aufgaben und Lehrmethoden der Mentoren.
// 1.72.0 – Paket B (TODO_2): 21 eigenständige offene Stellungen, 28 Denkroutine
async function checkPackB172(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const keep={hero:run('JSON.stringify(HJ.s)'),coach:run("trainingCoach?trainingCoach.id:''")}
 try{
 // 21: Bericht (Zählung, Dubletten, gesperrte Prüfstellungen, legale Varianten, 30-Tage-Simulation)
 assert.match(require('child_process').execFileSync('node',[require('path').join(__dirname,'open-report.cjs'),'--quiet'],{timeout:600000}).toString(),/PASS: offene Stellungen \(70 eigenständig/)
 // Bestehende IDs und Ergebnisse bleiben, Spiegelungen gelten als bekannt
 for(const id of ['o-mate-w','o-mate-b','o-defend-w','o-castle-b','o-develop-w'])assert.ok(run(`!!OPEN['${id}']`),id)
 run("HJ.s.study={mixed:{'o-mate-w':{first:'good',day:'2026-01-01',help:false,solved:'2026-01-01',solo:'2026-01-01'}}}")
 assert.equal(run("openWhy('o-mate-b','2026-01-05')"),'known','Spiegelung ist keine neue Stellung')
 assert.equal(run("openWhy('o-mate-2','2026-01-05')"),'new')
 // Fällig: falsche oder unterstützte erste Entscheidung nach zwei Tagen, nicht am selben Tag, nicht nach späterer Lösung ohne Hilfe
 run("HJ.s.study.mixed['o-win-2']={first:'bad',day:'2026-01-01',help:false,solved:'2026-01-01'}")
 assert.equal(run("openWhy('o-win-2','2026-01-02')"),'known');assert.equal(run("openWhy('o-win-2','2026-01-03')"),'due')
 run("HJ.s.study.mixed['o-win-2'].solo='2026-01-04'");assert.equal(run("openWhy('o-win-2','2026-01-06')"),'known')
 // Neue Aufgaben zuerst, eine fällige Wiederholung bewusst im dritten Feld
 run("HJ.s.study={mixed:{},mixedN:0};for(const id of Object.keys(OPEN).filter(x=>OPEN[x].theme==='save'))HJ.s.study.mixed[id]={first:'bad',day:'2026-01-01',help:false}")
 const ids=JSON.parse(run("JSON.stringify(openRound('2026-01-10'))"))
 assert.deepEqual(ids.map(x=>run(`OPEN['${x}'].theme`)),['mate','defend','save'])
 assert.equal(run(`openWhy('${ids[0]}','2026-01-10')`),'new');assert.equal(run(`openWhy('${ids[2]}','2026-01-10')`),'due')
 // 28: Denkroutine – eine Frage je Situation, Mentoren mit Schwerpunkt, Bewertung bleibt gleich
 const MENT=['gustav','erna','theo','fridolin','irina'],step=(f,m,mv)=>run(`(()=>{const g=new Chess('${f}');${mv?`g.move('${mv}');`:''}return thinkStep(g,'${m}')})()`)
 const F='r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'
 assert.deepEqual(MENT.map(m=>step('rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',m,'Nc6')),[1,5,3,4,5])
 assert.notEqual(step(F,'gustav'),1,'ohne bekannten letzten Zug kein Schritt 1')
 for(const m of MENT){
  assert.equal(step('k7/8/8/8/8/8/1q6/K7 w - - 0 1',m),2,'Schach zuerst: '+m)
  assert.equal(step('7k/8/5KQ1/8/8/8/8/8 w - - 0 1',m),3,'Matt zuerst: '+m)
 }
 assert.equal(run("thinkText(new Chess('7k/8/5KQ1/8/8/8/8/8 w - - 0 1'),'fridolin')"),run("T('think.q6.sie')"),'Fridolin siezt')
 assert.ok(!/\b(du|dir|dein)\b/i.test(run("[1,2,3,4,5,6,7].map(k=>T('think.q'+k+'.sie')).join(' ')")),'keine Du-Form bei Fridolin')
 // Gleiche Stellung, alle Mentoren: gleiche Bewertung und gleiche legale Lösungen; je eine Frage mit Schritt
 run(`HJ.s.study=HJ.s.study||{};STUDY={kind:'open',base:['o-save-w'],ids:['o-save-w'],extra:[],res:[],phase:'base',i:0};setView('study')`)
 const sp0=run("JSON.stringify(openSplit(STUDY.g,OPEN['o-save-w']))")
 for(const m of MENT){
  run(`trainingCoach=COACHES.find(c=>c.id==='${m}');draw()`)
  assert.equal(run("JSON.stringify(openSplit(STUDY.g,OPEN['o-save-w']))"),sp0,'Bewertung unabhängig vom Mentor: '+m)
  const h=run(`thinkHTML(STUDY.g,'${m}')`),d=w.document.createElement('div');d.innerHTML=h
  assert.equal(d.querySelectorAll('.thinkQ').length,1);const n=+d.querySelector('.thinkQ').dataset.step
  assert.equal(d.querySelector('.thinkStep').closest('details').open,false)
  assert.equal(d.querySelectorAll('details li').length,5)
  assert.equal(d.querySelector('li[aria-current="step"]').textContent,run("T('think.step'+"+n+")"))
  assert.ok(n>=1&&n<=5);assert.equal(d.querySelector('.thinkStep').textContent,run(`T('think.of',{n:${n}})`))
 }
 // Offene Aufgabe vor dem eigenen Versuch: keine Denkfrage, kein Motiv
 assert.equal(q('#otext .thinkQ'),null)
 }finally{
  run(`HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave()`);run(keep.coach?`trainingCoach=COACHES.find(c=>c.id==='${keep.coach}')`:'trainingCoach=null');run("goTab('heute')")
 }
}
// 1.71.0 – Paket A (TODO_2): 19 Hilfe = Bewertung, 20 Lernweg vor vorzeitigem Wechsel schützen, 22 Zugbewertung, (23 in checkTodayTrain170)
const JUDGE171=[
 // [FEN (Zugrecht in der FEN), Kandidat, Thema, erwartet, Begründung]
 ['7k/5p1p/6p1/8/8/2n5/5PPP/3R2K1 w - - 1 2','d1d4','save','good','Turm verlässt das angegriffene Feld, nichts hängt'],
 ['7k/5p1p/6p1/8/8/2n5/5PPP/3R2K1 w - - 1 2','d1d2','save','good','gleichwertige Alternative: Td2 ist ebenfalls sicher'],
 ['7k/5p1p/6p1/8/8/2n5/5PPP/3R2K1 w - - 1 2','h2h3','save','bad','Turm bleibt ungedeckt, Sxd1 gewinnt 5'],
 ['4k3/8/2n5/1B6/3p4/8/8/3RK3 w - - 0 1','d1d4','win','good','Fesselung: Sc6 darf nicht zurückschlagen'],
 ['4k3/8/2n5/8/3p4/8/8/3RK3 w - - 0 1','d1d4','win','bad','ohne Fesselung: Sxd4 gewinnt den Turm'],
 ['6k1/5ppp/p7/8/3N4/8/5PPP/4R1K1 w - - 0 1','d4b5','win','unclear','Gegenangriff: nach axb5 folgt Te8 matt'],
 ['2r3k1/1b1n1pp1/pp1P1q1p/2p5/4r2P/1P3N2/P1QRBPP1/3R2K1 w - - 4 23','e2a6','win','unclear','Ablenkung: nach Lxa6 gewinnt Dxe4 (Puzzle 4GMcA)'],
 ['8/pp1P1p2/7p/2kr4/2p5/5RK1/P5PP/8 w - - 1 41','f3f5','win','unclear','Ablenkung mit Umwandlung (Puzzle 1pwII)'],
 ['3r2k1/p1b2ppp/5r2/5q2/1P4R1/2p2B1P/P2Q1PP1/4R1K1 w - - 0 29','d2d8','win','good','Opfer mit Mattfolge: jede Antwort erlaubt Matt (Puzzle 0arb1)'],
 ['6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1','e1e8','mate','good','gleichwertige Mattzüge Te8 und Td8'],
 ['6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1','h2h3','mate','bad','vorhandenes Matt verpasst'],
 ['3r2k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1','h2h3','defend','good','Luftloch beseitigt die Mattdrohung'],
 ['3r2k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1','a1d1','defend','bad','Txd1 ist matt, der Block hilft nicht'],
 ['3r2k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1','a1a5','defend','bad','Td1 matt wird zugelassen'],
 ['r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7','a2a3','exchange','unclear','ruhiger Zug ohne sicheren Nachweis']
]
async function checkPackA171(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),txt=s=>(q(s)||{}).textContent||''
 const keep={hero:run('JSON.stringify(HJ.s)'),coach:run("trainingCoach?trainingCoach.id:''"),now:run('window.__now171=Date.now;1'),srv:run('window.__srv171=window.__SERVER;1'),api:run('window.__api171=api;1'),tv:run('window.__tv171=TV.data;1')}
 const FALL={t:'hang',color:'w',fen:'7k/5p1p/6p1/1n6/8/8/5PPP/3R2K1 b - - 0 1',pre:'b5c3',best:'d1d4',mine:'h2h3',loss:5}
 const setChain=(x,extra={})=>run(`HJ.s.chain={cur:'k',items:{k:Object.assign(${JSON.stringify({...x,game:1,at:Math.floor(Date.now()/1000)-86400*3,day:'2026-01-01'})},${JSON.stringify(extra)})}}`)
 const mentor=id=>run(`trainingCoach=COACHES.find(c=>c.id==='${id}');draw()`)
 try{
 // 22: Zugbewertung – Tabelle mit FEN, Zugrecht, Kandidat, erwarteter Einstufung und Begründung
 for(const [fen,u,theme,want,why] of JUDGE171){
  const j=JSON.parse(run(`JSON.stringify(openJudge(new Chess('${fen}'),{theme:'${theme}'},'${u}'))`))
  assert.equal(j.r,want,`${why}: ${fen} ${u}`)
  // Widerlegung nur belegt: Schlag, Matt oder nichts – nie ein beliebiger legaler Zug
  if(j.reply){const ok=run(`(()=>{const a=new Chess('${fen}');mvUci(a,'${u}');const m=a.moves({verbose:true}).find(x=>x.from+x.to==='${j.reply}');return !!m&&(!!m.captured||m.san.endsWith('#'))})()`);assert.ok(ok,'Gegenantwort belegt: '+why)}
 }
 // Mit Analyse: der belegte Analysezug gilt auch in einer verwickelten Stellung
 assert.equal(run(`chainJudge(new Chess('2r3k1/1b1n1pp1/pp1P1q1p/2p5/4r2P/1P3N2/P1QRBPP1/3R2K1 w - - 4 23'),{theme:'save',chain:{best:'e2a6',mine:'h4h5',mate1:false}},'e2a6').r`),'good')
 assert.equal(run(`chainJudge(new Chess('2r3k1/1b1n1pp1/pp1P1q1p/2p5/4r2P/1P3N2/P1QRBPP1/3R2K1 w - - 4 23'),{theme:'save',chain:{best:'e2a6',mine:'h4h5',mate1:false}},'h4h5').r`),'bad')
 // Keine Zugberatung außerhalb der Lernaufgaben (Live- und Freundespartien)
 run("setView('spiel');window.__st171=STUDY;STUDY={id:'o-mate-w',done:false,follow:false,helped:false,note:''};openHelp()")
 assert.equal(run('STUDY.helped'),false,'keine Hilfe außerhalb der Lernaufgabe');run('STUDY=window.__st171')
 // 19: Hilfe und Bewertung aus derselben Entscheidung – alle offenen Aufgaben, beide Farben, alle Mentoren
 const MENT=['gustav','erna','theo','fridolin','irina']
 const helpCheck=(label)=>{
  const o=run('OPEN[STUDY.id].id')
  const sp=JSON.parse(run('JSON.stringify(openSplit(STUDY.g,OPEN[STUDY.id]))'))
  for(const u of sp.good)assert.equal(run(`openDecide(STUDY.g,OPEN[STUDY.id],'${u}').r`),'good',label)
  return sp
 }
 const ids=JSON.parse(run('JSON.stringify(Object.keys(OPEN).filter(k=>k!=="c-orig"))'))
 // Gespiegelte Grundaufgaben mit allen Mentoren, eigenständige Stellungen mit Erna (vormachen) und Theo (vergleichen)
 for(const id of ids)for(const m of /-(w|b)$/.test(id)?MENT:['erna','theo']){
  run(`HJ.s.study=HJ.s.study||{};STUDY={kind:'open',base:['${id}'],ids:['${id}'],extra:[],res:[],phase:'base',i:0};setView('study')`);mentor(m)
  const sp=helpCheck(id);run('openHelp()')
  if(m==='erna'&&sp.good.length){const u=run('STUDY.shownMove');assert.ok(sp.good.includes(u),id);run(`openAnswer('${u}')`);assert.equal(run('STUDY.done'),true,'Ernas Zug löst '+id);assert.equal(txt('#olabel'),run("trRaw('Gelöst – mit Hilfe.')"))}
  if(m==='theo'){const n=txt('#otext');assert.ok(sp.good.some(u=>n.includes(run(`studyMove('${u}')`))),'Theo zeigt einen guten Kandidaten: '+id)}
 }
 // Der Fall aus der Prüfung: Profil → Originalstellung → Erna → empfohlenen Zug spielen
 run(`Date.now=window.__now171;window.__SERVER=true;api=async()=>[];TV.data={games:[],tac:null};CHAIN.busy=false;CHAIN.data=TV.data`)
 const mir=x=>JSON.parse(run(`JSON.stringify({...${JSON.stringify(x)},color:'b',fen:openMirrorFen('${x.fen}'),pre:openMirrorUci('${x.pre}'),best:openMirrorUci('${x.best}'),mine:openMirrorUci('${x.mine}')})`))
 for(const x of [FALL,mir(FALL)]){
  assert.equal(run(`!!chainCheck(${JSON.stringify(x)},'${x.color}')`),true)
  for(const m of MENT){
   for(const step of ['orig','cmp','rep']){
    setChain(x,step==='orig'?{}:step==='cmp'?{orig:{first:'good',day:'2026-01-01',solo:true,t:1}}:{orig:{first:'good',day:'2026-01-01',solo:true,t:1},cmp:{first:'good',day:'2026-01-01',solo:true,t:1},rep:{due:'2026-01-03'}})
    run("setView('coach');tvDevelopment()");assert.equal(q('.tvChain').dataset.next,step);run("chainRun(chainNext(chainCur()))");mentor(m)
    assert.equal(run('STUDY.kind'),'chain');const sp=helpCheck(x.color+' '+step+' '+m)
    if(step!=='cmp'){assert.equal(sp.good[0],x.best,'Analysezug zuerst');assert.ok(sp.bad.includes(x.mine),'Partiezug ist ein Fehler')}
    q('#prepa').click()
    if(m==='erna'){
     const u=run('STUDY.shownMove');assert.equal(u,sp.good[0]);run(`openAnswer('${u}')`)
     assert.equal(run('STUDY.done'),true,'vorgemachter Zug löst die Aufgabe: '+step)
     const r=run(`JSON.stringify(chainCur().${step==='rep'?'rep':step})`)
     if(step==='rep'){assert.equal(JSON.parse(r).solo,undefined,'Wiederholung mit Hilfe zählt nicht selbstständig')}
     else assert.equal(JSON.parse(r).solo,false,'nach Tipp als unterstützt gebucht')
    }
   }
  }
  // Ohne Hilfe: Erstversuch getrennt; der Partiezug bringt nie Erfolg
  setChain(x);run("chainRun('orig')");run(`openAnswer('${x.mine}')`)
  assert.equal(run('STUDY.done'),false,'h3 löst nicht');assert.equal(run('STUDY.wrong'),true)
  run(`openAnswer('${x.color==='w'?'d1d2':'d8d7'}')`);assert.equal(run('STUDY.done'),true,'Td2 löst ebenfalls')
  assert.equal(run('JSON.stringify([chainCur().orig.first,chainCur().orig.solo])'),'["bad",false]')
  setChain(x);run("chainRun('orig')");run(`openAnswer('${x.best}')`);assert.equal(run('JSON.stringify([chainCur().orig.first,chainCur().orig.solo])'),'["good",true]')
 }
 // Unklarer Zug: keine Fehlwertung, keine Sackgasse
 run(`HJ.s.study=HJ.s.study||{};STUDY={kind:'open',base:['o-develop-w'],ids:['o-develop-w'],extra:[],res:[],phase:'base',i:0};setView('study')`)
 run("openAnswer('a2a3')");assert.equal(run('JSON.stringify([STUDY.wrong,STUDY.misses,STUDY.done])'),'[false,0,false]')
 assert.equal(q('#prepa').classList.contains('hide'),false,'Hilfe bleibt erreichbar');run("openAnswer('f1c4')");assert.equal(run('STUDY.done'),true)
 // 20: Lernweg vor vorzeitigem Wechsel schützen
 const B=Date.now(),T=d=>Math.floor((B+d*864e5)/1000)
 const G=(id,d,occ,extra)=>`Object.assign({id:${id},my_color:'w',played_at:${T(d)},summary:{src:'app',mot:{hang:1,mate:0,mated:0,other:0},ph:{o:[0,0,0,1],m:[0,0,0,1],e:[0,0,0,0]}${occ?`,occ:{hang:${JSON.stringify(occ)},mate:[0,0],mated:[0,0]}`:''}}},${JSON.stringify(extra||{})})`
 const SECOND={t:'hang',fen:'7k/5p1p/6p1/1n6/8/8/5PPP/2R3K1 b - - 0 1',pre:'b5d4',best:'c1c4',mine:'h2h3',loss:3}
 run(`Date.now=()=>${B};HJ.s.chain=undefined;HJ.s.rst=0;ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));window.__SERVER=true;CHAIN.busy=false`)
 run(`window.__l171=${JSON.stringify([{...FALL,game:1,at:0}])};api=async()=>__l171;TV.data={games:[${G(1,-3)}],tac:null}`)
 assert.equal(await run('chainSync()'),true);const sig=run('HJ.s.chain.cur')
 run("chainRun('orig');openAnswer('d1d4')")
 // Vor dem Vergleich: weitere Partie mit genutzter Gelegenheit, zweiter Fehler verfügbar
 run(`window.__l171=${JSON.stringify([{...FALL,game:1,at:0},{...SECOND,game:2,at:0}])};window.__g171=[${G(1,-3)},${G(2,1,[1,1])}];TV.data={games:__g171,tac:null};Date.now=()=>${B}+2*864e5`)
 await run('chainSync()')
 assert.equal(run('HJ.s.chain.cur'),sig,'kein Wechsel vor dem Vergleich');assert.equal(run('chainNext(chainCur())'),'cmp')
 run("setView('coach');TV.data={games:__g171,tac:null};tvDevelopment()");assert.equal(q('.tvChain').dataset.next,'cmp','Vergleich bleibt erreichbar')
 assert.ok(txt('.tvChain').includes(run(`T('chain.app.early',{t:chainAppText(chainCur().apps[0])})`)),'frühe Anwendung getrennt erhalten')
 assert.ok(txt('.tvChainSteps li[data-step=app]').includes(run("T('chain.app.later')")))
 // Neustart: Zustand bleibt
 run('HJ.s=JSON.parse(JSON.stringify(HJ.s))');assert.equal(run('chainNext(chainCur())'),'cmp')
 // Vergleich, Fälligkeit, Wiederholung mit Hilfe, dann selbstständig
 run("chainRun(chainNext(chainCur()))");run("openAnswer(openSplit(STUDY.g,OPEN[STUDY.id]).good[0])")
 assert.equal(run('chainNext(chainCur())'),'wait')
 run(`Date.now=()=>${B}+4*864e5`);assert.equal(run('chainNext(chainCur())'),'rep')
 run("chainRun('rep');trainingCoach=COACHES.find(c=>c.id==='erna');openHelp();openAnswer(STUDY.shownMove)");assert.equal(run('chainCur().rep.solo'),undefined)
 run(`Date.now=()=>${B}+5*864e5;chainRun('rep');openAnswer('d1d4')`);assert.equal(run('chainCur().rep.solo'),true)
 const repDay=run('chainCur().rep.day');run(`Date.now=()=>${B}+6*864e5;chainRun('rep');openAnswer('d1d4')`)
 assert.equal(run('chainCur().rep.day'),repDay,'keine doppelte Gutschrift')
 assert.equal(run('chainNext(chainCur())'),'game','frühe Anwendung zählt nicht als Abschluss')
 // Gegenproben: ohne Gelegenheit, ohne Analyse, erneuter Import
 run(`TV.data={games:__g171,tac:null};__g171.push(${G(3,6.5,[0,0])},${G(4,6.6,null)},${G(5,6.5,[1,1])});chainApply()`)
 assert.equal(run('chainNext(chainCur())'),'game','erneuter Import (gleicher Zeitpunkt) und fehlende Analyse zählen nicht')
 run("tvDevelopment()");assert.ok(txt('.tvChainSteps li[data-step=app]').includes(run("T('chain.app.none',{n:1})")))
 assert.ok(txt('.tvChain').includes(run("T('chain.app.raw',{n:1})")))
 // Verpasste Gelegenheit: kein Erfolg, erneuter Übungsweg
 run(`TV.data={games:__g171,tac:null};__g171.push(${G(6,7,[1,0])});chainApply();tvDevelopment()`)
 assert.equal(run('chainNext(chainCur())'),'again');assert.equal(q('.tvChain').dataset.next,'again')
 assert.ok(txt('.tvChainSteps li[data-step=app]').includes(run(`T('chain.app.miss',{d:chainDate(${T(7)}),n:1,m:0})`)))
 await run('chainSync()');assert.equal(run('HJ.s.chain.cur'),sig,'verpasst: kein Wechsel')
 run(`Date.now=()=>${B}+8*864e5`);run("chainRun(chainNext(chainCur()))");run("openAnswer('d1d4')");assert.equal(run('chainNext(chainCur())'),'game')
 // Genutzte Anwendung nach allen Schritten: erst jetzt Wechsel zum zweiten Fehler
 run(`TV.data={games:__g171,tac:null};__g171.push(${G(7,9,[2,2])});Date.now=()=>${B}+10*864e5;__l171.push(${JSON.stringify({...SECOND,game:7,at:0})})`)
 await run('chainSync()')
 assert.equal(run('HJ.s.chain.cur'),sig,'eine Partie genügt auch bei zwei Treffern nicht')
 run(`__g171.push(${G(8,9.5,[1,1])})`)
 await run('chainSync()');assert.notEqual(run('HJ.s.chain.cur'),sig,'Wechsel nach abgeschlossener Kette')
 assert.equal(run(`HJ.s.chain.items['${sig}'].apps.length`),4)
 // Älterer Spielstand mit gesetztem app und offenen Schritten
 setChain(FALL,{orig:{first:'good',day:'2026-01-01',solo:true,t:1},app:{game:9,at:Math.floor(Date.now()/1000),n:1,ok:1},none:[],raw:[]})
 run('TV.data={games:[],tac:null};chainApply()');assert.equal(run('chainNext(chainCur())'),'cmp');assert.equal(run('chainCur().apps.length'),1);assert.equal(run('chainCur().app.game'),9)
 }finally{
  run(`Date.now=window.__now171;window.__SERVER=window.__srv171;api=window.__api171;TV.data=window.__tv171;delete OPEN['c-orig'];HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave()`)
  run(keep.coach?`trainingCoach=COACHES.find(c=>c.id==='${keep.coach}')`:'trainingCoach=null');run("goTab('heute')")
 }
}
// 1.70.0 – Paket C: Partiefehler → Anwendung (13), Profil nach Fähigkeiten (15), Kapitelabschluss (16), Heute/Trainieren (17)
async function checkChain170(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)]
 const keep={hero:run('JSON.stringify(HJ.s)'),now:run('window.__now170=Date.now;1'),srv:run('window.__srv170=window.__SERVER;1'),api:run('window.__api170=api;1'),
  today:run("ls.get('ot-today','')"),ev:run("ls.get('ot-training-events','')"),tv:run('window.__tv170=TV.data;1')}
 try{
 // Regelprüfung je Zug (chainOcc): genutzt / verpasst
 const occ=(f,u)=>JSON.parse(run(`JSON.stringify(chainOcc('${f}','${u}'))`))
 assert.deepEqual(occ('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1','d1d8'),{mate:true})
 assert.deepEqual(occ('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1','h2h3'),{mate:false})
 assert.equal(occ('3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1','h2h3').mated,true)
 assert.equal(occ('3r2k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 1','g1h1').mated,false)
 const fork='3r2k1/5ppp/8/8/2n5/R7/5PPP/6K1 w - - 0 1'
 assert.deepEqual(occ(fork,'a3a4'),{mated:false,hang:false},'Ta4 erlaubt Td1 matt')
 assert.deepEqual(occ(fork,'a3a1'),{mated:true,hang:true},'Ta1 schützt die Grundreihe und rettet den Turm')
 assert.deepEqual(occ(fork,'a3d3'),{mated:true,hang:false},'Td3 verhindert Matt, verliert aber den Turm')
 const proof=run(`(()=>{
  const old={...GV},s={}
  try{
   Object.assign(GV,{myKnown:true,my:'w',fens:Array(3).fill('${fork}'),uci:['a3a1','a3a4','a3a1'],
    an:Array(4).fill({depth:10}),cls:[{k:'best',unsure:true},{k:'ok'},null]})
   srvMotifs(s)
   return JSON.stringify(s.occ)
  }finally{Object.assign(GV,old)}
 })()`)
 assert.deepEqual(JSON.parse(proof),{hang:[1,0],mated:[1,0],mate:[0,0]},'unsichere und fehlende Einstufungen zählen nicht')
 const HF='7k/5p1p/6p1/8/8/2n5/5PPP/3R2K1 w - - 1 2'
 assert.equal(occ(HF,'d1d4').hang,true)
 assert.equal(occ(HF,'h2h3').hang,false)
 assert.deepEqual(occ('4k3/8/8/8/8/8/8/4K3 w - - 0 1','e1e2'),{},'ruhige Stellung: keine Gelegenheit')
 assert.deepEqual(JSON.parse(run(`JSON.stringify(chainCount([['${HF}','d1d4'],['${HF}','h2h3'],['4k3/8/8/8/8/8/8/4K3 w - - 0 1','e1e2']]))`)),{hang:[2,1],mate:[0,0],mated:[0,0]})
 // Legale Rekonstruktion: Farbe, gegnerischer Zug, Original- und Alternativzug
 const X={t:'hang',fen:'7k/5p1p/6p1/1n6/8/8/5PPP/3R2K1 b - - 0 1',pre:'b5c3',best:'d1d4',mine:'h2h3',loss:5}
 const ok=(x,c)=>run(`!!chainCheck(${JSON.stringify(x)},${JSON.stringify(c)})`)
 assert.equal(ok(X,'w'),true)
 assert.equal(ok(X,null),false,'fehlende Farbe')
 assert.equal(ok(X,'b'),false,'falsche Farbe am Zug')
 assert.equal(ok({...X,pre:'b4b2'},'w'),false,'illegaler Gegnerzug')
 assert.equal(ok({...X,mine:'d1d4'},'w'),false,'Originalzug gleich Alternative')
 assert.equal(ok({...X,best:'d1d9'},'w'),false,'Alternative nicht legal')
 assert.equal(ok({...X,fen:'kaputt'},'w'),false)
 // Synthetische Partien: dieselbe Auswahl wie der Tagesplan
 const B=Date.now()
 run(`Date.now=()=>${B};CHAIN.busy=false;HJ.s.chain=undefined;HJ.s.rst=0;ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));ls.set('ot-today','');window.__SERVER=true`)
 run(`window.__G=(id,days,mot,extra)=>Object.assign({id,my_color:'w',played_at:Math.floor((${B}-days*864e5)/1000),summary:{src:'app',mot:Object.assign({mate:0,hang:0,mated:0,other:0},mot),ph:{o:[0,0,0,1],m:[0,0,0,1],e:[0,0,0,0]}}},extra||{})`)
 assert.equal(run(`(()=>{
  const g=__G(8,1,{}),i={t:'hang',game:1,apps:[]},e={done:true,last:{at:g.played_at-1}}
  g.summary.occ={hang:[2,0]}
  if(chainRecent(i,e,[g,g])!==T('proof.recent',{ok:0,n:2,g:1}))return false
  if(chainRecent(i,{...e,last:{at:g.played_at}},[g])||chainRecent(i,{...e,done:false},[g]))return false
  const late={done:true,last:{at:g.played_at-30*86400}}
  if(chainRetention(i,late,[g]))return false
  g.summary.occ.hang=[1,1]
  if(!chainRetention(i,late,[g])||chainRetention(i,e,[g]))return false
  if(chainRetention({...i,game:g.id},late,[g]))return false
  g.summary.occ.hang=[1,2]
  return !chainRecent(i,e,[g])
 })()`),true)
 // Ohne Analyse: keine Kette
 run(`window.__calls170=[];api=async u=>{__calls170.push(u);return __list170||[]};window.__list170=[];TV.data={games:[Object.assign(__G(1,3,{hang:1}),{summary:null})],tac:null}`)
 assert.equal(await run('chainSync()'),false);assert.equal(run('Object.keys(HJ.s.chain?.items||{}).length'),0);assert.equal(run('__calls170.length'),0)
 // Quelle (1), erneuter Import derselben Partie (5), fehlende Farbe (6)
 run(`TV.data={games:[__G(1,3,{hang:1}),__G(5,3,{hang:1}),Object.assign(__G(6,2,{hang:1}),{my_color:null})],tac:null}`)
 const L=[{...X,game:1,at:0},{...X,game:5,at:0},{...X,fen:'7k/5p1p/6p1/1n6/8/8/5PPP/2R3K1 b - - 0 1',mine:'h2h3',best:'c1c2',game:6,at:0}]
 run(`window.__list170=${JSON.stringify(L)}`)
 assert.equal(run('chainPick().motif'),'hang')
 assert.equal(await run('chainSync()'),true)
 assert.equal(run('__calls170[0]'),'/api/mistakes?type=hang&limit=60')
 assert.equal(run('Object.keys(HJ.s.chain.items).length'),1,'erneuter Import erzeugt keine zweite Kette')
 assert.equal(run('chainCur().color'),'w');assert.ok([1,5].includes(run('chainCur().game')))
 assert.equal(await run('chainSync()'),false,'eine offene Kette, kein weiterer Abruf')
 assert.equal(run('__calls170.length'),1)
 // Profil: nächste Übung mit Quelle; Profilbesuch erzeugt keinen Tagesplan
 run('tvRender()')
 // 1.76.0 (07): Mit konkreter Übung steht ihr nächster Schritt zuerst
 assert.deepEqual(all('#tvDevelopment .tvPart').map(e=>e.dataset.part),['gains','need'])
 assert.equal(q('#tvDevelopment [data-part=gains] .tvChain').dataset.next,'orig')
 assert.ok(q('[data-part=gains]').textContent.includes(run('chainTopic(chainCur())')))
 assert.ok(q('[data-part=gains]').textContent.includes(run("T('chain.app.after')")),'ohne Originalstellung keine Anwendungsaussage')
 assert.equal(run("ls.get('ot-today','')"),'')
 // Abbruch speichert nichts
 run("chainRun(chainNext(chainCur()))")
 assert.equal(run('STUDY.kind'),'chain');assert.equal(run('view'),'study')
 assert.equal(run('STUDY.g.fen().split(" ")[0]'),'7k/5p1p/6p1/8/8/2n5/5PPP/3R2K1')
 assert.equal(q('#otitle').textContent,run("T('open.title')"))
 assert.ok(!/ungedeckt|undefended/i.test(q('#olabel').textContent+q('#otext').textContent),'kein Motiv vor dem ersten Zug')
 run("goTab('trainer')")
 assert.equal(run('chainCur().orig'),undefined)
 // Originalstellung: eigener Partiezug ist der Fehler, dann der Analysezug
 run("chainRun('orig');openAnswer('h2h3')")
 assert.equal(q('#otext').textContent.trim().startsWith(run("T('open.bad.mine')")),true)
 assert.equal(run('STUDY.done'),false)
 run("openAnswer('a2a3')")
 run("openAnswer('h2h3')")
 assert.ok(q('#otext').textContent.includes(run('mentorCue(studyCoach().id)')))
 run("openAnswer('d1d4')")
 assert.equal(run('STUDY.done'),true)
 assert.ok(q('#otext').textContent.includes(run("T('open.good.best',{m:'d1 → d4'})")))
 assert.equal(run('JSON.stringify([chainCur().orig.first,chainCur().orig.solo])'),'["bad",false]')
 assert.equal(q('#prepb').textContent,run("T('chain.back')"))
 assert.equal(run('HJ.s.study?.mixed?.["c-orig"]'),undefined,'Kette getrennt von gemischten Aufgaben')
 run('studyNext()');assert.equal(run('view'),'coach')
 assert.equal(q('.tvChain').dataset.next,'cmp')
 assert.ok(q('.tvChainSteps li[data-step=orig]').textContent.includes(run("T('proof.corrected')")))
 assert.equal(run("chainCur().orig.help"),false)
 // Vergleichsstellung: neue Stellung derselben Fehlerart, eigene Farbe
 run("chainRun(chainNext(chainCur()))")
 assert.equal(run('STUDY.id'),'o-save-w');assert.notEqual(run('STUDY.g.fen()'),run("chainCheck(chainCur(),'w').fen()"))
 const good=JSON.parse(run("JSON.stringify(openSplit(STUDY.g,OPEN['o-save-w']).good)"))
 run(`openAnswer('${good[0]}')`)
 assert.equal(run('chainCur().cmp.solo'),true)
 assert.equal(run("HJ.s.study?.mixed?.['o-save-w']"),undefined)
 const due=run(`studyAddDay(hjToday(),2)`)
 assert.equal(run('chainCur().rep.due'),due)
 assert.equal(run('chainNext(chainCur())'),'wait')
 run('goTab("trainer")');assert.equal(q('.tvChain').dataset.next,'wait','Wiederholung erst ab dem Fälligkeitstag')
 assert.equal(q('#tvDevelopment .btn'),null,'Das Profil zeigt, Trainieren übt')
 assert.ok(q('.tvChainSteps li[data-step=rep]').textContent.includes(run(`T('chain.rep.due',{d:chainDay('${due}')})`)))
 // Wiederholung zwei Tage später (Kalendertage, lokal)
 run(`Date.now=()=>${B}+2*864e5`)
 assert.equal(run('chainNext(chainCur())'),'rep')
 run("chainRun('rep');openHelp();openAnswer('d1d4')")
 assert.equal(run('chainCur().rep.solo'),undefined,'mit Hilfe: noch keine Wiederholung ohne Hilfe')
 assert.equal(run('chainCur().rep.due'),run('studyAddDay(hjToday(),1)'))
 run(`Date.now=()=>${B}+3*864e5;chainRun('rep');openAnswer('d1d4')`)
 assert.equal(run('chainCur().rep.solo'),true)
 assert.equal(run('chainNext(chainCur())'),'game')
 // Der zusätzliche Nachweis braucht 48 Stunden und eine ungesehene Stellung.
 assert.equal(run("chainFresh(chainCur(),chainCur().cmp.t+48*3600000-1)"),null)
 const probe=run("chainFresh(chainCur())")
 assert.ok(probe&&probe!=='o-save-w')
 run("chainRun('transfer')")
 assert.equal(run('STUDY.id'),probe)
 assert.equal(run("STUDY.firstView"),true)
 run("openAnswer(openSplit(STUDY.g,OPEN[STUDY.id]).good[0])")
 assert.equal(run('chainCur().transfer.solo'),true)
 assert.equal(run('chainFresh(chainCur())'),null)
 assert.equal(run('chainNext(chainCur())'),'game')
 // Anwendung: nur weitere, analysierte Partien nach der Originalstellung
 // 1.71.0 (20): Anwendung zählt nach der selbstständigen Wiederholung (B+3 Tage).
 const T0=Math.floor(B/1000)+3*86400
 const later=[
  `Object.assign(__G(8,0,{}),{played_at:${T0}+86400,summary:{src:'app',acc:70,ph:{o:[0,0,0,1]}}})`,
  `Object.assign(__G(9,0,{}),{played_at:${T0}+129600,summary:Object.assign(__G(9,0,{}).summary,{occ:{hang:[0,0],mate:[1,1],mated:[0,0]}})})`,
  `Object.assign(__G(10,3,{hang:1}),{summary:Object.assign(__G(10,3,{hang:1}).summary,{occ:{hang:[1,1],mate:[0,0],mated:[0,0]}})})`,
  `Object.assign(__G(11,0,{}),{played_at:${T0}+216000})`,
  `Object.assign(__G(13,0,{}),{played_at:${T0}+230000,my_color:null,summary:Object.assign(__G(13,0,{}).summary,{occ:{hang:[1,1],mate:[0,0],mated:[0,0]}})})`]
 run(`TV.data={games:[__G(1,3,{hang:1}),${later.join(',')}],tac:null};chainApply();tvRender()`)
 assert.equal(run('chainCur().app'),undefined,'erneuter Import der Quellpartie und Partie ohne Farbe zählen nicht')
 assert.equal(run('JSON.stringify(chainCur().none)'),'[9]','keine Gelegenheit getrennt von Erfolg und Fehler')
 assert.deepEqual(JSON.parse(run('JSON.stringify(chainCur().raw)')).sort((a,b)=>a-b),[8,11],'ohne Analyse: keine Aussage')
 const app=q('.tvChainSteps li[data-step=app]').textContent
 assert.ok(app.includes(run("T('chain.app.none',{n:1})")),app)
 assert.ok(q('.tvChain').textContent.includes(run("T('chain.app.raw',{n:2})")))
 assert.ok(!/genutzt|verpasst/.test(app),'ohne Gelegenheit kein Erfolg und kein Fehler')
 run(`TV.data.games.push(Object.assign(__G(12,0,{}),{played_at:${T0}+259200,summary:Object.assign(__G(12,0,{}).summary,{occ:{hang:[2,1],mate:[0,0],mated:[0,0]}})}));chainApply();tvRender()`)
 assert.equal(run('JSON.stringify(chainCur().app)'),JSON.stringify({game:12,at:T0+259200,n:2,ok:1}))
 assert.equal(q('.tvChain').dataset.next,'game','eine teilweise Anwendung ist kein Abschluss')
 assert.ok(q('.tvChainSteps li[data-step=app]').textContent.includes(run(`T('chain.app.part',{d:chainDate(${T0}+259200),n:2,m:1})`)))
 run(`TV.data.games.push(Object.assign(__G(14,0,{}),{played_at:${T0}+300000,summary:{mot:{},occ:{hang:[1,1]}}}));chainApply();tvRender()`)
 assert.equal(q('.tvChain').dataset.next,'done')
 assert.ok(q('.tvChain').textContent.includes(run("T('proof.earned')")))
 assert.ok(q('.tvChain').textContent.includes(run("T('proof.total',{ok:2,n:3,g:2})")))
 // Abgeschlossene Kette: neue Kette nur aus einer anderen Fehlentscheidung
 run(`TV.data={games:[__G(1,3,{hang:1})],tac:null}`)
 assert.equal(await run('chainSync()'),false,'dieselbe Fehlentscheidung nicht doppelt');assert.equal(run('Object.keys(HJ.s.chain.items).length'),1)
 // Empfehlung aus denselben Daten wie der Tagesplan (tacticFocus)
 run(`TV.data={games:[__G(21,1,{mate:1}),__G(22,2,{mate:1}),__G(23,3,{hang:1})],tac:null}`)
 assert.equal(run('chainPick().motif'),run("ST_LEARNING.tacticFocus(tdEvents().items,Date.now(),TV.data.games,tvPuzzleRating(),0).motif"))
 assert.equal(run('chainPick().motif'),'mate')
 assert.equal(run("ls.get('ot-today','')"),'','Profil und Empfehlung schreiben keinen Plan')
 // Keine Hilfe aus Altdaten ableiten. Bei echter Hilfe hat sie Vorrang.
 assert.equal(run("chainOutcome({first:'bad',solo:false})"),run("T('proof.assisted')"))
 assert.equal(run("chainOutcome({corrected:true,help:true})"),run("T('chain.help')"))
 const pending={orig:{},cmp:{},rep:{solo:true,t:1000},again:{help:true,t:1500,due:'2026-01-03'},apps:[{game:2,at:2,n:2,ok:2},{game:3,at:3,n:1,ok:1}]}
 assert.equal(run(`chainNext(${JSON.stringify(pending)},'2026-01-02')`),'wait')
 assert.equal(run(`chainNext(${JSON.stringify(pending)},'2026-01-03')`),'again')
 assert.equal(run(`chainEvidence(${JSON.stringify(pending)}).done`),false)
 assert.ok(run('hjGameMemory()').includes(run('chainTopic(chainCur())')))
 const evidence=apps=>run(`chainNext({orig:{},cmp:{},rep:{solo:true,t:1000},apps:${JSON.stringify(apps)}})`)
 const game=(game,n,ok,at=game)=>({game,n,ok,at})
 assert.equal(evidence([game(2,5,1)]),'again')
 assert.equal(evidence([game(2,3,3)]),'game')
 assert.equal(evidence([game(2,1,1),game(3,1,1)]),'game')
 assert.equal(evidence([game(2,2,2),game(3,1,1,2),game(2,1,1,4)]),'game')
 assert.equal(evidence([game(2,2,1),game(3,1,1)]),'done')
 assert.equal(evidence([game(2,2,1),game(3,2,1)]),'again')
 assert.equal(evidence([game(2,2,2),game(3,1,0)]),'again')
 assert.equal(evidence([game(2,2,1),game(3,1,2)]),'game')
 // Eine Wartephase gibt den Platz frei. Fällige Übungen finden auch nach Neuladen zurück.
 run(`HJ.s.chain={cur:'old',items:{old:{...chainCur(),t:'mate',apps:[],app:null,game:55}}}
   __list170=[{...${JSON.stringify(X)},game:23}];CHAIN.busy=false`)
 await run('chainSync()')
 assert.equal(run('chainCur().t'),'hang')
 assert.equal(run('HJ.s.chain.waiting[0]'),'old')
 assert.ok(run("chainHistory().includes(T('chain.app.wait'))"))
 assert.equal(run("chainHistory().includes('<button')"),false)
 run("HJ.s.chain=JSON.parse(JSON.stringify(HJ.s.chain));HJ.s.chain.items.old.rep={due:hjToday()};chainSchedule(HJ.s.chain)")
 assert.equal(run('HJ.s.chain.cur'),'old')
 assert.equal(run('chainNext(chainCur())'),'rep')
 assert.equal(run('HJ.s.chain.waiting.length'),1)
 // Serverseitige Bereinigung der Gelegenheiten
 assert.match(require('child_process').execFileSync('php',[require('path').join(__dirname,'analyser_test.php')]).toString(),/PASS/)
 assert.match(require('child_process').execFileSync('php',[require('path').join(__dirname,'review_access.php')]).toString(),/PASS review access/)
 assert.match(require('child_process').execFileSync('php',[require('path').join(__dirname,'journey_alerts.php')]).toString(),/PASS journey alerts/)
 }finally{
  run(`Date.now=window.__now170;window.__SERVER=window.__srv170;api=window.__api170;TV.data=window.__tv170;delete OPEN['c-orig'];HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave()`)
  run(`ls.set('ot-today',${JSON.stringify(keep.today)});ls.set('ot-training-events',${JSON.stringify(keep.ev)});goTab('heute')`)
 }
}
async function checkProfile170(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)]
 const keep={hero:run('JSON.stringify(HJ.s)'),today:run("ls.get('ot-today','')"),ev:run("ls.get('ot-training-events','')"),tv:run('window.__tv170b=TV.data;1')}
 try{
 run(`ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));ls.set('ot-today','');HJ.s.rst=0;HJ.s.chain=undefined;HJ.s.study=undefined`)
 run(`window.__G=(id,days,mot)=>({id,my_color:'w',played_at:Math.floor((Date.now()-days*864e5)/1000),summary:{src:'app',mot:Object.assign({mate:0,hang:0,mated:0,other:0},mot),ph:{o:[0,0,0,1],m:[0,0,0,1],e:[0,0,0,0]}}})`)
 run("setView('coach')")
 const show=g=>{run(`TV.data={games:${g},tac:null};tvRender()`);return all('#tvDevelopment .tvPart').map(e=>e.dataset.part).join()}
 // Leeres Profil: feste Reihenfolge, fehlender Umfang erklärt, keine Aussage
 assert.equal(show('[]'),'need')
 assert.equal(q('#tvDevelopment').textContent.includes(run("T('prof.skills.none')")),true)
 assert.equal(q('.tvNeedWhy').textContent,run("devMissing(0)"))
 assert.ok(q('[data-part=need]').open,'Der erste Teil steht offen')
 assert.equal(q('#tvDevelopment .btn'),null,'Das Profil zeigt, Trainieren übt')
 assert.equal(q('[data-part=gains]'),null,'Leere Teile fehlen')
 assert.equal(q('.tvNeedClear'),null)
 // Stärken und Fortschritte stehen in der Karte „Verlauf“ und kehren danach zurück
 const pos=e=>e.compareDocumentPosition(q('#tvDevelopment'))
 assert.ok(pos(q('#prMine'))&w.Node.DOCUMENT_POSITION_FOLLOWING)
 run('prMine()');assert.equal(q('#meTrain'),null);q('#growWeek').click();assert.ok(q('#prCard #tvDevelopment'));run("$('prCard').__close()");assert.ok(q('#prStore #tvDevelopment'))
 assert.equal(q('[data-part=skills]'),null)
 assert.ok(!q('#tvDevelopment').textContent.includes(run("T('prof.solid')")))
 run("HJ.s.study={clean:{take:'2026-03-02',takeB:'2026-03-02',takeC:'2026-03-02'}};tvRender()")
 assert.ok(q('[data-part=skills]')&&!q('#tvDevelopment').textContent.includes(run("T('prof.solid')")))
 run("HJ.s.study.clean.takeC='2026-03-03';tvRender()")
 assert.ok(q('#tvDevelopment').textContent.includes(run("T('prof.solid')")))
 run("HJ.s.study={practised:{hold:'2026-03-06'}};tvRender()")
 assert.equal(q('[data-part=gains] h3').textContent,run("T('prof.practisedTitle')"))
 assert.equal(q('[data-part=skills]'),null)
 // Kleine Stichprobe
 show('[__G(1,1,{mate:1})]');assert.equal(q('.tvNeedWhy').textContent,run("devMissing(1)"))
 // Ausreichende Daten ohne Muster: Aussage mit Zeitraum
 show('[__G(1,1,{}),__G(2,2,{}),__G(3,3,{})]')
 assert.equal(q('.tvNeedWhy'),null);assert.ok(q('.tvNeedClear').textContent.includes(run('devObs().range')))
 // Ausreichende Daten mit Muster: Stichprobe und Zeitraum
 show('[__G(1,1,{mate:1}),__G(2,2,{mate:1}),__G(3,3,{})]')
 assert.match(q('[data-part=need] .tvFrom').textContent,/In 2 von 3 /);assert.ok(q('[data-part=need] .tvFrom small').textContent.length>3)
 // Belegte Fähigkeit: Nachweis, Stichprobe, Zeitraum
 run("HJ.s.study={clean:{take:'2026-03-02',takeB:'2026-03-05'},practised:{hold:'2026-03-06'}};tvRender()")
 assert.deepEqual(all('#tvDevelopment .tvPart>summary, [data-part=gains] h3').map(e=>e.textContent.trim()),[run("T('profile.skillsNav')"),run("T('profile.gains')"),run("T('prof.practisedTitle')"),run("T('profile.need')")])
 assert.equal(q('[data-part=skills] .tvSkillList li').dataset.goal,'take')
 assert.equal(q('[data-part=skills] [data-goal=hold]'),null)
 assert.equal(all('.tvSteps li').length,1)
 assert.ok(q('.tvSteps').textContent.includes(run("chainDay('2026-03-02')")))
 assert.equal(run("tvResults([{id:1,my_color:'w',result:'1-0',played_at:1},{id:1,my_color:'w',result:'1-0',played_at:1},{id:2,my_color:'b',result:'*',played_at:1}]).includes(T('profile.results',{w:1,d:0,l:0}))"),true)
 const li=all('.tvSkillList li')
 assert.deepEqual(li.map(e=>e.dataset.goal),['take','hold'])
 assert.ok(li[0].textContent.includes(run("T('prof.proof',{n:2,a:chainDay('2026-03-02'),b:chainDay('2026-03-05')})")))
 assert.ok(li[1].textContent.includes(run("T('prof.practised',{d:chainDay('2026-03-06')})")))
 // Abweichender Plan: kein Verweis; abgeschlossener Plan: Beobachtung ohne Verweis
 run(`window.__r=ST_LEARNING.tacticFocus([],Date.now(),TV.data.games,tvPuzzleRating(),0)`)
 const plan=done=>JSON.stringify({v:2,d:run('hjToday()'),coach:run('tdMentor().id'),tasks:[{id:'tac',action:'tac',theme:run('__r.theme'),practice:run('__r'),target:5,solved:done?5:0,done}],base:{games:0},seq:0,started:Date.now()})
 run(`ls.set('ot-today',${JSON.stringify(plan(false))});tvRender()`);assert.ok(q('#devPlan'))
 const fin=plan(true);run(`ls.set('ot-today',${JSON.stringify(fin)});tvRender()`)
 assert.equal(q('#devPlan'),null,'erledigter Plan: kein Verweis');assert.match(q('[data-part=need]').textContent,/In 2 von 3 /)
 assert.equal(run("ls.get('ot-today','')"),fin,'Profilbesuch ändert den Plan nicht')
 const other=JSON.parse(plan(false));other.tasks[0].theme='fork';other.tasks[0].practice.motif='hang'
 run(`ls.set('ot-today',${JSON.stringify(JSON.stringify(other))});tvRender()`);assert.equal(q('#devPlan'),null,'abweichender Plan: kein Verweis')
 }finally{
  run(`TV.data=window.__tv170b;HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave();ls.set('ot-today',${JSON.stringify(keep.today)});ls.set('ot-training-events',${JSON.stringify(keep.ev)});goTab('heute')`)
 }
}
function checkChapters170(w){
 const run=s=>w.eval(s)
 const keep=run('JSON.stringify(HJ.s)')
 try{
 const tile=()=>{const d=w.document.createElement('div');d.innerHTML=run("hjChapterSkills(HCH.find(c=>c.id==='festung'))");return d}
 const sk=(d,k)=>(d.querySelector(`[data-skill=${k}]`)||{}).textContent||''
 run("for(const k of ['fes1','fes2']){delete HJ.s.done[k];delete HJ.s.skip[k]}HJ.s.proofs=HJ.s.proofs||{};delete HJ.s.proofs.fes1;HJ.s.stepHelp={}")
 // Nur freigeschaltet: kein Nachweis
 assert.equal(tile().querySelector('.jrSkills'),null)
 // Ohne Hilfe
 run("HJ.s.done.fes1=HJ.s.done.fes2=Date.now();HJ.s.proofs.fes1=[{id:'kpk',theme:null,help:false}];HJ.s.stepHelp={fes2:false}")
 let d=tile()
 assert.ok(sk(d,'solo').includes(run("trRaw('Bauer durchbringen')")));assert.ok(sk(d,'solo').includes('Mira'))
 assert.equal(sk(d,'practised'),'');assert.equal(sk(d,'legacy'),'')
 // Mit Hilfe: getrennt als geübt
 run("HJ.s.proofs.fes1=[{id:'kpk',theme:null,help:true}]");d=tile()
 assert.ok(sk(d,'practised').includes(run("trRaw('Bauer durchbringen')")));assert.ok(sk(d,'solo').includes('Mira'));assert.ok(!sk(d,'solo').includes(run("trRaw('Bauer durchbringen')")))
 // Alter Spielstand ohne Einzelnachweis
 run("HJ.s.proofs.fes1=[{id:'kpk',theme:null}];HJ.s.stepHelp={}");d=tile()
 assert.equal(sk(d,'solo'),'');assert.equal(sk(d,'practised'),'');assert.equal(sk(d,'legacy'),'');assert.ok(d.querySelector('[data-memory-name]')?.textContent.includes('Mira'))
 assert.ok(run("hjChapterSkills(HCH.find(c=>c.id==='festung'),true)"))
 // Übersprungen belegt nichts
 run("HJ.s.skip.fes1=1;HJ.s.stepHelp={fes2:true}");d=tile()
 assert.ok(!d.textContent.includes(run("trRaw('Bauer durchbringen')")));assert.ok(sk(d,'practised').includes('Mira'))
 // Nachweis mit Hilfe-Kennzeichen; ohne Angabe bleibt das alte Format
 assert.equal(run("JSON.stringify(ST_LEARNING.missionHits({eg:'kpk',n:1},[],{id:'kpk',help:true}))"),'[{"id":"kpk","theme":null,"help":true}]')
 assert.equal(run("JSON.stringify(ST_LEARNING.missionHits({eg:'kpk',n:1},[],{id:'kpk'}))"),'[{"id":"kpk","theme":null}]')
 run("HJ.s.done.bru1=HJ.s.done.bru2=1;delete HJ.s.skip.bru1;delete HJ.s.skip.bru2;HJ.s.proofs.bru1=[{theme:'defensiveMove',help:false},{theme:'hangingPiece',help:true}];HJ.s.stepHelp.bru2=true")
 const bridge=w.document.createElement('div')
 bridge.innerHTML=run("hjChapterSkills(HCH.find(c=>c.id==='bruecke'))")
 assert.equal(sk(bridge,'solo').includes(run("T('recap.defensiveMove')")),true)
 assert.ok(!sk(bridge,'solo').includes(run("T('recap.hangingPiece')")))
 assert.ok(sk(bridge,'practised').includes(run("T('recap.hangingPiece')")))
 assert.ok(sk(bridge,'practised').includes('Ben'))
 // Die Nachweise stehen auf der Seite des Kapitels, ohne Medaillenleiste
 const qs=x=>w.document.querySelector(x)
 run("HJ.diary=false;HJ.open='bruecke';goTab('held');hjRender()")
 assert.ok(qs('#hview .jrSkills')?.textContent.includes('Ben'))
 assert.equal(w.document.querySelectorAll('#hview .jrSkills .hjstars,#hview .jrSkills svg').length,0)
 run("HJ.open=null;hjRender()");assert.equal(w.document.querySelectorAll('#jrSide').length,1)
 }finally{run(`HJ.s=JSON.parse(${JSON.stringify(keep)});hjSave();goTab('heute')`)}
}
function checkTodayTrain170(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const keep=run("ls.get('ot-today','')")
 try{
 const setPlan=tasks=>run(`ls.set('ot-today',JSON.stringify({v:2,d:hjToday(),coach:tdMentor().id,tasks:${JSON.stringify(tasks)},base:tdCnt(),seq:tdEvents().seq,started:Date.now()}))`)
 const tac=(solved,done)=>({id:'tac',ic:'tac',action:'tac',theme:'fork',target:5,solved,min:5,t:'Taktik',s:'',done}),end=done=>({id:'end',ic:'end',action:'end',eg:'kq',min:5,t:'Endspiel',s:'',done})
 const look=()=>{run("goTab('spielen');goTab('heute')");const h={named:run('tdFocusInfo(tdPlan().tasks.find(x=>!x.done)).named'),say:q('.tdsay p').textContent,next:q('#tdnext').textContent,dur:(q('#tddur')||{}).textContent||'',greet:!!q('.tdhi')}
  return{h}}
 for(let [tasks,next,m] of [[[tac(0),end()],'Taktik',10],[[tac(5,true),end()],'Endspiel',5]]){
  setPlan(tasks);const {h}=look(),want=run(`T('today.duration',{m:tdMinsLeft(tdPlan().tasks.filter(x=>!x.done))})`)
  assert.ok(m>0)
  next=run("tdPlan().tasks.find(x=>!x.done).t");assert.equal(run("tdPlan().tasks.find(x=>!x.done).id"),tasks.find(x=>!x.done).id)
  assert.equal(h.next,next);assert.ok(h.say.includes(run('tdFocus(tdPlan().tasks.find(x=>!x.done))')))
  // 1.71.0 (23): Gesamtrestzeit an der Gruppe, Einzelzeit an der nächsten Übung
  assert.equal(h.dur,want);assert.notEqual(run('tdTaskMin(tdPlan().tasks.find(x=>!x.done))'),want)
  assert.equal(h.greet,true)
 }
 setPlan([{id:'study',action:'study',set:'due',min:3}])
 const fallback=look()
 assert.ok(fallback.h.next)
 // Planabschluss: keine nächste Aufgabe, keine Restzeit
 setPlan([tac(5,true),end(true)]);run("goTab('spielen');goTab('heute')");assert.equal(q('#tdRow-train,#tddur'),null,'Das fertige Training verschwindet')
 // Der Knopf nennt die nächste Karte. Ohne Karten ist alles erledigt.
 const karte=run('TDL.karte&&[TDL.karte.t,TDL.karte.acts[0].t]');if(karte)assert.deepEqual([q('#tdnext').textContent,q('#tdLos').textContent],[...karte]);else assert.equal(q('#tdLos'),null)
 // Ohne Vorgeschichte neutral: kein „gestern“
 assert.equal(run("tdReason({action:'study',set:'later'})"),'')
 }finally{run(`ls.set('ot-today',${JSON.stringify(keep)});goTab('heute')`)}
}
async function checkOpen169(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),txt=s=>(q(s)||{}).textContent||''
 const A=()=>q('#prepa').click(),B=()=>q('#prepb').click(),tap=sq=>run(`tap('${sq}')`)
 const key=sq=>{const b=q('#board');b.__kbSq=sq;b.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}
 const keep={hero:run("JSON.stringify(HJ.s)"),coach:run("trainingCoach?trainingCoach.id:''")}
 const HELP=run("trRaw('Gelöst – mit Hilfe.')"),CLEAN=run("T('learn.clean')")
 const load=id=>run(`HJ.s.study=HJ.s.study||{};STUDY={kind:'open',base:['${id}'],ids:['${id}'],extra:[],res:[],phase:'base',i:0};setView('study')`)
 const split=id=>JSON.parse(run(`JSON.stringify(openSplit(openBoard('${id}'),OPEN['${id}']))`))
 try{
 // Alle Aufgaben: legale Stellung, mindestens ein guter Zug, beide Farben, Spiegel stimmt
 // 1.72.0: 14 gespiegelte Grundaufgaben plus eigenständige Stellungen (Bericht: tests/open-report.cjs)
 const ids=JSON.parse(run('JSON.stringify(Object.keys(OPEN))')),base=ids.filter(id=>/-(w|b)$/.test(id))
 assert.equal(base.length,14);assert.equal(ids.length,14+run('OPEN_MORE.length'));assert.ok(run('OPEN_MORE.length')>=63)
 assert.equal(new Set(JSON.parse(run('JSON.stringify(OPEN_THEMES)'))).size,7,'sieben verschiedene Themen')
 for(const id of base){
  const g=run(`openBoard('${id}').turn()`);assert.equal(g,id.endsWith('-w')?'w':'b',id)
  assert.ok(!run(`openBoard('${id}').in_check()`),id)
  const sp=split(id),tw=id.replace(/-(w|b)$/,m=>m==='-w'?'-b':'-w'),so=split(tw)
  assert.ok(sp.good.length,id);assert.deepEqual(sp.good.map(u=>run(`openMirrorUci('${u}')`)).sort(),so.good.slice().sort(),id+' Spiegel')
 }
 assert.equal(run("openMirrorFen(openMirrorFen(START_FEN))"),run('START_FEN'))
 // Mehrere gute Züge und verlockender Fehlzug, in beiden Farben
 for(const side of ['w','b']){
  assert.deepEqual(split('o-mate-'+side).good.length,2,'zwei Matts '+side)
  const d=split('o-defend-'+side);assert.ok(d.good.length>=6);assert.equal(d.bad[0],side==='w'?'a1a6':'a8a3','verlockender Schlag zuerst '+side)
 }
 // Vor dem ersten Zug kein Lösungshinweis: Titel, Frage, zugängliche Namen, Markierung
 for(const id of ids){
  load(id)
  const names=[...w.document.querySelectorAll('#ocard [aria-label],#board [aria-label],#board')].map(e=>(e.getAttribute('aria-label')||'')).join(' ')+' '+txt('#ocard')
  for(const th of ['matt','Matt','Material','Tausch','retten','entwickel','König in Sicherheit','Drohung'])assert.ok(!names.includes(th),id+': '+th)
  assert.equal(txt('#olabel'),'Du bist am Zug. Was würdest du spielen?');assert.equal(txt('#otitle'),'Du bist am Zug');assert.equal(run('hintSq'),null)
  assert.ok(!q('#otext .thinkQ'),'keine Trainerfrage vorab')
 }
 // Gleichwertige Alternative: kein Fehler
 load('o-mate-w');tap('e1');tap('e8');assert.equal(txt('#olabel'),CLEAN);assert.equal(run("HJ.s.study.mixed['o-mate-w'].first"),'good')
 load('o-mate-b');key('d8');key('d1');assert.equal(txt('#olabel'),CLEAN,'Tastatur wie Touch')
 // Verlockender Fehlzug: Wirkung erklären, legale Gegenantwort am Hauptbrett, neuer Versuch
 load('o-defend-w');const f0=run('STUDY.g.fen()');tap('a1');tap('a6')
 assert.equal(txt('#otext').split(run("T('err.follow')"))[0],run("T('open.bad.mate',{m:'d8 → d1'})"));assert.equal(run('STUDY.g.fen()'),f0)
 q('#otext .studyFollow').click();assert.ok(run('STUDY.g.in_checkmate()'));assert.equal(txt('#otitle'),run("T('follow.title')"));assert.equal(txt('#olabel'),run("T('open.good.mate',{m:'d8 → d1'})"));B();assert.equal(run('STUDY.g.fen()'),f0)
 tap('h2');tap('h3');assert.equal(txt('#olabel'),run("T('proof.corrected')"),'späterer Erfolg nach Fehlentscheidung ohne Tipp')
 assert.deepEqual(JSON.parse(run("JSON.stringify(HJ.s.study.mixed['o-defend-w'])")),{first:'bad',day:run('hjToday()'),help:false,solved:run('hjToday()'),last:run('hjToday()'),attempts:1,streak:0,due:run('studyAddDay(hjToday(),2)')},'erste Entscheidung, Hilfe und Erfolg getrennt')
 // 1.71.0 (22): Ohne belegte Widerlegung keine beliebige Gegenantwort
 assert.equal(q('#otext .studyFollow'),null,'keine beliebige legale Antwort als Gegenantwort');B()
 // Unklare Bewertung: Erklärung ohne Fehlwertung
 load('o-develop-w');tap('a2');tap('a3');assert.equal(txt('#otext'),run("T('open.unclear')"));assert.ok(run('!STUDY.wrong&&!STUDY.help'))
 tap('b1');tap('c3');assert.equal(txt('#olabel'),CLEAN,'unklarer Zug ist kein Fehler');assert.equal(run("HJ.s.study.mixed['o-develop-w'].first"),'unclear')
 load('o-castle-b');tap('e8');tap('g8');assert.equal(txt('#olabel'),CLEAN)
 load('o-win-b');{const sp=split('o-win-b');tap(sp.good[0].slice(0,2));tap(sp.good[0].slice(2,4));assert.equal(txt('#olabel'),CLEAN)}

 // 14 · Gleiche Stellung, fünf Mentoren: Frage und Hilfe verschieden, Bewertung identisch
 const seen={},goods=new Set()
 for(const id of ['gustav','erna','theo','fridolin','irina']){
  load('o-save-w');run(`trainingCoach=COACHES.find(c=>c.id==='${id}');draw()`)
  assert.equal(txt('#otext'),'','Hilfe erst auf Wunsch');A()
  seen[id]=txt('#otext');assert.ok(run('STUDY.help'))
  goods.add(JSON.stringify(split('o-save-w').good))
  assert.ok(!q('#prepa:not(.hide)'),'eine Hilfe je Aufgabe')
 }
 assert.equal(new Set(Object.values(seen)).size,5,JSON.stringify(seen));assert.equal(goods.size,1)
 assert.equal(seen.gustav,'Was hat d7 → d5 verändert?')
 assert.ok(seen.erna.startsWith('Schau zu: '));assert.ok(seen.theo.startsWith('Vergleiche '));assert.ok(seen.fridolin.includes(' Sie '));assert.equal(seen.irina,run("T('help.irina')"))
 load('o-mate-w');run("trainingCoach=COACHES.find(c=>c.id==='erna')");A();assert.ok(['d1','e1'].includes(run('hintSq')),'Erna führt vor');tap(run('hintSq'));tap(run('hintSq')==='d1'?'d8':'e8');assert.equal(txt('#olabel'),HELP)
 // Gustav ohne bekannten letzten Zug: allgemeine Frage, keine erfundene Veränderung
 load('o-mate-w');run("trainingCoach=COACHES.find(c=>c.id==='gustav')");A();assert.ok(!txt('#otext').includes('verändert'))
 // Persönlicher Trainer, Planmentor und Prüfer bleiben getrennt
 run("trainingCoach=null");assert.equal(run("studyCoach().id"),run("coach().id"))
 run("trainingCoach=COACHES.find(c=>c.id==='irina')");assert.equal(run("studyCoach().id"),'irina')
 run("STUDY.kind='fridolin'");assert.equal(run("studyCoach().id"),run("exDef('fridolin').by"),'Prüfer')
 // Runde: drei gemischte Aufgaben, Farben im Wechsel, ein Trainingsschritt
 run("HJ.s.study={intro:'2026-01-01'};studyStart('open')")
 const r=JSON.parse(run('JSON.stringify(STUDY.ids)'));assert.equal(r.length,3);assert.equal(new Set(r.map(x=>run(`OPEN['${x}'].theme`))).size,3,'drei verschiedene Themen')
 const turn=x=>run(`openBoard('${x}').turn()`)
 assert.deepEqual(r.map(turn),['w','b','w'])
 run("studyStart('open')");const r2=JSON.parse(run('JSON.stringify(STUDY.ids)'));assert.deepEqual(r2.map(turn),['b','w','b'])
 assert.ok(!r2.some(x=>r.includes(x)),'keine unmittelbare Wiederholung')
 }finally{
  run(keep.coach?`trainingCoach=COACHES.find(c=>c.id==='${keep.coach}')`:'trainingCoach=null')
  run(`HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave();goTab('heute')`)
 }
}
// Paket A (1.68.0): neue Entscheidungsstufen und Wiederholung nach Lernbedarf.
async function checkRepeat168(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),txt=s=>(q(s)||{}).textContent||''
 const choice=()=>run("!STUDY.done&&!STUDY.follow&&['take','hold'].includes(STUDY.goal)"),
 A=()=>choice()?run("STUDY.goal==='hold'?studyAnswer(STUDY.g.moves({verbose:true}).map(m=>m.from+m.to).find(studyOk)):studyAnswer('pass')"):q('#prepa').click(),
 B=()=>choice()?run("studyAnswer(STUDY.move)"):q('#prepb').click(),tap=sq=>run(`tap('${sq}')`)
 const label=()=>txt('#olabel'),HELP=run("trRaw('Gelöst – mit Hilfe.')"),CLEAN=run("T('learn.clean')")
 const keep={hero:run("JSON.stringify(HJ.s)"),today:run("ls.get('ot-today','')"),ev:run("ls.get('ot-training-events','')"),now:'__now168'}
 run("window.__now168=Date.now")
 try{
 // 06 · Jede Aufgabe: legale Stellung, Zugrecht, Stufe, Alternativen, typischer Fehler, Antwort, Erklärung
 const ids=JSON.parse(run("JSON.stringify(Object.values(STUDY_TIERS).flat(2))"))
 assert.equal(ids.length,30,'24 Grundstellungen und 6 neue')
 for(const id of ids){
  const i=JSON.parse(run(`JSON.stringify(studyInfo('${id}'))`))
  assert.ok(i.valid,id);assert.equal(i.side,run(`new Chess(STUDY_BANK['${id}'][0]+' - - 0 1').turn()`),id)
  assert.ok(i.lvl>=1&&i.lvl<=5,id);assert.ok(i.alts.length,id);assert.ok(i.wrong,id+' ohne typische Fehlentscheidung')
  assert.ok(run(`T('${i.why}')!=='${i.why}'`),id+' ohne Erklärung')
  if(i.goal!=='mate')assert.ok(i.reply&&run(`(()=>{const g=new Chess(STUDY_BANK['${id}'][0]+' - - 0 1');return!!mvUci(g,'${i.move}')&&!!mvUci(g,'${i.reply}')})()`),id+' Antwort')
  run(`STUDY={kind:'free',base:['${id}'],ids:['${id}'],extra:[],res:[],phase:'base',i:0};studyLoad()`)
  if(i.wrong!=='pass'||i.goal!=='hold')assert.ok(!run(`studyOk('${i.wrong}')`),id+' Fehlentscheidung wird nicht akzeptiert')
  for(const u of i.alts)assert.ok(run(`studyOk('${u}')`),id+' Alternative '+u)
 }
 for(const g of ['take','hold','mate'])for(const side of ['w','b'])assert.ok(run(`STUDY_TIERS.${g}[1].some(id=>STUDY_BANK[id][0].endsWith(' ${side}'))`),g+side+' Aufgabe mit Ablenkung')
 assert.ok(run("Object.values(STUDY_TIERS).every(t=>t[0].every(id=>!STUDY_META[id]))"),'alte IDs unverändert')
 // Günstiger Tausch trotz Deckung wird akzeptiert
 run("HJ.s.study={intro:'2026-01-01'};HJ.s.guidance={};studyStart('review',null,'tradeW')")
 assert.equal(label(),run("T('learn.ask.trade')"));assert.equal(txt('#prepb'),run("T('learn.showsol')"))
 A();assert.equal(txt('#otext').split(/[.?]/)[0]+'?',run("T('why.count')"))
 A();assert.ok(txt('#otext').startsWith(run("T('why.trade',{d:'b7'})")))
 q('#otext .studyFollow').click();assert.equal(run("STUDY.g.get('a6').color"),'b');B()
 tap('a1');tap('a3');assert.equal(txt('#otext'),run("T('learn.decide.q')"),'neutraler Zug')
 B();assert.equal(label(),HELP);assert.ok(txt('#otext').includes(run("T('learn.trade')")))
 run("studyStart('review',null,'tradeB')");B();assert.equal(label(),CLEAN)
 // Scheinbar freie Figur, aber Matt nach dem Schlag
 run("studyStart('review',null,'tabooW')");assert.equal(txt('#prepb'),run("T('learn.showsol')"))
 B();assert.equal(txt('#otext').split('\n')[0].replace(run("T('err.follow')"),''),run("T('think.q5')"))
 B();assert.ok(txt('#otext').startsWith(run("T('why.mate',{m:'d8 → d1'})")),txt('#otext'))
 q('#otext .studyFollow').click();assert.ok(run('STUDY.g.in_checkmate()'),'Folge legal bis zum Matt');B()
 A();assert.equal(label(),HELP);assert.ok(txt('#otext').includes(run("T('learn.taboo')")))
 run("studyStart('review',null,'tabooB')");A();assert.equal(label(),CLEAN)
 // Freie Figur lenkt vom Matt ab
 run("studyStart('review',null,'mateXW')");tap('d1');tap('a1');assert.ok(run('STUDY.help&&!STUDY.done'))
 tap('d1');tap('d8');assert.equal(label(),HELP)
 // Vorführung zählt erst nach eigener Ausführung, dann als unterstützt
 run("HJ.s.study={intro:'2026-01-01',sched:{}};studyStart('review',null,'mateXB')");A();B()
 assert.ok(run('STUDY.shown'));assert.equal(run("HJ.s.study.sched.mate"),undefined)
 B();tap('d8');tap('d1');assert.equal(label(),HELP);assert.equal(run("HJ.s.study.sched.mate.last"),'help')

 // 11 · Datumsrechnung lokal: Monatswechsel, Jahreswechsel, Zeitumstellung
 for(const [a,n,b] of [['2026-03-28',1,'2026-03-29'],['2026-03-29',1,'2026-03-30'],['2026-10-24',1,'2026-10-25'],['2026-10-25',1,'2026-10-26'],['2026-01-31',1,'2026-02-01'],['2026-12-31',1,'2027-01-01'],['2026-03-20',15,'2026-04-04']])
  assert.equal(run(`studyAddDay('${a}',${n})`),b)
 const at=(d,h=12,mi=0)=>run(`Date.now=()=>new Date(2026,2,${19+d},${h},${mi}).getTime();hjToday()`)
 assert.equal(at(11,0,30),'2026-03-30','00:30 nach der Umstellung');assert.equal(at(10,23,30),'2026-03-29')
 // 30 Tage mit kontrollierter Uhr. Tag 1 = 20. März 2026 (Umstellung am 29., Monatswechsel am 1. April).
 const plan=()=>{const P=JSON.parse(run("JSON.stringify(tdPlan().P)"));return P.tasks}
 run("HJ.s.study={};HJ.s.guidance={};HJ.s.day={d:'',n:0};ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));ls.set('ot-today','')")
 const S=g=>JSON.parse(run(`JSON.stringify(HJ.s.study.sched?.${g}||null)`))
 const solve=(how={})=>{
  for(let i=0;i<3;i++){
   if(i)run('studyNext()')
   const g=run('STUDY.goal'),mode=how[g]||'clean',good=run("STUDY.goal==='hold'?'pass':STUDY.move")
   if(mode==='error')run("studyAnswer(STUDY.goal==='hold'?STUDY.move:STUDY.goal==='take'?'pass':STUDY.plan&&STUDY.g.moves({verbose:true}).map(m=>m.from+m.to).find(u=>!studyOk(u)))")
   if(mode==='tip')run("STUDY.plan.tips.length?studyTip():studyAnswer(STUDY.goal==='hold'?STUDY.move:'pass')")
   if(mode==='twice')run(`studyAnswer('${good}');studyAnswer('${good}')`);else run(`studyAnswer('${good}')`)
   assert.ok(run('STUDY.done'),g+' '+mode)
  }
 }
 const day=d=>{at(d);return run('hjToday()')}
 const D=d=>run(`studyAddDay('2026-03-20',${d-1})`)
 day(1);assert.equal(run('studySet()'),'intro')
 run("studyStart(studySet())");solve()
 for(const g of ['take','hold','mate'])assert.deepEqual([S(g).next,S(g).step,S(g).last],[D(2),1,'clean'])
 assert.equal(run('HJ.s.day.n'),1)
 run("studyStart('intro')");solve({take:'error'});assert.equal(S('take').next,D(2),'Neustart am selben Tag bucht nicht doppelt');assert.equal(run('HJ.s.day.n'),1)
 day(2);assert.equal(run('studySet()'),'due');assert.ok(plan().some(t=>t.id==='study'&&t.set==='due'));assert.ok(plan().length<=3)
 const p2=run("ls.get('ot-today','')")
 run("studyStart(studySet())");assert.equal(run('STUDY.ids.length'),3);solve()
 assert.deepEqual([S('take').next,S('take').step],[D(4),2]);assert.equal(run("ls.get('ot-today','')").length>0,true)
 assert.equal(JSON.parse(run("ls.get('ot-today','')")).tasks.length,JSON.parse(p2).tasks.length,'Tagesplan bleibt stabil')
 day(3);assert.equal(run('studySet()'),'free');assert.ok(!plan().some(t=>t.id==='study'),'nichts fällig: kein Planpunkt')
 run("studyStart(studySet())");solve({mate:'twice'});assert.equal(S('mate').next,D(4),'freiwillige Runde verschiebt nichts')
 day(4);run("studyStart(studySet())");solve()
 for(const g of ['take','hold','mate'])assert.deepEqual([S(g).next,S(g).step,S(g).lvl],[D(8),3,1],g)
 day(5);run("studyStart(studySet())");assert.ok(run("STUDY.ids.every(id=>studyLevel(id)>=3)"),'höhere Stufe nach drei richtigen Terminen');solve()
 assert.ok(run("['take','hold','mate'].every(g=>thinkState(g).off)"),'fünf verschiedene selbstständige Lösungen')
 day(6);run("studyStart(studySet())");solve({take:'error'})
 assert.deepEqual([S('take').next,S('take').step,S('take').last],[D(7),0,'help'],'Fehler: am Folgetag wieder')
 assert.equal(S('hold').next,D(8))
 day(7);assert.deepEqual(JSON.parse(run('JSON.stringify(studyDue())')),['take']);run("studyStart(studySet())");solve()
 assert.deepEqual([S('take').next,S('take').step],[D(8),1])
 day(8);run("studyStart(studySet())");solve({hold:'error'})
 assert.deepEqual([S('hold').next,S('hold').step,S('hold').last],[D(9),0,'help']);assert.equal(S('mate').next,D(15))
 assert.ok(run("thinkState('hold').off"),'ein Fehler allein holt die Frage nicht zurück')
 run("studyStart('review',null,'holdC');studyAnswer(STUDY.move);studyAnswer('pass')")
 assert.ok(!run("thinkState('hold').off"),'zwei Fehler in drei Aufgaben')
 run("studyStart('review',null,'mateC');studyTip();studyAnswer(STUDY.move)")
 assert.ok(!run("thinkState('mate').off"),'Hilfe holt die Denkfrage zurück');assert.equal(S('mate').next,D(15),'zweite Runde am selben Tag bucht nicht')
 // Tage 9–12 ausgelassen, Tag 13 ist der 1. April
 day(13);assert.equal(run('hjToday()'),'2026-04-01');assert.deepEqual(JSON.parse(run('JSON.stringify(studyDue())')),['hold','take'])
 run("studyStart(studySet())");solve()
 assert.deepEqual([S('hold').next,S('take').next],[D(14),D(17)],'Abstand ab dem tatsächlichen Übungstag')
 day(15);run("studyStart(studySet())");solve();assert.deepEqual([S('mate').next,S('mate').step],[D(30),5])
 for(let d=16;d<=29;d++){day(d);if(run('studyDue().length')){run("studyStart(studySet())");solve()}}
 day(30);assert.ok(run("studyDue().includes('mate')"));run("studyStart(studySet())");solve()
 assert.deepEqual([S('mate').next,S('mate').step],[D(45),5])
 day(31);run("HJ.s.study.unit={}")
 // Altstand ohne Termine: heute fällig, keine rückwirkenden Nachweise
 run("HJ.s.study={intro:'2026-01-01',later:'2026-01-02',clean:{take:'2026-01-01'}}")
 assert.equal(run('studySet()'),'due');assert.deepEqual(JSON.parse(run('JSON.stringify(studyDue())')),['take','hold','mate'])
 assert.ok(run("!HJ.s.study.transfer&&!HJ.s.study.repeated&&Object.keys(HJ.s.study.clean).join()==='take'"))
 assert.ok(run("Object.values(HJ.s.study.sched).every(e=>e.step===0&&e.lvl===0&&e.last===null)"))
 }finally{
  run("Date.now=window.__now168")
  run(`HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave();ls.set('ot-today',${JSON.stringify(keep.today)});ls.set('ot-training-events',${JSON.stringify(keep.ev)})`)
  run("goTab('heute')")
 }
}
// Paket A (1.62.0): Rückmeldung je Stellung, Tipp und Lösung getrennt, neutrale Züge, Zählregel, feste Rundenlänge.
async function checkStudyA(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),txt=s=>(q(s)||{}).textContent||''
 const keep={hero:run("JSON.stringify(HJ.s)"),today:run("ls.get('ot-today','')"),ev:run("ls.get('ot-training-events','')"),sp:run("ls.get('ot-spsave','')"),coach:run("ls.get('ot-coach','')")}
 const tap=sq=>run(`tap('${sq}')`)
 const key=sq=>{const b=q('#board');b.__kbSq=sq;b.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}
 const choice=()=>run("!STUDY.done&&!STUDY.follow&&['take','hold'].includes(STUDY.goal)"),
 A=()=>choice()?run("STUDY.goal==='hold'?studyAnswer(STUDY.g.moves({verbose:true}).map(m=>m.from+m.to).find(studyOk)):studyAnswer('pass')"):q('#prepa').click(),
 B=()=>choice()?run("studyAnswer(STUDY.move)"):q('#prepb').click()
 const vis=id=>!q('#'+id).classList.contains('hide')
 const label=()=>txt('#olabel'),HELP=run("trRaw('Gelöst – mit Hilfe.')"),CLEAN=run("T('learn.clean')")
 const fresh=tasks=>{
  run("HJ.s.study={};HJ.s.day={d:'',n:0};HJ.s.trainDays={};HJ.s.eloH=[];ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));hjSave();window.__d0=trainingHistory(trainingDay(Date.now()))[trainingDay(Date.now())]||0")
  run(`ls.set('ot-today',JSON.stringify({v:2,d:hjToday(),coach:tdMentor().id,tasks:${JSON.stringify(tasks)},base:tdCnt(),seq:0,started:Date.now()}))`)
 }
 const studyTask={id:'study',ic:'tac',action:'study',set:'intro',min:3},tac={id:'tac',ic:'tac',action:'tac',theme:'fork',target:5,solved:0,min:5},end={id:'end',ic:'end',action:'end',eg:'kq',min:5}
 const plan=()=>{const P=run("JSON.stringify(tdPlan().P)");const p=JSON.parse(P);return p.tasks.filter(t=>t.done).length+'/'+p.tasks.length}
 const goal=()=>run("HJ.s.day.d===hjToday()?HJ.s.day.n:0"),days=()=>run("(HJ.s.trainDays||{})[trainingDay(Date.now())]||0")-run("__d0")
 const fen=()=>run('STUDY.g.fen()')
 // STUDY_REPORT=1 meldet jeden Abschnitt einzeln (Vorher-Nachher-Tabelle), sonst bricht der Test ab.
 const sec=(n,f)=>{try{f();if(process.env.STUDY_REPORT)console.log('OK   '+n)}catch(e){if(!process.env.STUDY_REPORT)throw e;console.log('FAIL '+n+' · '+String(e.message).split('\n').filter(Boolean).slice(0,3).join(' ').slice(0,200))}}

 sec("Wiedereinstieg zählt einmal und ersetzt keine Runde",()=>{
  fresh([studyTask,tac,end])
  run("studyStart('review',null,'take',true);studyShow()")
  assert.equal(days(),0)
  run("studyStart('review',null,'take');studyAnswer('a1a6')")
  assert.equal(days(),0)
  for(let i=0;i<2;i++){
   run("studyStart('review',null,'take',true);studyAnswer('a1a6')")
   assert.equal(days(),1);assert.equal(goal(),1);assert.equal(plan(),'0/3')
  }
 })
 sec("01 · Einzelaufgabe und Prüfungsrunde getrennt",()=>{
 // 01 · Einzelaufgabe und Prüfungsrunde getrennt
 fresh([studyTask,tac,end])
 run("studyStart('intro')")
 assert.equal(run('STUDY.id'),'take')
 A();assert.equal(run('STUDY.help'),true,'Nicht schlagen bei freiem Springer ist ein Fehlversuch')
 tap('a1');tap('a6');assert.equal(label(),HELP,'01 Schritt 1: mit Hilfe')
 B();assert.equal(run('STUDY.id'),'hold');A()
 assert.equal(label(),CLEAN,'01 Schritt 2: früherer Fehler verfälscht die Rückmeldung nicht')
 B();assert.equal(run('STUDY.id'),'mate');tap('g6');tap('g7')
 assert.ok(run('STUDY.g.in_checkmate()'));assert.equal(label(),CLEAN,'01 Schritt 3: ohne Hilfe')
 assert.equal(run("JSON.stringify(Object.keys(HJ.s.study.clean).sort())"),'["hold","mate"]')
 })
 sec("05 · Länge der Grundrunde bleibt 3, Zusatzaufgabe getrennt",()=>{
 fresh([studyTask,tac,end])
 run("studyStart('intro')");A();tap('a1');tap('a6');B();A();B();tap('g6');tap('g7')
 assert.ok(txt('#oprogtx').endsWith('3 / 3'),txt('#oprogtx'))
 assert.equal(run("JSON.stringify(STUDY.extra)"),'["takeB"]')
 assert.ok(txt('#otext').includes(run("T('learn.extra.b')")))
 assert.equal(txt('#prepa'),run("T('learn.extra.go')"));assert.equal(txt('#prepb'),run("T('train.back')"))
 assert.equal(w.document.querySelectorAll('#preprow .pri').length,1)
 A();assert.equal(run('STUDY.phase'),'extra');assert.equal(run('STUDY.id'),'takeB')
 assert.ok(txt('#oprogtx').startsWith(run("T('learn.extra')")),txt('#oprogtx'));assert.ok(txt('#oprogtx').endsWith('1 / 1'))
 tap('h8');tap('h3');assert.equal(label(),CLEAN,'01 Zusatz: Turm h8 → h3 ohne Hilfe')
 assert.ok(run("!!HJ.s.study.extra.takeB&&!HJ.s.study.clean.takeB&&!HJ.s.study.clean.take"),'Zusatzaufgabe ändert die ursprüngliche Bewertung nicht')
 assert.equal(goal(),1);assert.equal(plan(),'1/3')
 B();assert.equal(run('view'),'training')
 // Mehrere Fehler: höchstens eine Zusatzstellung je Motiv, Ablehnen kostet nichts
 fresh([studyTask,tac,end])
 run("studyStart('intro')");A();tap('a1');tap('a6');B();tap('a1');tap('a6');tap('a1');tap('a6');A();B();tap('g6');tap('h6');tap('g6');tap('h6');tap('g6');tap('g7')
 assert.ok(txt('#oprogtx').endsWith('3 / 3'),txt('#oprogtx'))
 assert.equal(run("JSON.stringify(STUDY.extra)"),'["takeB","holdB","mateB"]')
 B();assert.equal(run('view'),'training');assert.equal(plan(),'1/3');assert.equal(goal(),1)
 })
 sec("04 · Plan, Trainingstag und Tagesziel je einmal",()=>{
 fresh([studyTask,tac,end])
 run("studyStart('intro')");tap('a1');tap('a6');B();A();B();tap('g6');tap('g7')
 assert.equal(plan(),'1/3');assert.equal(goal(),1,'Tagesziel 1/3');assert.equal(days(),1)
 B();assert.equal(run('view'),'training')
 })
 sec("Neuladen: gespeicherter Stand unverändert",()=>{
 // Neuladen: gespeicherter Stand unverändert
 run("HJ.s=hjNorm(JSON.parse(ls.get('ot-hero','null')))")
 assert.equal(plan(),'1/3');assert.equal(goal(),1);assert.equal(days(),1)
 })
 sec("Erneutes Öffnen und Abschließen am selben Tag: kein zusätzlicher Schritt",()=>{
 // Erneutes Öffnen und Abschließen am selben Tag: kein zusätzlicher Schritt
 run("studyStart('intro')");tap('a1');tap('a6');B();A();B();tap('g6');tap('g7');B();B()
 assert.equal(goal(),1);assert.equal(days(),1);assert.equal(plan(),'1/3')
 assert.equal(run("tdEvents().items.filter(e=>e.kind==='study').length"),1)
 })
 sec("Doppelklick auf die letzte Antwort",()=>{
 // Doppelklick auf die letzte Antwort
 run("HJ.s.study.unit={}");run("studyStart('intro')");tap('a1');tap('a6');B();A();B();tap('g6');tap('g7');tap('g6');tap('g7');A();A()
 assert.equal(goal(),2)
 })
 sec("Tageswechsel: neuer Tag, neuer Schritt",()=>{
 // Tageswechsel: neuer Tag, neuer Schritt
 run("HJ.s.study.unit.intro='2000-01-01';HJ.s.day={d:'2000-01-01',n:3}")
 run("studyStart('intro')");tap('a1');tap('a6');B();A();B();tap('g6');tap('g7')
 assert.equal(goal(),1)
 })
 sec("Mentorwechsel: erledigter Planpunkt bleibt erledigt",()=>{
 // Mentorwechsel: erledigter Planpunkt bleibt erledigt
 run("{const P=JSON.parse(ls.get('ot-today','null'));P.coach='niemand';ls.set('ot-today',JSON.stringify(P))}")
 {const p=JSON.parse(run("JSON.stringify(tdPlan().P)"));assert.ok(p.tasks.find(t=>t.id==='study')?.done)}
 })
 sec("Runde außerhalb des Plans und abgeschlossener Plan: nur Tagesziel und Trainingstag",()=>{
 // Runde außerhalb des Plans und abgeschlossener Plan: nur Tagesziel und Trainingstag
 fresh([tac,end]);run("studyStart('intro')");tap('a1');tap('a6');B();A();B();tap('g6');tap('g7')
 assert.equal(plan(),'0/2');assert.equal(goal(),1);assert.equal(days(),1)
 fresh([Object.assign({},tac,{done:true}),Object.assign({},end,{done:true})]);run("studyStart('intro')");tap('a1');tap('a6');B();A();B();tap('g6');tap('g7')
 assert.equal(plan(),'2/2');assert.equal(goal(),1)
 })
 sec("Laufende Partie bleibt offen und gespeichert",()=>{
 // Laufende Partie bleibt offen und gespeichert
 run("ls.set('ot-spsave',JSON.stringify({c:'lotte',side:'w',m:['e2e4'],ck:0,tc:'',say:''}))")
 fresh([{id:'resume',ic:'play',action:'resume',bot:'lotte',min:5},studyTask]);run("studyStart('intro')");tap('a1');tap('a6');B();A();B();tap('g6');tap('g7')
 assert.equal(plan(),'1/2');assert.ok(JSON.parse(run("ls.get('ot-today','')")).tasks.find(t=>t.id==='resume').done!==true)
 assert.ok(run("ls.get('ot-spsave','')").includes('e2e4'))

 })
 sec("03 · Sichere Rettungszüge mit Touch und Tastatur",()=>{
 fresh([studyTask]);run("studyStart('intro');STUDY.i=1;studyLoad()")
 const f0=fen();tap('a1');tap('a2')
 assert.notEqual(fen(),f0);assert.ok(run("STUDY.done&&!STUDY.help&&STUDY.actual==='a1a2'"))
 run("studyLoad()");key('a1');key('a3')
 assert.ok(run("STUDY.done&&!STUDY.help&&STUDY.actual==='a1a3'"))
 fresh([studyTask]);run("studyStart('intro');STUDY.i=1;studyLoad()")
 key('a1');key('a6');assert.ok(run("STUDY.help&&!STUDY.done"));assert.ok(txt('#otext').startsWith('Wer könnte auf a6 zurückschlagen?'));assert.ok(!txt('#otext').includes('b7'))
 key('a1');key('a6');assert.ok(txt('#otext').startsWith('Von wo könnte ein gegnerischer Bauer a6 angreifen?'))
 key('a1');key('a6');assert.ok(txt('#otext').startsWith('Der Bauer auf b7 deckt a6. Was passiert nach deinem Schlag?'),txt('#otext'))
 assert.equal(fen(),f0,'Fehlversuch zieht nicht')
 // 08 · Folge auf dem Hauptbrett zeigen und zurück
 q('#otext .studyFollow').click();assert.ok(txt('#otext').includes('a1 → a6 · b7 → a6'),txt('#otext'))
 assert.equal(run("STUDY.g.get('a6').type+STUDY.g.get('a6').color"),'pb');tap('a2');assert.equal(run('STUDY.follow'),true)
 assert.equal(txt('#prepb'),run("T('err.back')"));B();assert.equal(fen(),f0);assert.ok(run('!STUDY.follow&&!STUDY.done'))
 A();assert.equal(label(),HELP);assert.equal(run("!!HJ.s.study.clean?.hold"),false)
 run("STUDY.i=0;studyLoad()");tap('a1');tap('a6');assert.equal(label(),CLEAN,'Gegenrichtung: freie Schlagstellung')
 run("studyStart('later');STUDY.i=2;studyLoad()")
 assert.equal(run('STUDY.id'),'takeB');tap('h8');tap('h7')
 assert.equal(txt('#otext'),'Entscheide, ob dein Turm den Läufer sicher schlagen kann.')

 })
 sec("Tipp und Vorführung allein zählen nicht",()=>{
 fresh([studyTask,tac,end])
 run("studyStart('intro')");B();B();A();B();A();B()
 assert.equal(label(),run("T('learn.shown')"));assert.equal(goal(),0);assert.equal(plan(),'0/3')
 assert.ok(run("!HJ.s.study.intro"))
 B();tap('g6');tap('g7')
 assert.equal(label(),HELP);assert.equal(goal(),1);assert.equal(plan(),'1/3')
 assert.ok(run("!HJ.s.study.clean.mate"))
 })
 sec("1.66 · Fehlversuch und Vorführung verlangen eine eigene Lösung",()=>{
 fresh([studyTask,tac,end])
 run("studyStart('intro')");B();B();A();B();tap('g6');tap('h6');A();B()
 assert.ok(run("STUDY.shown&&STUDY.tried&&!STUDY.res[2]"))
 assert.equal(goal(),0);assert.equal(plan(),'0/3')
 B();assert.ok(run("STUDY.help&&!STUDY.done&&STUDY.g.get('g6').type==='q'"))
 tap('g6');tap('g7');assert.equal(label(),HELP);assert.equal(goal(),1);assert.equal(plan(),'1/3')
 run("STUDY={kind:'theo',base:['promote2'],ids:['promote2'],extra:[],res:[],phase:'base',i:0,retry:false};setView('study');studyAnswer('e6e7');studyTip();studyShow()")
 assert.equal(txt('#otitle'),run("T('exam.practice')"))
 assert.ok(!run('STUDY.res.length'))
 B();assert.equal(run('STUDY.step'),0);assert.equal(txt('#otitle'),run("T('exam.practice')"))
 run("studyAnswer('e6e7');studyAnswer('e7e8q')")
 assert.ok(run("STUDY.retry"))
 })
 sec("1.66 · Acht Trainingstage mit drei Motiven und beiden Farben",()=>{
 fresh([studyTask])
 run("HJ.s.guidance={};window.__clock166=Date.now")
 const ids=new Set()
 try{
  for(let day=1;day<=8;day++){
   run("Date.now=()=>new Date(2026,2,"+day+",12).getTime();studyStart(studySet())")
   for(let i=0;i<3;i++){
    if(i)run('studyNext()')
    const id=run('STUDY.id')
    assert.ok(!ids.has(id),id);ids.add(id)
    assert.equal(run("STUDY.g.turn()"),day%2?'w':'b')
    assert.ok(run("!STUDY.g.in_check()"))
    assert.ok(run("(()=>{const s=STUDY,g=new Chess(s.g.fen());if(!mvUci(g,s.move))return false;return s.goal==='mate'?g.in_checkmate():s.reply?!!mvUci(g,s.reply):!g.moves({verbose:true}).some(m=>m.to===s.move.slice(2))})()"),id)
    run("studyAnswer(STUDY.goal==='hold'?'pass':STUDY.move)")
    assert.ok(run("STUDY.done&&!STUDY.help"))
   }
   for(const k of ['take','hold','mate'])assert.equal(run("thinkState('"+k+"').off"),day>=5)
  }
 }finally{run("Date.now=window.__clock166")}
 assert.equal(ids.size,24)
 run("studyStart('review',null,'hold');studyAnswer(STUDY.move);studyAnswer(STUDY.move);studyAnswer('pass')")
 assert.ok(run("thinkState('hold').off"),'ein Fehler pro Aufgabe')
 run("studyStart('review',null,'holdB');studyAnswer('pass');studyStart('review',null,'holdD');studyAnswer(STUDY.move)")
 assert.ok(run("!thinkState('hold').off&&thinkState('take').off"))
 run("studyAnswer('pass');studyStart('review',null,'holdE');studyAnswer('pass')")
 assert.ok(run("!thinkState('hold').off"))
 run("studyStart('review',null,'holdH');studyAnswer('pass')")
 assert.ok(run("thinkState('hold').off"))
 })
 sec("1.66 · Endspiel zählt je Sieg die letzte eigene Entscheidung",()=>{
 const prev=run("ls.get('ot-endg','{}')"),idx=run("EG.i")
 fresh([end]);run("HJ.s.guidance={};EG.i=0;setView('endspiel')")
 try{
  for(const id of ['mate','mate','mateC','mateF','mateH']){
   run("endStart();EG.g=new Chess(STUDY_BANK['"+id+"'][0]+' - - 0 1');draw()")
   const move=run("STUDY_BANK['"+id+"'][1]");tap(move.slice(0,2));tap(move.slice(2))
   assert.equal(run("EG.state"),'win')
  }
  assert.equal(run("thinkState().positions.length"),4)
  run("endStart();EG.g=new Chess('7k/8/5K2/6Q1/8/8/8/8 w - - 0 1');draw()")
  tap('g5');tap('g7')
  assert.ok(run("thinkState().off&&EG.state==='win'"))
 }finally{run("EG.i="+idx+";ls.set('ot-endg',"+JSON.stringify(prev)+");setView('training')")}
 })
 sec("1.67 · Fragen, belegte Rückschläge und eigene Lösungen",()=>{
 fresh([studyTask]);run("HJ.s.guidance={}")
 for(const id of ['take','takeB','hold','holdB']){
  run("studyStart('review',null,'"+id+"')")
  const t=run('STUDY.move.slice(2)'),hold=id.startsWith('hold'),f=fen()
  const wrong=()=>run("studyAnswer(STUDY.goal==='take'?'pass':STUDY.move)")
  wrong();assert.ok(txt('#otext').startsWith(run("T('why.reply',{t:'"+t+"'})")))
  assert.equal(!!q('.studyFollow'),hold)
  assert.ok(!txt('#otext').includes('ungedeckt'))
  if(!hold)run("studyAnswer(STUDY.g.turn()==='w'?'a1a2':'h8h7')")
  assert.equal(run("STUDY.misses"),1)
  // 1.68: Ohne gegnerischen Bauern keine Bauernfrage, sondern die belegte Wirkung.
  wrong();assert.ok(txt('#otext').startsWith(run(hold?"T('why.pawn',{t:'"+t+"'})":"T('err.free',{t:'"+t+"'})")),txt('#otext'))
  wrong();assert.ok(txt('#otext').startsWith(run("STUDY.reply?errExplain(STUDY.g,STUDY.move).text:T('err.free',{t:'"+t+"'})")))
  assert.equal(fen(),f);assert.ok(run('!STUDY.done'))
  run("studyAnswer(STUDY.goal==='take'?STUDY.move:'pass')")
  assert.ok(txt('#otext').includes(run("T('learn.'+STUDY.goal)")))
  assert.equal(label(),HELP);assert.equal(goal(),0)
 }
 run("studyStart('review',null,'mate');studyAnswer('g6g7')")
 assert.equal(txt('#otext'),run("T('learn.sol.mate.k.b',{to:'g7'})"))
 run("studyStart('review',null,'save');studyAnswer('a6a4')")
 assert.equal(txt('#otext'),run("T('why.safe',{m:'a6 → a4'})"))
 run("studyStart('review',null,'defend');studyAnswer('d8e7')")
 assert.equal(txt('#otext'),run("T('why.defend',{m:'d8 → e7'})"))
 run("studyStart('review',null,'mateB');studyAnswer('b3a3');studyTip()")
 assert.equal(txt('#otext'),run("T('learn.tip.cover.k',{sq:'c3'})"))
 })
 sec("Erstkontakt und Transfer am Folgetag",()=>{
 fresh([studyTask,tac,end])
 run("HJ.s.study={intro:'2025-01-01',clean:{take:'2025-01-01'},extra:{takeB:'2025-01-01'}}")
 assert.equal(run("studyFresh('takeB')"),'takeD')
 run("studyStart('review',null,'takeB');studyAnswer('h8h3')")
 assert.ok(!run('HJ.s.study.transfer?.take'),'bekannte Zusatzstellung zählt nicht')
 run("studyStart('review',null,'takeD');studyAnswer('e8e3')")
 assert.equal(run('HJ.s.study.transfer.take'),run('hjToday()'))
 assert.ok(run("studyProfile().includes(T('skill.transfer'))"))
 assert.equal(run("studySeen(HJ.s.study,studyPosition('takeD'))"),true)
 run("studyStart('review',null,'holdD');studyStart('review',null,'holdD')")
 assert.ok(run("!STUDY.firstView"),'Abbruch macht eine Stellung nicht neu')
 assert.equal(run("thinkFen(START_FEN.replace('0 1','20 80'))"),run('thinkFen(START_FEN)'))
 assert.notEqual(run("thinkFen(START_FEN.replace('KQkq','-'))"),run('thinkFen(START_FEN)'))
 run("studyStart('review',null,'mateC');studyAnswer('b6b7');studyStart('review',null,'mateD');studyAnswer('g3g2')")
 assert.ok(!run('HJ.s.study.transfer?.mate'),'am selben Tag kein Transfer')
 run("studyStart('review',null,'holdC');studyAnswer('d1d6');studyAnswer('pass')")
 assert.equal(run("HJ.s.study.review.hold.id"),'holdC')
 run("setView('training');trAll();document.querySelector(':is(#today,#trAllW) [data-td=study-hold]').click()")
 assert.equal(run("STUDY.id"),'holdC')
 A();B();assert.equal(run('view'),'training')
 assert.ok(!run('HJ.s.study.review.hold'))
 for(const id of ['mateC','mateD','mateE']){
  assert.ok(run("(()=>{const [f,m]=STUDY_BANK['"+id+"'],g=new Chess(f+' - - 0 1');return !g.in_check()&&mvUci(g,m)&&g.in_checkmate()})()"),id)
 }
 })
 sec("02 · Tipp und Lösung getrennt",()=>{
 // 02 · Tipp und Lösung getrennt
 fresh([studyTask]);run("studyStart('intro');STUDY.i=2;studyLoad()")
 const m0=fen(),ev0=run("tdEvents().items.length")
 assert.equal(txt('#prepa'),run("trRaw('Tipp')"));assert.ok(!vis('prepb'),'Lösung erst nach dem ersten Tipp')
 A();assert.equal(fen(),m0,'Tipp simuliert keinen Zug');assert.ok(run('STUDY.help&&!STUDY.done'))
 assert.equal(txt('#otext'),'Welche Fluchtfelder hat der schwarze König?')
 assert.ok(vis('prepb'));assert.equal(txt('#prepb'),'Lösung zeigen')
 A();assert.equal(txt('#otext'),'Welche Felder deckt dein König auf f6?')
 A();assert.equal(txt('#otext'),'Versuche es mit der Dame auf g6.');assert.equal(run('hintSq'),'g6');assert.ok(!vis('prepa'))
 B();assert.ok(run('STUDY.done&&STUDY.shown&&STUDY.g.in_checkmate()'))
 assert.equal(q('#otext').firstChild.textContent,'Dame g7 setzt matt. Dein König schützt die Dame. Der schwarze König hat kein Fluchtfeld.')
 assert.equal(label(),run("T('learn.shown')"))
 assert.ok(run("!HJ.s.study.clean?.mate"),'vorgespielte Lösung ist kein selbstständiger Erfolg')
 assert.equal(run("tdEvents().items.filter(e=>e.kind==='tac').length"),0,'keine Taktikwertung')
 })
 sec("Tipp, danach selbst gezogen: mit Hilfe",()=>{
 // Tipp, danach selbst gezogen: mit Hilfe
 run("STUDY.i=2;studyLoad()");A();tap('g6');tap('g7');assert.equal(label(),HELP)
 })
 sec("Falscher Zug zeigt keine Lösung",()=>{
 // Falscher Zug zeigt keine Lösung
 run("STUDY.i=2;studyLoad()");tap('g6');tap('h6')
 assert.ok(run('STUDY.help&&!STUDY.done&&!STUDY.shown'));assert.equal(txt('#otext'),run("T('learn.tip.flight.b')"));assert.ok(!txt('#otext').includes('g7'))
 })
 sec("Hinweise passen zur jeweiligen Stellung",()=>{
 // Hinweise passen zur jeweiligen Stellung
 for(const id of ['mate','mateB','finish','save','promote','defend']){
  const r=JSON.parse(run(`(()=>{STUDY={kind:'intro',base:['${id}'],ids:['${id}'],extra:[],res:[],phase:'base',i:0};studyLoad();
   const s=STUDY,g=s.g,from=s.move.slice(0,2),to=s.move.slice(2,4),me=g.get(from).color,foe=me==='w'?'b':'w',out={tips:s.plan.tips,sol:s.plan.sol,ok:[]}
   const sq=t=>(t.match(/\\b[a-h][1-8]\\b/g)||[])
   if(s.goal==='mate'){const k=studyFind(g,(p)=>p.type==='k'&&p.color===foe)[0];const c=sq(s.plan.tips[1])[0];out.ok.push(s.plan.tips[0]===T('learn.tip.flight.'+foe),!!k,g.get(c)?.color===me&&studyHits(g,c,to,from));const a=new Chess(g.fen());mvUci(a,s.move);out.ok.push(a.in_checkmate())}
   if(s.goal==='save'){const att=sq(s.plan.tips[1])[0];out.ok.push(g.get(att)?.color===foe&&studyHits(g,att,from));const a=new Chess(g.fen());mvUci(a,s.move);out.ok.push(!studyHits(a,att,to))}
   if(s.goal==='promote'){const k=studyFind(g,(p)=>p.type==='k'&&p.color===foe)[0];out.ok.push(to[1]==='8'&&Math.max(Math.abs(k.charCodeAt(0)-to.charCodeAt(0)),Math.abs(+k[1]-+to[1]))>1)}
   if(s.goal==='defend'){const [a,b]=sq(s.plan.tips[1]);out.ok.push(g.get(a)?.type==='q'&&g.get(a).color===foe&&studyBetween(a,b).join()===to)}
   out.ok.push(g.get(sq(s.plan.tips.at(-1))[0])?.color===me&&sq(s.plan.tips.at(-1))[0]===from)
   return JSON.stringify(out)})()`))
  assert.ok(r.ok.length>1&&r.ok.every(Boolean),id+': '+JSON.stringify(r))
  assert.ok(r.tips.length>=1&&r.sol,id)
 }

 })
 sec("01 · Fridolins dreiteilige Prüfung, Freischaltung nur nach selbstständiger Runde",()=>{
 // 01 · Fridolins dreiteilige Prüfung, Freischaltung nur nach selbstständiger Runde
 run("ls.set('ot-hjlock','1');for(const s of HSTEPS)HJ.s.done[s.k]=1;HJ.s.exam={__init:1,erna:'alt',theo:'ok'};HJ.s.exTry={}")
 assert.equal(run("exReady('fridolin')"),true)
 run("HJ.s.exVar={};studyStart('fridolin')");assert.equal(run("JSON.stringify(STUDY.ids)"),'["tabooW","forkW","twoB"]')
 assert.equal(txt('#otitle'),run("T('exam.title')"))
 assert.ok(txt('#otext').includes(run("T('exam.rule')")))
 tap('a1');tap('a3');A();assert.equal(label(),HELP)
 assert.equal(txt('#otitle'),run("T('exam.practice')"))
 B();assert.equal(run('STUDY.id'),'forkW');assert.ok(txt('#otext').includes(run("T('exam.again')")));tap('e3');tap('d3');tap('d3');tap('f1')
 assert.equal(label(),CLEAN,'Teil zwei bekommt positives Feedback');assert.equal(run("exPassed('fridolin')"),false)
 B();tap('e2');tap('f4');tap('a2');tap('a1');assert.equal(label(),CLEAN);assert.equal(run("exPassed('fridolin')"),false)
 assert.equal(run("JSON.stringify(STUDY.extra)"),'[]','Prüfung ohne Zusatzaufgaben')
 assert.ok(txt('#oprogtx').endsWith('3 / 3'))
 assert.equal(txt('#prepb'),run("T('learn.test')"));B()
 // 09 · neuer Versuch mit der zweiten Variante (stabile ID)
 assert.equal(run('STUDY.i'),0);assert.equal(run('STUDY.variant'),'fridolin-2');assert.equal(run("JSON.stringify(STUDY.ids)"),'["tabooB","forkB","twoW"]')
 A();B();tap('c3');tap('b5');tap('b5');tap('a7');B();tap('f7');tap('f8');tap('f8');tap('h8')
 assert.equal(run("exPassed('fridolin')"),true);assert.equal(run("exState().erna"),'alt','bereits freigeschaltete Trainer bleiben')

 })
 run(`HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave()`)
 for(const [k,v] of [['ot-today',keep.today],['ot-training-events',keep.ev],['ot-spsave',keep.sp]])run(`ls.set('${k}',${JSON.stringify(v)})`)
 run("goTab('heute')")
}
async function checkPackD(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 // 13: Der Weg zur Reise nennt die Karte. Eine früher gespeicherte klassische Ansicht öffnet ebenfalls die Karte.
 const jv=run("ls.get('ot-journey-view','')")
 run("ls.set('ot-journey-view','classic');goTab('train');goTab('heute')");assert.ok(q('#tdreise').textContent.includes('Zur Karte'))
 assert.equal(q('#tdreise').querySelectorAll('a,button').length,0)
 run("HJ.open=null;HJ.diary=false;goTab('held')");assert.ok(q('#hjAtlas')&&q('#jrChapters'));assert.equal(q('.jrTabs'),null)
 run(`ls.set('ot-journey-view',${JSON.stringify(jv)});goTab('heute')`)
 // 14: Dateiimport ohne Konto ausdrücklich erlaubt, zweite Taste neutral
 {const n0=run('JSON.stringify(L.names||{})');run('L.names={};srvPvRender()');assert.match(q('#pvnames').textContent,/Verbinde dein Spielkonto oder öffne eine PGN-Datei ohne Konto\./);assert.ok(q('#pvgo').classList.contains('pri'));run(`L.names=${n0};srvPvRender()`)}
 assert.ok(!q('#pvpgn').classList.contains('pri'))
 // Endstellung statt Partie-ID, einschließlich vertauschter Farben und Deckung.
 const reason=line=>run(`(()=>{const g=new Chess();for(const u of '${line}'.split(' '))if(!mvUci(g,u))throw Error(u);return mateExplanation(g.fen())})()`)
 // Worte statt Felder: wer Schach gibt, warum niemand hilft, warum der König nicht wegkommt
 assert.equal(reason('e2e4 f7f6 d2d4 g7g5 d1h5'),['mate.q','mate.help','mate.ownrest'].map(k=>run(`T('${k}')`)).join(' '))
 assert.equal(reason('e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7'),['mate.q','mate.guard','mate.ownrest'].map(k=>run(`T('${k}')`)).join(' '))
 assert.match(run("mateExplanation('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1')"),/^Der Turm gibt Schach\..*eigenen Bauern/);assert.doesNotMatch(run("mateExplanation('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1')"),/[a-h][1-8]|→/)
 assert.match(run("mateExplanation('6rk/6pp/7N/8/8/8/8/6K1 b - - 0 1')")||'-',/^-$/)
 assert.equal(run("mateExplanation('R5k1/5pp1/8/8/8/8/8/6K1 b - - 0 1')"),'')
 assert.equal(run("mateExplanation('kaputt')"),'')
 assert.match(run("reviewIdea(new Chess('3q3k/5N2/8/8/8/8/8/K7 b - - 0 1'),{to:'f7',color:'w'},null)"),/^(?=.*Dame auf d8)(?=.*König auf h8)/)
 // 15: Dasselbe Mattbild erklärt sich gleich, egal über welche Züge. Ein bloßes Schach und eine verstellte Diagonale sind kein Matt.
 const why=f=>run(`mateExplanation('${f}')`),fool=why('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3')
 assert.equal(fool,['mate.q','mate.help','mate.ownrest'].map(k=>run(`T('${k}')`)).join(' '));assert.equal(why('rnb1kbnr/pppp1ppp/8/4p3/5PPq/8/PPPPP2P/RNBQKBNR w KQkq - 1 3'),fool)
 for(const f of ['rnb1kbnr/pppp1ppp/8/4p3/6Pq/5PP1/PPPPP3/RNBQKBNR w KQkq - 1 3','rnb1kbnr/pppp1ppp/8/4p3/7q/5P2/PPPPP1PP/RNBQKBNR w KQkq - 1 2','6k1/5ppp/8/8/8/8/8/R5K1 b - - 0 1'])assert.equal(why(f),'')
}
async function checkReviewFixes(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 // 01: Überspringen einer offenen Standardaufgabe meldet nichts an den Server
 run("window.__calls=[];window.__api0=api;api=async(u,o)=>{__calls.push(u+' '+(o&&o.method||'GET'));return{}};window.__td0=tdEvent;window.__ev=[];tdEvent=(k,d)=>{__ev.push(k)}")
 run("window.__srv0=window.__SERVER;window.__SERVER=false;view='taktik';mode='tactic';TC.own=null;TC.p={id:'skip1',themes:'fork'};TC.state='try';TC.done=false;TC.help=false;TC.hinted=true;TC.busy=false;tacB()")
 await new Promise(r=>setTimeout(r,20))
 assert.ok(!run("__calls.some(c=>c.includes('/api/tactics/result'))"),'Überspringen darf nicht gewertet werden')
 assert.equal(run('__ev.length'),0)
assert.ok(run("TC.done===false&&TC.state!=='show'"),'Überspringen zeigt keine Lösung und wertet nicht')
 run("TC.p={id:'skip2',themes:'fork'};TC.state='try';TC.done=false;tacCard&&tacCard()")
 assert.equal(q('#prepb').textContent,'Weiter')
 assert.match(q('#prepb').getAttribute('aria-label'),/Überspringen/)
 assert.ok(!q('#prepb').classList.contains('pri'))
 run("api=__api0;tdEvent=__td0;window.__SERVER=__srv0")
 // 02: Wechsel aus der Taktik in die freie Eröffnung: eigene Seite unten, Drehung innerhalb der Übung bleibt
 run("side='w';flip=true;mode='tactic';setMode('learn')")
 assert.equal(run('flip'),false)
 run("flip=true;setMode('learn')")
 assert.equal(run('flip'),true)
 run("side='b';flip=false;mode='tactic';setMode('learn')")
 assert.equal(run('flip'),true)
 run("side='w'")
 // 03: Taktikwertung verschwindet beim Moduswechsel
 run("$('tacrate').classList.remove('hide');setMode('learn')")
 assert.ok(q('#tacrate').classList.contains('hide'))
 run("$('tacrate').classList.remove('hide');extEnter('match')")
 assert.ok(q('#tacrate').classList.contains('hide'))
 // 18: Trainerfragen passen zur Stellung, Einzahl und Null sprachlich korrekt
 run("window.__co=[CO.id,CO.on];CO.on=true;TC.mt=null;TC.p={id:'x'}")
 run("CO.id='irina';TC.g=new Chess('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1')")
 assert.equal(run("tacClue('a1a8')"),run("T('lesson.answers0')"))
 run("TC.g=new Chess('7k/8/6K1/8/8/8/8/R7 w - - 0 1')")
 assert.equal(run("tacClue('a1a7')"),run("T('lesson.answers1')"))
 run("CO.id='fridolin';TC.g=new Chess('4k3/8/8/8/8/8/8/4K2r w - - 0 1')")
 assert.match(run('tacPrompt()'),/steht im Schach/)
 run("TC.g=new Chess('4k3/8/8/8/8/8/8/R3K3 w - - 0 1')")
 assert.match(run('tacPrompt()'),/Weiß ist am Zug\.</)
 run("TC.g=new Chess('4k3/8/8/8/1p6/8/1P6/4K3 w - - 0 1')")
 assert.equal(run("tacClue('b2b3')"),run("T('lesson.options1',{n:1})"))
 run("CO.id=__co[0];CO.on=__co[1];TC.p=null")
 // 07: Fortschritt sagt, was gezählt wird
 assert.match(run("T('train.progress',{n:1,m:3})"),/Aufgaben/)
 assert.match(run("HJT('goalx',{n:2,g:3})"),/Übungen/)
 // 11: Tippen auf den Kalender wählt nur, Details über das Datum; große Vor-/Zurück-Tasten
 run("goTab('heute')")
 if(q('#tdStreak')){
  q('#tdStreak').click();q('#classWeek').click()
  const cells=[...w.document.querySelectorAll('#classYear .trainingScroll [data-day]')],c=cells[cells.length-3]
  c.click()
  assert.ok(!q('#classYear .trDay')?.childElementCount)
  assert.ok(c.classList.contains('trChosen'))
  q('#classYear [data-dd="1"]').click()
  assert.ok(cells[cells.length-2].classList.contains('trChosen'))
  q('#classYear .trSelected').click()
  assert.ok(q('#classYear .trDay').childElementCount)
 }
 // 13: Minispieltitel ohne Gegner und Elo, Gegner steht in der Gegnerzeile
 if(run("mgOpen('bauern')")){run("mgStart('bauern')");assert.equal(q('#otitle').textContent,'Bauernlauf');assert.match(q('#otext .obtx').textContent,/≈ \d+/);run("setView('coach')")}
 // 14: Spielkonto im Prolog – sichtbare Rückmeldung bei Erfolg und Fehler
 const acc=w.document.createElement('div');acc.innerHTML='<input id="hjpcc" value="tester">';w.document.body.appendChild(acc)
 run("window.__api1=api;window.__srv1=window.__SERVER;window.__SERVER=true;api=async()=>({})")
 run('hjProAcc()');await new Promise(r=>setTimeout(r,10))
 assert.match(q('#hjtoast').textContent,/Konto gespeichert/)
 run("api=async()=>{throw new Error('timeout')}");run('hjProAcc()');await new Promise(r=>setTimeout(r,10))
 assert.match(q('#hjtoast').textContent,/Konto nicht gespeichert/)
 run("api=__api1;window.__SERVER=__srv1");acc.remove()
 // 06: gemeinsamer Dialog
 const b=w.document.createElement('button');b.id='mopen';w.document.body.appendChild(b);b.focus()
 run("hjModal('tmod','Titel','<p>x</p><button id=\"tdel\">Löschen</button>')")
 const m=q('#tmod')
 assert.equal(m.getAttribute('aria-labelledby'),'tmod-t')
 assert.equal(q('#tmod-t').textContent,'Titel')
 assert.equal(w.document.activeElement,m.querySelector('[data-x]'))
 assert.ok(b.inert===true||b.inert===undefined)
 m.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 assert.ok(m.classList.contains('hide'))
 await new Promise(r=>setTimeout(r,0))
 assert.equal(w.document.activeElement,b)
 assert.ok(!b.inert)
 // Aufrufer, die selbst verbergen, geben den Hintergrund ebenfalls frei
 b.focus();run("hjModal('tmod','T2','<p>y</p>')");assert.ok(w.document.body.classList.contains('modal-on'))
 m.classList.add('hide');await new Promise(r=>setTimeout(r,0))
 assert.ok(!w.document.body.classList.contains('modal-on')&&!b.inert)
 b.remove()
}
async function checkPlaySide(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)]
 run("ls.set('ot-spsave','');RV.active=null;SP.recent=[];HJ.s.riv={};setView('spiel')")
 // Vier Reihen statt Reiter. Ohne Rivalen fragt niemand nach einer Revanche.
 assert.deepEqual(all('#spside .tdGroup').map(g=>g.id),['spBots','spFriends','spMini','spPlat']);assert.equal(q('#sotabs'),null);assert.equal(q('#spBots [data-td]:not([data-td=next]) small.hot'),null)
 // Wer gerade in der Geschichte dran ist, steht schon als erste Kachel da.
 const id=run("RV_IDS.find(x=>!hjLocked(x)&&spOk(spOpp(x))&&spNext()?.c.id!==x)||''")
 if(id){
  run(`HJ.s.riv[${JSON.stringify(id)}]={lv:0,next:0};renderChars()`)
  const row=q('#spBots [data-td]:not([data-td=next])')
  assert.equal(row.dataset.td,'bot-'+id,'Rückkehrer stehen vorn')
  const elo=run(`spOpp(${JSON.stringify(id)}).elo`)
  assert.ok(row.textContent.includes(run("T('kz.rematch')")))
  const J=JSON.stringify(id),now=()=>run(`spOpp(${J}).elo`)
  // Auswahl allein ändert die Stärke nicht, Absage merkt sich den Tag
  row.click()
  assert.ok(q('#cpw [data-rvyes]')&&!w.document.querySelector('.cedw:not(.hide)'),'Die Frage steht auf seiner Karte, nicht in einem Fenster')
  assert.match(q('#cpw #prQ').textContent,/extra für dich trainiert/)
  assert.equal(q('#cpw [data-pract=play]'),null,'Erst antworten, dann einstellen')
  assert.equal(now(),elo)
  run("$('cpw').__close()");assert.ok(now()===elo&&run('RV.active')===null,'Zurück heißt: heute nicht');assert.equal(q('#spBots [data-td]:not([data-td=next]) small.hot'),null,'Nach der Absage fragt heute niemand erneut')
  run('spSetup()');q(`#spsetup [data-spc="${id}"]`).click()
  assert.ok(!q('#cpw [data-rvyes]')&&q('#cpw [data-pract=play]'),'Auswählen fragt nach der Absage nicht erneut')
  // Später doch annehmen: Die Stärke bleibt, sie wächst nur mit den Partien (#351). Der Start zählt als Revanche.
  q('#cpw [data-rvgo]').click();q('#cpw [data-rvyes]').click()
  assert.equal(now(),elo);run(`rvState()[${J}].e=37;prPaint(${J});renderChars();spSeitePaint()`);assert.equal(now(),elo+37);assert.ok(q(`#spsetup [data-spc="${id}"]`).textContent.includes((elo+37).toLocaleString('de')))
  assert.equal(q('#cpw [data-rvgo]'),null)
  q('#cpw [data-pract=play]').click()
  assert.equal(run('RV.active+"|"+RV.b+"|"+curChar().elo'),id+'|37|'+(elo+37))
  // Der Bonus gehört zur Partie: Fortsetzen behält ihn, auch wenn die Liste sich ändert
  run("game.move('e4');game.move('e5');spSave();spBack()")
  run(`rvState()[${J}].e=0;spResume()`)
  assert.equal(run('RV.active+"|"+curChar().elo'),id+'|'+(elo+37))
  // Sieg: Stufe steigt, nächste Rückkehr in sieben Tagen, die Stärke bleibt
  run(`spBack();ls.set('ot-spsave','');Object.assign(rvState()[${J}],{on:1,e:37});spStart(spOpp(${J}),'w','off');PG.over={res:'1-0'};side='w';rvAfter()`)
  assert.equal(run(`JSON.stringify([rvState()[${J}].lv,rvState()[${J}].next>Date.now()+6*864e5,rvBonus(${J}),rvLive(${J}),rvDue().length])`),'[1,true,37,false,0]')
  run(`PG.over=null;spBack();rvState()[${J}].next=0`)
  // Die zweite Rückkehr nennt die erreichte Stärke und lässt sie, wie sie ist
  run(`rvChallenge(${J})`);assert.ok(q('#cpw .rvElo').textContent.includes((elo+37).toLocaleString('de')))
  q('#cpw [data-rvyes]').click();assert.equal(now(),elo+37)
  q('#cpw [data-rvoff]').click();assert.equal(now(),elo,'Zurück zur gewohnten Stärke')
  // Geschichte und Vorgaben bleiben ohne Bonus
  run(`Object.assign(rvState()[${J}],{on:2,e:37});HJ.s.duel={k:'dorf1',bot:${J}};SP.c=${J};setMode('play',true)`)
  assert.equal(run('String(RV.active)+"|"+RV.b'),'null|0');run('HJ.s.duel=null;spBack()')
  // Alle offenen Rivalen, die am längsten wartenden zuerst
  run("window.__lock=hjLocked;hjLocked=()=>false;HJ.s.riv={};RV_IDS.forEach((x,i)=>HJ.s.riv[x]={lv:0,next:100-i});ls.set('ot-spsave','');$('cpw')?.__close?.();renderChars()")
  assert.deepEqual(all('#spBots [data-td]').filter(b=>b.querySelector('.hot')).map(b=>b.dataset.td.slice(4)),['',...run('JSON.stringify([...RV_IDS].reverse().filter(x=>x!==spNext()?.c.id))').match(/\w+/g)].map((x,i)=>i?x:run('!!spNext()')?'':null).filter(x=>x!==null))
  q('#spside [data-td=more]').click();q('[data-spg=reise]').click()
  assert.equal(all('#spsetup .rvTag').length,run('RV_IDS.length'),'Alle anderen stehen in der Gegnerliste')
  run("hjLocked=window.__lock;pgClear();HJ.s.riv={};ls.set('ot-spsave','');renderChars()")
  // Die Reise zeigt keine Rückkehrer
  assert.equal(run("nbItems(null,new Date()).some(e=>e.kind==='rival')"),false)
 }
 // Bots: zuletzt gespielte mit Ergebnis, am Ende der Weg zu allen
 const names=run("JSON.stringify(allOpp().filter(c=>spOk(c)&&spNext()?.c.id!==c.id).map(c=>c.bot?c.n+'-Bot':c.n))")
 const L=JSON.parse(names)
 run(`SP.recent=${JSON.stringify(['Unbekannt'].concat(L))};SP.last={${JSON.stringify(L[0])}:{r:'0-1',me:'b',at:Date.now()/1000-86400}};renderChars()`)
 const rec=all('#spBots [data-td]:not([data-td=next])').map(b=>b.dataset.td)
 assert.equal(rec.length,Math.min(L.length,run('spNext()')?9:10)+1,'Höchstens zehn, das Duell der Geschichte zählt mit');assert.equal(rec.at(-1),'more')
 assert.equal(q('#spBots [data-td]:not([data-td=next]) small').textContent,'Gewonnen');assert.match(run("spBots().find(x=>x.id!=='next').r"),/^Gewonnen · gestern$/)
 q(`#spBots [data-td="${rec[0]}"]`).click();assert.equal(run('prKey'),rec[0].slice(4),'Die Karte des Gegners')
 assert.ok(run("ls.get('ot-spsave','')")==='')
 run("$('cpw').__close()")
 assert.equal(w.document.activeElement.dataset.td,rec[0],'Zurück führt zur angetippten Karte')
 // Am Brett keine Reihen
 quickStart(w)
 assert.equal(q('#spside'),null)
 run("SP.recent=[];SP.last={};spBack()")
 // Freunde: eigener Zug zuerst, Ladefehler mit „Erneut versuchen“
 run("MT.list=[{id:1,status:'finished',result:'1-0',my:'w',oppName:'A',uci:[]},{id:2,status:'active',myTurn:false,oppName:'B',my:'w',uci:[]},{id:3,status:'active',myTurn:true,oppName:'C',my:'b',uci:[]}];MT.err=false;SP.games=[];mtList=async()=>mtRender();goTab('spielen');spSetup('freunde')")
 assert.deepEqual(all('#so-friends .sprow').map(b=>b.dataset.m||b.querySelector('b').textContent),['3','2','A'])
 run("MT.list=[];MT.err=true;mtRender()")
 assert.ok(q('#mtretry'))
 assert.ok(!q('#so-friends').textContent.includes(run("T('mt.none')")))
 run("pgClear();MT.list=null;MT.err=false;SP.c='lotte';ls.set('ot-char','lotte');setView('coach')")
}
async function checkTacticTeachers(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const before=run('TC.g.fen()'),enabled=run('CO.on')
 const hint=()=>q('#prepa').click()
 // Am Anfang steht nur, wer am Zug ist. Dann die passende Frage, worauf es ankommt, ein klarer Hinweis und erst danach die Figur.
 for(const id of ['gustav','erna','theo','fridolin','irina']){
  run(`CO.on=true;trainingCoach=COACHES.find(c=>c.id==='${id}');TC.hintStage=TC.tipp=0;TC.hinted=false;hintSq=null;TC.msg=tacAsk();draw()`)
  const said=[q('#otext p').textContent]
  assert.equal(said[0],run("T('tipp.start',{c:T('own.black')})"))
  for(const label of ['Tipp','Tipp','Figur zeigen']){
   hint()
   said.push(q('#otext p').textContent)
   assert.equal(run("TC.hinted"),true)
   assert.equal(run("hintSq"),null)
   assert.equal(q('#prepa').textContent,label)
  }
  assert.equal(said[1],run(`T('goal.think${id==='theo'?'':'.'+id}')`))
  assert.match(said[3],/ e/)
  hint()
  said.push(q('#otext p').textContent)
  assert.equal(new Set(said).size,5,said.join(' | '))
  assert.equal(run('hintSq'),'e7')
  assert.equal(q('#prepa').textContent,'Lösung')
  assert.equal(run('TC.g.fen()'),before)
 }
 run("trainingCoach=null;CO.on=false;TC.hintStage=TC.tipp=0;hintSq=null;draw()")
 for(let i=0;i<3;i++)hint()
 assert.equal(run('hintSq'),null)
 hint()
 assert.equal(run('hintSq'),'e7')
 assert.equal(q('#otext .cobub'),null)
 assert.deepEqual([...q('#preprow').children].map(b=>b.id),['prepa','tacChat','prepshare','prepb','tacProbe','tacZweifel'])
 run("TC.hinted=false;TC.help=false")
 run("window.__priorSample=SAMPLE;SAMPLE=async()=>{throw Error('offline')};tacticDialog()")
 q('#tacDialog input').value='?'
 await q('#tacDialog form').onsubmit({preventDefault(){}})
 assert.equal(run('TC.hinted||TC.help'),false)
 q('#tacDialog [data-x]').click()
 run("SAMPLE=__priorSample")
 const under=require('../data/puzzles.json').filter(row=>row[2].split(' ').some((u,i)=>i%2&&/[nbr]$/.test(u)))
 assert.equal(under.length,14)
 w.__under=under
 await run(`(async()=>{
  const old={...TC},finish=tacDone,paint=draw,fly=coFly,mark=boardOk,selected=sel,rechne=evalPos
  try{
   draw=coFly=boardOk=()=>{};evalPos=async()=>null
   for(const [id,fen,line] of __under){
    const g=new Chess(fen),sol=line.split(' '),step=sol.findIndex((u,i)=>i%2&&/[nbr]$/.test(u))
    for(const u of sol.slice(0,step))mvUci(g,u)
    const u=sol[step],start=g.fen()
    let solved=false
    tacDone=()=>{solved=true}
    Object.assign(TC,{p:{id},g,sol:sol.slice(0,step+1),step,state:'try',busy:false,vg:null,help:false})
    for(const piece of ['q',u[4]]){
     sel=null;tacTap(u.slice(0,2));tacTap(u.slice(2,4))
     document.querySelector('#lessonPromotion [data-promote='+piece+']').click()
     if(piece==='q'&&(solved||!TC.help||g.fen()!==start))throw Error(id+' queen')
     // Nach dem Fehlzug rechnet der Trainer kurz die Antwort aus, dann geht es weiter.
     for(let i=0;TC.busy&&i<50;i++)await new Promise(r=>setTimeout(r,2))
    }
    if(!solved||g.get(u.slice(2,4)).type!==u[4])throw Error(id+' promotion')
   }
  }finally{Object.assign(TC,old);tacDone=finish;draw=paint;coFly=fly;boardOk=mark;sel=selected;evalPos=rechne}
 })()`)
 delete w.__under
 q('#tacChat').click()
 assert.equal(run('TC.hinted||TC.help'),false)
 assert.ok(q('#tacDialog .tacReply'))
 assert.ok(q('#tacDialog .tacReply button'))
 q('#tacDialog .tacReply button').click()
 assert.ok(q('#tacDialog .tacReply [aria-live]').textContent)
 assert.equal(run('TC.hinted'),true)
 q('#tacDialog [data-x]').click()
 assert.equal(run('TC.g.fen()'),before)
 run("CO.on=true;trainingCoach=COACHES.find(c=>c.id==='theo');TC.sol.push('g1f3','b8c6');tacTap('e7');tacTap('e5');tacA()")
 assert.ok(q('#prepa').disabled)
 assert.equal(run('TC.state'),'try')
 await new Promise(resolve=>setTimeout(resolve,560))
 assert.equal(run('TC.hintStage'),0)
 assert.equal(run('TC.hinted'),true)
 assert.equal(run('hintSq'),null)
 hint()
 assert.equal(run('TC.hintStage'),1)
 assert.equal(run("TC.state"),'try')
 run(`trainingCoach=null;CO.on=${enabled}`)
}
async function checkCoachRoles(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const keep=run('CO.id')
 // Persönlicher Trainer: keine Rollenangabe
 assert.equal(run('tdRole(coach())'),'')
 // Anderer Kapitelmentor: Rolle wird genannt
 const other=run("(COACHES.find(x=>x.id!==tdMentor().id&&!hjLocked(x.id))||{}).id||''")
 if(other){
  run(`CO.id=${JSON.stringify(other)};goTab('heute')`)
  if(run('tdMentor().id!==coach().id')){
   assert.match(q('#tdTrain .tdWho').textContent,/Mentor/)
   const previous=run("ls.get('ot-coach','')")
   run("ls.set('ot-coach',CO.id);hjUseMentor({m:tdMentor().id})")
   assert.equal(run("ls.get('ot-coach','')"),other)
   assert.equal(run("tdMethod().id"),other)
   run("ls.set('ot-coach',"+JSON.stringify(previous)+")")
   assert.match(run("tdRole(tdMentor())"),/Kapitel \d+|Reise/)
  }
 }
 run(`CO.id=${JSON.stringify(keep)}`)
 // Lotte stammt aus Bauernhain
 assert.equal(run("spPlace(CHARS.find(c=>c.id=='lotte'))"),'Bauernhain')
}
// 1.76.0 (07/08): Einzelübung vor allgemeiner Aussage, verdichtetes Profil
function checkProfile176(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)],txt=s=>(q(s)||{}).textContent||''
 const keep={hero:run('JSON.stringify(HJ.s)'),today:run("ls.get('ot-today','')"),ev:run("ls.get('ot-training-events','')"),tv:run('window.__tv176=TV.data;1'),view:run('view')}
 try{
 run(`ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));ls.set('ot-today','');HJ.s.rst=0;HJ.s.chain=undefined;HJ.s.study=undefined;setView('coach')`)
 run(`window.__G=(id,days,mot,x)=>Object.assign({id,my_color:'w',played_at:Math.floor((Date.now()-days*864e5)/1000),summary:{src:'app',mot:Object.assign({mate:0,hang:0,mated:0,other:0},mot),ph:{o:[0,0,0,1],m:[0,0,0,1],e:[0,0,0,0]}}},x||{})`)
 const show=g=>{run(`TV.data={games:${g},tac:null};CHAIN.data=TV.data;tvRender()`);return all('#tvDevelopment .tvPart').map(e=>e.dataset.part).join()}
 const btns=part=>all(`#tvDevelopment [data-part=${part}] .btn`).length
 const chain=(at,extra={})=>run(`HJ.s.chain={cur:'k',items:{k:Object.assign({t:'mate',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1',pre:'g8h8',best:'d1d8',mine:'h2h3',color:'w',game:1,at:${at},day:hjToday()},${JSON.stringify(extra)})}}`)
 // Keine Daten, keine Übung: ein sinnvoller Einstieg
 assert.equal(show('[]'),'need')
 assert.equal(all('#tvDevelopment .btn').length,0,'keine Aufforderung')
 // Eine geeignete Partie mit konkreter Übung: Übung zuerst, darunter die Datenlage, keine konkurrierende Lernprobe
 const at=run('Math.floor((Date.now()-864e5)/1000)');chain(at)
 assert.equal(show('[__G(1,1,{mate:1})]'),'gains,need')
 assert.equal(all('#tvDevelopment .pri').length,0)
 assert.ok(txt('.tvChain').includes(run('chainTopic(chainCur())')))
 assert.equal(txt('.tvNeedWhy'),run("T('prof.trend.missing',{n:2})"))
 for(const p of ['gains','need'])assert.equal(btns(p),0,'keine Hauptaktion im Profil: '+p)
 // Datenlage: Duplikate, veraltete Partien, fehlende Farbe, fehlende Motivanalyse und Rücksetzung zählen nicht
 show(`[__G(1,1,{mate:1}),__G(1,1,{mate:1}),__G(2,40,{mate:1}),__G(3,2,{mate:1},{my_color:null}),__G(4,3,{},{summary:{src:'app',acc:70,ph:{o:[0,0,0,1]}}})]`)
 assert.equal(txt('.tvNeedWhy'),run("T('prof.trend.missing',{n:2})"),'nur eine geeignete Partie')
 run(`HJ.s.rst=Date.now()-0.5*864e5`);show('[__G(1,1,{mate:1}),__G(2,2,{mate:1}),__G(3,3,{})]');assert.equal(txt('.tvNeedWhy'),run("T('prof.trend.missing',{n:3})"),'zurückgesetzte Daten');run('HJ.s.rst=0')
 // Drei Partien ohne wiederkehrendes Motiv – ein einzelner Fehler begründet keine Schwäche; die Übung bleibt erreichbar
 show('[__G(1,1,{mate:1}),__G(2,2,{}),__G(3,3,{})]')
 assert.equal(q('[data-part=need] .tvFrom'),null);assert.ok(q('.tvNeedClear'));assert.ok(q('.tvChain'))
 assert.ok(!/Mattchance verpasst/.test(txt('#tvDevelopment')))
 // Zwei von drei Partien mit verpasster Mattchance: dieselbe Stichprobe und Motivwahl wie der Tagesplan
 show('[__G(1,1,{mate:1}),__G(2,2,{mate:1}),__G(3,3,{})]')
 assert.ok(txt('[data-part=need] .tvFrom p').startsWith('In 2 von 3 ausgewerteten Partien der letzten 28 Tage hast du eine Mattchance verpasst.'))
 assert.equal(run("devObs().r.motif"),run("ST_LEARNING.tacticFocus(tdEvents().items,Date.now(),TV.data.games,tvPuzzleRating(),0).motif"))
 assert.equal(run("ls.get('ot-today','')"),'','kein Tagesplan durch den Profilbesuch')
 // Mit Hilfe gelöst bleibt sichtbar, die selbstständige Wiederholung steht getrennt
 chain(at,{orig:{first:'bad',day:'2026-01-01',solo:false,help:true,t:1},cmp:{first:'good',day:'2026-01-01',solo:true,t:1},rep:{due:'2026-01-03'}});show('[__G(1,1,{mate:1})]')
 assert.ok(txt('.tvChainSteps li[data-step=orig]').includes(run("T('chain.help')")));assert.ok(txt('.tvChainSteps li[data-step=rep]').includes(run("T('chain.rep.due',{d:chainDay('2026-01-03')})")))
 // 08: Berechnung hinter „Wie wird das ermittelt?“, Verlauf zuletzt, Detailansicht setzt nichts zurück
 assert.equal(all('#tvDevelopment .tvFromWhy summary').filter(x=>x.textContent===run("T('prof.howTitle')")).length,1)
 assert.equal(q('#tvDevelopment [data-part=charts]'),null);assert.ok(q('#tvStats [data-part=charts]'),'Der Verlauf hat seine eigene Karte')
 const d=q('#tvDevelopment .tvFromWhy'),data=run('TV.data'),before=run('JSON.stringify(HJ.s.chain)')
 d.open=true;d.dispatchEvent(new w.Event('toggle'))
 assert.ok(run('TV.data')===data,'geladene Daten bleiben');assert.equal(run('JSON.stringify(HJ.s.chain)'),before);assert.ok(q('#tvDevelopment .tvFromWhy').open)
 }finally{
  run(`TV.data=window.__tv176;HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave();ls.set('ot-today',${JSON.stringify(keep.today)});ls.set('ot-training-events',${JSON.stringify(keep.ev)});setView(${JSON.stringify(keep.view)})`)
 }
}
// 1.76.0 (06): Lernziele in den Untertiteln der freien Übungen
function checkTiles176(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const keep=run('view');run("setView('training');trAll()")
 try{
 const cards=[...w.document.querySelectorAll('#trainingFree [data-td]:is([data-td^=free-],[data-td^=moves-]):not([data-td=free-study])')]
 assert.deepEqual(cards.map(b=>b.dataset.td),['free-own','free-game','free-gegner','free-taktik','moves-2','moves-3','moves-5','moves-8','free-endspiel'])
 // Jede Karte sagt, worum es geht: eigener Stand oder Lernziel, nie nur ein Titel
 for(const b of cards)assert.ok(b.querySelector('small')?.textContent.trim(),b.dataset.td)
 assert.equal(q(':is(#today,#trAllW) .stgl'),null)

 // Ziele der Aktionen bleiben
 assert.equal(run("trainingOptions().map(o=>o[0]+':'+o[5]).join()"),'taktik:tactics,endspiel:basics,own:apply,game:apply,gegner:apply')
 }finally{run(`setView(${JSON.stringify(keep)})`)}
}
// 1.76.0 – TODO 3 A: Kategorie und Auswahl (01), laufender Import (02), Fehler und Wiederholung (03), Engine-Hinweis (04), mobile Auswahl (05)
// 1.77.0: Talk-Picker (/ → Schachpartie), offene Herausforderung und Chat-Spalte neben der Freundespartie.
async function checkPicker177(){
 const src=fs.readFileSync(path.join(root,'js/st-reference.js'),'utf8')
 const dom=new JSDOM('<!doctype html><html lang="de"><head></head><body><div id="host"></div></body></html>',{runScripts:'outside-only',pretendToBeVisual:true})
 const w=dom.window,flush=()=>new Promise(r=>setTimeout(r,0)),calls=[];let fail=null
 w.OC={generateUrl:p=>'/nc/index.php'+p,requestToken:'rt177'}
 w.fetch=async(u,o)=>{calls.push({u,o});if(fail)return{ok:false,status:fail,json:async()=>({})};
  if(String(u).includes('/api/players'))return{ok:true,status:200,json:async()=>[{id:'anna',name:'Anna'},{id:'ben',name:'Ben'}]}
  return{ok:true,status:200,json:async()=>({id:9,link:'https://nc/apps/schachtrainer/match/9'})}}
 w.eval(src)
 const reg=w._vue_richtext_custom_picker_elements&&w._vue_richtext_custom_picker_elements['schachtrainer-match']
 assert.ok(reg&&typeof reg.callback==='function','Picker ist bei Nextcloud registriert');assert.equal(reg.id,'schachtrainer-match')
 const host=w.document.getElementById('host'),out=reg.callback(host,{providerId:'schachtrainer-match',accessible:true}),box=out.element
 assert.equal(box.tagName,'DIV','kein Formular – natives submit darf Nextcloud nicht erreichen');assert.equal(host.firstChild,box)
 const q=s=>box.querySelector(s),go=q('.stpick-go')
 assert.equal(q('h3').textContent,'Schachpartie');assert.ok(q('input[value=pick]').checked&&go.disabled);q('input[value=open]').click()
 assert.equal(q('.stpick-who').hidden,true);assert.equal(go.disabled,false)
 const links=[];box.addEventListener('submit',e=>links.push(e.detail));let cancelled=0;box.addEventListener('cancel',()=>cancelled++)
 // Offene Herausforderung: leerer Gegner, gewählte Farbe, Link an Nextcloud
 const col=q('.stpick-col');col.value='b';col.dispatchEvent(new w.Event('change'))
 go.click();go.click();await flush();await flush()
 const posts=calls.filter(c=>c.o&&c.o.method==='POST')
 assert.equal(posts.length,1,'kein doppeltes Anlegen');assert.equal(posts[0].u,'/nc/index.php/apps/schachtrainer/api/matches')
 assert.deepEqual(JSON.parse(posts[0].o.body),{opponent:'',color:'b'});assert.equal(posts[0].o.headers.requesttoken,'rt177')
 assert.deepEqual(links,['https://nc/apps/schachtrainer/match/9'])
 // Gegner auswählen: ohne Auswahl kein Start, Suche ab zwei Zeichen, Auswahl markiert
 const out2=reg.callback(host,{}),b2=out2.element,q2=s=>b2.querySelector(s),go2=q2('.stpick-go');const l2=[];b2.addEventListener('submit',e=>l2.push(e.detail))
 const pick=q2('input[value=pick]');pick.checked=true;pick.dispatchEvent(new w.Event('change'))
 assert.equal(q2('.stpick-who').hidden,false);assert.equal(go2.disabled,true,'ohne Gegner kein Start')
 const inp=q2('.stpick-q');inp.value='a';inp.dispatchEvent(new w.Event('input'));await new Promise(r=>setTimeout(r,300))
 assert.equal(calls.filter(c=>String(c.u).includes('/api/players')).length,0,'erst ab zwei Zeichen suchen')
 inp.value='an';inp.dispatchEvent(new w.Event('input'));await new Promise(r=>setTimeout(r,300));await flush()
 const opts=[...b2.querySelectorAll('[role=option]')];assert.deepEqual(opts.map(o=>o.textContent),['Anna','Ben'])
 opts[0].click();assert.equal(go2.disabled,false);assert.equal(b2.querySelector('[role=option][aria-selected=true]').textContent,'Anna')
 inp.value='be';inp.dispatchEvent(new w.Event('input'));assert.ok(go2.disabled);assert.equal(q2('[role=option]'),null)
 inp.value='an';inp.dispatchEvent(new w.Event('input'));await new Promise(r=>setTimeout(r,300));q2('[role=option]').click()
 // Fehler: Meldung, Knopf wieder frei, kein Link
 fail=404;go2.click();await flush();await flush()
 assert.equal(q2('.stpick-msg').textContent,'Der Schachtrainer ist für dich nicht verfügbar.')
 assert.equal(l2.length,0);assert.equal(go2.disabled,false)
 fail=null;go2.click();await flush();await flush()
 assert.deepEqual(JSON.parse(calls.filter(c=>c.o&&c.o.method==='POST').at(-1).o.body),{opponent:'anna',color:'r'});assert.equal(l2.length,1)
 const b3=reg.callback(host,{}).element;let c3=0;b3.addEventListener('cancel',()=>c3++);b3.querySelector('.stpick-cancel').click();assert.equal(c3,1)
 // Englische Oberfläche
 w.document.documentElement.lang='en';w.eval(src);assert.equal(w.__stPickRender(host).element.querySelector('h3').textContent,'Chess game')
 dom.window.close()
}
async function checkAlerts179(w){
 const fixture=require('./personal-fixture.cjs')
 const dom=new JSDOM(fixture.html,{url:'https://cloud.example/settings',runScripts:'outside-only'})
 const win=dom.window,run=s=>w.eval(s),q=s=>win.document.querySelector(s)
 let sent=null,fail=false,reads=0,zen=null,minutes=null
 win.OC={generateUrl:p=>'/nc'+p,requestToken:'test'}
 win.fetch=async(url,o)=>{
  assert.equal(o.headers.requesttoken,'test')
  if(url==='/nc/apps/schachtrainer/api/ui')({zen,planMinutes:minutes}=JSON.parse(o.body))
  else{
   assert.equal(url,'/nc/apps/schachtrainer/api/alerts')
   if(o.method==='PUT')sent=JSON.parse(o.body)
   else reads++
  }
  return {ok:!fail,json:async()=>({ok:true,settings:null})}
 }
 try{
  fixture.scripts.forEach(code=>win.eval(code))
  assert.equal(reads,0)
  q('#stp-zen').click()
  assert.equal(zen,'0')
  const duration=q('#stp-minutes')
  assert.equal(duration.value,'10')
  for(const n of ['0','5','10','20']){
   duration.value=n;duration.dispatchEvent(new win.Event('change'))
   assert.equal(minutes,n)
  }
  q('#stp-motion').click()
  assert.equal(win.localStorage.getItem('ot-journey-motion'),'0')
  q('#bellSettings').open=true
  await q('#bellSettings').ontoggle()
  assert.equal(reads,1)
  assert.equal(win.document.querySelectorAll('#bellPanel fieldset').length,3)
  assert.equal(win.document.querySelectorAll('#bellPanel input:checked').length,0)
  assert.equal(win.document.querySelectorAll('#bellPanel input').length,8)
  assert.equal(q('#bell-from').closest('label').querySelector('span').textContent,'Ruhezeit ab')
  assert.equal(q('#bellSave').textContent,'Speichern')
  assert.equal(win.document.querySelectorAll('#bellPanel .bellExample').length,8)
  assert.equal(win.document.querySelectorAll('#bellPanel .bellGroup[open]').length,0)
  assert.equal(q('input[value=review]').closest('.bellOption').querySelector('p').textContent,run("T('bell.msg.review')"))
  assert.equal(run("new Set(['gustav','erna','theo','fridolin','irina'].map(mentorCue)).size"),5)
  assert.ok(q('input[value=pause]').closest('.bellOption').querySelector('p').textContent.includes(run("T('lesson.erna')")))
  assert.equal(run("bellPracticeItem('invalid')"),null)
  assert.equal(run("bellPracticeItem('hold').skill"),'hold')
  assert.equal(run("studyLevel(bellPracticeItem('pause').position)<=2"),true)
  assert.ok(run("studyValid(bellPracticeItem('pause').position)"))
  q('#bellPanel input[value=rival]').click()
  assert.equal(win.document.querySelectorAll('.bellGroup>summary small')[1].textContent,'1 / 2')
  await q('#bellSave').onclick()
  assert.equal(JSON.stringify(sent.types),'["rival"]')
  assert.equal(sent.from,22)
  assert.equal(sent.until,8)
  assert.equal(q('#bellStatus').textContent,run("T('bell.saved')"))
  fail=true
  await q('#bellSave').onclick()
  assert.equal(q('#bellStatus').textContent,run("T('rn.fail')"))
  assert.equal(q('#bellSave').disabled,false)
  const before=run("ls.get('ot-spsave','')")
  await run("bellGo('rivalinvalid')")
  assert.equal(run("ls.get('ot-spsave','')"),before)
 }finally{
  dom.window.close()
 }
}
async function checkNotes178(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),wait=()=>new Promise(r=>setTimeout(r,10))
 run(`window.__rnOld={api,nc:window.__NC,srv:window.__SERVER,view,confirm};window.__SERVER=true;window.__NC={uid:'a'};window.confirm=()=>{throw Error('Rückfrage des Browsers')}
 window.__rnCalls=[];window.__rnData={moves:['e2e4','c7c5','g1f3'],side:'b',revision:'r',notes:{},shares:[]}
 api=async(u,o)=>{
  if(u.startsWith('/api/shared/'))return {moves:__rnData.moves,ply:2,from:'Anna',question:'Warum?'}
  if(u.startsWith('/api/players'))return [{id:'ben',name:'Ben'}]
  if(!u.startsWith('/api/review/'))return u==='/api/matches'?[]:{}
  if(!o)return __rnData
  const b=JSON.parse(o.body);__rnCalls.push(b)
  if(b.action==='share')return {ref:'xyz',recipient:b.recipient,ply:b.ply,link:'https://cloud.example/'}
  return {ok:true}
 }`)
 try{
  assert.equal(run("rnMatch({status:'active',uci:['e2e4'],result:'1-0'})"),false)
  assert.ok(run("rnReplay({fen:'7k/8/8/8/8/8/8/K7 b - - 0 14',moves:['h8g8']}).labels[1].startsWith('14…')"))
  await run("rnOpen('game-12')")
  assert.equal(run('mode'),'discuss');assert.ok(q('#rnText'))
  q('#bn').click()
  const type=v=>{q('#rnText').value=v;q('#rnText').dispatchEvent(new w.Event('input'))}
  type('Privat');q('#bn').click();assert.equal(q('#rnText').value,'')
  type('Zweiter Zug');q('#bp').click();assert.equal(q('#rnText').value,'Privat')
  q('#rnSave').click();await wait();assert.equal(run('__rnCalls[0].ply'),1)
  q('#bflip').click();assert.equal(q('#rnText').value,'Privat')
  q('#rnShare').click();assert.equal(q('#rnAsk').value,'')
  q('#rnFind').value='Ben';q('#rnFind').dispatchEvent(new w.Event('input'));await new Promise(r=>setTimeout(r,300))
  q('#rnPeople button').click();q('#rnAsk').value='Warum?';q('#rnGrant').click();await wait()
  assert.equal(run('__rnCalls[1].text'),'Warum?');assert.ok(run('__rnCalls[1].hide'))
  assert.ok(!run('JSON.stringify(__rnCalls[1])').includes('Privat'))
  // Rückfrage über dem Teilen-Fenster: Abbrechen ändert nichts und lässt Teilen offen
  q('#rnLinks button:last-child').click();assert.ok(!q('#askw').classList.contains('hide'));q('#askw [data-no]').click();await wait()
  assert.equal(run('__rnCalls.length'),2);assert.ok(!q('#sow').classList.contains('hide'))
  q('#rnLinks button:last-child').click();q('#askw [data-yes]').click();await wait();assert.equal(run('__rnCalls[2].action'),'revoke')
  q('#sow [data-x]').click();q('#rnDelete').click();q('#askw [data-no]').click();await wait();assert.equal(run('__rnCalls.length'),3)
  q('#rnDelete').click();q('#askw [data-yes]').click();await wait()
  assert.equal(run('__rnCalls[3].action'),'delete');assert.equal(q('#rnText').value,'')
  q('#bn').click();assert.equal(q('#rnText').value,'Zweiter Zug')
  q('#spback').click();assert.ok(run("PV.on&&view==='coach'"))
  await run("rnOpen(null,'x',2)");assert.equal(run('RN.i'),2);assert.equal(q('#rnText'),null);assert.equal(q('#rnShare'),null)
  q('#spback').click();assert.equal(run('view'),'heute')
 }finally{
  run("api=__rnOld.api;window.__SERVER=__rnOld.srv;window.__NC=__rnOld.nc;window.confirm=__rnOld.confirm;rnDrafts.clear();PV.on=false;setView(__rnOld.view)")
 }
}
async function checkTalk177(w){
 const run=s=>w.eval(s),rj=s=>JSON.parse(w.eval('JSON.stringify('+s+')')),q=s=>w.document.querySelector(s),txt=s=>(q(s)||{}).textContent||''
 const flush=()=>new Promise(r=>setTimeout(r,0)),until=async f=>{for(let i=0;i<80&&!f();i++)await new Promise(r=>setTimeout(r,10));assert.ok(f(),'Zustand nicht erreicht')}
 run("window.__keep177={api,srv:window.__SERVER,nc:window.__NC,fetch:window.fetch,mm:window.matchMedia,view,MTd:MT.d,MTid:MT.id,list:MT.list}")
 try{
 run(`window.__SERVER=true;localStorage.setItem('ot-konto','tester');window.__NC=Object.assign({},window.__NC,{talk:true,uid:'tester',webroot:'/nc'});window.matchMedia=undefined
  window.__mreq=[];window.__mdata={};api=async(u,o)=>{__mreq.push([u,o&&o.method||'GET']);if(u==='/api/matches')return[];const m=u.match(/^\\/api\\/matches\\/(\\d+)(\\/\\w+)?$/);if(m){if(window.__mfail&&m[2])throw Object.assign(new Error(window.__mfail),{status:409});return __mdata[m[1]+(m[2]||'')]||__mdata[m[1]]}return{}}
  window.__treq=[];window.__tpoll=null;window.__tfail=false
  window.fetch=(u,o)=>{u=String(u);if(!u.includes('/spreed/'))return __keep177.fetch.call(window,u,o);const body=o&&o.body?JSON.parse(o.body):null;__treq.push({u,method:o&&o.method||'GET',body})
   const ok=data=>Promise.resolve({ok:true,status:200,json:async()=>({ocs:{meta:{status:'ok'},data}})})
   if(u.endsWith('/v4/room'))return ok({token:'tk7'})
   if(/\\/chat\\/tk7$/.test(u)&&o&&o.method==='POST'){if(__tfail)return Promise.resolve({ok:false,status:500,json:async()=>({})});return ok({id:50,actorType:'users',actorId:'tester',actorDisplayName:'René',message:body.message})}
   if(u.includes('lookIntoFuture=0'))return ok([{id:10,actorType:'users',actorId:'anna',actorDisplayName:'Anna',message:'Viel Glück!'},{id:11,systemMessage:'conversation_created',actorId:'anna',message:'{actor} hat die Unterhaltung erstellt'},{id:9,actorType:'users',actorId:'tester',actorDisplayName:'René',message:'Hallo {mention-user1}',messageParameters:{'mention-user1':{name:'Anna'}}}])
   if(u.includes('lookIntoFuture=1'))return new Promise((res,rej)=>{window.__tpoll=data=>{window.__tpoll=null;data?ok(data).then(res):res({ok:true,status:304,json:async()=>null})};if(o&&o.signal)o.signal.addEventListener('abort',()=>{window.__tpoll=null;rej(Object.assign(new Error('abort'),{name:'AbortError'}))})})
   return ok(null)}
  __mdata['5']={id:5,my:'w',opp:'anna',oppName:'Anna',white:'René',black:'Anna',uci:['e2e4'],status:'active',myTurn:false,link:'https://nc/m/5'}`)
 run("mtOpen(5,__mdata['5'])");await flush()
 assert.deepEqual([...q('#preprow').querySelectorAll('button:not(.hide)')].map(e=>e.id),['prepa','mtchatt','prepb','mtNotes'])
 q('#prepa').click();assert.ok(q('#mtEnde [data-mx=offer]')&&q('#mtEnde [data-mx=resign]')&&q('#mtTools').classList.contains('hide'))
 q('#mtEnde .krZu').click();assert.ok(q('#mtEnde').classList.contains('hide')&&!q('[data-mx=resign]'));q('#prepa').click();assert.ok(!q('#mtEnde').classList.contains('hide'))
 q('#prepb').click();assert.equal(q('#mxNotes').checked,false)
 assert.ok(q('[data-mx=live]')===null&&q('[data-mx=propose]'))
 assert.ok(!run("mtPGN(MT.d)").includes('privat'))
 // Echte PGN, kein Überschreiben einer fremden Datei oder Nutzung der alten TXT-Kennung.
 const dav=await run(`(async()=>{
  const orig=window.fetch,puts=[],d={...MT.d,id:75432,created:1767225600}
  const key=JSON.stringify(['tester',d.id])
  try{
   ls.set('ot-match-etag-'+key,'oldtxt')
   ls.set('ot-match-timed-export-etag-'+key,'')
   window.fetch=async(path,o)=>{
    if(o.method==='MKCOL')return {status:405}
    puts.push({path,headers:o.headers,body:o.body})
    return {status:puts.length===1?201:412,headers:{get:()=> 'first'}}
   }
   const pgn=mtPGN(d,{1:'privat'})
   await mtFile(d,pgn)
   const status=await mtFile(d,pgn)
   return {puts,conflict:status===T('mx.conflict')}
  }finally{window.fetch=orig;ls.set('ot-match-etag-'+key,'');ls.set('ot-match-timed-export-etag-'+key,'')}
 })()`)
 assert.equal(dav.puts[0].path,'/nc/remote.php/dav/files/tester/Schachtrainer/Partien/2026/01/2026_01_01_00_00 Export-75432.pgn')
 assert.equal(dav.puts[0].headers['If-None-Match'],'*')
 assert.equal(dav.puts[0].headers['Content-Type'],'application/x-chess-pgn;charset=utf-8')
 assert.ok(dav.puts[0].body.includes('1. e4 {privat}'))
 assert.equal(dav.puts[1].headers['If-Match'],'first')
 assert.ok(dav.conflict)
 assert.ok(run("mtPGN(MT.d,{1:'privat'})").includes('1. e4 {privat}'))
 assert.ok(run("mtPGN(MT.d,{},mtReplay().positions[1],'Frage')").includes('[SetUp "1"]'))
 assert.ok(run("mtMessage('[♟ 5/1 · 1. e4] Hallo')").includes('data-jump="1"'))
 assert.ok(!run("mtMessage('[♟ 6/1 · 1. e4] Hallo')").includes('data-jump'))
 assert.equal(run('__treq.length'),0);q('#mtchatt').click();await until(()=>run('!!window.__tpoll'))
 // Chat-Spalte: Raum mit dem Gegner, Verlauf ohne Systemmeldungen, eigene Nachricht markiert
 assert.equal(q('#mtchat').classList.contains('hide'),false,'Chat neben der Freundespartie sichtbar')
 const room=rj('__treq[0]');assert.equal(room.u,'/nc/ocs/v2.php/apps/spreed/api/v4/room');assert.deepEqual(room.body,{roomType:1,invite:'anna'})
 assert.ok(run('__treq[1].u').includes('setReadMarker=0'),'Verlauf setzt keinen Lesezeiger')
 let items=[...w.document.querySelectorAll('#mtmsgs li')];assert.deepEqual(items.map(li=>li.querySelector('p').textContent),['Hallo Anna','Viel Glück!'])
 assert.equal(items[0].className,'cobub me','eigene Nachricht wie der Trainer, rechts');assert.equal(items[1].className,'obub','Gegner wie ein Bot, links');assert.equal(items[0].querySelector('b').textContent,run("T('chat.you')"))
 assert.equal(txt('#mtchath'),run("T('chat.with',{n:'Anna'})"));assert.equal(q('#mtchatt').getAttribute('aria-expanded'),'true')
 assert.equal(q('.mtchatx').getAttribute('href'),'/nc/index.php/call/tk7');assert.equal(q('.mtchatx').getAttribute('target'),'_top')
 assert.ok(run('__treq.at(-1).u').includes('lastKnownMessageId=11'),'Langabruf ab der letzten Nachricht')
 // Neue Nachricht kommt über den Langabruf
 run("__tpoll([{id:12,actorType:'users',actorId:'anna',actorDisplayName:'Anna',message:'Dein Zug war stark'}])");await until(()=>w.document.querySelectorAll('#mtmsgs li').length===3)
 // Zugeklappt: Zähler für Ungelesenes, Aufklappen setzt ihn zurück
 q('#mtchatt').click();assert.equal(q('#mtchatt').getAttribute('aria-expanded'),'false');assert.ok(q('#mtchatb').classList.contains('hide'))
 await until(()=>run('!!window.__tpoll'));run("__tpoll([{id:13,actorType:'users',actorId:'anna',actorDisplayName:'Anna',message:'Noch da?'}])");await until(()=>!!q('.mtunread'))
 assert.equal(txt('.mtunread'),'1');assert.equal(q('.mtunread').getAttribute('aria-label'),run("T('chat.unread',{n:1})"))
 q('#mtchatt').click();assert.equal(q('.mtunread'),null);assert.equal(run('TCH.unread'),0)
 // Senden mit Enter, Umschalt+Enter sendet nicht
 const ta=q('#mtchatin');ta.value='Gleich';ta.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',shiftKey:true,bubbles:true}));assert.equal(run("__treq.filter(r=>r.method==='POST'&&r.u.endsWith('/chat/tk7')).length"),0)
 ta.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));await until(()=>run("__treq.some(r=>r.method==='POST'&&r.u.endsWith('/chat/tk7'))"))
 await until(()=>[...w.document.querySelectorAll('#mtmsgs li')].some(li=>li.querySelector('p').textContent==='Gleich'))
 assert.deepEqual(rj("__treq.find(r=>r.method==='POST'&&r.u.endsWith('/chat/tk7')).body"),{message:'Gleich'});assert.equal(q('#mtchatin').value,'')
 // Fehler beim Senden: Hinweis, Text bleibt stehen
 run('__tfail=true');q('#mtchatin').value='Nochmal';q('#mtchatf').dispatchEvent(new w.Event('submit',{cancelable:true}));await until(()=>txt('#mtchatb .hint')===run("T('chat.failed')"))
 assert.equal(q('#mtchatin').value,'Nochmal');run('__tfail=false')
 run("window.__origSend=tchApi;tchApi=(p,o)=>p.startsWith('v1/chat/')&&o?.method==='POST'?new Promise(r=>window.__finishSend=r):__origSend(p,o)")
 q('#mtchatin').value='An Anna';run('tchSend()')
 run("MT.d={...MT.d,opp:'clara',oppName:'Clara'};tchSync()")
 assert.equal(q('#mtchatin').value,'');assert.equal(run('TCH.open'),false)
 q('#mtchatt').click();await until(()=>run('TCH.loaded'))
 q('#mtchatin').value='An Clara';q('#mtchatin').dispatchEvent(new w.Event('input'))
 run("__finishSend({id:222,message:'An Anna'});tchApi=__origSend");await flush()
 assert.equal(q('#mtchatin').value,'An Clara');assert.ok(!txt('#mtmsgs').includes('An Anna'))
 // Freundespartie verlassen: Langabruf endet, Chat verschwindet
 run("setMode('learn')");await flush();assert.ok(q('#mtchat').classList.contains('hide'));assert.equal(run('window.__tpoll'),null,'kein Abruf im Hintergrund');assert.equal(run('TCH.opp'),null)
 // Offene Herausforderung (Ersteller): kein Chat, Zurückziehen mit Rückfrage
 run(`__mdata['6']={id:6,my:'b',opp:'*',oppName:'',uci:[],status:'open',myTurn:false,link:'https://nc/m/6'};__mdata['6/withdraw']={id:6,my:'b',opp:'*',oppName:'',uci:[],status:'done',reason:'withdrawn',result:'',link:'https://nc/m/6'};__treq=[]`)
 run("mtOpen(6,__mdata['6'])");await flush()
 assert.ok(q('#mtchat').classList.contains('hide'),'kein Chat ohne Gegner');assert.equal(run('__treq.length'),0,'kein Talk-Abruf ohne Gegner')
 assert.equal(txt('#otitle'),'♟ '+run("T('mt.open.short')"));assert.equal(txt('#prepa'),run("T('mt.open.withdraw')"));assert.equal(txt('#otext'),run("T('mt.open.share')"))
 q('#prepa').click();assert.equal(txt('#prepa'),run("T('mt.open.withdrawq')"));assert.equal(run("__mreq.filter(r=>r[0].endsWith('/withdraw')).length"),0,'erst nach Rückfrage')
 q('#prepa').click();await until(()=>run("MT.d.status==='done'"));assert.equal(txt('#olabel'),run("T('mt.open.withdrawn')"))
 // Offene Herausforderung (Fremder): annehmen, danach normale Partie mit Chat
 run(`__mdata['7']={id:7,status:'open',creator:'Bert',seat:'w',uci:[],link:'https://nc/m/7',canJoin:true};__mdata['7/join']={id:7,my:'w',opp:'bert',oppName:'Bert',white:'René',black:'Bert',uci:[],status:'active',myTurn:true,link:'https://nc/m/7'}`)
 run("mtOpen(7,__mdata['7'])");await flush()
 assert.equal(txt('#otitle'),'♟ '+run("T('mt.open.title',{n:'Bert'})"));assert.equal(txt('#prepa'),run("T('mt.open.accept')"));assert.ok(q('#prepa').classList.contains('pri'),'Annehmen ist die Hauptaktion')
 assert.ok(q('#mtchat').classList.contains('hide'))
 q('#prepa').click();await until(()=>run("MT.d&&MT.d.status==='active'"));assert.equal(run("__mreq.filter(r=>r[0]==='/api/matches/7/join'&&r[1]==='POST').length"),1)
 assert.equal(txt('#otitle'),run("T('mt.vs',{n:'Bert'})"));assert.ok(q('#otitle .hmFace .krBild').dataset.ui&&run("document.querySelector('#otitle .krBild').getAttribute('style')").includes('/avatar/bert/'),'Bild des Gegners statt des Bauern im Titel');assert.equal(q('#mtchatin').value,'');q('#mtchatt').click();await until(()=>run('!!window.__tpoll'));assert.deepEqual(rj("__treq.find(r=>r.u.endsWith('/v4/room')).body"),{roomType:1,invite:'bert'})
 // Annehmen scheitert (schon vergeben): Meldung, kein Wechsel
 run("setMode('learn')");run(`__mdata['8']={id:8,status:'open',creator:'Clara',seat:'b',uci:[],link:'https://nc/m/8',canJoin:true};window.__mfail='Die Herausforderung ist schon vergeben.'`)
 run("mtOpen(8,__mdata['8'])");await flush();q('#prepa').click();await until(()=>txt('#otext').includes('schon vergeben'));run('window.__mfail=null')
 // Ohne Talk keine Chat-Spalte
 run("setMode('learn');window.__NC=Object.assign({},window.__NC,{talk:false});__treq=[]");run("mtOpen(5,__mdata['5'])");await flush()
 assert.ok(q('#mtchat').classList.contains('hide'));assert.equal(run('__treq.length'),0)
 // Liste: offene Herausforderung mit eigenem Namen statt leerem Gegner
 run("MT.list=[__mdata['6'].status?Object.assign({},__mdata['6']):null];SP.games=[];spSetup('freunde')");assert.ok(txt('#so-friends').includes(run("T('mt.open.short')")));run('spSeiteZu()')
 // Mobile: zugeklappt starten
 run("setMode('learn');window.__NC=Object.assign({},window.__NC,{talk:true});TCH.open=null;window.matchMedia=q=>({matches:/max-width/.test(q)})");run("mtOpen(5,__mdata['5'])");await flush()
 assert.equal(q('#mtchatt').getAttribute('aria-expanded'),'false');assert.ok(q('#mtchatb').classList.contains('hide'))
 }finally{
  run("try{setMode('learn')}catch(e){};TCH.open=null;api=__keep177.api;window.__SERVER=__keep177.srv;window.__NC=__keep177.nc;window.fetch=__keep177.fetch;window.matchMedia=__keep177.mm;MT.d=__keep177.MTd;MT.id=__keep177.MTid;MT.list=__keep177.list;mtStop();setView(__keep177.view)")
 }
}
// Freie Partien: Schließt ab, was gegen diesen Gegner in der Geschichte oder im Kalender gerade dran ist, und nennt die Szenen.
// Die Kreise unter „Spielen“ tippen, bis Farbe und Zeit stimmen
function einstellen(w,col,tc){const B=w.document,k=id=>B.querySelector('#'+id);for(let i=0;i<3&&!k('prFarbe').querySelector('.'+col);i++)k('prFarbe').click();for(let i=0;tc&&i<4&&k('prUhr').textContent.trim()!==tc;i++)k('prUhr').click()}
function freiVon(w,id){const dran=[];for(let k;(k=w.eval(`spStep('${id}')?.k`));){dran.push(k);w.eval(`HJ.s.done[${JSON.stringify(k)}]=4`)}return dran}
async function checkSpecial176(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),all=s=>[...w.document.querySelectorAll(s)],txt=s=>(q(s)||{}).textContent||''
 const keep={save:run("ls.get('ot-spsave','')"),cust:run("ls.get('ot-chars','{}')"),stg:run('stgAllOn()'),col:run("ls.get('ot-ngcol','w')"),tc:run('CK.tc'),hero:run('JSON.stringify(HJ.s)'),co:run('JSON.stringify({id:CO.id,on:CO.on})'),sc:run('SP.c'),today:run("ls.get('ot-today','')"),ev:run("ls.get('ot-training-events','')")}
 run("window.__ls176=JSON.stringify(Object.entries(localStorage));window.__view176=view");
 run("window.__api176=api;window.__srv176=window.__SERVER;window.__bots176=SP.bots;window.__mm176=window.matchMedia;window.__stg176=stgCur")
 const save=JSON.stringify({c:'lotte',side:'w',m:['e2e4'],ck:null,tc:'off',say:'',ts:Date.now()})
 const flush=()=>new Promise(r=>setTimeout(r,0))
 try{
 run(`stgAllSet(true);ls.set('ot-spsave',${JSON.stringify(save)});CUST={};saveCust();SP.bots=[];window.__SERVER=true;window.__posts=[];window.__me={engine:{remote:true}}
  api=async(u,o)=>{if(u==='/api/me')return __me;if(u==='/api/bots'&&o&&o.method==='POST'){__posts.push(JSON.parse(o.body));if(window.__postFail)throw window.__postFail;return{id:99,status:'queued'}}if(u==='/api/bots')return{bots:SP.bots};return{}}
  setView('spiel');engHint.done=0;SPV.eng='checking';engHint()`)
 await flush();await flush()
 assert.equal(run('SPV.eng'),'ok')
 const V=run("spLists().reise.find(spOk).id")
 // 01: „Alle Bots“ ist nur eine Liste. Leere Spezial-Kategorie: Hinweis und Werkzeuge, kein Start
 freiVon(w,V);run('spSetup()');assert.equal(q('#spsetup [data-pract],#spsetup [data-spcol],#spsetup [data-sptc]'),null,'Farbe und Zeit stehen auf der Karte')
 q('[data-spg=spezial]').click();assert.equal(q('#spsetup .btn.pri'),null)
 assert.equal(txt('#spsetup .spempty'),run("T('sp.emptySpecial')"));assert.ok(q('[data-spbuild=import]')&&q('[data-spbuild=create]'))
 // Unfertige und fehlgeschlagene Importe zählen nicht als Gegner
 run("SP.bots=[{id:1,site:'lichess',name:'Fuchs',status:'running',progress:10},{id:2,site:'lichess',name:'Bär',status:'error',msg:'Zeitüberschreitung'}];spRender()")
 assert.ok(q('#spsetup .spempty'))
 // Farbe und Zeit gelten für jeden Gegner, bis eine Partie beginnt
 run(`cpOpen('${V}')`);q('#prFarbe').focus();q('#prFarbe').click();assert.equal(w.document.activeElement,q('#prFarbe'),'Fokus bleibt');einstellen(w,'b','5+3')
 assert.equal(run("SPV.w.col+'|'+SPV.w.tc"),'b|5+3');assert.ok(txt('#prStand').endsWith('5+3'));run("$('cpw').__close()")
 q('[data-spbuild=create]').click();q('#cedn').value='Brettfuchs';q('#cedok').click()
 const F=w.document.activeElement.dataset.spc;assert.equal(txt(`#spsetup [data-spc="${F}"] b`),'Brettfuchs','Die neue Figur steht in der Liste und hat den Fokus');assert.equal(q('#spsetup .spempty'),null)
 q(`#spsetup [data-spc="${F}"]`).click();assert.equal(txt('#cpw .cpname'),'Brettfuchs');assert.ok(q('#prFarbe .krFarbe').matches('.b'));assert.equal(txt('#prUhr'),'5+3')
 assert.equal(run("ls.get('ot-spsave','')"),save);run("$('cpw').__close()")
 // Revanchebonus gehört nur zu seinem Gegner
 run(`HJ.s.riv={'${V}':{lv:0,next:0,on:1}};cpOpen('${V}')`);assert.ok(q('#cpw .sprv'))
 run(`cpOpen('${F}')`);assert.equal(q('#cpw .sprv'),null);run("$('cpw').__close();HJ.s.riv={};spRender()")
 run(`delete CUST['${F}'];saveCust();spSetup()`);q('[data-spg=spezial]').click();assert.ok(q('#spsetup .spempty'))
 // Abbrechen verändert weder Partie noch Spielstand
 q('#spsetup .pgBack').click();assert.equal(run("ls.get('ot-spsave','')"),save);run('SPV.w=null')
 // 02: Auftrag sichtbar unter den beiden Aktionen, Status aus dem Server
 run(`SP.bots=[{id:7,site:'lichess',name:'Kasparow',status:'queued',progress:0}];spSetup()`);q('[data-spg=spezial]').click()
 const rows=()=>all('#spsetup .spG > *').map(e=>e.dataset.spbuild||('bot'+(e.dataset.spbot||''))||e.dataset.spc)
 assert.deepEqual(rows().slice(0,3),['import','create','bot7'])
 const st=()=>txt('[data-spbot="7"] .spstate')
 assert.equal(st(),run("T('sp.waiting')"))
 q('[data-spg=reise]').focus();const y0=w.scrollY
 run("SP.bots=[{id:7,site:'lichess',name:'Kasparow',status:'running',progress:0}];spBotsUpdate()")
 assert.equal(st(),run("T('sp.building')"),'ohne belastbaren Wert keine Prozentangabe')
 const said=txt('#splive');assert.ok(said.includes('Kasparow'),'Statuswechsel angesagt')
 run("SP.bots=[{id:7,site:'lichess',name:'Kasparow',status:'running',progress:65}];spBotsUpdate()")
 assert.equal(st(),run("T('sp.buildingPct',{p:65})"));assert.equal(txt('#splive'),said,'Prozentpunkte werden nicht vorgelesen')
 assert.equal(w.document.activeElement,q('[data-spg=reise]'),'Fokus bleibt');assert.equal(w.scrollY,y0)
 // Dialog schließen, Kategorie wechseln, zurückkehren: Zeile bleibt
 q('[data-spbuild=import]').click();q('#personw').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 q('[data-spg=reise]').click();q('[data-spg=spezial]').click();assert.equal(st(),run("T('sp.buildingPct',{p:65})"))
 // Fertig: genau einmal spielbar, kein automatischer Start
 run("SP.bots=[{id:7,site:'lichess',name:'Kasparow',status:'ready',progress:100,profile:{elo:1800}}];spBotsUpdate()")
 assert.equal(q('[data-spbot="7"]'),null);assert.equal(all('#spsetup [data-spc="b7"]').length,1)
 assert.ok(txt('#splive').includes(run("T('sp.ready',{n:'Kasparow'})")))
 assert.equal(run("ls.get('ot-spsave','')"),save,'kein Partiestart')
 // 03: fehlgeschlagener Auftrag, Ursache als Text, Wiederholen genau einmal mit Plattform und Name
 run(`SP.bots=[{id:3,site:'lichess',name:'Max',status:'error',msg:'<img src=x onerror=alert(1)> Zeitüberschreitung'},{id:4,site:'chesscom',name:'Max',status:'running',progress:0}];__posts=[];spRender()`)
 assert.equal(txt('[data-spbot="3"] .spstate'),run("T('sp.failed')"));assert.equal(q('[data-spbot="3"] img'),null)
 assert.ok(txt('[data-spbot="3"] .spwhy').includes('Zeitüberschreitung'));assert.ok(q('[data-spbot="4"]'),'gleichnamig, andere Plattform: getrennt')
 assert.equal(q('[data-spbot="3"] button button'),null,'keine verschachtelten Schaltflächen')
 const r1=run("spRetry(3)"),r2=run("spRetry(3)");await r1;await r2;await flush()
 assert.equal(run('JSON.stringify(__posts)'),JSON.stringify([{site:'lichess',name:'Max'}]),'genau ein neuer Auftrag')
 // Dauerhafter Fehler: kein Wiederholen
 run("SP.bots=[{id:5,site:'lichess',name:'Nobody',status:'error',msg:'Spieler nicht gefunden'}];spRender()")
 assert.equal(q('[data-spbot="5"] [data-spretry]'),null)
 // Netzwerkfehler: erneut handeln möglich
 run("SP.bots=[{id:3,site:'lichess',name:'Max',status:'error',msg:'Zeitüberschreitung'}];window.__postFail=new Error('Failed to fetch');__posts=[];spRender()")
 await run('spRetry(3)');await flush()
 assert.equal(q('[data-spbot="3"] [data-spretry]').disabled,false);assert.equal(run('__posts.length'),1)
 assert.equal(txt('#splive'),run("T('sp.offline')"))
 // Fehler vor der Bot-ID bleiben im Dialog, die Eingabe bleibt
 // Spielersuche: erst nach Enter, Treffer nach Fundort, danach aus der Trefferzeile nachbauen
 q('[data-spbuild=import]').click()
 // Das verzögerte Sichern der Einstellungen (api/ui) kann in dieses Fenster fallen und ist keine Suche.
 run(`window.__keepFetch=window.fetch;window.__urls=[];window.__find={};ls.set('ot-gmlist','null');PF.cache.clear();PF.pause={}
  window.fetch=async(u,o)=>{u=String(u);if(u!=='api/ui')__urls.push(u);const hit=Object.entries(__find).find(([k])=>u.includes(k)),v=hit?hit[1]:404;return typeof v==='number'?{ok:false,status:v,json:async()=>({})}:{ok:true,status:200,json:async()=>v}}`)
 const find=async(name,answers)=>{run(`__urls=[];__find=${JSON.stringify(answers)}`);q('#bname').value=name;q('#bname').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));for(let i=0;i<14;i++)await flush()}
 const GM={'titled/GM':{players:['magnuscarlsen','hikaru','carlsson_gm']}}
 q('#bname').value='Neu';q('#bname').dispatchEvent(new w.Event('input',{bubbles:true}));await flush();assert.equal(run('__urls.join()'),'','Tippen löst keine Abfrage aus')
 await find('x',{});assert.equal(run('__urls.length'),0);assert.equal(txt('#bmsg'),run("T('find.short')"))
 await find('Hikaru Nakamura',{...GM,autocomplete:{result:[]}})
 assert.deepEqual(all('#bfound h4').map(e=>e.textContent),['Lichess','Chess.com',run("T('find.gm')")])
 assert.deepEqual(all('#bfound [data-find]').map(e=>e.dataset.find),['chesscom:Hikaru'],'echter Name findet das Konto')
 await find('carls',{...GM,autocomplete:{result:[{id:'carls1',name:'Carls1',title:'FM'},{id:'zu',name:'CarlsZu'}]},'api/users':[{id:'carls1',username:'Carls1',title:'FM',perfs:{rapid:{rating:2210},bullet:{rating:2900}},seenAt:1766000000000},{id:'zu',username:'CarlsZu',disabled:true}]})
 assert.deepEqual(all('#pf-lichess ~ .tbox .pfrow').length,1,'geschlossene Konten fehlen')
 assert.ok(txt('#pf-lichess ~ .tbox').includes('Rapid 2210')&&txt('#pf-lichess ~ .tbox .pftitle')==='FM')
 assert.equal(txt('#pf-chesscom ~ .hint'),run("T('find.exact')"))
 assert.deepEqual(all('#pf-gm ~ .tbox [data-find]').map(e=>e.dataset.find),['chesscom:carlsson_gm'],'Lebende Weltmeister schlägt die Großmeisterliste nicht vor')
 assert.equal(run("__urls.filter(u=>u.includes('titled')).length"),0,'GM-Liste kommt aus dem Wochenspeicher')
 await find('carls',{});assert.equal(run('__urls.join()'),'','gleiche Suche innerhalb von zehn Minuten ohne Abfrage')
 await find('hikaru',{...GM,autocomplete:{result:[]},'hikaru/stats':{chess_blitz:{last:{rating:3200}}},'player/hikaru':{username:'hikaru',url:'https://www.chess.com/member/Hikaru',name:'Hikaru Nakamura',title:'GM',status:'premium'}})
 assert.deepEqual(all('#bfound [data-find]').map(e=>e.dataset.find),['chesscom:Hikaru'],'dasselbe Konto nur einmal')
 // Drosselung: Der Anbieter ruht eine Minute, die anderen Fundorte bleiben nutzbar.
 await find('bremse',{...GM,autocomplete:429});assert.equal(txt('#pf-lichess ~ .hint'),run("T('find.pause')"))
 await find('bremse2',{autocomplete:{result:[]}});assert.equal(run("__urls.filter(u=>u.includes('lichess.org')).length"),0)
 run('PF.pause={}')
 await find('boese',{autocomplete:{result:[{id:'boese',name:'<img src=x onerror=alert(1)>'}]}});assert.equal(q('#bfound img'),null)
 // Eine verspätete ältere Suche ersetzt die neue nicht.
 run(`__urls=[];window.__late=null;const f=window.fetch;window.fetch=async(u,o)=>String(u).includes('term=alte1')?new Promise(r=>{__late=()=>r({ok:true,status:200,json:async()=>({result:[{id:'alte1',name:'alte1'}]})})}):f(u,o)`)
 await find('alte1',{});await find('Neuer_1',{autocomplete:{result:[{id:'neuer_1',name:'Neuer_1'}]}});run('__late()');for(let i=0;i<6;i++)await flush()
 assert.deepEqual(all('#bfound [data-find]').map(e=>e.dataset.find),['lichess:Neuer_1'])
 const build='[data-find="lichess:Neuer_1"]'
 for(const [status,key] of [[400,'sp.badName'],[429,'sp.limit'],[409,'sp.tooMany']]){
  run(`window.__postFail=Object.assign(new Error('x'),{status:${status}})`);q(build).click();await flush();await flush()
  assert.ok(txt('#bmsg').startsWith(run(`T('${key}',{d:''})`).slice(0,12)),key);assert.equal(q('#bname').value,'Neuer_1')
 }
 // Doppelklick auf Absenden: ein Auftrag
 run("window.__postFail=null;__posts=[]");q(build).click();q(build).click();await flush();await flush()
 assert.equal(run('JSON.stringify(__posts)'),JSON.stringify([{site:'lichess',name:'Neuer_1'}]))
 run("SP.bots=[{id:9,site:'lichess',name:'neuer_1',status:'ready',profile:{elo:1500}}];pfPaint()");assert.equal(q(build),null);assert.equal(txt('#bfound .pfstate'),run("T('find.have')"))
 run('SP.bots=[];window.fetch=__keepFetch')
 q('#personw').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 // 04: Engine-Zustände; fehlgeschlagener Abruf belegt keine fehlende Einrichtung
 const eng=async me=>{run(`window.__me=${JSON.stringify(me)};${me===null?"api=(o=>async(u,x)=>{if(u==='/api/me')throw new Error('net');return o(u,x)})(api);":''}engHint(true)`);await flush();await flush();return run('SPV.eng')}
 assert.equal(await eng({engine:{remote:false,error:'Fehler 500'}}),'fail')
 assert.equal(await eng({engine:{remote:false}}),'off')
 assert.equal(txt('[data-spbuild=import] small'),run("T('sp.engOff')"))
 run("__posts=[]");q('[data-spbuild=import]').click()
 assert.ok(q('#personw').textContent.includes(run("T('sp.engOffWhy')")));assert.equal(q('#personw #botmake'),null,'Erklärung statt Formular')
 q('#personw').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 await run("makeBot('lichess','Niemand')");assert.equal(run('__posts.length'),0,'kein POST ohne Engine')
 assert.equal(q('[data-spbuild=create]').disabled,false,'eigene Figuren bleiben verfügbar')
 assert.equal(await eng({engine:{remote:true}}),'ok');assert.equal(q('[data-spbuild=import] small'),null,'Läuft alles, steht kein Hinweis auf der Kachel')
 assert.equal(await eng(null),'fail','Abruf fehlgeschlagen ≠ nicht eingerichtet')
 // Neues Profil: Anlegen und Nachbauen sind vom ersten Tag an offen, die fehlende Engine steht dabei
 run("stgAllSet(false);stgCur=()=>0;SPV.eng='off';spRender()")
 for(const k of ['import','create'])assert.equal(q('[data-spbuild='+k+']').disabled,false,k);assert.equal(txt('[data-spbuild=import] small'),run("T('sp.engOff')"))
 run('stgCur=window.__stg176;stgAllSet(true);api=window.__api176')
 // 05: Handy – ausdrücklich öffnen bringt „Gegner wählen“ ins Sichtfeld, eine Zeile führt zur Karte, Abbruch zum Auslöser
 run("window.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});pgClear();spRender()")
 q('#spside [data-td=more]').focus();q('#spside [data-td=more]').click()
 assert.equal(w.document.activeElement,q('#spsetup .pgBack'),'Fokus auf Zurück, wie auf jeder Seite')
 // Eine Zeile öffnet die Karte genau dieses Gegners
 q(`#spsetup [data-spc="${V}"]`).click();assert.ok(q('#cpw:not(.hide) [data-pract=look]'));q('#prFarbe').focus()
 run("SP.bots=[{id:8,site:'lichess',name:'Zug',status:'running',progress:5}];spBotsUpdate()");assert.equal(w.document.activeElement,q('#prFarbe'),'kein Sprung bei Statusaktualisierung');run("$('cpw').__close()")
 run('spSeiteZu()');q('#spside [data-td=more]').focus();q('#spside [data-td=more]').click();q('#spsetup .pgBack').click();assert.equal(w.document.activeElement,q('#spside [data-td=more]'),'Fokus zurück zum Auslöser')
 run(`rvChallenge('${V}')`);assert.equal(run('prKey'),V,'direkte Herausforderung öffnet die Karte');run("$('cpw').__close()")
 }finally{
  run(`api=window.__api176;window.__SERVER=window.__srv176;SP.bots=window.__bots176;window.matchMedia=window.__mm176;stgCur=window.__stg176;window.__postFail=null;pgClear();SPV.w=null;SPV.eng='checking';engHint.done=0`)
  run(`ls.set('ot-chars',${JSON.stringify(keep.cust)});CUST=JSON.parse(ls.get('ot-chars','{}'));stgAllSet(${keep.stg});HJ.s=JSON.parse(${JSON.stringify(keep.hero)});hjSave();Object.assign(CO,${keep.co});SP.c=${JSON.stringify(keep.sc)};ls.set('ot-today',${JSON.stringify(keep.today)});ls.set('ot-training-events',${JSON.stringify(keep.ev)});ls.set('ot-spsave',${JSON.stringify(keep.save)});ls.set('ot-ngcol',${JSON.stringify(keep.col)});CK.tc=${JSON.stringify(keep.tc)}`)
  run("localStorage.clear();for(const [k,v] of JSON.parse(window.__ls176))localStorage.setItem(k,v);setView(window.__view176)")
 }
}
async function checkPlaySelection(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),hidden=s=>q(s).classList.contains('hide'),sel=()=>w.document.body.classList.contains('spsel')
 const esc=()=>q('#askw').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 // Freie Partien: Lotte ist weder in der Geschichte noch im Kalender dran, sonst gilt bei ihr die Uhr der Geschichte (reisepartie-browser.cjs).
 const dran=freiVon(w,'lotte')
 run("ls.set('ot-spsave','');ls.set('ot-ngcol','w');CK.tc='off';setView('spiel')")
 // Vera wie auf dem Handy, auch bei erneutem Zeichnen und nach Abbruch.
 const old=run('({id:SP.c,elo:HJ.s.elo,char:ls.get("ot-char","")})')
 run("SP.c='vera';HJ.s.elo=1750;renderChars();renderChars()")
 assert.ok(run("chosen()&&oddsShow(curChar())"))
 assert.equal(q('#scur [data-vg]'),null)
 run("goTab('train');trAll()")
 assert.equal(w.document.querySelectorAll('#trOdds [data-td^=vg-]').length,4)
 q('[data-td=vg-n]').click();assert.match(q('#hjtoast').textContent,/zählen nicht für die Elo/);run("ls.set('ot-spsave','');goTab('train')")
 run("goTab('spielen')");quickStart(w)
 assert.ok(run("game.get('b8').type==='n'&&!game.__odds&&!game.__learn"))
 run("HJ.s.elo=1751;goTab('train');trAll()")
 assert.equal(q('#trOdds [data-td^=vg-]'),null)
 run("HJ.s.elo=1750;goTab('spielen');goTab('train');trAll()")
 q('[data-td=vg-n]').click()
 assert.ok(run("view==='spiel'&&game.__odds==='n'&&game.__elo&&!game.get('b8')"))
 run("game.move('e4');game.move('e5')")
 q('#spback').click()
 assert.equal(q('#scur [data-vg]'),null)
 const stored=run("ls.get('ot-spsave','')")
 run("goTab('train');trAll()")
 q('[data-td=vg-learn]').click();q('#askw [data-no]').click()
 assert.equal(run("ls.get('ot-spsave','')"),stored)
 run("goTab('spielen')");q('#spside [data-td=resume],#scur [data-sp=resume]').click()
 assert.ok(run("game.__odds==='n'&&!game.get('b8')&&game.history().length===2"))
 run("goTab('train');trAll();ls.set('ot-spsave','')")
 q('[data-td=vg-learn]').click()
 assert.ok(run("game.__learn&&game.__elo&&!game.__odds&&!!VG.lp"))
 q('#spback').click();assert.equal(run('VG.lp'),null)
 run("SP.c="+JSON.stringify(old.id)+";HJ.s.elo="+JSON.stringify(old.elo)+";ls.set('ot-char',"+JSON.stringify(old.char)+");ls.set('ot-spsave','');setView('spiel')")
 // Spielen öffnet die Auswahl: kein Brett, kein Rückweg, genau eine Hauptaktion
 assert.ok(sel()&&hidden('#spcrumb')&&!hidden('#sphead'))
 assert.equal(w.document.querySelectorAll('#scur .btn.pri').length,1)
 const id=run('spFrei().id')
 // Gold startet eine freie Partie, das Duell der Geschichte ist die erste Kachel
 assert.ok(q(`#scur .spHero [data-sp=quick][data-spc="${id}"]`));assert.equal(q('#spBots [data-td]').dataset.td==='next',!!run('spNext()'));assert.equal(w.document.querySelectorAll('#scur .spW button').length,3);assert.equal(w.document.querySelectorAll('#scur .spHero').length,1,'Kopf wie auf Heute')
 // Menüwechsel startet nichts
 run("setView('coach');setView('spiel')")
 assert.ok(sel()&&run("ls.get('ot-spsave','')")==='')
 // Schnellstart genau einmal
 quickStart(w)
 assert.ok(!sel()&&!hidden('#spcrumb')&&hidden('#sphead'))
 assert.equal(run("mode+'|'+SP.c+'|'+side+'|'+game.history().length"),'play|'+id+'|w|0')
 for(const id of ['cohint','undo','pdraw','presign','newgame','playchat','playan']){
  const b=q('#'+id)
  assert.ok(b.querySelector('svg.ic')&&b.title&&b.getAttribute('aria-label'),id)
 }
 // Laufende Partie: Rückweg sichert, Uhr ruht, Karte bietet Fortsetzen
 const save=JSON.stringify({c:id,side:'w',m:['e2e4','e7e5','g1f3','b8c6'],ck:{w:582000,b:591000},tc:'10+5',say:'',ts:Date.now()})
 run(`ls.set('ot-spsave',${JSON.stringify(save)})`)
 q('#spback').click()
 assert.ok(sel()&&!run('ckOn()'))
 assert.equal(q('#scur .spInvitation'),null)
 assert.equal(q('#spside .tdCard').dataset.td,'resume','Laufende Partie steht ganz oben unter „Offene Partien“');assert.ok(q('#scur [data-sp=resume]')&&!q('#scur .spW'))
 assert.match(q('#spside [data-td=resume] .tdtx').textContent,/^LotteDu bist am Zug$/,'Zwei Zeilen: Gegner und wer dran ist');assert.match(run("spOpen().find(x=>x.id==='resume').r"),/Du bist am Zug · 3\. Zug/)
 assert.match(run("spOpen().find(x=>x.id==='resume').r"),/9:42 verbleibend/)
 // Liste und Karte ansehen, Farbe und Zeit ändern und abbrechen: Stand bleibt
 q('#spside [data-td=more]').click()
 assert.ok(!hidden('#spsetup')&&w.document.body.classList.contains('pgOn'))
 assert.equal(w.document.querySelectorAll('#spsetup .btn.pri').length,0)
 assert.ok(q('#spsetup .sprow.lockd')===null||!q('#spsetup .sprow.lockd').matches('button'))
 q('#spsetup button.sprow:not([disabled])').click();assert.equal(w.document.querySelectorAll('#cpw .btn.pri').length,1);assert.ok(sel())
 einstellen(w,'b','5+3')
 assert.equal(run("SPV.w.col+'|'+SPV.w.tc"),'b|5+3');run("$('cpw').__close()")
 // Spezial verweist direkt auf die vorhandenen Werkzeuge, ohne den Spielstand zu ersetzen.
 assert.equal(q('[data-spbuild]'),null)
 const unlocked=run('stgAllOn()')
 const imp='[data-spbuild=import]',create='[data-spbuild=create]'
 const stage=run('stgCur')
 try{
  run('stgCur=()=>0')
  q('[data-spg=spezial]').click()
  // Auch ganz am Anfang der Reise offen
  assert.equal(q(imp).disabled,false);assert.equal(q(create).disabled,false)
 }finally{w.stgCur=stage}
 run("stgAllSet(true);spRender()")
 assert.equal(w.document.querySelectorAll('.sprow[data-spbuild] .oav svg').length,2)
 const form=q('#botmake'),home=form.parentElement.parentElement
 // Mit Engine erscheint das Formular. Die Erklärung ohne Engine ist weiter oben geprüft.
 run("SPV.eng='ok'")
 q(imp).click()
 assert.equal(q('#personw #botmake'),form)
 run('renderChars()')
 q('#personw').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}))
 assert.equal(form.parentElement.parentElement,home)
 assert.equal(w.document.activeElement,q(imp))
 q(create).click()
 assert.equal(w.document.activeElement,q('#cedn'))
 for(let e=q('#cedn');e;e=e.parentElement)assert.ok(!e.inert,'Editor darf keine Sperre erben')
 assert.ok(run('PREF_ALL.every(([name])=>prefLines([name]).length>0)'))
 assert.ok(run(`(()=>{const g=game,s=side;try{
  game=new Chess();side='b'
  if(charBook({ow:['Königsbauer (1.e4) allgemein']})?.u!=='e2e4')return false
  game.move('e4');side='w'
  return charBook({ob:['Sizilianisch']})?.u==='c7c5'
 }finally{game=g;side=s}})()`))
 const paged=()=>w.document.body.classList.contains('pgOn')&&!hidden('#ced')
 assert.ok(paged()&&!w.document.querySelector('.cedw:not(.hide)'),'Der Editor ist eine Seite, kein Fenster')
 q('#cedno').click()
 assert.ok(!paged()&&sel())
 assert.equal(w.document.activeElement,q(create))
 q(create).click();q('#cedn').value='Testfigur';q('#cedok').click()
 const made=w.document.activeElement.dataset.spc
 assert.equal(q(`#spsetup [data-spc="${made}"] b`).textContent,'Testfigur')
 assert.equal(run("SPV.w.col+'|'+SPV.w.tc"),'b|5+3')
 assert.ok(sel()&&run("ls.get('ot-spsave','')")===save)
 run(`delete CUST[${JSON.stringify(made)}];saveCust();stgAllSet(${unlocked})`)
 q('[data-spg=reise]').click()
 assert.equal(q(imp),null)
 q('#spsetup .pgBack').click()
 assert.ok(sel()&&hidden('#spsetup')&&run("ls.get('ot-spsave','')")===save)
 assert.equal(run("ls.get('ot-ngcol','w')+'|'+CK.tc"),'w|off')
 // Start mit vorhandener Partie: erst Bestätigung; Kreuz und Escape lassen alles unverändert. „Zur Partie“ prüft fenster-browser.cjs
 run(`cpOpen(${JSON.stringify(id)})`);q('#cpw [data-pract=play]').click()
 assert.ok(q('#askw')&&!hidden('#askw')&&sel())
 q('#askw [data-x]').click()
 assert.ok(hidden('#askw')&&sel()&&run("ls.get('ot-spsave','')")===save)
 run(`cpOpen(${JSON.stringify(id)})`);q('#cpw [data-pract=play]').click();esc()
 assert.ok(hidden('#askw')&&sel()&&run("ls.get('ot-spsave','')")===save)
 // Fortsetzen: exakte Stellung, Farbe, Uhr
 q('#spside [data-td=resume],#scur [data-sp=resume]').click()
 assert.ok(!sel())
 assert.equal(run("game.history().join(' ')+'|'+side+'|'+CK.tc+'|'+CK.t.w+'|'+CK.t.b"),'e4 e5 Nf3 Nc6|w|10+5|582000|591000')
 assert.equal(run('CK.run'), 'w', 'Beim Fortsetzen läuft die Uhr der ziehenden Seite')
 // Die Geste belegt nur legale Ziele. Sie verändert weder Zugrecht noch Auswahl.
 await new Promise(resolve=>w.requestAnimationFrame(resolve))
 assert.equal(run(`(()=>{
  const saved=ls.get('ot-fx','voll'),fen=game.fen(),selected=sel,initial=CK.run
  try{
   ls.set('ot-fx','aus');botLook(game,900)
   if(SP.look)return false
   ls.set('ot-fx','voll');botLook(game,900)
   const board=$('board'),layer=board.querySelector('.botLook')
   if(!layer||layer.getAttribute('aria-hidden')!=='true')return false
   const sq=el=>{
    const f=parseFloat(el.style.left)/12.5,r=parseFloat(el.style.top)/12.5
    return String.fromCharCode(97+(board.__cgFlip?7-f:f))+(board.__cgFlip?r+1:8-r)
   }
   const from=board.querySelector('cg-board piece .botTouch').parentElement.cgKey
   const targets=new Set(game.moves({square:from,verbose:true}).map(m=>m.to))
   const dots=[...layer.querySelectorAll('.botReach')]
   if(!targets.size||dots.length!==targets.size||dots.some(d=>!targets.has(sq(d))))return false
   SP.look()
   return !board.querySelector('.botLift,.botLook,.botTouch')&&game.fen()===fen&&sel===selected&&CK.run===initial
  }finally{if(SP.look)SP.look();ls.set('ot-fx',saved)}
 })()`),true)
 // Botpartie mit Uhr: vier Werkzeuge, konkret ausgewählter Halbzug und privater Export.
 assert.deepEqual([...q('#playrow').querySelectorAll('button:not(.hide)')].map(b=>b.id),['cohint','botShare','botNotes','pdraw','presign'])
 assert.ok(hidden('#undo'))
 q('#presign').click();assert.ok(!hidden('#askw'));q('#askw [data-no]').click()
 assert.ok(run('!PG.over'))
 run('vwSet(2)')
 q('#botNotes').click()
 q('#botText').value='Mein Plan';q('[data-botcmd=save]').click()
 assert.equal(run('game.__notes[2]'),'Mein Plan')
 assert.ok(run("botAnnotatedPgn(game,true).includes('e5 {Mein Plan}')&&!botAnnotatedPgn(game,false).includes('Mein Plan')"))
 q('#botShare').click()
 assert.equal(q('#botText'),null);assert.equal(q('#botInclude').checked,false)
 assert.ok(q('[data-botcmd=fen]')&&q('[data-botcmd=download]'))
 run('vwSet(4)')
 q('#spback').click();q('#spside [data-td=resume],#scur [data-sp=resume]').click()
 assert.equal(run('game.__notes[2]'),'Mein Plan')
 // Ersetzen nach Bestätigung startet genau eine neue Partie
 q('#spback').click();run(`cpOpen(${JSON.stringify(id)})`);einstellen(w,'b');q('#cpw [data-pract=play]').click()
 q('#askw [data-yes]').click()
 assert.ok(!sel()&&hidden('#askw'))
 assert.equal(run("game.history().length<=1"),true)
 assert.equal(run("side"),'b')
 // Rivalen: Abbruch ändert weder RV.active noch die nächste Partie
 run("RV.active=null;ls.set('ot-spsave','')");q('#spback').click()
 run(`HJ.s.riv[${JSON.stringify(id)}]={lv:0,next:0};rvChallenge(${JSON.stringify(id)})`)
 assert.ok(q('#cpw [data-rvyes]'))
 run("$('cpw').__close()");run(`cpOpen(${JSON.stringify(id)})`)
 assert.ok(run('RV.active')===null&&!q('#cpw [data-rvyes]')&&!q('#cpw .sprv'))
 run("$('cpw').__close()")
 assert.equal(run('RV.active'),null)
 run(`rvChallenge(${JSON.stringify(id)})`);q('#cpw [data-rvyes]').click();q('#cpw [data-pract=play]').click()
 assert.equal(run('RV.active'),id)
 run("RV.active=null;ls.set('ot-spsave','');setView('coach')")
 for(const k of dran)run(`delete HJ.s.done[${JSON.stringify(k)}]`)
}
async function checkReview(w){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 run('('+require('./review-fixture.cjs').toString()+')()')
 assert.equal(run('srvSummary().mot.mate'),1)
 assert.equal(run('srvSummary().ex[0].best'),'d8h4')
 assert.equal(run(`ST_LEARNING.tacticFocus([],Date.now(),[1,2,3].map(id=>({
  id,my_color:GV.my,played_at:Math.floor(Date.now()/1000)-id,summary:srvSummary()
 }))).theme`),'mateIn1')
 assert.equal(run("GV.cls[3].unsure=true;srvSummary().mot?.mate||0"),0)
 assert.equal(run("GV.cls[3].unsure=false;GV.myKnown=false;srvSummary().mot"),undefined)
 run("GV.myKnown=true")
 assert.equal(run("Z.mode"),'analysis')
 assert.equal(run('zFen()===GV.fens[3]'),true)
 assert.equal(q('#zgo').textContent,run("T('review.explain')"))
 assert.match(q('#ztext').textContent,/2.*Matt/)
 assert.doesNotMatch(q('#ztext').textContent,/h4/)
 assert.equal(q('#zen .zbtns .pri').id,'zshow')
 assert.doesNotMatch(q('#ztext').textContent,/\?/)
 const solve=async()=>{await run("pTap('d8')");await run("pTap('h4')")}
 const fresh=()=>run("localStorage.removeItem('ot-pz-context-'+GV.id+'-3');openPuzzle()")
 // Ein Springer zieht weg. Nur bei legalem Schlagzug den Deckungsverlust benennen.
 run(`(()=>{
  const old={fens:GV.fens,uci:GV.uci,san:GV.san,an:GV.an,cls:GV.cls}
  try{
   const g=new Chess('4k3/8/8/3p4/2B5/8/3N4/4K3 w - - 0 1')
   GV.fens=[g.fen()];GV.uci=['d2f3'];GV.san=[mvUci(g,GV.uci[0]).san];GV.fens.push(g.fen())
   GV.an=['c4d5','d5c4'].map(best=>({best,pv:[best]}));GV.cls=[{k:'mist'}]
   window.__capture=reviewLesson(0)
   const pos=GV.fens
   GV.fens=pos.map(f=>f.replace('2B5/8/','2B5/1P6/').replace('2B5/5N2/','2B5/1P3N2/'))
   window.__back=reviewLesson(0)
   GV.fens=pos
   GV.an[1].best='a3a2';window.__illegal=reviewLesson(0)
   GV.cls[0].unsure=true;window.__uncertain=reviewLesson(0)
  }finally{Object.assign(GV,old)}
 })()`)
 assert.equal(w.__capture.kurz,run("T('ana.played.'+coach().id,{move:'1. Sf3'})"))
 assert.match(w.__capture.folge,/gedeckt.*Läufer auf c4.*zuschlagen: 1… dxc4/)
 assert.doesNotMatch(w.__capture.folge,/zurückschlagen/)
 assert.match(w.__back.folge,/zurückschlagen: bxc4/)
 // Wer zurückschlagen kann, dessen Figur ist noch gedeckt.
 assert.doesNotMatch(w.__back.folge,/nicht mehr gedeckt/)
 assert.equal(w.__capture.marks.d5,'hint')
 assert.equal(w.__illegal.marks,undefined)
 assert.equal(w.__uncertain.besser,'')
 assert.equal(run("new Set(['erna','gustav','theo','fridolin','irina'].map(id=>mentorClue(new Chess(GV.fens[3]),'d8h4',id))).size"),5)
 // Mission und Elo melden den gleichen Abschluss. Ein früherer Sieg bleibt ohne erfundenes Datum.
 assert.equal(run(`(()=>{
  const backup=HJ.s.opp,board=game,c={id:'vera',n:'Vera'}
  try{
   game=new Chess();HJ.s.opp={}
   recordEncounter(c,true,false);recordEncounter(c,true,false)
   const o=HJ.s.opp.vera
   if(o.w!==1||o.g!==1||!o.firstWin||!hjDiary().includes(T('meet.first',{d:chainDate(o.firstWin/1000)})))return false
   game=new Chess();HJ.s.opp.vera={l:2}
   recordEncounter(c,false,true)
   const at=HJ.s.opp.vera.firstStand
   if(!at||!spInvitation(c).includes(esc(T('meet.stand',{d:chainDate(at/1000)}))))return false
   game=new Chess();HJ.s.opp.vera={w:1}
   recordEncounter(c,true,false)
   return !HJ.s.opp.vera.firstWin&&HJ.s.opp.vera.w===2
  }finally{HJ.s.opp=backup;game=board}
 })()`),true)
 // Freier Erstversuch vor jeder Erklärung.
 q('#zshow').click()
 assert.equal(run("P.fen===GV.fens[3]"),true)
 assert.equal(q('#zeval').style.visibility,'hidden')
 await solve()
 assert.equal(run('P.state'),'solved')
 assert.equal(run('P.res[3]'),'ok')
 q('#zgo').click()
 assert.match(q('#ztext').textContent,/Anhieb/)
 q('#zshow').click()
 q('#zgo').click()
 assert.equal(q('#zlabel').textContent,'Runde beendet')
 assert.match(q('#ztext').textContent,/Übersprungen/)
 assert.doesNotMatch(q('#ztext').textContent,/Anhieb/)
 assert.equal(run('P.res[3]'),'ok')
 // Nach dem Üben fasst der Trainer zusammen. „Nochmal ansehen“ beginnt beim ersten Moment, „Warum?“ erklärt auch das Matt.
 q('#zgo').click()
 assert.equal(run('Z.summary'),'ende')
 run("Z.solve=true")
 q('#zshow').click()
 assert.equal(run('Z.st'),'view')
 q('#ztext .zwhy').click()
 const steps=[]
 while(run('Z.weg.i<Z.weg.steps.length-1')){steps.push(q('#ztext').textContent);q('#zgo').click()}
 assert.ok(steps.join(' ').includes(run("T('mate.ownrest')")),steps.join(' | '))
 run('goMove(Z.k)')
 assert.equal(run('Z.i'),4)
 assert.match(q('#znum').textContent,/Moment 1 von 1/)
 run("Z.solve=false;ls.set('ot-zsolve','0')")
 q('#zshow').click()
 assert.equal(run('Z.mode'),'puzzle')
 assert.equal(run('P.k'),3)
 assert.equal(run("ls.get('ot-zsolve')"),'0')
 assert.doesNotMatch(q('#ztext').textContent,/h4/)
 assert.equal(q('#zeval').style.visibility,'hidden')
 await solve()
 assert.equal(run('P.round[3]'),'help')
 assert.equal(run('P.res[3]'),'retry')
 fresh()
 await run("pTap('b8');pTap('c6')")
 assert.equal(run("P.tries"),1)
 run('startP(0)')
 await solve()
 assert.equal(run('P.round[3]'),'retry')
 fresh()
 assert.equal(q('#zgo').textContent,'Weiter')
 q('#zshow').click()
 assert.equal(run('P.hint'),null)
 assert.equal(run('P.usedHelp'),true)
 q('#zshow').click()
 assert.equal(run('P.hint'),'d8')
 assert.equal(run('P.state'),'try')
 q('#zgo').click()
 assert.match(q('#ztext').textContent,/Übersprungen/)
 assert.equal(run('P.res[3]'),'retry')
 run('openPuzzle()')
 await solve()
 assert.equal(run('P.round[3]'),'help')
 // Die lokale Trainerstunde kennt nur die Brettstellung. Vor dem Aufdecken keine Hilfe buchen.
 const ids=['erna','gustav','theo','fridolin','irina']
 const board=run('GV.fens[3]')
 assert.equal(run("botChar({id:42,site:'chesscom',profile:{fav_w:[['A',40]],fav_b:[['B',80]]}}).fav.join('|')"),'Weiß · A|Schwarz · B')
 assert.equal(run("botChar({id:43,profile:{fav_b:[['B',80]]}}).fav.join('|')"),'Schwarz · B')
 const wrong=run("mentorRetry('6k1/8/8/8/1b6/8/1P6/6K1 b - - 0 1','b4c3','fridolin')")
 assert.match(wrong,/b2.*c3/)
 assert.doesNotMatch(wrong,/derselben Figur/)
 assert.doesNotMatch(run("mentorRetry(START_FEN,'e2e4','fridolin')"),/derselben Figur/)
 assert.ok(q('#gplayers').textContent.includes('Weiß · '+run('GV.headers.White')))
 assert.ok(q('#gplayers').textContent.includes('Schwarz · '+run('GV.headers.Black')))
 assert.ok(q('#gplayers').closest('.zcard'))
 assert.equal(run(`(()=>{
  const saved={...PR}
  try{
   Object.assign(PR,{c:{n:'Vera',ow:['A'],ob:['B']},data:null,drill:null,mode:'quiz',q:{col:'b'}})
   const black=prepSide(),summary=prepSummary()
   PR.mode='rep';PR.q={his:'w'}
   return [black,prepSide(),summary].join('|')
  }finally{Object.assign(PR,saved)}
 })()`),'Schwarz · Vera|Weiß · Vera|Weiß · Vera – A. Schwarz · Vera – B.')
 const retry=ids.map(id=>run(`mentorRetry(GV.fens[3],'b8c6','${id}')`))
 assert.equal(new Set(retry).size,5)
 // Jeder Trainer sagt auf seine Art, dass ein Zug gereicht hätte. Den Zug und das Feld verrät keiner.
 retry.forEach((prompt,i)=>{
  const eigen=JSON.parse(run(`JSON.stringify(['','.2','.3'].map(x=>'goal.mate1'+('${ids[i]}'==='theo'?'':'.${ids[i]}')+x).filter(k=>T(k)!==k).map(k=>T(k)))`))
  assert.ok(eigen.includes(prompt),ids[i]+': '+prompt)
  assert.doesNotMatch(prompt,/h4|Dame|\b[a-h][1-8]\b/)
 })
 const looks=ids.map(id=>run(`mentorLook(GV.fens[3],'d8h4','${id}')`))
 assert.equal(new Set(looks.map(x=>x.question)).size,5)
 assert.equal(looks[0].answer,run("T('at.q',{s:'h4'})"))
 assert.equal(looks[1].answer,'h4 → g3 → f2 → e1')
 assert.equal(looks[4].answer,run("T('look.none')"))
 assert.equal(run("mentorLook(new Chess().fen(),'e2e4','irina').answer"),'20')
 assert.equal(looks[2].answer,run("T('look.none')"))
 assert.equal(run('GV.fens[3]'),board)
 assert.deepEqual([...run("mentorScan(new Chess().fen(),'gustav').squares")],['d4','e4'])
 assert.deepEqual([...run("mentorScan(new Chess().fen(),'irina').squares")],[])
 assert.deepEqual([...run("mentorScan('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1','erna').squares")],['d5'])
 assert.equal(run("mentorScan('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1','theo').end"),run("T('mt.reason.mate')"))
 assert.equal(run("mentorScan('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1','theo').end"),run("T('mt.reason.stalemate')"))
 const oldTeacher=run('trainingCoach')
 const prompts=new Set()
 for(const id of ids){
  run(`trainingCoach=COACHES.find(c=>c.id==='${id}')`)
  fresh()
  run("sheet('zsheet')")
  assert.equal(run('P.usedHelp'),false)
  prompts.add(q('#gchatoff p').textContent)
  assert.equal(q('#gchatoff [aria-live]').textContent,'')
  q('#gchatoff button').click()
  assert.ok(q('#gchatoff [aria-live]').textContent)
  assert.equal(run('P.usedHelp'),true)
  run('sheet(null)')
  await solve()
  assert.equal(run('P.round[3]'),'help')
  // Nach der Lösung kommt keine neue Frage, nur die Erklärung auf Wunsch
  assert.equal(q('#ztext details.mentorRecap'),null)
  assert.equal(q('#ztext .zwhy').textContent,run("T('weg.why')"))
 }
 assert.equal(prompts.size,5)
 w.__teacher6=oldTeacher
 run("trainingCoach=window.__teacher6;localStorage.removeItem('ot-pz-context-'+GV.id+'-3');sheet(null);delete window.__teacher6")
 fresh()
 run('pSolution()')
 await new Promise(resolve=>setTimeout(resolve,850))
 assert.equal(run('P.round[3]'),'seen')
 assert.equal(run('P.res[3]'),'fail')
 q('#zgo').click()
 assert.match(q('#ztext').textContent,/Lösung angesehen/)
 q('#zgo').click()
 assert.equal(run('Z.summary'),'ende')
 q('#zshow').click()
 assert.equal(run('Z.k'),3)
 const evidence=run('JSON.stringify(P.res)')
 q('#ztext .zwhy').click()
 while(run('Z.weg'))q('#zgo').click()
 assert.equal(run('JSON.stringify(P.res)'),evidence)
 assert.equal(run('Z.summary'),'ende')
 assert.equal(run('Z.i===GV.san.length&&zFen()===GV.fens[Z.i]'),true)
 assert.equal(q('#zlabel').textContent,run("T('ende.t')"))
 // Wieder geöffnet beginnt die Besprechung nicht von vorn
 run("openZen(true)")
 assert.equal(run('Z.summary'),'schon')
 run("delete P.res.ende;savePRes();GV.cls[3].unsure=true;openZen(true)")
 assert.equal(run('puzzleList().length'),0)
 assert.ok(q('#zshow.hide'))
 assert.equal(q('#zen .zbtns .pri').id,'zgo')
 run("GV.cls[3].unsure=false;GV.an[3].pv=[];openZen(true)")
 assert.equal(run('puzzleList().length'),0)
 run("GV.cls[3].k='good';openZen(true)")
 q('#zgo').click()
 assert.equal(run('Z.i'),1)
 // Eine verspätete Zugbewertung darf nach dem Verlassen keine Lösung speichern.
 await run(`(async()=>{
  const original=evalPos
  let release
  try{
   GV.cls[3].k='mmate';GV.an[3].pv=['d8h4']
   goMove(3);zBetter()
   evalPos=()=>new Promise(resolve=>{release=resolve})
   await pTap('a7')
   const pending=pTap('a6')
   setView('coach')
   release({mate:-1,depth:16,src:'Stockfish'})
   await pending
  }finally{evalPos=original}
 })()`)
 assert.equal(run('Z.busy'),false)
 assert.equal(run('Z.open'),false)
 assert.equal(run('P.res[3]'),'fail')
 run("delete P.res.ende;savePRes();GV.my='w';setView('game');openZen(true)")
 assert.equal(run('puzzleList().includes(3)'),false)
 assert.ok(q('#zshow.hide'))
}
async function checkMyGames(w,wait){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s),hidden=s=>q(s).classList.contains('hide')
 // Kein Import mehr im Zahnrad und keine Freischaltung über STG_EL
 assert.equal(q('#zimp'),null)
 assert.equal(run("Object.keys(STG_EL).some(k=>k.includes('zimp'))"),false)
 // Die Karte „Alle Partien“ im Profil hält Konten und Liste
 run("PV.on=false;setView('coach');tvRender()")
 assert.deepEqual([...w.document.querySelectorAll('#prMine .prRows h3')].map(b=>b.textContent),['Dein Können','Dein Weg','Partien'],'Das Profil zeigt, Trainieren übt')
 assert.ok(hidden('#pview'));q('#prMine [data-prtab=games]').click()
 assert.ok(run('PV.on'))
 assert.ok(!hidden('#pview')&&q('#tview').classList.contains('pvon'))
 assert.ok(q('#pview #gld')&&!q('#gmain #gld'))
 assert.ok(q('#glrows.tbox .trow [data-an]'))
 assert.ok(!hidden('#glfilter'))
 run("(()=>{const old=L.total;L.total=0;renderList();L.total=old})()")
 assert.ok(hidden('#glfilter'))
 run("renderList()")
 assert.ok(!hidden('#glfilter'))
 assert.equal(w.document.querySelectorAll('#pvacc .btn.pri').length,1)
 // Ohne Kontoname: „Konto hinzufügen“ öffnet den Kontendialog
 run("L.names={lichess:'',chesscom:''};srvPvRender()")
 assert.equal(q('#pvgo').textContent,'Konto hinzufügen')
 q('#pvgo').click()
 assert.ok(!hidden('#impw')&&!hidden('#gt-acc')&&hidden('#gt-imp'))
 q('#impx').click()
 q('#pvpgn').click()
 assert.ok(!hidden('#impw')&&!hidden('#gt-imp')&&hidden('#gt-acc'))
 q('#impx').click()
 run("L.names={lichess:'Mahatma_Glueck',chesscom:''};srvPvRender()")
 assert.equal(q('#pvgo').textContent,'Partien holen')
 assert.match(q('#pvnames').textContent,/Lichess · Mahatma_Glueck/)
 // Analysieren öffnet das Hauptbrett, der Pfeil oben führt zurück zur gewählten Zeile
 run("goTab('train');trAll()")
 q('[data-td=free-game]').click()
 assert.ok(run("PV.on&&view==='coach'"))
 const id=+q('#glrows [data-an]').dataset.an
 q('#glrows [data-an]').click()
 assert.equal(run('view'),'game')
 await wait(()=>run('GV.srvId==='+id))
 assert.match(q('#trainingBack').getAttribute('aria-label')||q('#trainingBack').textContent,/Meine Partien/)
 q('#trainingBack').click()
 assert.equal(run('view'),'coach')
 assert.ok(run('PV.on')&&run('PV.sel')===id)
 // Der Reiter „Profil“ führt zur Übersicht zurück
 q('#sw [data-v="trainer"]').click()
 await wait(()=>!run('PV.on')&&hidden('#pview'))
 assert.ok(!q('#tview').classList.contains('pvon'))
 // Leere Analyse verweist auf dieselbe Ansicht
 run("setView('game')")
 q('#gempty [data-pvgo]').click()
 assert.equal(run('view'),'coach')
 assert.ok(run('PV.on'))
}
async function checkArchive(w,wait){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 await wait(()=>run('L.pendingPrefix&&!L.busy'))
 run("setView('game')")
 // Der Chessnut-Import ist älter als die erste Seite und der bisherige Filter passt nicht.
 for(let id=1;id<=22;id++)stored.push({source:'lichess',id,played_at:Math.floor(Date.now()/1000)-60})
 q('#glfilter [data-s="lichess"]').click()
 const file=new w.File([chessnut],'clock.pgn',{type:'application/x-chess-pgn'})
 Object.defineProperty(q('#gfile'),'files',{value:[file]})
 q('#gfile').dispatchEvent(new w.Event('change'))
 await wait(()=>q('#glrows [data-id="23"]'))
 assert.equal(posted[0].pgn,chessnut)
 assert.equal(posted[0].source,'pgn')
 assert.equal(posted[0].uci.split(' ').length,15)
 assert.equal(run('GV.san.at(-1)'),'Nd5#')
 assert.equal(run('L.source'),'')
 assert.equal(run('L.offset'),20)
 q('#glfilter [data-s="trainer"]').click()
 await wait(()=>!run('L.busy'))
 assert.equal(q('#glrows [data-id="23"]'),null)
 q('#glfilter [data-s=""]').click()
 await wait(()=>!run('L.busy'))
 const start="view='spiel';mode='play';side='w';game=new Chess();SP.c='lotte';book=false;thinking=false;PG.over=null;"
 run(start+"['f3','e5','g4','Qh4#'].forEach(s=>game.move(s));afterMove();finishTrainerGame()")
 await wait(()=>run('game.__archive?.saved')&&q('#glrows [data-id="24"]'))
 assert.equal(posted.length,2)
 assert.equal(posted[1].source,'trainer')
 assert.equal(posted[1].result,'0-1')
 assert.equal(posted[1].my_color,'w')
 assert.match(posted[1].pgn,/Qh4# 0-1/)
 // Analyse übernimmt den gespeicherten Datensatz, ohne eine zweite Kopie zu erzeugen.
 run("const oldAnalyse=analyse;analyse=()=>{};$('playan').click();analyse=oldAnalyse")
 await wait(()=>run("GV.srvId===24&&!L.busy"))
 assert.equal(posted.length,2)
 run(start+"side='b';['e4','e5','Nf3'].forEach(s=>game.move(s));playResign()")
 assert.ok(w.document.activeElement.matches('#askw [data-no]'))
 q('#askw [data-no]').click()
 assert.ok(run('!PG.over'))
 run('playResign()')
 q('#askw [data-yes]').click()
 await wait(()=>q('#glrows [data-id="25"]'))
 assert.equal(posted[2].result,'1-0')
 assert.equal(posted[2].my_color,'b')
 assert.equal(stored.length,25)
 // Ein abgewiesener Import bleibt wiederholbar. Auch eine fehlende Leerzeile und 0-0 sind erlaubt.
 failWrite=true
 const variant=chessnut.replace('\n\n','\n').replace('O-O','0-0')
 await w.importText(variant)
 await wait(()=>!q('#glpending').classList.contains('hide'))
 assert.match(q('#glpending span').textContent,/offline/)
 assert.ok(Object.keys(w.localStorage).some(k=>k.startsWith('ot-pgn-pending:tester:')))
 failWrite=false
 q('#glpending button').click()
 await wait(()=>stored.length===26&&!q('#glpending button').disabled)
 assert.equal(posted.at(-1).pgn,variant)
 assert.ok(q('#glpending').classList.contains('hide'))
 assert.ok(!Object.keys(w.localStorage).some(k=>k.startsWith('ot-pgn-pending:')))
 assert.ok(q('#glrows [data-id="26"]'))
 assert.equal(run('GV.srvId'),26)
 // Auch Zeitablauf und vereinbartes Remis ohne Trainer zählen. Keine Partie ohne Zug.
 for(const [why,res] of [['time','0-1'],['agreed','1/2-1/2']]){
  run(start+"CO.on=false;game.move('e4');PG.over={why:'"+why+"',res:'"+res+"'};finishTrainerGame()")
  await wait(()=>run('game.__archive?.saved'))
  assert.equal(posted.at(-1).result,res)
 }
 run(start+"PG.over={why:'time',res:'0-1'};finishTrainerGame()")
 assert.equal(run('game.__archive'),undefined)
}
// 1.89.0: Faustregeln fragen, statt das Zielfeld zu nennen. Fehler, Hilfe und Lösung beziehen sich auf die Regel.
async function checkRules189(w,wait){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 const keep=run("JSON.stringify([ls.get(lpStorageKey()),ls.get('ot-today'),HJ.s])")
 const text=()=>q('#otext').textContent
 const play=u=>run(`tacAttempt({u:'${u}',mv:new Chess(TC.g.fen()).move({from:'${u.slice(0,2)}',to:'${u.slice(2,4)}'})})`)
 const open=async i=>{run(`goTab('train');LP_GS[${i}]=[];lpRuleNote(${i},()=>{});lpExample(${i})`);await wait(()=>run(`view==='taktik'&&TC.state==='try'&&TC.p?.lp?.rule===${i}`))}
 // Verrät ein Text das Zielfeld der Musterlösung?
 const leaks=(t,i)=>new RegExp('\\b'+run('TC.sol[1].slice(2,4)')+'\\b').test(t.replace(run(`T('lp.rule${i}')`),''))
 for(const i of [0,4,7,17]){
  await open(i)
  assert.ok(text().includes(run(`lehrSie(T('lp.ask${i}'))`)),'Frage zur Regel '+i)
  assert.equal(leaks(text(),i),false,'kein Zielfeld vor dem zweiten Tipp, Regel '+i)
  assert.equal(leaks(run("T('lp.destination',{p:'',t:TC.sol[1].slice(2,4)})"),i),true,'Gegenprobe Zielfeld')
  assert.ok(q('#olabel').textContent.startsWith(run('tdMethod().n')),'Name über dem Brett')
  assert.equal(run('coach().id'),run('tdMethod().id'),'gleiche Lehrperson in der Sprechblase')
 }
 // Ein passender anderer Zug löst die Aufgabe, ein unpassender lässt die Frage stehen.
 await open(7)
 const fen=run('TC.g.fen()')
 play('a2a3')
 assert.equal(run('TC.g.fen()'),fen);assert.equal(run('TC.state'),'try')
 assert.ok(text().includes(run("T('lp.notyet',{m:'a3'})"))&&text().includes(run("lehrSie(T('lp.ask7'))")),'a3 ist gedeckt, also keine Warnung')
 // Gegenprobe: Ein Zug, der den Läufer verliert, nennt den Angreifer.
 play('c4a6')
 assert.ok(text().includes('a6')&&!text().includes(run("T('lp.notyet',{m:'La6'})")))
 assert.equal(run('TC.g.fen()'),fen)
 assert.ok(!text().includes(run("lehrSie(T('lp.why7'))")),'Begründung erst nach der Lösung')
 q('#prepa').click()
 assert.equal(q('#prepa').textContent.trim(),run("T('lp.target')"));assert.ok(text().includes(run("lehrSie(T('lp.ask7'))")))
 assert.equal(leaks(text(),7),false,'erster Tipp ohne Zielfeld')
 q('#prepa').click()
 assert.equal(run('hintSq'),'g1');assert.ok(leaks(text(),7),'zweiter Tipp nennt das Zielfeld')
 await open(4);play('f1e2')
 assert.equal(run('TC.state'),'solved')
 assert.ok(text().includes(run("lehrSie(T('lp.why4'))"))&&text().includes(run("lehrSie(T('lp.limit4'))")))
 // Lernprobe: ein Klick öffnet die Stellung.
 run("goTab('train')")
 run('trAll()')
 if(q('#lpProbe')||q('[data-td=lpProbe]')){
  (q('#lpProbe')||q('[data-td=lpProbe]')).click()
  await wait(()=>run("view==='taktik'&&TC.p?.lp?.probe===true||view==='taktik'&&!!TC.p?.lp?.probe"))
 }
 assert.equal(run("tdText({action:'lp',probe:true,cards:[],solved:0,target:12}).f"),run("T('lp.aim')"))
 // Elo erst nach einer gewerteten Partie, gespeicherter Startwert bleibt.
 run("window.__n=HJ.s.eloN;window.__r=hjRating;window.__h=HJ.s.eloH;hjRating=()=>null;HJ.s.eloN=0;HJ.s.eloH=[];HJ.s.elo=800")
 assert.equal(run('hjEloText()'),'–');assert.equal(run('HJ.s.elo'),800)
 const head=()=>run("(()=>{const d=document.createElement('div');d.innerHTML=prMineHead();return d.querySelector('.prElo b').textContent})()")
 assert.equal(head(),'–','Profilkopf ohne gewertete Partie')
 run('HJ.s.eloN=1');assert.equal(run('hjEloText()'),'800')
 assert.equal(head(),'800')
 // Ältere Spielstände können einen Verlauf ohne Partienzähler enthalten.
 run('HJ.s.eloN=0;HJ.s.eloH=[{r:800,t:1}]');assert.equal(run('hjEloText()'),'800')
 run('hjRating=window.__r;HJ.s.eloN=window.__n;HJ.s.eloH=window.__h')
 assert.ok(run('tdGuide()').startsWith(run('tdMethod().n')))
 run(`{const k=${keep};k[0]==null?localStorage.removeItem(lpStorageKey()):ls.set(lpStorageKey(),k[0]);k[1]==null?localStorage.removeItem('ot-today'):ls.set('ot-today',k[1]);HJ.s=k[2];hjSave();TC.inject=null;TC.p=null;TC.state='idle';goTab('heute')}`)
}
async function checkSpecialJourney(w,wait){
 const run=s=>w.eval(s),q=s=>w.document.querySelector(s)
 run(`window.__oldEpisode=epToday
 epToday=()=>({d:hjToday(),wer:'lotte',ort:EP_T.ort[5],prob:EP_T.prob[0],plot:0,th:'fork'})
 stgAllSet(true);HJ.open=HJ.mgIntro=null;HJ.diary=false;HJ.s.pro=true
 localStorage.removeItem('ot-epi');TC.theme='pin';setView('held');hjRender()`)
 assert.equal(run("epRolls('ep2026-12-19').join()"),'5,0,0,0')
 const episode='#jrSpecial [data-td=ep-episode]'
 assert.match(q(episode).textContent,/Lotte an der Pappelallee/)
 assert.equal(q('#jrSpecialH').textContent.trim(),'Saison')
 assert.equal(q('#jrSide [data-td=ev-winter]'),null)
 assert.equal(run("document.querySelectorAll('#jrSpecial [data-td^=ev-]').length"),run("nbItems().filter(i=>['season','short'].includes(i.kind)).length"))
 q(episode).click()
 assert.equal(w.document.querySelector('.cedw:not(.hide)'),null,'Die Geschichte ist eine Seite, kein Fenster')
 assert.match(q('#epBook').textContent,/schwarze Feder/)
 assert.match(q('#epBook').textContent,/zwei Ziele/)
 assert.doesNotMatch(q('#epBook').textContent,/Rabe/)
 assert.equal(run('view'),'held')
 q('#epGo').click()
 await wait(()=>run("view==='taktik'&&TC.state==='try'"))
 assert.equal(run('TC.theme'),'fork')
 assert.ok(q('#sw [data-v=held].on'))
 assert.equal(q('#trainingBack').getAttribute('aria-label'),'Zurück: Reise')
 const solve=async id=>run(`TC.p.id='${id}';mvUci(TC.g,'e7e5');TC.step=2;tacDone(true)`)
 await solve('episode1')
 assert.match(q('#otext').textContent,/Schleifspur/)
 q('#trainingBack').click()
 assert.equal(run('TC.theme'),'pin')
 assert.equal(w.document.activeElement.dataset.td,'ep-episode','Zurück zur Karte der Episode')
 q(episode).click()
 assert.match(q('#epBook').textContent,/Schleifspur/)
 q('#epGo').click()
 await wait(()=>run("view==='taktik'&&TC.state==='try'"))
 await solve('episode2')
 assert.match(q('#otext').textContent,/Rabe/)
 assert.equal(q('#prepb').textContent,'Reise')
 q('#prepb').click()
 assert.equal(run('view'),'held')
 const xp=run('HJ.s.xp')
 q(episode).click()
 assert.match(q('#epBook').textContent,/Rabe/)
 q('#epGo').click()
 assert.equal(run('view'),'held')
 assert.equal(run('HJ.s.xp'),xp)
 run('epToday=__oldEpisode')
}
function checkSideAdventures(w){
 const run=code=>w.eval(code)
 const kinds=d=>run(`nbItems(null,new Date(${d})).map(e=>e.kind+':'+(e.c?e.c.id:e.id||e.s.k))`)
 // Vorschau = doppelte Laufzeit vor dem Start: Bett-Tag (4 Tage) ab 13.12. „bald“, 21.–24.12. „nur kurz“, ab 25.12. weg
 assert.ok(!kinds('2026,11,12,23,59').includes('soon:bett'))
 assert.ok(kinds('2026,11,13,0,1').includes('soon:bett'))
 assert.ok(kinds('2026,11,20,23,59').includes('soon:bett'))
 assert.ok(kinds('2026,11,21,0,1').includes('short:bett'))
 assert.ok(kinds('2026,11,24,23,59').includes('short:bett'))
 assert.ok(!kinds('2026,11,25,0,1').some(k=>k.endsWith(':bett')))
 // Jahreswechsel: Quietscheentchen (13.1., 7 Tage) erscheint ab 30.12. als Vorschau
 assert.ok(!kinds('2026,11,29,12').includes('soon:quak'))
 assert.ok(kinds('2026,11,30,12').includes('soon:quak'))
 assert.equal(run("narLeft(HNAR.find(c=>c.id==='bett'),new Date(2026,11,21,9))"),4)
 assert.equal(run("narLeft(HNAR.find(c=>c.id==='bett'),new Date(2026,11,24,9))"),1)
 // Reihenfolge der Arten ist fest, Minispiele in Kapitelfolge
 const order=['short','season','mini','soon']
 for(const d of ['2026,11,22,12','2026,11,30,12','2026,2,10,12']){
  const k=kinds(d).map(x=>order.indexOf(x.split(':')[0]))
  assert.equal(JSON.stringify(k),JSON.stringify([...k].sort((a,b)=>a-b)),d+' '+kinds(d).join(','))
 }
 const minis=run("nbItems(null,new Date()).filter(e=>e.kind==='mini').map(e=>mgChIdx(e.id))")
 assert.equal(JSON.stringify(minis),JSON.stringify([...minis].sort((a,b)=>a-b)))
 // „Bald verfügbar“ ist ein nativ deaktivierter Button ohne Startfunktion
 const html=run("tdCard(nbCard({kind:'soon',c:HNAR.find(c=>c.id==='bett'),start:new Date(2026,11,21)}))")
 assert.match(html,/ disabled>/);assert.match(html,/21\. Dez/)
 assert.equal(run("nbCard({kind:'soon',c:HNAR.find(c=>c.id==='bett'),start:new Date()}).go"),undefined)
 // Alle Minispiele haben Ort, Geschichte, Aufgabe und Tipp
 assert.equal(run("MG_IDS.filter(id=>!(MG[id].place&&MG[id].story.length>=1&&MG[id].task&&MG[id].tip)).length"),0)
}
function checkFoolsCalendar(w){
 const run=code=>w.eval(code),bett="HNAR.find(c=>c.id==='bett')"
 // Anzeigedauer je Blatt: der Bett-Tag ist vom 21. bis 24.12. offen, andere Blätter weiter 7 Tage
 assert.equal(run(`narDays(${bett})`),4)
 assert.equal(run("narDays(HNAR.find(c=>c.id==='socke'))"),7)
 assert.equal(run(`narStart(${bett},new Date(2026,11,20,12))`),null)
 assert.ok(run(`!!narStart(${bett},new Date(2026,11,21,8))`))
 assert.ok(run(`!!narStart(${bett},new Date(2026,11,24,22))`))
 assert.equal(run(`narStart(${bett},new Date(2026,11,25,1))`),null)
 // Bedingung kingRest: König bleibt bis zum 15. Zug im Bett, nur die Rochade zählt nicht als Aufstehen
 run("window.__g=game;window.__s=side;side='w';game=new Chess();['e4','e5','Ke2'].forEach(m=>game.move(m))")
 assert.equal(run('narCondOk({kingRest:15})'),false)
 run("game=new Chess();['e4','e5','Nf3','Nc6','Bc4','Bc5','O-O'].forEach(m=>game.move(m))")
 assert.equal(run('narCondOk({kingRest:15})'),true)
 // Frühjahrsputz: alle vier Leichtfiguren bis zum 12. Zug unterwegs. Dreimal dieselbe Figur zählt nicht. Siebenschläfer: mindestens ein Bauer umgewandelt.
 run("game=new Chess();['e4','e5','Nf3','Nc6','Bc4','Bc5','Nc3','Nf6','d3','d6'].forEach(m=>game.move(m))")
 assert.equal(run('narCondOk({out:12})'),false,'Ein Läufer steht noch')
 run("game.move('Bg5')")
 assert.equal(run('narCondOk({out:12})'),true);assert.equal(run('narCondOk({out:5})'),false,'Zu spät');assert.equal(run("side='b',narCondOk({out:12})"),false,'Schwarz hat noch einen Läufer zu Hause')
 run("side='w'");assert.equal(run('narCondOk({promo:1})'),false)
 run("game=new Chess('8/P6k/8/8/8/8/8/K7 w - - 0 1');game.move('a8=Q')");assert.equal(run('narCondOk({promo:1})'),true);assert.equal(run("side='b',narCondOk({promo:1})"),false,'Nur die eigene Umwandlung zählt')
 run('game=window.__g;side=window.__s')
 // Saison-Artikel: Tage, der Jahreswechsel, erste Station mit Rätsel im Text und Lösung erst danach
 const art=id=>`HNAR.find(c=>c.id==='${id}')`
 for(const [id,on,off] of [['putz','2027,2,20','2027,2,27'],['schlaf','2027,5,27','2027,6,4'],['drachen','2027,9,5','2027,9,12'],['neujahr','2026,11,29','2027,0,5']]){
  assert.ok(run(`!!narStart(${art(id)},new Date(${on},9))`),id);assert.equal(run(`narStart(${art(id)},new Date(${off},9))`),null,id+' ist vorbei')
  assert.match(run(`${art(id)}.steps[0].story.at(-1)`),/Rätsel.*Wer bin ich\?/);assert.ok(fs.existsSync(path.join(root,'img/hero',run(`${art(id)}.steps[1].k`)+'.jpg')))
 }
 assert.ok(run(`!!narStart(${art('neujahr')},new Date(2027,0,4,20))`),'Offen bis zum 4. Januar')
 // Die Geschichte des Blatts ist übersetzt (englischer Text → Sprachdatei)
 const fr=JSON.parse(fs.readFileSync(path.join(root,'js/lang-fr.js'),'utf8').replace(/^window\.ST_LANGD=/,'').replace(/;\s*$/,'')).ui
 for(const s of [bett,...['putz','schlaf','drachen','neujahr'].map(art)])for(const t of run(`(s=>[s.t_en,...s.steps.flatMap(x=>[x.t_en,...x.story_en,x.out_en,x.task.say_en,...(x.task.cf_en?[x.task.cf_en]:[]),...(HJ_DS[x.k]?[...HJ_DS[x.k].start_en,...HJ_DS[x.k].win_en,...HJ_DS[x.k].lose_en]:[])])])(${s})`))assert.ok(fr[t],'fehlt in lang-fr: '+t.slice(0,40))
}
function checkJourneyHistory(w){
 const run=code=>w.eval(code),q=s=>w.document.querySelector(s)
 run("view='held';HJ.open=null;HJ.s=hjNorm({pro:true,done:{},cnt:{tac:1}});HCH.forEach(c=>c.steps.forEach(s=>HJ.s.done[s.k]=100));hjRender()")
 q('#hjngpb').click()
 q('#hjngpy').click()
 assert.ok(!run('HJ.s.done.dorf1'))
 q('[data-td=diary]').click()
 q('[data-jcview=album]').click()
 assert.ok(q('[data-memory="heim1"]'))
 q('#hjback').click()
 assert.equal(q('[data-a="visit-turm"]'),null)
 assert.ok(q('#hjAtlas .crossing path[stroke="var(--art-amber70b)"]'))
 run("ls.set('ot-endg',JSON.stringify({kpk:{help:true}}));hjRender()")
 assert.equal(q('.passable'),null)
 run("HJ.s.th={fork:1};ls.set('ot-nartest',HNAR[0].id);hjRender()")
 assert.ok(q('#jrSpecial [data-td=ev-quak]'))
 q('#jrSpecial [data-td=ev-quak]').click()
 assert.equal(run('HJ.open'),run('HNAR[0].id'))
 run("HJ.open=null;ls.set('ot-nartest','')")
 run("ls.set('ot-endg',JSON.stringify({kpk:{help:false}}));hjRender()")
 assert.ok(q('.passable'))
 q('[data-td=diary]').click()
 q('[data-jcview=album]').click()
 assert.match(q('.jrKnowledge').textContent,/Gabel/)
 assert.match(q('.jrKnowledge').textContent,/Bauer durchbringen/)
 run("HJ.diary=false")
 assert.equal(run('hjChOpen(HCH[2])'),false)
}
function checkDuels(w){
 const run=code=>w.eval(code)
 for(const [res,outcome] of [['0-1','loss'],['1/2-1/2','draw'],['1-0','win']]){
  run(`view='spiel';game=new Chess();SP.c='lotte';side='w';PG.over={res:'${res}'};
   HJ.s.done={dorf1:1,dorf2:2,dorf3:3};HJ.s.duel={bot:'lotte',k:'dorf4'};hjEnd()`)
  assert.equal(run('HJ.s.res.dorf4'),outcome)
  assert.equal(run('hjChOpen(HCH[1])'),true)
  run("view='held';HJ.open='dorf';HJ.read='dorf4';hjRender()")
  assert.equal(w.document.querySelector('.hjout').textContent,run("HL(hjStep('dorf4'),'"+(outcome==='win'?'out':'outOther')+"')"))
 }
 run("view='spiel';SP.c='ben';PG.over={res:'0-1'};HJ.s.done.bru1=5;HJ.s.duel={bot:'ben',k:'bru2'};hjEnd()")
 assert.equal(run('!!HJ.s.done.bru2'),false)
 assert.equal(run("hjLandscape({done:{turm2:1},res:{turm2:'loss'}},'0 0 1 1').includes('summit')"),false)
 assert.equal(run("hjLandscape({done:{turm2:1},res:{turm2:'win'}},'0 0 1 1').includes('summit')"),true)
}

// Real chapter states feed the map. The map itself must never grant credit.
function checkAtlas(w,lang){
 const run=code=>w.eval(code),q=s=>w.document.querySelector(s)
 run("HJ.open=null;HJ.s.pro=true;HJ.s.done={};setView('held');hjRender()")
 const map=q('#hjAtlas')
 assert.ok(map&&map.querySelector('.mapScroll'),lang+' map')
 // Auf der Karte liegt kein Knopf, nur Orte
 assert.equal(map.querySelectorAll('button:not(.stop)').length,0)
 assert.equal(run('Object.keys(HJ.s.done).length'),0)
 assert.equal(map.querySelectorAll('.stop.hero').length,1)
 const tab=name=>q(name==='diary'?'[data-td=diary]':'#hjback').click()
 assert.ok(q('#hview .trHead h2')&&q('#hjAtlas .mapSay').textContent.trim()&&!q('#hjAtlas .detail'))
 assert.equal(q('#hview .hjsay,#hview .hhelo,#hview #hjboard,#hview #hjpub'),null)
 assert.equal(run("tdMentor().id"),'gustav')
 if(lang!=='de')assert.notEqual(q('[data-td=diary] b').textContent.trim(),'Reisetagebuch',lang)
 assert.equal(q('#jrPrefs,#zmenub'),null)
 const pub=run('HJ.s.pub')
 run("ls.set('ot-journey-motion','0')")
 w.dispatchEvent(new w.StorageEvent('storage',{key:'ot-journey-motion',newValue:'0'}))
 assert.ok(map.classList.contains('still'))
 assert.equal(run('HJ.s.pub'),pub)
 tab('diary')
 q('[data-jcview=album]').click()
 assert.equal(q('#hview .jrShelves'),null)
 assert.ok(q('#hjprolb')&&q('#hjfigb'))
 assert.equal(q('[data-memory]'),null)
 tab('map')
 // Offene Kapitel und das nächste verschlossene. Weiter voraus steht nichts.
 assert.deepEqual([...w.document.querySelectorAll('#jrChapters [data-td]')].map(b=>b.dataset.td+':'+b.disabled),['ch-dorf:false','ch-bruecke:true','diary:false'])
 run('hjRender()')
 assert.ok(q('#jrSide [data-td=mini-bauern]'))
 assert.equal(w.document.querySelectorAll('#hview #jrSide').length,1)
 assert.equal(q('#hview .mgreise,#hview .mgtoggle,#hview .mgcard'),null)
 assert.equal(q('#spielbox [data-t=mini],#spielbox [data-mg],#so-mini'),null)
 assert.ok(q('#hjAtlas'))
 // Der Held führt direkt in die Geschichte
 q('#hjAtlas .stop.hero').click()
 assert.equal(run('HJ.open'),'dorf')
 assert.deepEqual([...w.document.querySelectorAll('#hview [data-td^=mini-]')].map(b=>b.dataset.td.slice(5)),['bauern','kuchen','baeren','koenig','lauf','kaefig','mauer','suche'])
 // Erststart: Geschichte zuerst, Zurück verbraucht sie nicht, „Ans Brett“ markiert sie als gesehen
 run('if(HJ.s.mg)delete HJ.s.mg.bauern')
 q('#hview [data-td=mini-bauern]').click()
 assert.ok(q('#mgIntro'))
 assert.notEqual(run('mode'),'mini')
 assert.equal(w.document.querySelectorAll('#mgIntro .pri').length,0)
 assert.equal(w.document.querySelectorAll('#mgIntro .hjp:not(.nbLineD)').length,3)
 assert.equal(q('#mgIntro .nbLineD q').textContent,run("mgT(MG.bauern.line)"))
 q('#hjback').click()
 assert.equal(run('!!(HJ.s.mg&&HJ.s.mg.bauern)'),false)
 assert.ok(q('#hview [data-td=mini-bauern]'))
 q('#hview [data-td=mini-bauern]').click()
 q('#mgGo').click()
 assert.equal(run('mode'),'mini')
 assert.equal(run('HJ.s.mg.bauern.seen'),1)
 assert.ok(q('#sw [data-v=held].on'))
 assert.ok(q('#spielbox.hide'))
 // Keine Auswahl am Brett. Jeder Sieg bringt den nächsten, stärkeren Gegner, eine Niederlage nicht.
 assert.equal(q('[data-mgo]'),null)
 {const elo=()=>run('mgChar().elo'),foe=()=>run('MGS.opp'),a=foe(),e=elo();assert.equal(a,'lotte')
  run("mgEnd('b')");q('#prepa').click();assert.equal(foe(),a,'Nach einer Niederlage derselbe')
  run("MGS.mine=5;mgEnd('w')");assert.ok(q('#prepa').textContent.includes(run('MGS.up.n')));q('#prepa').click();assert.notEqual(foe(),a);assert.ok(elo()>=e);assert.ok(run('MGS.lvl')>1)
  run("HJ.s.mg.bauern.lv=999");run("mgStart('bauern')");const top=foe();run("MGS.mine=5;mgEnd('w')");q('#prepa').click();assert.equal(foe(),top,'Der letzte bleibt');run("delete HJ.s.mg.bauern.lv")}
 q('#trainingBack').click()
 assert.equal(run('view'),'held')
 assert.equal(run('HJ.open'),'dorf')
 assert.ok(q('#hjback'))
 assert.ok(q('#hview [data-td=mini-bauern]'))
 q('#hview [data-td=mini-bauern]').click()
 assert.equal(run('mode'),'mini')
 q('#trainingBack').click()
 run("HJ.open=null;HCH.slice(0,4).forEach((c,i)=>c.steps.forEach(s=>HJ.s.done[s.k]=100+i));hjRender()")
 assert.ok(q('.stop.hero[data-a="visit-hoehle"]'))
 assert.equal(w.document.querySelectorAll('#hjAtlas .stop').length,5)
 assert.equal(w.document.querySelectorAll('#hjAtlas .stop.won').length,2)
 assert.equal(w.document.querySelectorAll('#hjAtlas .stop.locked').length,2)
 assert.equal(q('#hjAtlas [data-a="visit-dorf"]'),null)
 assert.ok(q('#jrChapters [data-td=ch-dorf].done')&&q('#jrChapters [data-td=ch-hoehle]:not(.done)'))
 assert.equal(q('#hjAtlas .mist'),null)
 assert.equal(q('#hjAtlas .storm'),null)
 assert.ok(q('#hjAtlas .kitchen'))
 assert.ok(q('#hjAtlas.still'))
 assert.ok(q('.jrBanner'))
 assert.ok(!q('.storm'))
 assert.equal(w.document.querySelectorAll('#hjAtlas .passable').length,2)
 assert.equal(w.document.querySelectorAll('#hjAtlas .paths > g').length,4)
 const distance=selector=>Number(q(selector).style.getPropertyValue('--distance'))
 const fade=distance('.stop.fading')
 assert.ok(fade>distance('.stop.yesterday'))
 run("HJ.s.done.hoe1=200;hjRender()")
 assert.ok(distance('.stop.fading')>fade)
 const before=run('JSON.stringify(HJ.s.done)')
 q('[data-a="visit-turm"]').click()
 assert.equal(run('HJ.open'),null,'Verschlossenes öffnet nichts');assert.ok(q('#hjAtlas .mapSay').textContent.includes(run("HJT('locked')")))
 // Ein Tipp auf den Helden oder ein neuer Besuch räumt den Hinweis weg
 run('hjRender()');assert.ok(!q('#hjAtlas .mapSay').textContent.includes(run("HJT('locked')")))
 q('[data-a="visit-festung"]').click()
 assert.equal(run('HJ.open'),'festung')
 assert.equal(run('JSON.stringify(HJ.s.done)'),before)
 run("HJ.open=null;HJ.s.done={};HCH.slice(0,2).forEach((c,i)=>c.steps.forEach(s=>HJ.s.done[s.k]=100+i));hjRender()")
 assert.equal(q('#hjAtlas .stop.hero').dataset.a,'visit-festung')
 const prev=run('JSON.stringify(HJ.s.done)')
 tab('diary')
 q('[data-jcview=album]').click()
 assert.ok(q('[data-memory="bru2"]'))
 assert.equal(q('[data-memory="fes1"]'),null)
 q('[data-memory="bru2"]').click()
 assert.ok(q('#jrScene .hjp'));assert.equal(w.document.querySelector('.cedw:not(.hide)'),null)
 q('#jrScene [data-x]').click()
 assert.equal(run('JSON.stringify(HJ.s.done)'),prev)
 assert.ok(q('.jrWon'))
 run("HJ.s.skip.bru2=1;hjRender()")
 assert.equal(q('[data-memory="bru2"]'),null)
 run("delete HJ.s.skip.bru2")
 tab('map')
 if(run('HJ_SEASON()')){
  assert.ok(q('[data-a="visit-win1"]'))
  q('[data-a="visit-win1"]').click()
  assert.equal(run('HJ.open'),'winter')
 }else assert.equal(q('[data-a="visit-win1"]'),null)
}
(async()=>{let dom;const errors=[];const wait=async(f)=>{for(let i=0;i<120;i++){if(f())return;await new Promise(r=>setTimeout(r,25))}throw new Error('Timed out waiting for DOM state')};
 try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(String(e.message)));
 const options=(lang,snapshot)=>({resources:'usable',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
  w.fetch=(u,o)=>fetch(new URL(u,w.location.href),o);w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});w.ResizeObserver=class{observe(){}disconnect(){}unobserve(){}};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.CSS={escape:s=>s};w.crypto.randomUUID=()=>require('node:crypto').randomUUID();
  if(lang!=='de'){const file=fs.readFileSync(path.join(root,'js/lang-'+lang+'.js'),'utf8');w.ST_LANGD=JSON.parse(file.slice(file.indexOf('=')+1,file.lastIndexOf(';')))}
  w.localStorage.setItem('ot-stgall','1');w.localStorage.setItem('ot-hjlock','0');w.localStorage.setItem('ot-hero',JSON.stringify({done:{dorf1:1,dorf2:2},xp:10,pro:true}));w.localStorage.setItem('ot-coach','erna');w.localStorage.setItem('ot-lang',lang);if(snapshot)w.localStorage.setItem('ot-today',snapshot);
 }});
 const url='http://127.0.0.1:'+server.address().port+'/frame';dom=await JSDOM.fromURL(url,options('de'));
 const w=dom.window,ev=s=>w.eval(s),click=id=>{const e=w.document.querySelector(id);assert.ok(e,'Missing '+id);e.click()};
 await wait(()=>w.document.querySelector('#tdLos')&&w.eval('MEHR.da'));assert.equal(errors.length,0,errors.join('\n'));
 assert.deepEqual(JSON.parse(ev('JSON.stringify(spPlats().map(x=>x.id))')),['tournament','lichess','chesscom','nextcloud']);
 assert.equal(ev('spPlats()[0].t'),'Turnier');
 // Die Kachel öffnet „Neues Turnier“. Nur „Vor Ort“ führt in den eigenen Tab, mit der Sprache der App.
 assert.equal(ev('spPlats()[0].u'),undefined);ev('spPlats()[0].go()');assert.ok(w.document.querySelector('#cupn #cupLos'));
 ev("window.__tab={location:{},close(){this.zu=1}};window.open=()=>window.__tab;cpOrt([]).then(ok=>window.__ort=ok)");await wait(()=>ev('window.__ort!==undefined'));
 assert.equal(ev('window.__ort'),true);assert.equal(ev('window.__tab.location.href'),w.location.origin+'/nc/apps/schachtrainer/turnier?lang=de');ev("$('cupn').__close()");
 // Eigene Links: nur https, keine Zugangsdaten in der Adresse, kaputte Einträge entfallen
 assert.equal(ev("['javascript:alert(1)','http://x.de','https://a:b@x.de','data:text/html,x','localhost',''].filter(spUrl).length"),0);assert.equal(ev("spUrl('mein-verein.de/schach').href"),'https://mein-verein.de/schach');
 ev("HJ.s.plat={o:['own1','chesscom'],own:[{id:'own1',t:'Verein',u:'https://v.de'},{id:'own2',t:'Böse',u:'javascript:1'},{id:'x\"',t:'x',u:'https://v.de'},null]}");assert.deepEqual(JSON.parse(ev('JSON.stringify(spPlats().map(x=>x.id))')),['own1','chesscom','tournament','lichess','nextcloud']);ev('delete HJ.s.plat');
 w.localStorage.setItem('ot-fx','aus')
 // Neulinge beginnen mit der kurzen Probe. Der übrige Ablauf hier gilt danach.
 assert.equal(ev('tdPlan().tasks[0].action'),'probe');ev("(()=>{const s=lpLoad();s.probe={cards:[],solved:0,finished:hjToday()};lpStore(s);ls.set('ot-today','null');tdRender()})()");assert.notEqual(ev('tdPlan().tasks[0].action'),'probe')
 checkHome(w,'de');w.localStorage.removeItem('ot-fx');const snapshot=w.localStorage.getItem('ot-today');assert.equal(w.document.querySelectorAll('#tdTrain [data-td]').length,ev('tdPlan().tasks.filter(t=>!t.done).length-1'));assert.doesNotMatch(w.document.querySelector('#today').textContent,/4.*fällig/);
 click('#tdgo');assert.equal(ev('coach().id'),ev('tdPlan().P.coach'));checkTop(w,'zentop');assert.equal(ev('olLimit()'),5);click('#bl');assert.equal(ev('OTRAIN.done'),false);click('#bf');for(let i=0;i<5;i++){click('#bn');await new Promise(r=>setTimeout(r,25))}await wait(()=>ev('OTRAIN.done'));
 assert.equal(ev("lmGet()[line.name].learning['w:3'].seen"),true);await wait(()=>w.document.querySelector('#trainingLabel').textContent.includes('1 von'));assert.ok(w.document.querySelector('#trainingLabel.trSuccess svg'));assert.equal(w.document.querySelector('#trainingBack').getAttribute('aria-label'),ev("T('today.back')"));click('#trainingBack');assert.equal(ev('view'),'heute','Rückweg führt dorthin, wo die Übung begann');assert.equal(w.document.querySelector('#tdcount').textContent,'1 von 3');await wait(()=>w.document.querySelector('#tdnext'));assert.ok(ev('tdPlan().tasks[0].done'));
 assert.equal(w.document.querySelector('#tdnext')?.textContent,ev('tdPlan().tasks.find(t=>!t.done)?.t'))
 ev('olStart(olSpec())');assert.equal(ev('OTRAIN.stage'),'guide');
 async function playSection(hint){for(let i=0;i<3;i++){await wait(()=>ev('myDrill()&&!busy'));if(hint&&i===0)click('#hint');ev("{const u=line.uci[ply];tap(u.slice(0,2),parse(curFen()));tap(u.slice(2,4),parse(curFen()))}");await new Promise(r=>setTimeout(r,600))}}
 await playSection(false);await wait(()=>ev('OTRAIN.done'));assert.equal(ev("lmGet()[line.name].learning['w:3'].guided"),true);assert.equal(ev('lmGet()[line.name].clean||false'),false);
 ev("CO.id='theo';olStart(olSpec())");assert.equal(ev('OTRAIN.stage'),'recall');await playSection(true);await wait(()=>ev('OTRAIN.done'));assert.equal(ev("lmGet()[line.name].learning['w:3'].days.length"),0);
 assert.equal(ev('OTRAIN.feedback'),ev("T('lesson.hint')"))
 const review=(mistakes,prev)=>ev('olReview({...OTRAIN,mistakes:'+JSON.stringify(mistakes)+'},'+JSON.stringify(prev)+')')
 assert.equal(review({2:1},{}),ev("T('lesson.retry',{n:2,move:de(line.san[2])})"))
 assert.equal(review({2:2},{}),ev("T('lesson.repeat',{n:2,move:de(line.san[2])})"))
 assert.equal(review({0:1,2:1},{mistakes:{2:1}}),review({2:2},{}))
 assert.equal(review({2:1},{mistakes:{0:1}}),review({2:1},{}))
 ev("setMode('drill',true)");await playSection(false);await wait(()=>ev('OTRAIN.done'));assert.equal(ev("lmGet()[line.name].learning['w:3'].days.length"),1);assert.equal(ev('olSpec()'),null);
 assert.equal(ev('OTRAIN.feedback'),ev("T('lesson.improved')"))
 ev("tdGo({action:'tac',theme:'pin'})");await wait(()=>requests.some(r=>r.includes('/api/tactics/next?theme=pin&level=auto')));assert.ok(requests.some(r=>r.includes('/api/tactics/next?theme=pin&level=auto')));
 await new Promise(r=>setTimeout(r,900));await checkTacticTeachers(w);assert.equal(Object.values(state.lm)[0].learning['w:3'].days.length,1);
 ev("setView('coach')");await ev('tvOpen()')
 checkTop(w,null)
 assert.ok(w.document.querySelector('#prCloud #hjboard').hidden)
 click('#tvc-cloud')
 await wait(()=>w.document.querySelector('#prCloud #hjboard .hint'))
 assert.equal(w.document.querySelector('#hjboard').hidden,false)
 click('#tvc-cloud')
 assert.match(w.document.querySelector('#tvlist').textContent,/Abschnitte:/);
 ev("olStart({rep:2,count:3,stage:'guide'})");assert.equal(ev('side'),'b');assert.equal(ev('olLimit()'),6);await playSection(false);await wait(()=>ev('OTRAIN.done'));assert.equal(ev('ply'),6);
 await new Promise(r=>setTimeout(r,900));ev("setView('coach')");await ev('tvOpen()');checkSkills(w);
 const btn=w.document.querySelector('#prepb')
 ev("tvGo('mist:hang')")
 await wait(()=>ev("TC.state==='ownError'"))
 assert.equal(btn.textContent,'Erneut versuchen')
 assert.equal(ev("TC.own.list"),null)
 // Ein verspäteter Abruf darf die inzwischen gewählte Kategorie nicht überschreiben.
 await ev(`(async()=>{
  const original=api
  let release
  try{
   api=()=>new Promise(resolve=>{release=resolve})
   const pending=tacNext()
   TC.own={t:'mate',list:[],i:0}
   await tacNext()
   release([{fen:'stale'}])
   await pending
  }finally{api=original}
 })()`)
 assert.equal(ev('TC.state'),'ownEmpty')
 assert.equal(ev('TC.own.t'),'mate')
 assert.equal(ev('TC.p'),null)
 ev("tvGo('mist:hang')")
 await wait(()=>ev("TC.state==='ownError'"))
 ownRows=[]
 btn.click()
 await wait(()=>ev("TC.state==='ownEmpty'"))
 assert.equal(btn.textContent,'Meine Partien')
 assert.ok(w.document.querySelector('#prepa.hide'))
 assert.equal(w.document.querySelector('#oprogtx').textContent,'')
 btn.click()
 assert.equal(ev("view==='coach'&&PV.on"),true)
 ownRows=[{fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',pre:'e2e4',best:'g7g6',mine:'a7a6',opp:'Test',t:'hang'}]
 ev("TC.theme='fork';TC.mt='mateIn1';tvGo('mist:hang')")
 await wait(()=>ev("TC.state==='try'"))
 assert.ok(!w.document.querySelector('#prepa.hide'))
 const label=()=>w.document.querySelector('#olabel').textContent
 assert.equal(label(),ev("T('own.goal')"))
 assert.equal(ev('TC.mt'),null)
 ev('tacA()')
 assert.equal(label(),ev("T('own.goal')"))
 assert.equal(ev('TC.g.history().length'),1)
 await ev("mvUci(TC.g,'g7g6');TC.step=2;tacDone(true)")
 // Allein gefunden: Die Aufgabe bleibt stehen, „Warum?“ erklärt den Weg. Davor steht, was in der Partie war.
 assert.equal(label(),'✓ '+ev("T('own.goal')"))
 assert.ok(!w.document.querySelector('#prepa').classList.contains('hide'))
 w.document.querySelector('#prepa').click()
 assert.equal(label(),ev("T('weg.why')"))
 assert.match(w.document.querySelector('#otext').textContent,/Test.*a6/)
 assert.doesNotMatch(ev("TC.weg.steps.map(s=>s.x.join(' ')).join(' ')"),/ungedeckt|hängen/)
 // „stark“ heißt eine Antwort nur, wenn es sie wirklich gibt
 const weg=(x)=>ev("wegBauen('4k3/8/8/3p4/8/8/5N2/4K3 w - - 0 1',['f2d3'],"+JSON.stringify({t:'other',opp:'Test',...x})+").steps.map(s=>s.x.join(' ')).join(' ')")
 assert.match(weg({mine:'f2g4',reply:'e8e7'}),/Ke7/)
 assert.doesNotMatch(weg({mine:'f2g4',reply:'e8e5'}),/Ke5/)
 assert.match(weg({mine:'f2e4',reply:'d5e4'}),/dxe4, und dein Springer ist weg\..*was dein Gegner vorhat/)
 ev("TC.theme=''")
 await ev('tacNext()')
 assert.equal(ev('TC.state'),'ownDone')
 assert.equal(btn.textContent,ev("T('train.back')"))
 btn.click()
 assert.equal(ev('view'),'training')
 ownRows=null
 ev("view='heute';CO.id='gustav';HCH.slice(0,2).forEach(c=>c.steps.forEach(s=>HJ.s.done[s.k]=100));tdRender()")
 assert.equal(ev("tdPlan().P.coach"),'theo')
 assert.equal(ev("tdCands().find(t=>t.id==='tac').target"),5)
 assert.equal(ev("CO.id"),'gustav')
 assert.equal(w.document.querySelectorAll('#tdTrain [data-td]').length,ev('tdPlan().tasks.filter(t=>!t.done).length-1'))
 assert.match(w.document.querySelector('#tdcoachname').textContent,/Theo/)
 assert.match(w.document.querySelector('.tdhero').getAttribute('style'),/gew1/)
 ev("setView('held')")
 checkTop(w,null)
 ev("setZenAllowed(false)")
 ev("setView('auto')")
 checkTop(w,null)
 ev("setZenAllowed(true)")
 ev("setView('auto')")
 checkTop(w,'zentop')
 ev("setView('game')")
 checkTop(w,'zentop')
 ev("setView('held')")
 checkTop(w,null)
 ev("extRow('A','B','a')")
 assert.equal(w.document.querySelectorAll('#preprow .pri').length,1)
 assert.equal(w.document.querySelector('#preprow .pri').id,'prepa')
 ev("extRow('A','B',null)")
 assert.equal(w.document.querySelectorAll('#preprow .pri').length,0)
 ev("extRow('A','B')")
 assert.equal(w.document.querySelector('#preprow .pri').id,'prepb')
 assert.equal(w.document.querySelectorAll('#gstart.pri').length,1)
 checkAtlas(w,'de');checkDuels(w);checkJourneyHistory(w);checkFoolsCalendar(w);checkSideAdventures(w);await checkArchive(w,wait);await checkMyGames(w,wait);await checkAutoFetch(w,wait);await checkPlaySelection(w);await checkSpecial176(w);await checkPicker177();await checkTalk177(w);await checkNotes178(w);await checkAlerts179(w);checkTiles176(w);checkProfile176(w);await checkCoachRoles(w);await checkPlaySide(w);await checkReview(w);await checkReviewFixes(w);await checkBoardKeyboard(w);await checkTodayEntries(w);await checkDevObservation(w);await checkSameRemaining(w);await checkPackC(w);await checkPackD(w);if(process.env.BREPORT){await reportB(w);process.exit(0)}await checkStudyA(w);await checkRepeat168(w);await checkOpen169(w);await checkChain170(w);await checkProfile170(w);checkChapters170(w);checkTodayTrain170(w);await checkPackA171(w);await checkPackB172(w);await checkThinkB(w);await checkOrientC(w);
  {
   const probe=code=>w.eval(code)
   probe("setView('training');studyStart('intro')")
   assert.equal(probe('mode'),'study')
   assert.equal(probe("STUDY.g.get('a6').type"),'n')
   probe("tap('a1');tap('a6');studyNext();tap('a1');tap('a6')")
   assert.ok(probe("STUDY.help&&!STUDY.done&&!$('otext').textContent.includes('b7')&&$('otext').textContent.includes('a6')"))
   probe("tap('a1');tap('a6')")
   assert.ok(probe("$('otext').textContent.startsWith(T('why.pawn',{t:'a6'}))"))
   probe("tap('a1');tap('a6')")
   assert.ok(probe("STUDY.help&&!STUDY.done&&$('otext').textContent.includes('b7')"))
   probe("tap('a1');tap('a3');studyNext();tap('g6');tap('g7')")
   assert.ok(probe("STUDY.g.in_checkmate()&&!HJ.s.study.clean.hold"))
   probe("studyNext();studyAnswer('pass')")
   assert.ok(probe("HJ.s.study.intro&&!HJ.s.study.repeated"))
   probe("HJ.s.study.clean.mate='2020-03-01';studyStart('later');studyAnswer('pass');studyNext();studyAnswer('b3b2')")
   assert.ok(probe("HJ.s.study.repeated.mate&&STUDY.g.in_checkmate()"))
   assert.ok(probe(`Object.values(STUDY_BANK).every(([fen,u,goal,r])=>{
    const g=new Chess(fen+' - - 0 1')
    return [].concat(u).every(x=>mvUci(g,x))&&(!r||mvUci(g,r))&&(goal!=='mate'||g.in_checkmate())
   })`))
   probe("window.exampleGame=new Chess(STUDY_BANK.mate[0]+' - - 0 1');mvUci(exampleGame,'g6g7');studyGame(exampleGame,'w');studyStart('game',HJ.s.study.game);studyAnswer('g6g7')")
   assert.ok(probe("STUDY.g.in_checkmate()&&STUDY.done&&exampleGame.in_checkmate()"))
   probe("studyRemember({id:'replay',fen:START_FEN,moves:'e2e4 e7e5 g1f3 b8c6'});HJ.s.study.again.replay.next=hjToday();studyAgainStart();studyAnswer('e7e5');studyAnswer('b8c6')")
   assert.ok(probe("STUDY.done&&HJ.s.study.again.replay.s===1&&HJ.s.study.again.replay.next===hjToday(-3)"))
   probe("ls.set('ot-hjlock','1');HJ.s.exam={__init:1};HJ.s.done.dorf2=1;openCoaches();document.querySelector('[data-study]').click();studyAnswer('pass');studyAnswer('a6a5')")
   assert.equal(probe("exPassed('erna')"),false)
   probe("studyNext();studyAnswer('h8h3');studyNext();studyAnswer('b6b7')");assert.equal(probe("exPassed('erna')"),false,'Ein Fehler in Teil eins reicht')
   probe("studyNext();tap('a4');tap('a5')")
   assert.equal(probe("STUDY.variant+flip"),'erna-2true')
   assert.equal(probe("exPassed('erna')"),false);probe("studyNext();studyAnswer('c8c3');studyNext();studyAnswer('g3g2')")
   assert.equal(probe("exPassed('erna')"),true)
   probe("HJ.s.done={};for(const s of HSTEPS){if(s.k==='fes1')break;HJ.s.done[s.k]=1};HJ.train=null;hjCount('end',{id:'kqk'})")
   assert.ok(probe("hjActive().k==='fes1'&&!hjProg(hjActive())"))
   probe("hjCount('end',{id:'kpk'})")
   assert.ok(probe("HJ.s.done.fes1"))
   probe("for(const s of HSTEPS){if(s.k==='gew1')break;HJ.s.done[s.k]=1};for(const id of ['one','two'])hjCount('tac',{id,themes:['mateIn1']})")
   assert.ok(probe("hjActive().k==='gew1'&&!hjProg(hjActive())"))
   probe("hjCount('tac',{id:'a',themes:['fork']});hjCount('tac',{id:'a',themes:['pin']})")
   assert.equal(probe("hjProg(hjActive())"),1)
   probe("hjCount('tac',{id:'b',themes:['pin']})")
   assert.ok(probe("HJ.s.done.gew1"))
   probe("for(const s of HSTEPS){if(s.k==='weg1')break;HJ.s.done[s.k]=1};HJ.train='weg1';ls.set('ot-lm','{}');hjGo('open')")
   assert.ok(probe("OTRAIN.count===3&&side==='b'&&OTRAIN.stage==='see'"))
   probe("setView('endspiel');EG.i=4;EG.my='w';EG.g=new Chess(STUDY_BANK.mate[0]+' - - 0 1');mvUci(EG.g,'g6g7');endCheck()")
   assert.equal(probe('EG.state'),'win')
   probe("EG.my='b';endCheck()")
   assert.equal(probe('EG.state'),'lost')
   probe("EG.g=new Chess(ENDG[4].fen);EG.plies=60;endCheck()")
   assert.ok(probe("EG.state==='win'&&EG.msg.includes('30')&&!EG.msg.includes('Remis')"))
  }
 await checkRules189(w,wait)
 await checkSpecialJourney(w,wait)
 dom.window.close();
 for(const lang of ['en','fr','es','pt','ru','nl','it','pl','ja','zh']){
  state={lm:{},endg:{}};hero=null;dom=await JSDOM.fromURL(url,options(lang,snapshot));const lw=dom.window;
  await wait(()=>lw.document.querySelector('#tdLos')&&lw.eval('MEHR.da'));
  const file=fs.readFileSync(path.join(root,'js/lang-'+lang+'.js'),'utf8'),d=JSON.parse(file.slice(file.indexOf('=')+1,file.lastIndexOf(';')));
  for(const key of ['bell.quiet','bell.until','tour.save']){
   assert.ok(d.t[key]&&d.t[key]!==key,lang+' '+key)
   assert.equal(lw.eval('T('+JSON.stringify(key)+')'),d.t[key])
  }
  assert.equal(lw.eval('spPlats()[0].t'),d.t['tour.title']||'Turnier');
  // Die nächste offene Aufgabe steht zuerst, auch nach einem bereits erledigten Planpunkt.
  const expected=lw.eval('tdPlan().tasks')
  assert.equal(lw.document.querySelector('#tdnext').textContent,expected.find(t=>!t.done).t)
  assert.equal(expected[0].action,'opening')
  assert.ok(expected[0].t.startsWith(d.ui['Kennenlernen']),lang+' task title: '+expected[0].t+' | '+d.ui['Kennenlernen']);
  assert.ok(expected[0].s.includes(d.ui['Die ersten {n} eigenen Züge'].replace('{n}',3)),lang+' section');
  assert.equal(lw.eval('tdPlan().P.tasks[0].lesson.count'),3);lw.document.querySelector('#sw [data-v="heute"]').click();checkHome(lw,lang);checkAtlas(lw,lang)
  lw.eval("setView('training')")
  const reason=lw.eval('('+require('./tactic-fixture.cjs').toString()+')()')
  assert.equal(lw.eval("tdEvents().items.filter(e=>e.kind==='tac').length"),2)
  assert.equal(lw.eval("tdPlan().tasks.find(t=>t.id==='tac').solved"),0)
  lw.eval("setView('heute')")
  assert.ok(lw.document.querySelector('.tdsay p').textContent.includes(reason))
  lw.eval("tdEvent('tacShown',{result:'shown',puzzle:'vier',themes:['fork']})")
  assert.equal(lw.eval("tdPlan().tasks.find(t=>t.id==='tac').solved"),0)
  lw.eval("tdEvent('tac',{result:'clean',puzzle:'fuenf',themes:['fork']})")
  assert.equal(lw.eval("tdPlan().tasks.find(t=>t.id==='tac').practice.total"),3)
  assert.equal(lw.eval("tdPlan().tasks.find(t=>t.id==='tac').solved"),1)
  lw.eval("setView('training')")
  const gameReason=lw.eval('('+require('./game-plan-fixture.cjs').toString()+')()')
  lw.eval("TV.data.games=[];setView('heute')")
  assert.ok(lw.document.querySelector('.tdsay p').textContent.includes(gameReason))
  assert.equal(lw.eval("tdPlan().tasks.find(t=>t.id==='tac').theme"),'hangingPiece')
  assert.equal(lw.eval("tdCands().find(t=>t.id==='tac').practice"),null)
  dom.window.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS: Chessnut import, bot archive, retries, profile filters, Today dashboard, fog, landmarks, Lotte, skill charts and all 11 UI languages and persisted task language changes; full DOM startup, lesson navigation, jump-to-end rejection, Erna guided practice, Theo recall, hints, retry, daily completion, exact theme request, saved progress, profile, black-side section.');
 }catch(e){if(dom)console.error(dom.window.eval('({ply,mode,limit:olLimit(),visited:OTRAIN&&[...OTRAIN.visited],done:OTRAIN&&OTRAIN.done,msg:document.getElementById("msg").textContent,log:typeof LOG!=="undefined"?LOG.slice(-3):[]})'));if(errors.length)console.error(errors);throw e}finally{if(dom)dom.window.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
