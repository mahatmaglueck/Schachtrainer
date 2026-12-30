const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs')
const {Chess}=require('../src/vendor/chess.js')
const deck=require('../data/learning-deck.json')
let now=Date.UTC(2026,0,1),a,example,events=[]
// Ohne belegte Spielstärke und ohne fällige Partie: Hier geht es allein um die Karten.
const ctx={ST_LEARNING:require('../src/learning.js'),HJ:{s:{}},tdGameDue:()=>false,studyAgainDue:()=>[],tdLead:()=>null,stgCur:()=>0,Chess,trainingRecord:()=>{},LP_SKILLS:require('../data/skills.json'),LP_DECK:deck,LP_LEITER:require('../data/zugtiefe.json').leiter,LP_TIEFEN:require('../data/zugtiefe.json').tiefe,
 Date:class extends Date{static now(){return now}},TC:{},tdEvent:(k,e)=>events.push(e),dzTat(){},
 soPlay:p=>example=p,T:k=>k,hjToday:()=>new Date(now).toISOString().slice(0,10),tdEvents:()=>({items:[]})}
for(const f of ['52-wiederholung','59-karten','59b-zugtiefe'])vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/'+f+'.js','utf8'),ctx)
vm.runInNewContext(/^function tacLeer\(\) \{[\s\S]*?^\}/m.exec(fs.readFileSync(__dirname+'/../src/app/00b-zustand.js','utf8'))[0],ctx)
ctx.lpLoad=()=>a;ctx.lpStore=()=>{}
// Faustregeln: Frage und angenommene Züge müssen genau übereinstimmen. `rule` prüft die Frage
// wörtlich, `lose` nennt Züge, die sie zwar erfüllen, aber Material oder die Partie verlieren.
const rows=fs.readFileSync(__dirname+'/../l10n/texts.csv','utf8'),has=k=>rows.includes('\n'+k+',')
function attacks(g,from,sq){
 const h=new Chess(g.fen()),me=g.get(from).color
 h.remove(sq);h.put({type:'q',color:me==='w'?'b':'w'},sq)
 const f=h.fen().split(' ');f[1]=me;f[3]='-'
 assert(h.load(f.join(' ')))
 return h.moves({verbose:true}).some(m=>m.from===from&&m.to===sq)
}
const start=m=>'nb'.includes(m.piece)&&'18'.includes(m.from[1]),edge=m=>'ah'.includes(m.to[0])
const mate=(m,g)=>g.in_checkmate(),openFile=(g,f)=>[2,3,4,5,6,7].every(r=>g.get(f+r)?.type!=='p')
// Ein Springer ersetzt die Dame, damit auch nach einem Damenschach alle weißen Züge zählen.
function safeQueen(m,g){
 if(m.piece!=='q')return false
 const h=new Chess(g.fen())
 h.remove(m.to);h.put({type:'n',color:'b'},m.to)
 return !h.moves({verbose:true}).some(x=>{
  if(x.to===m.to)return true
  if(x.piece!=='b'&&!['d4','Nf3'].includes(x.san))return false
  const k=new Chess(h.fen());k.move(x)
  const f=k.fen().split(' ');f[1]='w';f[3]='-'
  return k.load(f.join(' '))&&k.moves({verbose:true}).some(y=>y.to===m.to)
 })
}
const literal=[
 {rule:m=>start(m)&&!edge(m)},
 {rule:(m,g)=>(attacks(g,m.to,'e5')||attacks(g,m.to,'e4')||m.san==='d6')&&m.from!=='f7'&&m.san!=='Qg5'&&m.san!=='Qh4',lose:[]},
 {rule:m=>m.captured==='p',lose:['Qxf7+','Qxh7','Bxa6']},
 {rule:(m,g)=>m.piece==='p'&&attacks(g,m.to,'d5')},
 {rule:m=>start(m)&&!edge(m)},
 {rule:m=>start(m)&&!edge(m)},
 {rule:safeQueen},
 {rule:m=>/[kq]/.test(m.flags)},
 {rule:(m,g)=>m.piece==='n'&&['d4','e4','d5','e5'].filter(s=>attacks(g,m.to,s)).length===2},
 {rule:m=>m.piece==='k'&&m.to[1]>m.from[1]},
 {rule:mate},{rule:mate},
 {rule:m=>m.to==='d5'&&!!m.captured},
 {rule:m=>m.piece==='n'&&!edge(m)},
 {rule:start,lose:['Ba6']},
 {rule:m=>'nqr'.includes(m.piece)&&m.from!=='f3'},
 {rule:m=>m.piece==='q'&&m.to[1]!=='1'},
 {rule:(m,g)=>m.piece==='r'&&openFile(g,m.to[0])},
 {rule:m=>m.piece==='r'&&m.captured==='r'},
 {rule:(m,g)=>m.piece==='n'&&attacks(g,m.to,'h2')},
 {rule:m=>'qr'.includes(m.promotion)},
 {rule:m=>m.piece==='k'&&m.to[0]>='b'&&m.to[0]<='e'&&m.to[1]<='4'}
]
// Ein Läufer vor dem eigenen d-Bauern gilt nicht als gute Entwicklung.
const blocks=(g,m)=>m.piece==='b'&&(m.to==='d3'&&g.get('d2')?.type==='p'||m.to==='d6'&&g.get('d7')?.type==='p')
function ruleGap(i,lp,fen,pre){
 const g=new Chess(fen)
 assert(g.move({from:pre.slice(0,2),to:pre.slice(2,4),promotion:pre[4]}),'Regel '+i)
 const fits=g.moves({verbose:true}).filter(m=>{const h=new Chess(g.fen());h.move(m);return literal[i].rule(m,h)&&!literal[i].lose?.includes(m.san)&&!blocks(g,m)})
 const want=fits.map(m=>m.from+m.to+(m.promotion||'')).sort().join(' ')
 return want===[...lp.answers].sort().join(' ')?'':'Regel '+i+': '+want+' statt '+lp.answers
}
a={rules:{}}
for(let i=0;i<22;i++){
 ctx.lpExample(i)
 const {lp,fen,moves}=example,[pre,best]=moves.split(' ')
 assert.equal(ruleGap(i,lp,fen,pre),'')
 assert(lp.answers.includes(best)&&!lp.directed,'Regel '+i+' verrät kein Zielfeld')
 for(const k of ['ask','why','limit'])assert(has('lp.'+k+i),k+i)
 // Gegenproben: ein fehlender und ein unpassender Zug müssen auffallen.
 assert(ruleGap(i,{answers:lp.answers.slice(1)},fen,pre))
 assert(ruleGap(i,{answers:[...lp.answers,'a2a3']},fen,pre))
 ctx.lpRecord(example,3,'ok')
}
a=undefined
assert.equal(events.length,0)
function answer(c,grade=3,outcome='ok'){
 const [id,,,rating]=deck[c.id][c.i]
 ctx.TC.t0=now;now+=60000
 return ctx.lpRecord({id,lp:c,rating},grade,outcome)
}
a={minutes:5,skills:{},cards:{}}
a.probe={cards:ctx.lpPlacement(a).cards,active:true,solved:0}
const first=a.probe.cards[0]
answer(first,1,'shown')
assert.equal(events.length,0)
assert.equal(a.probe.solved,0)
assert.equal(answer(first),'help')
assert.equal(a.skills[first.id].placed,false)
a=JSON.parse(JSON.stringify(a))
assert.equal(ctx.lpProbeTask(a.probe).solved,1)
for(const card of a.probe.cards.slice(1))answer(card)
assert.equal(a.probe.active,false)
assert.equal(events.length,6)
// Kurze Probe: sechs Stellungen, von leicht nach schwer. Der Springerzug steht für alle Figuren, die Gabel auch für die Umwandlung.
assert.deepEqual(Array.from(a.probe.cards,c=>c.id),[3,8,9,7,16,20])
{
 const rows=Array.from(ctx.lpPlacement({skills:{},cards:{}}).cards,c=>deck[c.id][c.i]),level=rows.map(r=>r[3])
 assert.equal(new Set(rows.map(r=>r[0])).size,6);assert(level.every((x,i)=>x<=1100&&(!i||x>=level[i-1]-50)),'Von leicht nach schwer: '+level);assert(rows.every(r=>r[2].split(' ').length<5),'Höchstens zwei eigene Züge')
}
{
 const b=()=>{a={minutes:5,skills:{},cards:{}};a.probe={cards:ctx.lpPlacement(a).cards,active:true,solved:0};return a.probe.cards.slice()}
 let c=b();c.forEach(x=>answer(x));assert.deepEqual([1,2,4,5,6,12].map(k=>a.skills[k]?.placed),Array(6).fill(true));assert.equal(a.skills[10],undefined)
 // Danach zuerst wirklich Neues, nicht noch einmal Turmzüge.
 now+=86400000;assert(ctx.lpPlan(a,ctx.hjToday(),[]).every(x=>!a.skills[x.id]?.placed||a.cards[x.key]),'Neues vor Gezeigtem')
 // Zweimal nacheinander nicht allein gelöst: Schluss, ohne die schweren Aufgaben zu zeigen.
 c=b();answer(c[0]);answer(c[1],1,'retry');assert.equal(a.probe.active,true);answer(c[2],1,'retry')
 assert.deepEqual([a.probe.active,a.probe.cards.length,a.skills[3].placed,!!a.skills[8].placed],[false,3,true,false])
 // Ein einzelner Fehler beendet nichts.
 c=b();answer(c[0],1,'retry');answer(c[1]);answer(c[2],1,'retry');assert.equal(a.probe.active,true);assert.equal(a.skills[1],undefined)
}
assert.equal(ctx.lpBudget([{min:5},{min:4},{min:2,action:'lp'}]).reduce((sum,t)=>sum+t.min,0),2)
for(const probe of [false,true])for(const minutes of [5,10,20]){
 a={minutes,skills:{},cards:{}}
 let reached=0
 for(let day=0;day<365&&reached<48;day++){
  now=Date.UTC(2026,0,1+day)
  const plan=probe&&!day?ctx.lpPlacement(a).cards:ctx.lpPlan(a,ctx.hjToday(),[])
  if(day||!probe)assert(plan.length<=minutes)
  for(const c of plan)answer(c)
  reached=Object.values(a.skills).filter(x=>ctx.lpReady(x)||x.placed).length
  if(day===119)assert(reached>=(minutes===5?30:48))
  if(reached===48)console.log('Lernplan',minutes,'Probe',probe,'48 erreichbar nach',day+1,'Tagen')
 }
 assert.equal(reached,48)
}

