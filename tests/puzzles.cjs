/* SPDX-License-Identifier: AGPL-3.0-or-later */
const assert=require('node:assert/strict');
const {Chess}=require('../src/vendor/chess.js');
const data=require('../data/puzzles.json'),long=require('../data/puzzles-lang.json'),ids=new Set(),topics=new Set();
for(const [id,fen,moves,rating,themes] of [...data,...long]){
 assert.ok(id&&!ids.has(id)&&id.length<=12,id);ids.add(id);
 assert.ok(Number.isInteger(rating)&&themes,id);
 themes.split(' ').forEach(t=>topics.add(t));
 const g=new Chess();assert.ok(g.load(fen),id);
 const seq=moves.split(' ');assert.ok(seq.length>=2&&seq.length%2===0,id);
 for(const u of seq)assert.ok(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),id+' '+u);
}
assert.equal(topics.size,18);
// „Trainieren → Taktik“: genau 5 und 8 eigene Züge, auch für Einsteiger genug
for(const [n,all,easy] of [[5,600,150],[8,400,60]]){
 const own=long.filter(r=>r[2].split(' ').length===2*n);assert.ok(own.length>=all,n+' Züge')
 assert.ok(own.filter(r=>r[3]<1500).length>=easy,n+' Züge, leichtere Aufgaben')
}
assert.ok(long.every(r=>[10,16].includes(r[2].split(' ').length)))
console.log(data.length+long.length+' puzzles, '+topics.size+' themes, all moves legal');
// Die drei Testsätze bleiben auch nach einem Update getrennt vom Übungspool.
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const tasks=read('docs/praxistest/praxistest-aufgaben.pgn'),solutions=read('docs/praxistest/praxistest-loesungen.md')
const reserved=read('lib/Service/Puzzles.php').split('private const RESERVED = [')[1].split('];')[0].match(/[a-zA-Z0-9]{5}/g)
assert.equal(new Set(reserved).size,36)
const cases=[...tasks.matchAll(/\[Event "([ABC]\d+)"\]\s*\[SetUp "1"\]\s*\[FEN "([^"]+)"\]/g)]
assert.equal(cases.length,36)
const positions=new Set()
for(const set of ['A','B','C']){
 const topics={},sides={w:0,b:0}
 for(let i=1;i<=12;i++){
  const label=set+i,fen=cases.find(x=>x[1]===label)[2]
  const [,topic,id,,variation]=solutions.split('\n').find(x=>x.startsWith('| '+label+' |')).slice(2).split(' | ')
  assert.ok(reserved.includes(id))
  const [,start,line]=data.find(x=>x[0]===id),g=new Chess(start)
  const san=line.split(' ').map((u,n)=>{
   const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
   if(!n){assert.equal(g.fen(),fen);sides[g.turn()]++}
   return m.san
  })
  assert.equal(san.slice(1).join(' '),variation)
  positions.add(fen.split(' ').slice(0,4).join(' '))
  topics[topic]=(topics[topic]||0)+1
 }
 assert.deepEqual(sides,{w:6,b:6})
 assert.deepEqual(Object.values(topics).sort(),[3,3,3,3])
}
assert.equal(positions.size,36)
console.log('Praxistest: 36 verschiedene Stellungen, je vier Themen und beide Farben ausgewogen')
