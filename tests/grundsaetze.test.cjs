/* Stellungen zu den 22 Grundsätzen (data/grundsaetze.json): genug, gemischt, regelgerecht und ohne Doppelte.
   Ob die Antworten gut sind, rechnet tools/grundsaetze.cjs nach. */
const {test}=require('node:test'),assert=require('node:assert/strict'),{Chess}=require('../src/vendor/chess.js')
const D=require('../data/grundsaetze.json'),R=require('../tools/grundsaetze-regeln.cjs')
const zug=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
test('Mindestens acht Stellungen je Grundsatz, höchstens die Hälfte aus der Eröffnung',()=>{
 for(let i=0;i<22;i++){const n=D[i]?.length||0,o=(D[i]||[]).filter(x=>x[0][0]==='o').length;assert.ok(n>=8,`Grundsatz ${i}: ${n}`);assert.ok(o*2<=n,`Grundsatz ${i}: ${o} von ${n} aus der Eröffnung`)
  assert.ok(D[i].filter(x=>x[0][0]!=='x').length>=6&&D[i].filter(x=>!'ox'.includes(x[0][0])).length>=3,'Übrig nach einer Eröffnung, '+i)}
})
test('Jede Zeile stimmt: Züge erlaubt, bester Zug unter den Antworten, Antworten passen zum Grundsatz',()=>{
 const seen=new Set
 for(const [i,L] of Object.entries(D)){assert.equal(new Set(L.map(x=>x[0])).size,L.length)
  for(const [k,fen,moves,answers] of L){const at=i+' '+k,g=new Chess();assert.ok(g.load(fen),at);const [pre,best]=moves.split(' '),p=zug(g,pre);assert.ok(p,at);assert.ok(answers.includes(best),at)
   const key=i+g.fen().split(' ')[0];assert.ok(!seen.has(key),at+' doppelt');seen.add(key)
   for(const u of answers){const h=new Chess(g.fen()),m=zug(h,u);assert.ok(m,at+' '+u);if(k[0]!=='x'&&R[i].rule)assert.ok(R[i].rule(m,g,h,p),at+' '+u+' passt nicht zur Frage')}}}
})
test('Eröffnungen mit d4, c4 oder Sf3 und beide Farben kommen vor',()=>{
 const o=Object.values(D).flat().filter(x=>x[0][0]==='o');assert.ok(o.filter(x=>!/\/PPPP1PPP\/|4P3/.test(x[1])).length>=o.length/4);const w=Object.values(D).flat().filter(x=>x[1].includes(' b ')).length,n=Object.values(D).flat().length;assert.ok(w>n/4&&w<n*3/4,`${w} von ${n} mit Weiß`)
})