// Auch die vorläufigen Zuordnungen der Probe brauchen echte neue Nachweise.
// Sie kommen nach dem Neuen dran, aber sie kommen: Alle 48 sind spätestens nach einem halben Jahr belegt.
{
 const solid=()=>Object.values(a.skills).filter(x=>ctx.lpReady(x)).length,from=now;let days=0
 while(solid()<48&&days<183){days++;now=from+days*86400000;for(const c of ctx.lpPlan(a,ctx.hjToday(),[]))answer(c)}
 assert.equal(solid(),48);console.log('Alle 48 belegt nach weiteren',days,'Tagen')
}
now=Date.UTC(2027,0,1)
a={minutes:10,cards:{},skills:{}}
const take=deck[1].findIndex(x=>x[4]==='take')
const card={id:1,i:take}
assert.equal(answer({...card,directed:true}),'help')
assert.equal(a.skills[1].attempts.length,0)
a.skills[1].qualified='2026-01-01'
for(let i=0;i<45;i++){now+=86400000;answer(card,1,'retry')}
assert.equal(ctx.lpStatus(a.skills[1]),'lp.refresh')
assert(ctx.lpReady(a.skills[1]))
now+=31*86400000
assert(ctx.lpPause(a)>=30)
for(let i=0;i<3;i++){now+=86400000;answer(card)}
assert.equal(ctx.lpStatus(a.skills[1]),'lp.solid')
assert.equal(ctx.lpStatus({placed:true,attempts:[]}),'lp.provisional')
vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/60-transfer.js','utf8'),ctx)
const sample=Array.from({length:20},(_,i)=>({source:'lichess',result:'1-0',my_color:'w',time_control:'600+0',played_at:i+1,summary:{mot2:{moves:60,events:i<10?[]:[{id:8,loss:0}]}}}))
assert.equal(ctx.lpCompare(sample,8,11000).transfer,false)
for(const g of sample)g.summary.mot2.events=[{id:8,loss:0}]
assert.equal(ctx.lpCompare(sample,8,11000).transfer,false)
assert(!ctx.lpMeasurable(31))
for(const [id,rows] of Object.entries(deck)){
 assert(rows.filter(r=>ctx.lpActive(+id,r)).length>=30)
 for(const row of rows.filter(r=>r[5])){
  const [key,fen,line,,kind,answers]=row,[pre,solution]=line.split(' ')
  assert(answers.includes(solution),key)
  const g=new Chess(fen)
  assert(g.move({from:pre.slice(0,2),to:pre.slice(2)}),key)
  for(const u of answers){
   const m=g.move({from:u.slice(0,2),to:u.slice(2)})
   assert(m,key)
   if(kind==='take'){
    assert.equal(m.piece,'rbnpqk'[id-1]);assert.equal(m.captured,'p')
    assert(!g.moves({verbose:true}).some(r=>r.to===m.to))
   }
   if(['plan','develop'].includes(kind)){
    assert.equal(m.piece,'n');assert.match(m.from,/^[bg][18]$/)
    assert.match(m.to,/^[cf][36]$/)
   }
   if(kind==='isolated'){
    assert.equal(m.captured,'p')
    assert(!g.SQUARES.some(t=>g.get(t)?.type==='p'&&Math.abs(t.charCodeAt(0)-m.to.charCodeAt(0))===1))
   }
   if(kind==='hold')assert.match(m.to,/^[ah][18]$/)
   // Gerettet heißt: Der Angreifer ist geschlagen, oder die Figur geht auf keinen Fall mehr verloren, ohne dass etwas zurückkommt.
   if(kind==='save'){
    const V={p:1,n:3,b:3,r:5,q:9,k:99},by=pre.slice(2,4),before=new Chess(fen);before.move({from:pre.slice(0,2),to:by})
    const back=before.fen().split(' ');back[1]=back[1]==='w'?'b':'w';back[3]='-'
    const at=new Chess(back.join(' ')).moves({verbose:true}).find(x=>x.from===by&&x.captured&&'nbrq'.includes(x.captured));assert(at,key+' greift nichts an')
    const where=m.from===at.to?m.to:at.to
    if(m.to!==by)assert(!g.moves({verbose:true}).some(x=>{if(x.to!==where||!x.captured)return false;const h=new Chess(g.fen());h.move(x);return V[x.captured]>V[x.piece]||!h.moves({verbose:true}).some(y=>y.to===where)}),key+' '+u+' verliert die Figur')
   }
   g.undo()
  }
 }
}
console.log('Karten, Hilfen, Pause, Auffrischung, fehlende Vergleichsdaten und alternative Züge geprüft')

