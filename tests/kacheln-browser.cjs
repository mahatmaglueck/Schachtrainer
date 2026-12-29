/* Kachelbilder: Jede Kachel der App trägt genau die Bildart aus docs/design.md, „Kachelbilder“. Ein Zeichen steht nie für zwei Themen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {alleUebungen,server,seed}=require('./browser-fixture.cjs')
const FEN='r1bqkb1r/pppp1ppp/2n1p3/4P3/3Pn3/2N2N2/PPP2PPP/R1BQKB1R b KQkq - 0 6',now=Math.floor(Date.now()/1000)
const DATA={daily:{date:'2026-12-24',streak:3,me:null,p:{id:'d1',fen:FEN,moves:'e4c3 b2c3',rating:1450,themes:'fork'},board:[]},inbox:{in:[{id:7,fromName:'Jonas',note:'x',ts:now-9000,res:null,fen:FEN,moves:'e4c3 b2c3'}],sent:[]},matches:[{id:11,status:'active',myTurn:true,oppName:'Anna',opp:'anna',uci:['e2e4','c7c5','g1f3','d7d6'],my:'w',updated:now-99}]}
// Die verbindlichen Regeln: Kennung der Kachel → Bildart. Eine neue Kachel ohne Regel lässt diesen Test scheitern.
const RULES=[
 // Heute: Meldung und Nummer ihres Befehls (tdRow)
 [/^(game|match-\d+):0$/,'brett'],[/^(daily:0|game:1|train:1|news:1)$/,'zeichen'],[/^(episode|rival|week):0$/,'portrait'],[/^(trip:[01]|news:0|nar-.*:0)$/,'szene'],
 [/^(match-|game$|resume$|vg-(n|p|pp|q|r)$|g\d|pg)/,'brett'],
 [/^(task-opening|line-|advice-line|study-retry|study-game|trip-(?![1-6]$)|free-study|lw\d|lws-(open|tac)|train-tac|open$|end$)/,'ausschnitt'],
 [/^(bauern|bs-|lws-plan)/,'bauern'],
 [/^(inbox|study-(take|hold|mate)$|end-|trip-[1-6]$|clock|train-end|lws-end|task-end)/,'puzzle'],
 [/^(free-own|train-own|mist-|gr-|pick-free-own)/,'kraft'],
 [/^(free-(endspiel|gegner)|lernpfad|lpStart|lpProbe|classRule|moves-gm|speed|daily|week|invite|plat-|brett|plus|course)$|^plat-/,'zeichen'],
 [/^(free-(taktik|game)|moves-\d|strength|tac|wins|all|lpStart-due|course-n|g-(alone|elo|foes|skills|games|story))$/,'zahl'],
 [/^mini-kuchen$/,'kuchen'],[/^mini-(baeren|koenig|meins|turm|dame|zwei)$/,'baer'],[/^mini-(lauf|kaefig|mauer|herde|schafe|platz|jagd|tausch|suche|reise|frieden|wache)$/,'ziel'],
 [/^(rival|episode|ep-|bot-|co-|coach|dev|vg-learn|mini-|calendar$)/,'portrait'],
 [/^friend-/,'buchstabe'],
 [/^(nar-|ev-|soon-|ch-|chp$|diary|more$)/,'szene']
]
const SIGN={}
module.exports=async function tiles(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1200,eloN:14}})
 await Promise.all([[390,844,'light'],[1280,900,'dark']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR).map(r=>one(browser,out,...r)))
 console.log('PASS: Jede Kachel trägt die festgelegte Bildart, jedes Zeichen steht für ein Thema')
}
async function one(browser,out,width,height,theme){
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],seen=[],masse=new Set()
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 await p.route(/\/api\/(daily|inbox|matches)(\?.*)?$/,r=>r.fulfill({json:DATA[/(daily|inbox|matches)/.exec(new URL(r.request().url()).pathname)[1]]}))
 await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)})
 const shot=x=>out&&p.screenshot({path:path.join(out,`kacheln-${x}-${width}-${theme}.jpg`),quality:84,fullPage:true})
 // Bildart aus dem, was wirklich gezeichnet ist. Suchen und Lesen in einem Schritt: Nachgeladene Daten zeichnen die Seite neu,
 // dazwischen wären die gefundenen Karten schon wieder weg.
 // Jede Kachel einer Seite ist gleich breit und gleich hoch, mit höchstens zwei Zeilen Text. Eine Angabe steht ganz da oder gar nicht.
 const gleich=async(ort,sel)=>{const L=await p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length).map(e=>{
   const r=e.getBoundingClientRect(),x=e.querySelector('.tdtx'),t=x.getBoundingClientRect(),b=x.querySelector('b'),k=x.querySelector('small'),z=parseFloat(getComputedStyle(b).lineHeight),q=k?.getBoundingClientRect(),da=k&&q.top<t.bottom-1
   return{t:b.textContent,mass:Math.round(r.width)+'x'+Math.round(r.height),zeilen:Math.round(b.getBoundingClientRect().height/z)+(da?1:0),platz:Math.round(t.height/z*10)/10,halb:!!da&&q.bottom>t.bottom+1,gekuerzt:!!da&&k.scrollWidth>k.clientWidth+1?k.textContent:''}}),sel)
  assert.equal(new Set(L.map(x=>x.mass)).size,1,ort+' bei '+width+': alle Kacheln gleich groß: '+[...new Set(L.map(x=>x.mass+' '+x.t))].slice(0,6))
  assert.deepEqual(L.filter(x=>x.zeilen>2||x.platz>2||x.halb||x.gekuerzt),[],ort+' bei '+width+': höchstens zwei Zeilen, Angaben ungekürzt');masse.add(L[0].mass)}
 const grab=async(ort,sel,id)=>{const L=await p.evaluate(([sel,id])=>[...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length).map((e,i)=>{
   const a=e.querySelector('.tdArt');if(!a)return null
   const m=a.classList.contains('tdBild')?null:a.querySelector('.mb'),n=m?.childElementCount,pcs=m?[...m.querySelectorAll('b')]:[],pic=(a.getAttribute('style')||'').match(/hero\/([\w-]+)/)?.[1]||'',num=a.querySelector('b')?.textContent||''
   const art=a.classList.contains('tdBild')?[...a.classList].find(c=>/^tdBild-/.test(c)).slice(7):m?(pcs.length>4&&pcs.every(b=>/ pp$/.test(b.className))?'bauern':n===64?'brett':'ausschnitt'):a.classList.contains('tdBig')?(/^\D$/.test(num)?'buchstabe':'zahl'):a.classList.contains('tdSign')?'zeichen':/^p-/.test(pic)?'portrait':'szene'
   return{id:e.querySelector('[data-game]')?'mini-'+e.querySelector('[data-game]').dataset.game:id?id+(e.querySelector('[data-lws],[data-bs],[data-mistgo],[data-gr],[data-lw]')?.dataset[{'lws-':'lws','bs-':'bs','mist-':'mistgo','gr-':'gr',lw:'lw'}[id]]??i):e.querySelector('[data-td]')?.dataset.td||e.dataset.td||e.dataset.act,art,n,t:e.querySelector('.tdtx b,h3')?.textContent||'',own:m?pcs.length:0,sign:art==='zeichen'?a.querySelector('svg').innerHTML:''}
  }).filter(Boolean),[sel,id]);assert.ok(L.length,ort+' ist leer: '+errors.join()+await p.evaluate(()=>view+' '+document.querySelector('main').innerText.slice(0,200)));for(const x of L)seen.push({ort,...x})}
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
  await p.evaluate(()=>{const s=lpLoad();LP_PLACE.forEach(([id])=>{s.skills[id]={attempts:[],probe:true,placed:true}});s.probe={cards:[],solved:6,right:6,finished:hjToday(1),level:1000};s.minutes=10;lpStore(s);ls.set('ot-today','null')
   const D=864e5,t=Date.now(),lm={};REP.slice(0,2).forEach((r,i)=>{lm[r.line.name]={n:1,learning:{[r.side+':3']:{seen:true,guided:true,days:['a'],box:1,due:t-i*D-1000,attempts:[]}}}});ls.set('ot-lm',JSON.stringify(lm));ls.set('ot-endg',JSON.stringify({[ENDG[1].id]:{help:true}}))
   HJ.s.study={intro:hjToday(5),review:{hold:{id:'holdC',day:hjToday(1)}}};HJ.s.riv={kai:{lv:0,next:1}};HJ.s.opp={kai:{w:1,last:1}};SP.c='vera'
   ls.set('ot-spsave',JSON.stringify({c:'lotte',m:['e2e4','e7e5','g1f3','b8c6'],side:'w',ts:t}))
   const sm=(b,h)=>({acc:72,blun:b,mist:1,inacc:2,mmate:0,mot:{hang:h,mate:1,mated:0,other:0},ph:{o:[0,0,0,10],m:[b,1,0,20],e:[0,0,1,8]}}),g=(id,n,src,o)=>({id,source:src,white:'tester',black:n,result:'1-0',my_color:'w',played_at:Math.floor(t/1000)-id*86400,opening:o,time_control:'rapid',summary:sm(id%2,id)})
   window.TVD={games:[g(1,'Lotte (≈600)','trainer','Italian Game'),g(2,'Vera','trainer','Scotch Game')],tac:{n:20,rating:1030,themes:{}},srv:{backend:'none'}};TV.data=TVD;const a=api;api=(u,o)=>u==='/api/insights'?Promise.resolve(TVD):u.startsWith('/api/mistakes')?Promise.resolve([]):u.startsWith('/api/gm?')?Promise.resolve({ready:true,players:[{id:1,games:5}]}):a(u,o);window.__SERVER=true})
  await p.evaluate(()=>goTab('heute'));await p.locator('[data-td=inbox]').waitFor();await grab('Heute','#today .tdCard');if(width<851)await gleich('Heute','#today .tdCard');masse.clear();await shot('heute')
  await p.evaluate(()=>goTab('train'));await p.locator('#trPick').waitFor();await grab('Trainieren','#trPick .tdCard');await gleich('Trainieren','#trPick .tdCard');await alleUebungen(p);await p.locator('[data-td=moves-gm]').waitFor();await grab('Alle Übungen','#trAllW .tdCard');await gleich('Alle Übungen','#trAllW .tdCard');await shot('alle')
  await p.evaluate(()=>{pgClear();lwPage()});await grab('Eröffnungen','#lwW .lwList>li','lw');await p.evaluate(()=>lwPage(0));await grab('Eine Eröffnung','#lwW [open] .miList li','lws-');await p.evaluate(()=>{pgClear();bsPage()});await grab('Bauernstrukturen','#bsW .miList li','bs-')
  await p.evaluate(()=>{pgClear();const x={fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',pre:'b8c6',mine:'d2d3',best:'f1c4',t:'hang',loss:20,opp:'Lotte',ply:4,day:hjToday()};HJ.s.gr={g:1,r:{2:{n:1,g:1,day:hjToday(),d:1,x:[x]}}};MISTS.by={hang:[x],mate:[{...x,t:'mate'}],mated:[{...x,t:'mated'}],other:[{...x,t:'other'}]};mistPage()});await grab('Deine Fehler','#mistW .miList li','mist-');await shot('fehler');await p.evaluate(()=>{pgClear();grPage(2)});await grab('Grundsatz','#grW .miList li','gr-')
  await p.evaluate(()=>{pgClear();HJ.s.gr=null;goTab('spielen')});await p.locator('[data-td=resume]').waitFor();await grab('Spielen','#spside .tdCard');await gleich('Spielen','#spside .tdCard')
  await p.evaluate(()=>goTab('held'));await p.locator('#jrSide').waitFor();await p.locator('#hview .tdCard .tdArt').first().waitFor();await grab('Reise','#hview .tdCard');await gleich('Reise','#hview .tdCard')
  await p.evaluate(()=>goTab('trainer'));await p.locator('#prMine .tdCard').first().waitFor();await p.waitForTimeout(700);await grab('Profil','#tview .tdCard');await gleich('Profil','#tview .tdCard');await shot('profil')
  assert.equal(masse.size,1,'Trainieren, Spielen, Reise und Profil haben dieselbe Kachel bei '+width+': '+[...masse])
  // 1 · Bildart je Kachel. lws nennt die Schritte beim Namen, fällige Lernkarten zeigen ihre Anzahl.
  const step=['open','tac','plan','end'],wrong=[]
  for(const x of seen){
   let id=String(x.id).replace(/^pick-/,'');if(/^lws-\d/.test(id))id='lws-'+step[+id.slice(4)];if(/^task-/.test(id)&&!/^task-(opening|end)/.test(id))continue
   // „Als Nächstes“ im Profil trägt das Bild seiner Aufgabe, wie auf „Heute“.
   if(id==='train-next'||id==='train:0')continue
   if(id==='lpStart'&&x.art==='zahl')id='lpStart-due';if(id==='course'&&x.art==='zahl')id='course-n';if(x.ort==='Profil'&&/^(g(?!-)|pg|\d)/.test(id))id='game'
   const want=RULES.find(([re])=>re.test(id))?.[1];if(want!==x.art)wrong.push(`${x.ort}: ${x.t} (${x.id}) ist ${x.art}, nicht ${want||'geregelt'}`)
  }
  assert.deepEqual(wrong,[]);assert.ok(seen.length>=70,'Zu wenige Kacheln gefunden: '+seen.length)
  // 2 · Kein Zeichen steht für zwei Themen, kein Thema hat zwei Zeichen.
  const by={},of={};for(const x of seen.filter(x=>x.sign)){const id=String(x.id).replace(/^pick-/,'');if(/^(plus|invite)$/.test(id))continue;(by[x.sign]||=new Set).add(id);(of[id]||=new Set).add(x.sign)}
  assert.deepEqual(Object.values(by).filter(s=>s.size>1).map(s=>[...s]),[],'Ein Zeichen, zwei Themen');assert.deepEqual(Object.entries(of).filter(([,s])=>s.size>1).map(([k])=>k),[],'Ein Thema, zwei Zeichen')
  // 3 · Gezeichnete Bilder bleiben in ihrer Kachel und zeigen, was sie sollen.
  await p.evaluate(()=>{goTab('train');trAll()})
  assert.deepEqual(await p.evaluate(()=>ENDG.map(e=>biEnd(e.fen).figs.join())),['wq,bk','wr,bk','wr,wr','wp,bk','bk,wp','wr,wp','br,wr'])
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#trAllW .tdBild')].filter(a=>{const r=a.getBoundingClientRect();return[...a.children].some(c=>{const q=c.getBoundingClientRect();return q.left<r.left-1||q.right>r.right+1||q.top<r.top-1||q.bottom>r.bottom+1||!q.width})}).length),0)
  // Beim Kraftbauern unterscheidet nur das kleine Zeichen die Fehlerart: vier verschiedene, keins davon das Merkmal einer anderen Bildart.
  assert.equal(await p.evaluate(()=>new Set([...Object.values(BI_MIST),...Object.values(BI_MARK)]).size),8,'Fehlerarten sind am Zeichen unterscheidbar')
  // Ruhig statt laut: Der Kreis nimmt höchstens die halbe Kachel ein, genau wie bei den übrigen Zeichen, und trägt keine eigenen Farben.
  const calm=await p.evaluate(()=>[...document.querySelectorAll('#trAllW .tdBild')].map(a=>[a.querySelector('.biK').getBoundingClientRect().width/a.getBoundingClientRect().width,/#[0-9a-f]{3}/i.test(a.innerHTML)]))
  assert.ok(calm.length>=6);assert.deepEqual(calm.filter(([w,c])=>w<.35||w>.5||c),[],'Zeichen zu groß oder zu bunt')
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
