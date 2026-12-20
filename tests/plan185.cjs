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