// Jahreslauf mit echten Tagesbudgets, dreißig Tagen Pause und wechselnden
// Ergebnissen. Die Testperson bearbeitet jeweils den Kartenanteil des Plans.
Object.assign(ctx,{chainCur:()=>null,lpNeeds:()=>[],ls:{get:()=>null},soPlay:p=>example=p})
// Mehrere Zufallsreihen: Mit nur einer (344) hing das Ergebnis am Glück. Mit 57487 blieben „Kandidatenzüge“ und alles danach für immer gesperrt.
// Kein Thema darf gesperrt bleiben. Belegt sein müssen am Ende fast alle: Fehlen Karten zwischen leicht und schwer, bleibt eines offen, sperrt aber nichts.
for(const [minutes,start] of [[5,344],[10,344],[20,344],[20,57487],[20,51622],[20,85352]]){
 a={minutes,skills:{},cards:{}}
 let seed=start,scaffolds=0
 for(let day=0;day<365;day++){
  now=Date.UTC(2026,0,1+day)
  if(day>=31&&day<61)continue
  if(day===61)assert(ctx.lpPause(a)>=30)
  const task=ctx.lpTask()
  if(!task)continue
  assert(task.min<=minutes)
  if(minutes>=10)assert(task.min<=minutes*.6)
  for(task.solved=0;task.solved<task.cards.length;task.solved++){
   ctx.lpLaunch(task)
   const grade=(seed=seed*16807%2147483647)/2147483647<.78?3:1
   ctx.TC.t0=now;now+=60000
   const result=ctx.lpRecord(example,grade,grade===3?'ok':'retry')
   if(example.lp.scaffold){scaffolds++;assert.equal(result,'help')}
  }
 }
 assert(scaffolds>0)
 const open=Object.entries(a.skills).filter(([,x])=>!ctx.lpReady(x))
 assert.equal(Object.keys(a.skills).length,48,'Gesperrt geblieben, Reihe '+start)
 assert(open.every(([,x])=>x.reviewed),'Offen und nicht freigegeben: '+open.map(x=>x[0]))
 assert(open.length<=3,'Nicht belegt: '+open.map(x=>x[0]))
 console.log(minutes,'Minuten mit Fehlern und Pause, Reihe',start,'· alle 48 Themen erreicht,',48-open.length,'belegt')
}

