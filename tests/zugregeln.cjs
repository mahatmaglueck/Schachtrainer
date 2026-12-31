/* Partien aus chess.js für tests/zugregeln.php: node tests/zugregeln.cjs | php tests/zugregeln.php
   Zufällig gespielt, aber immer dieselben. Rochade, en passant und Umwandlung kommen dran, sooft es geht. */
const fs=require('node:fs'),path=require('node:path')
const {Chess}=require(path.join(__dirname,'../src/vendor/chess.js'))
let seed=20261227;const rnd=n=>{seed=(Math.imul(seed,1103515245)+12345)&0x7fffffff;return Math.floor(seed/0x80000000*n)}
const uci=m=>m.from+m.to+(m.promotion||''),mv=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})
const end=g=>g.in_checkmate()?{result:g.turn()==='w'?'0-1':'1-0',reason:'mate'}:g.in_stalemate()?{result:'1/2-1/2',reason:'stalemate'}:g.in_draw()?{result:'1/2-1/2',reason:'draw'}:null
const out=[],add=(moves,bad=[])=>{const g=new Chess();for(const u of moves)if(!mv(g,u))throw Error('Vorlage: '+moves.join(' ')+' · '+u);out.push({moves,fen:g.fen(),end:end(g),bad})}
const F='abcdefgh',SQ=[...F].flatMap(f=>[1,2,3,4,5,6,7,8].map(r=>f+r))
for(let n=0;n<45;n++){
 const g=new Chess(),moves=[]
 while(!g.game_over()&&moves.length<260){
  const all=g.moves({verbose:true}),special=all.filter(m=>/[keqp]/.test(m.flags)),m=special.length&&rnd(2)?special[rnd(special.length)]:all[rnd(all.length)]
  if(moves.length%29===3||special.length&&rnd(6)===0){
   // Ein paar Züge, die es hier nicht gibt, bevorzugt mit eigenen Figuren
   const ok=new Set(all.map(uci)),own=SQ.filter(s=>g.get(s)?.color===g.turn()),bad=[]
   while(bad.length<12){const from=rnd(5)?own[rnd(own.length)]:SQ[rnd(64)],u=from+SQ[rnd(64)]+(rnd(5)?'':'qrbn'[rnd(4)]);if(!ok.has(u))bad.push(u)}
   for(const k of g.turn()==='w'?['e1g1','e1c1']:['e8g8','e8c8'])if(!ok.has(k))bad.push(k)
   add([...moves],bad)
  }
  g.move(m);moves.push(uci(m))
 }
 add(moves)
}
const L=s=>s.split(' ')
add(L('f2f3 e7e5 g2g4 d8h4'));add(L('e2e4 e7e5 d1h5 b8c6 f1c4 g8f6 h5f7'))
add(L('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'));add(L('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1'))
add(L('e2e3 a7a5 d1h5 a8a6 h5a5 h7h5 h2h4 a6h6 a5c7 f7f6 c7d7 e8f7 d7b7 d8d3 b7b8 d3h7 b8c8 f7g6 c8e6')) // Patt
add(L('e2e4 a7a6 e4e5 d7d5'),['e5f6','e5d5','d2d5']);add(L('e2e4 a7a6 e4e5 d7d5 a2a3 a6a5'),['e5d6'])          // en passant nur sofort
add(L('e2e4 e7e5 g1f3 g8f6 f1c4 b7b6 d2d3 c8a6 c4a6 b8a6 d3d4 a6b4 c2c3 d8e7 c3b4 e7b4'),['e1g1'])              // Rochade aus dem Schach
// Schach960: alle 960 Aufstellungen mit ein paar Zügen, dazu ganze Partien. Rochiert wird, sooft es geht, und die Rochade steht auch als Schreibweise dabei.
const {neunFen}=require('./neun-960.cjs')
const neunG=(n,lang,vor='')=>{const start=neunFen(n),g=new Chess(start),moves=[];let roch=0
 for(const u of vor.split(' ').filter(Boolean)){if(!g.move({from:u.slice(0,2),to:u.slice(2,4)}))throw Error('Vorgabe '+u);moves.push(u)}
 const zeig=mitBad=>{const all=g.moves({verbose:true}),ok=new Set(all.map(uci)),bad=[];if(mitBad&&!g.game_over()){const own=SQ.filter(s=>g.get(s)?.color===g.turn()),k=own.find(s=>g.get(s).type==='k');for(const s of own)if(g.get(s).type==='r'&&!ok.has(k+s))bad.push(k+s);for(const z of ['c','g'])if(!ok.has(k+z+k[1])&&k!==z+k[1])bad.push(k+z+k[1]);for(let i=0;i<4;i++){const u=own[rnd(own.length)]+SQ[rnd(64)];if(!ok.has(u))bad.push(u)}}
  out.push({neun:n,start,moves:[...moves],fen:g.fen(),end:end(g),bad,san:g.history(),roch})}
 while(!g.game_over()&&moves.length<lang){const all=g.moves({verbose:true}),c=all.filter(m=>/[kq]/.test(m.flags)),weg=all.filter(m=>m.piece!=='k'&&m.piece!=='r'&&m.piece!=='p'),m=c.length?c[rnd(c.length)]:rnd(3)&&weg.length?weg[rnd(weg.length)]:all[rnd(all.length)]
  if(c.length&&moves.length)zeig(true);if(/[kq]/.test(m.flags))roch++;g.move(m);moves.push(uci(m))}
 zeig(true)}
for(let n=0;n<960;n++)neunG(n,n%16?14:90)
// Der Turm von a1 steht am Ende auf h1, außen neben dem Rochadeturm auf g1: Das Recht heißt dann „G“ statt „K“.
const NEBEN='a2a4 a7a6 a1a3 b7b6 h1g3 c7c6 g3f5 d7d6 h2h4 a6a5 h4h5 c6c5 a3h3 b6b5 h3h1 b5b4'
for(const n of [596,597,600,601]){neunG(n,16,NEBEN);neunG(n,60,NEBEN)}
if(!out.some(x=>x.fen.includes(' w Gkq ')))throw Error('Recht mit Linie fehlt')
fs.writeSync(1,JSON.stringify(out))
