/* SPDX-License-Identifier: AGPL-3.0-or-later */
const assert=require('node:assert/strict');
const {Chess}=require('../src/vendor/chess.js');
const data=require('../data/puzzles.json'),ids=new Set(),topics=new Set();
for(const [id,fen,moves,rating,themes] of data){
 assert.ok(id&&!ids.has(id)&&id.length<=12,id);ids.add(id);
 assert.ok(Number.isInteger(rating)&&themes,id);
 themes.split(' ').forEach(t=>topics.add(t));
 const g=new Chess();assert.ok(g.load(fen),id);
 const seq=moves.split(' ');assert.ok(seq.length>=2&&seq.length%2===0,id);
 for(const u of seq)assert.ok(g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}),id+' '+u);
}
assert.equal(topics.size,18);
console.log(data.length+' puzzles, '+topics.size+' themes, all moves legal');