// Vier Wochen zu zehn Minuten, zehn Schüler je Stärke. Neue Karten gelingen nach der Elo-Formel. Es darf für Schwächere kein Ratespiel sein.
for(const [theta,least] of [[600,.35],[800,.5],[1000,.6],[1500,.65]]){
 let n=0,ok=0
 for(let run=1;run<=10;run++){
  let seed=run*7919;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const top=[500,500,600,800,900,1000].filter(r=>r<=theta).at(-1)
  a={minutes:10,cards:{},skills:Object.fromEntries([1,2,3,4,5,6,8,9].map(id=>[id,{attempts:[],placed:true}])),probe:{finished:'x',top}}
  for(let day=0;day<28;day+=2){
   now=Date.UTC(2026,3,1+day);const task=ctx.lpTask()
   for(task.solved=0;task.solved<task.cards.length;task.solved++){
    const card=task.cards[task.solved],row=deck[card.id].find(r=>r[0]===card.key),old=a.cards[card.key],q=1/(1+10**((row[3]-theta)/400)),good=rnd()<(old?q+(1-q)*.6:q)
    if(!old){n++;ok+=good}
    ctx.lpLaunch(task);ctx.TC.t0=now;now+=45000;ctx.lpRecord(example,good?3:1,good?'ok':'retry')
   }
  }
 }
 assert(ok/n>=least,`Stärke ${theta}: nur ${Math.round(100*ok/n)} % der neuen Karten gelöst`)
 console.log(`Stärke ${theta}: ${Math.round(100*ok/n)} % von ${n} neuen Karten gelöst`)
}

