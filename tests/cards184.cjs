const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const {Chess}=require('../src/vendor/chess.js')
const ctx={ST_LEARNING:require('../src/learning.js'),tdGameDue:()=>false,LP_SKILLS:require('../data/skills.json'),LP_DECK:require('../data/learning-deck.json')}
for(const name of ['52-wiederholung','59-karten'])vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/'+name+'.js','utf8'),ctx)
const blocked=fs.readFileSync(__dirname+'/../lib/Service/Puzzles.php','utf8').split('private const RESERVED = [')[1].split('];')[0]
for(const cards of Object.values(ctx.LP_DECK)){
 assert(cards.length>=30)
 for(const [id,fen,line] of cards){
  assert(!blocked.includes(id))
  const g=new Chess(fen)
  for(const u of line.split(' '))assert(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}),id)
 }
}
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
