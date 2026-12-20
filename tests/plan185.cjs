const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs')
const {Chess}=require('../src/vendor/chess.js')
const deck=require('../data/learning-deck.json')
let now=Date.UTC(2026,0,1),a,example,events=[]
const ctx={Chess,trainingRecord:()=>{},LP_SKILLS:require('../data/skills.json'),LP_DECK:deck,
 Date:class extends Date{static now(){return now}},TC:{},tdEvent:(k,e)=>events.push(e),
 soPlay:p=>example=p,T:k=>k,hjToday:()=>new Date(now).toISOString().slice(0,10),tdEvents:()=>({items:[]})}
for(const f of ['52-wiederholung','59-karten'])vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/'+f+'.js','utf8'),ctx)
ctx.lpLoad=()=>a;ctx.lpStore=()=>{}
for(let i=0;i<22;i++){
 ctx.lpExample(i)
 const g=new Chess(example.fen)
 for(const u of example.moves.split(' '))assert(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}),'Regel '+i)
 if(i===10||i===11)assert(g.in_checkmate())
 ctx.lpRecord(example,3,'ok')
}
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
assert.equal(events.length,12)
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

// Auch die zwölf vorläufigen Zuordnungen brauchen echte neue Nachweise.
assert.equal(Object.values(a.skills).filter(x=>ctx.lpReady(x)).length,48)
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
   g.undo()
  }
 }
}
console.log('Karten, Hilfen, Pause, Auffrischung, fehlende Vergleichsdaten und alternative Züge geprüft')

// Jahreslauf mit echten Tagesbudgets, dreißig Tagen Pause und wechselnden
// Ergebnissen. Die Testperson bearbeitet jeweils den Kartenanteil des Plans.
Object.assign(ctx,{chainCur:()=>null,lpNeeds:()=>[],ls:{get:()=>null},soPlay:p=>example=p})
for(const minutes of [5,10,20]){
 a={minutes,skills:{},cards:{}}
 let seed=344,scaffolds=0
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
 assert.equal(Object.keys(a.skills).length,48)
 assert.equal(Object.values(a.skills).filter(x=>ctx.lpReady(x)).length,48)
 console.log(minutes,'Minuten mit Fehlern und Pause · alle 48 Themen erreicht')
}