// Ein halbes Jahr zu zehn Minuten. Der Vorrat muss reichen: Vorher löste ein Schüler mit 600 im sechsten Monat noch 6 % der neuen Karten,
// mit 1000 noch 23 %, weil nur noch Unlösbares übrig war. Die gerechneten Schüler werden dabei nicht stärker, das ist der härteste Fall.
for(const [theta,least,hard] of [[600,.38,.35],[1000,.5,.15],[1400,.6,.15]]){
 const months=Array.from({length:6},()=>[0,0,0]);let short=0
 for(let run=1;run<=3;run++){
  let seed=run*7919;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  a={minutes:10,cards:{},skills:Object.fromEntries([1,2,3,4,5,6,8,9].map(id=>[id,{attempts:[],placed:true}])),probe:{finished:'x',top:theta}}
  for(let day=0;day<180;day+=2){
   now=Date.UTC(2026,3,1+day);const task=ctx.lpTask(),m=months[Math.floor(day/30)];if(!task||task.cards.length<6)short++
   assert.equal(new Set(task.cards.map(c=>c.key)).size,task.cards.length,'Keine Karte zweimal am Tag')
   for(task.solved=0;task.solved<task.cards.length;task.solved++){
    const card=task.cards[task.solved],row=deck[card.id].find(r=>r[0]===card.key),old=a.cards[card.key],q=1/(1+10**((row[3]-theta)/400)),good=rnd()<(old?q+(1-q)*.6:q)
    if(!old){m[0]++;m[1]+=good;m[2]+=row[3]>theta+250;assert(row[3]<=theta+700,`Stärke ${theta}: Karte mit ${row[3]}`)}
    ctx.lpLaunch(task);ctx.TC.t0=now;now+=45000;ctx.lpRecord(example,good?3:1,good?'ok':'retry')
   }
  }
 }
 assert.equal(short,0,'An keinem Tag fehlen Karten')
 months.forEach(([n,ok,far],i)=>{assert(ok/n>=least,`Stärke ${theta}, Monat ${i+1}: nur ${Math.round(100*ok/n)} % gelöst`);assert(far/n<=hard,`Stärke ${theta}, Monat ${i+1}: ${Math.round(100*far/n)} % viel zu schwer`)})
 console.log(`Stärke ${theta}, sechs Monate: ${months.map(([n,ok])=>Math.round(100*ok/n)+' %').join(', ')}`)
}

