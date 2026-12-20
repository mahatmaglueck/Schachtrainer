const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const {Chess}=require('../src/vendor/chess.js'),skills=require('../data/skills.json'),pool=require('../data/puzzles.json')
const ctx={Chess,mvUci:(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})}
vm.runInNewContext(fs.readFileSync(__dirname+'/../src/app/58-diagnose.js','utf8'),ctx)
const seen=new Set()
for(const s of skills){
 assert(!seen.has(s.id)&&s.requires.every(r=>seen.has(r)))
 seen.add(s.id)
 for(const t of s.themes)assert(pool.filter(p=>p[4].split(' ').includes(t)).length>=30,t)
}
assert.equal(seen.size,48)
let n=0
for(const [,fen,moves,,tags] of pool){
 if(!tags.split(' ').includes('mateIn1'))continue
 const g=new Chess(fen),[pre,best]=moves.split(' ')
 ctx.mvUci(g,pre)
 assert([9,19].includes(ctx.lpMotif(g.fen(),{best,pv:[best]})))
 if(++n===60)break
}
assert.equal(n,60)
for(const m of new Chess().moves({verbose:true})){
 const best=m.from+m.to
 assert.equal(ctx.lpMotif(new Chess().fen(),{best,pv:[best]}),0)
}
