const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const {catalog,accepted,move}=require('../tools/verify_content.cjs')
const {Chess}=require('../src/vendor/chess.js')
assert.ok(catalog().length>800)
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