// Unterricht und Reise dürfen denselben Datensatz verwenden, aber nicht verbuchen.
Object.assign(ctx,{
 mvUci:(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}),
 thinkFen:f=>f.split(' ').slice(0,4).join(' '),
 thinkTurn:(g,c)=>{const a=g.fen().split(' ');a[1]=c;a[3]='-';return new Chess(a.join(' '))}
})
for(const f of ['58-diagnose','61-unterricht'])vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/'+f+'.js','utf8'),ctx)
for(const [id,fen,best] of [[10,'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1','e1g1'],[11,'7k/8/8/3pP3/8/8/8/K7 w - d6 0 2','e5d6']]){
 assert.equal(ctx.lpMotif(fen,{best,pv:[best]}),id)
 assert.equal(ctx.lpMotif(fen,{best,pv:[]}),0)
 assert.equal(ctx.lpMotif(fen,{best:'a2a3',pv:['a2a3']}),0)
 assert(ctx.lpMeasurable(id))
 for(const loss of [0,200]){
  const v={my:'w',an:[{best,pv:[best],depth:12,cp:loss},{depth:12,cp:0}],cls:[{}],uci:[loss?'other':best],fens:[fen,fen]}
  const r=ctx.lpAnalyse(v,()=>true)
  assert.equal(r.events[0].id,id);assert.equal(r.events[0].loss,loss)
  v.an[1].depth=2;assert.equal(ctx.lpAnalyse(v,()=>true).events.length,0)
 }
}
for(const mentor of ['erna','gustav','theo','fridolin','irina']){
 ctx.tdMethod=()=>({id:mentor})
 const before=JSON.stringify([a,events])
 for(const id of ctx.lessonTopics()){
  ctx.lessonTravel(id,30)
  assert(example.lp.travel)
  ctx.lpRecord(example,1,'shown');ctx.lpRecord(example,3,'ok')
 }
 assert.equal(JSON.stringify([a,events]),before)
 ctx.lessonCapture()
 const n=example.lp.total
 for(let i=0;i<n;i++){
  ctx.lessonCapture(i)
  const g=new Chess(example.fen)
  for(const u of example.moves.split(' '))assert(ctx.mvUci(g,u))
  if(example.lp.capture==='trade')assert.equal(ctx.mvUci(g,example.lp.reply).captured,'r')
  if(example.lp.capture==='hold')assert(!g.moves({verbose:true}).some(m=>m.captured==='r'))
 }
}
ctx.tdMethod=()=>({id:'erna'})
ctx.lessonCapture(0)
const firstCard=example
const firstBoard=new Chess(example.fen)
ctx.mvUci(firstBoard,'b6b5')
assert.equal(firstBoard.fen().split(' ')[0],'6k1/8/n7/1p6/R7/8/8/6K1')
assert.equal(ctx.mvUci(firstBoard,'a4a6').captured,'n')
assert(!firstBoard.moves({verbose:true}).some(m=>m.to==='a6'))
assert.equal(ctx.lpRecord(firstCard,1,'shown'),'shown')
assert.equal(ctx.lpRecord(firstCard,3,'ok'),'help')
assert.equal(a.lessons[firstCard.id].clean,0)
ctx.lessonCapture(1)
for(const u of ['a4a3','a4a2','a4a6']){
 const b=new Chess(example.fen)
 ctx.mvUci(b,'b6b5');assert(ctx.mvUci(b,u))
 assert.equal(b.moves({verbose:true}).some(m=>m.to===u.slice(2)&&m.captured==='r'),u==='a4a6')
}
const imported={fen:'6k1/8/np6/8/R7/8/8/6K1 b - - 0 1',moves:'b6b5 a4a6',title:'Turm',question:'Was ziehst du?',explanation:'Kein Rückschlag',source:'A',skill:'piece.rook'}
const parseLesson=x=>ctx.lessonParse(JSON.stringify({...imported,...x}))
assert(parseLesson({}))
const cards=require('../tools/lernkarten.cjs'),master=cards.read()
assert.deepEqual(cards.check(master).errors,[])
// Gegenproben: fehlende Reihe, illegaler Zug, doppelte ID, falsche Elo und unvollständiger Dialog müssen auffallen.
for(const x of [{fen:master[0].fen.replace('/8/','/')},{moves:'h7h6 d1e2'},{card_id:master[1].card_id},{min_elo:'0'},{expected_moves:'d1e2'},
 {hint_explanation:'x'.repeat(140)},{karteikartenversion:'v3_strategy_dialog',min_elo:'900'}])
 assert(cards.check([{...master[0],...x},...master.slice(1)]).errors.length,JSON.stringify(x))
