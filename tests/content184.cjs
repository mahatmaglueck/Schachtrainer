const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const {catalog,accepted,move}=require('../tools/verify_content.cjs')
const {Chess}=require('../src/vendor/chess.js')
const exclusions=require('../data/engine-exclusions.json'),rows=catalog()
const removed=Object.values(exclusions).flat().length
assert(rows.length+removed>=845)
for(const r of rows.filter(r=>r.id.startsWith('o-')))assert(!exclusions[r.fen]?.includes(r.u),r.id)
const score=n=>({type:'cp',n})
for(const max of [30,50]){
 assert.ok(accepted(score(100),score(100-max),max))
 assert.ok(!accepted(score(100),score(99-max),max))
}
assert.equal(accepted(score(150),score(150),30,true,score(1)),false)
assert.equal(accepted(score(150),score(150),30,true,score(0)),true)
assert.throws(()=>move(new Chess(),'e2e5'))
const ctx={};vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/57-inhalte.js','utf8'),ctx)
const pgn='1. e4 e5 2. Nf3 Nc6 *',note='[%trainer U12, 2026-12-20] Prüfe d4'
const out=ctx.lpWriteNotes(pgn,{2:[note]})
assert.equal(ctx.lpReadNotes(out)[2][0],note)
assert.ok(new Chess().load_pgn(out))
assert.equal(ctx.lpReadClocks('1.e4 {[%clk 0:09:10]} (1.d4 {[%clk 0:08:00]})')[0],550)
assert.ok(!ctx.lpWriteNotes(pgn,{0:[note+'} x']}).includes('} x'))
const review=require('../data/engine-review.json')
assert.equal(rows.length,review.length)
for(const [i,row] of rows.entries()){
 const [fen,u,limit,best,type,n,actualType,actualScore,ok]=review[i]
 assert.deepEqual([fen,u,limit],[row.fen,row.u,row.limit])
 assert.equal(accepted({type,n},{type:actualType,n:actualScore},limit),ok)
 if(!ok){
  assert(row.id==='promote'||row.limit===50&&vm.runInNewContext('LP_THEORY['+JSON.stringify(fen+' '+u)+']',ctx)===best,row.id)
 }
}
