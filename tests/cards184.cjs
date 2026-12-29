const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const {Chess}=require('../src/vendor/chess.js')
const ctx={ST_LEARNING:require('../src/learning.js'),HJ:{s:{}},tdGameDue:()=>false,LP_SKILLS:require('../data/skills.json'),LP_DECK:require('../data/learning-deck.json'),LP_LEITER:require('../data/zugtiefe.json').leiter,LP_TIEFEN:require('../data/zugtiefe.json').tiefe}
for(const name of ['52-wiederholung','59-karten','59b-zugtiefe'])vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/'+name+'.js','utf8'),ctx)
const blocked=fs.readFileSync(__dirname+'/../lib/Service/Puzzles.php','utf8').split('private const RESERVED = [')[1].split('];')[0]
for(const cards of Object.values(ctx.LP_DECK)){
 assert(cards.length>=30)
 for(const [id,fen,line] of cards){
  assert(!blocked.includes(id))
  const g=new Chess(fen)
  for(const u of line.split(' '))assert(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}),id)
 }
}
// Jedes häufige Thema hat genug Leichtes. Vorher waren es bei „Schach abwehren“ zwei von vierzig.
for(const id of [7,8,9,12,13,14,16,17,19,20])assert(ctx.LP_DECK[id].filter(r=>r[3]<=900).length>=10,'Leichte Karten fehlen: '+id)
// Vorrat für Monate: Auf jeder Stufe von 850 bis 1800 genug aus den häufigen Themen.
for(const cards of Object.values(ctx.LP_DECK))assert.equal(new Set(cards.map(r=>r[0])).size,cards.length,'Karte doppelt im Thema')
for(const [a,b] of [[850,1000],[1000,1150],[1150,1300],[1300,1450],[1450,1600],[1600,1800]])assert(Object.values(ctx.LP_DECK).flat().filter(r=>r[3]>=a&&r[3]<b).length>=110,`Zu wenige Karten von ${a} bis ${b}`)
// Ohne eigene Wertung zählt, was in der Probe gelang, sonst die leichteste Stufe. Mit drei gewerteten Themen ihr Schnitt.
assert.deepEqual([{},{probe:{finished:'x'}},{probe:{finished:'x',top:800}},{probe:{finished:'x',top:800},skills:{a:{rating:{r:900}},b:{rating:{r:1000}},c:{rating:{r:1100}}}}].map(x=>ctx.lpStart({skills:{},...x})),[1100,500,800,1000])
const low={minutes:10,cards:{},skills:{3:{attempts:[],placed:true},8:{attempts:[],placed:true}},probe:{finished:'x',top:600}}
for(const id of [1,2,4,5,6])low.skills[id]={attempts:[],placed:true}
const first=ctx.lpPlan(low,'2026-12-20',[]);assert.equal(first.length,10);assert(first.every(c=>ctx.LP_DECK[c.id][c.i][3]<=800),'Zu schwer für 600: '+first.map(c=>ctx.LP_DECK[c.id][c.i][3]))
assert(first.some(c=>c.id===8),'In der Probe gezeigt heißt freigegeben')
// Alle Themen sitzen: Dann vertieft der Plan an neuen Stellungen nah an der eigenen Stärke. Ist alles gesehen, wiederholt er früher,
// aber nichts, was erst vor ein, zwei Tagen dran war.
{const solid={minutes:10,cards:{},skills:Object.fromEntries(ctx.LP_SKILLS.map((_,i)=>[i+1,{qualified:'x',attempts:[],rating:{r:1200}}]))},day='2026-12-20',seen=(d,next)=>Object.fromEntries(Object.entries(ctx.LP_DECK).flatMap(([id,L])=>L.map((r,i)=>[r[0],{id:+id,day:d,first:d,next:next(i)}])))
 const deep=ctx.lpPlan(solid,day,[]);assert.equal(deep.length,10,'Vertiefen');assert(deep.every(c=>Math.abs(ctx.LP_DECK[c.id][c.i][3]-1050)<=100),'Nah an der Stärke: '+deep.map(c=>ctx.LP_DECK[c.id][c.i][3]));assert(new Set(deep.map(c=>c.id)).size>=4,'Verschiedene Themen')
 const early=ctx.lpPlan({...solid,cards:seen('2026-12-10',i=>i?'2027-02-01':'2027-01-02')},day,[]);assert.equal(early.length,10,'Früher wiederholen');assert(early.every(c=>c.i===0),'Was am ehesten fällig wird, zuerst')
 assert.equal(ctx.lpPlan({...solid,cards:seen('2026-12-18',()=>'2027-01-02')},day,[]).length,0,'Gerade Geübtes ruht')}
// Von einem sicheren Thema genügt eine fällige Karte am Tag, von einem wackeligen kommen alle.
{const firm={qualified:'x',attempts:[]},due=['c','a','b'].map((key,i)=>({id:7,key,next:'2026-12-1'+(3-i)})).concat({id:9,key:'d',next:'2026-12-01'},{id:9,key:'e',next:'2026-12-02'}),keys=sk=>{const d=[...due];ctx.lpDueTrim({skills:sk},d);return d.map(c=>c.key).join('')}
 assert.equal(keys({7:firm,9:{attempts:[]}}),'deb');assert.equal(keys({7:{...firm,recent:[false,false]},9:firm}),'dbac')}
const s={minutes:10,cards:{},skills:{}},day='2026-12-20',plan=ctx.lpPlan(s,day,[])
assert.equal(plan.length,10)
assert(plan.every(c=>c.id<=4))
assert.equal(new Set(plan.map(c=>c.key)).size,10)
const good=ctx.lpSchedule(null,3,day)
assert.equal(good.next,'2026-12-22')
assert(ctx.lpSchedule(good,1,good.next).s<ctx.lpSchedule(good,3,good.next).s)
assert(ctx.lpRating(undefined,1200,1).r>1200)
assert(ctx.lpRating(undefined,1200,0).r<1200)
s.cards[plan[4].key]={...good,id:plan[4].id}
assert.equal(ctx.lpPlan(s,good.next,[])[0].key,plan[4].key)
vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/60-transfer.js','utf8'),ctx)
const games=Array.from({length:20},(_,i)=>({source:'lichess',result:'1-0',my_color:'w',time_control:'600+0',played_at:i+1,summary:{mot2:{moves:60,events:[{id:8,loss:i<10?180:0}]}}}))
const result=ctx.lpCompare(games,8,11000)
assert(result.transfer&&result.high<0)
assert.equal(ctx.lpCompare(games.slice(1),8,11000).low,undefined)
games[0].time_control='300+0'
assert.equal(ctx.lpCompare(games,8,11000).low,undefined)