assert.deepEqual(cards.release(master,cards.approved()),[])
assert(cards.release(master,['strategie-99x']).length)
assert(cards.release([{...master[0],hint_question:''}],[master[0].card_id]).length)
const signatures=new Set()
for(const row of master.filter(c=>c.card_id.startsWith('strategie-'))){
 const card=ctx.lessonParse(JSON.stringify(cards.lesson(row)))
 assert(card,row.card_id)
 assert(!signatures.has(card.id),row.card_id)
 signatures.add(card.id)
}
assert.equal(signatures.size,16)
assert.deepEqual(cards.check(master).notes,[],'Jeder Archetyp mit Gegenbeispiel, alle Texte kurz genug')
assert(cards.check(master.map(c=>({...c,is_counterexample:'false'}))).notes.length)
assert.equal(parseLesson({}).id,parseLesson({source:'B'}).id)
for(const x of [{fen:'8/8/8/8/8/8/8/8 w - - 0 1'},{moves:'b6b5 a4b6'},{moves:'b6b5'},{skill:'xyz'},{question:''}])assert.equal(parseLesson(x),null)
console.log('Unterricht · fünf Mentoren, Reise, Stellungspaare, Import, Rochade und en passant')

// Echte Schachuhr, mit kontrollierter Zeit und ohne Server.
{
 let stamp=0,stored=null
 const notiz=[]
 const clock={window:{addEventListener(){}},Chess,Date:{now:()=>stamp},ixNotiz:(q,ok,x)=>notiz.push([q,ok,x.my]),
  ENDG:[{t:'Dame'},{t:'Turm'}],T:k=>k,trRaw:k=>k,draw:()=>{},boardClear(){},$:()=>({classList:{toggle(){}},querySelector:()=>null}),
  mvUci:ctx.mvUci,lpStorageKey:()=> 'account',EG:{},clearInterval(){},
  ls:{set:(k,v)=>{stored=v},get:()=>stored}}
 vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/62-zeitendspiel.js','utf8'),clock)
 for(const [mentor,side] of [['erna','w'],['fridolin','b']]){
  clock.tdMethod=()=>({id:mentor})
  const setup=clock.timedSetup()
  clock.EG.g=new Chess(setup.fen)
  assert.equal(clock.EG.g.turn(),side)
  const t=clock.t={x:{...setup,moves:[],w:60000,b:60000},last:stamp,me:side,result:''}
  vm.runInNewContext('timedEnd=t',clock)
  stamp+=1500
  const m=clock.EG.g.moves({verbose:true})[0]
  assert(clock.timedMove(t,m.from+m.to))
  assert.equal(t.x[side],60500)
  assert.equal(clock.timedRead().moves[0],m.from+m.to)
  stamp+=61000
  assert(!clock.timedTick(t))
  assert.equal(t.result,'Zeit abgelaufen – du gewinnst!')
  assert.equal(clock.timedRead(),null)
 }
 for(const [fen,move,result] of [
  ['7k/8/5KQ1/8/8/8/8/8 w - - 0 1','g6g7','Matt!'],
  ['7k/8/5K2/6Q1/8/8/8/8 w - - 0 1','g5g6','Remis']]){
  clock.EG.g=new Chess(fen)
  const t=clock.t={x:{w:10000,b:10000,inc:2,moves:[]},me:'w',last:stamp,result:''}
  vm.runInNewContext('timedEnd=t',clock)
  assert(!clock.timedMove(t,move))
  assert.equal(t.result,result)
 }
 // Im Index: Zeit des Gegners abgelaufen und Matt sind gelungen, Patt nicht
 assert.deepEqual(notiz,[['ende',true,'w'],['ende',true,'b'],['ende',true,'w'],['ende',false,'w']])
}
