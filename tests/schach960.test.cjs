/* Schach960 (#296): alle 960 Aufstellungen, die Rochade nach beiden Seiten und dieselben Zugzahlen wie in bekannten Prüfstellungen.
   Normale Partien bleiben unberührt: Ihre Stellungen und Züge heißen wie vorher. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {Chess}=require('../src/vendor/chess.js')
const quelle=fs.readFileSync(path.join(__dirname,'../src/app/46b-schach960.js'),'utf8'),x=vm.createContext({Chess})
vm.runInContext(quelle.slice(0,quelle.indexOf('/* ---------- Die Seite hinter'))+quelle.slice(quelle.indexOf('// Welche Figur schlecht steht'),quelle.indexOf('const neunSatz'))+';Object.assign(this,{neunReihe,neunFen,neunNr,neunVon,neunRat})',x)
const alle=[...Array(960).keys()]
test('960 verschiedene Aufstellungen nach der üblichen Zählung',()=>{
 assert.equal(new Set(alle.map(x.neunReihe)).size,960);assert.equal(x.neunReihe(518),'RNBQKBNR');assert.equal(x.neunReihe(0),'BBQNNRKR');assert.equal(x.neunReihe(959),'RKRNNQBB')
 for(const n of alle){
  const r=x.neunReihe(n),f=x.neunFen(n),g=new Chess()
  assert.equal([...r].sort().join(''),'BBKNNQRR');assert.notEqual(r.indexOf('B')%2,r.lastIndexOf('B')%2,'Läufer '+r);assert.ok(r.indexOf('R')<r.indexOf('K')&&r.indexOf('K')<r.lastIndexOf('R'),'König zwischen den Türmen '+r)
  assert.ok(g.load(f));assert.equal(g.fen(),f);assert.equal(x.neunNr(f),n);assert.equal(g.frc(),!(r[0]==='R'&&r[4]==='K'&&r[7]==='R'));assert.ok(/^[nqbr] (kurz|lang|beide)$/.test([...x.neunRat(n)].join(' ')))
 }
 assert.equal(x.neunNr(new Chess('4k3/8/8/8/8/8/8/4K3 w - - 0 1').fen()),null)
 assert.deepEqual(['960:0','960:959','960:960','n','learn',undefined].map(k=>x.neunVon(k)),[0,959,null,null,null,null])
})
test('Rochade aus jeder Aufstellung, beide Farben, beide Seiten, auch zurückgenommen',()=>{
 for(const n of alle){
  // Nur König und der eine Turm: Der andere kann im Weg stehen, wie jede Figur.
  const reihe=x.neunReihe(n),k=reihe.indexOf('K'),nur=t=>[...reihe].map((f,i)=>i===k||i===t?f:'1').join('').replace(/1+/g,m=>m.length)
  for(const c of ['w','b'])for(const kurz of [true,false]){
   const r=nur(kurz?reihe.lastIndexOf('R'):reihe.indexOf('R')),recht=kurz?'Kk':'Qq',g=new Chess(`${r.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${r} ${c} ${recht} - 0 1`),vor=g.fen(),y=c==='w'?'1':'8',san=kurz?'O-O':'O-O-O',tief=`${n} ${c} ${san}`
   const m=g.move(san);assert.ok(m,tief);assert.equal(m.flags,kurz?'k':'q');assert.ok(!m.captured)
   assert.deepEqual([g.get((kurz?'g':'c')+y)?.type,g.get((kurz?'f':'d')+y)?.type],['k','r'],tief);assert.equal(g.fen().split(' ')[2],c==='w'?recht[1]:recht[0])
   const nach=g.fen();g.undo();assert.equal(g.fen(),vor,tief)
   // König auf den eigenen Turm geht immer, das Zielfeld nur, wenn es kein gewöhnlicher Königszug ist
   if(!g.frc())continue
   const turm='abcdefgh'[kurz?reihe.lastIndexOf('R'):reihe.indexOf('R')]+y,ziel=(kurz?'g':'c')+y,von='abcdefgh'[k]+y
   assert.ok(g.move({from:von,to:turm}),tief);assert.equal(g.fen(),nach);g.undo()
   if(Math.abs(k-(kurz?6:2))>1){assert.ok(g.move({from:von,to:ziel}),tief);assert.equal(g.fen(),nach)}
  }
 }
})
test('Keine Rochade im Schach, über ein bedrohtes Feld, mit einer Figur im Weg oder nach einem Königszug',()=>{
 const kann=(f,s)=>new Chess(f).moves().includes(s)
 assert.ok(kann('4k3/8/8/8/8/8/8/1RK4R w KQ - 0 1','O-O'));assert.ok(!kann('2r1k3/8/8/8/8/8/8/1RK4R w KQ - 0 1','O-O'));assert.ok(!kann('4kr2/8/8/8/8/8/8/1RK4R w KQ - 0 1','O-O'));assert.ok(!kann('4k3/8/8/8/8/8/8/1RK2N1R w KQ - 0 1','O-O'))
 // Der Turm auf b1 verdeckt a1: Nach der langen Rochade stünde der König im Schach
 assert.ok(kann('4k3/8/8/8/8/8/8/1RK4R w KQ - 0 1','O-O-O'));assert.ok(!kann('4k3/8/8/8/8/8/8/rRK4R w KQ - 0 1','O-O-O'))
 const g=new Chess('4k3/8/8/8/8/8/8/1RK4R w KQ - 0 1');for(const m of ['Kc2','Ke7','Kc1','Ke8'])assert.ok(g.move(m));assert.equal(g.fen().split(' ')[2],'-')
 // Welcher Turm gemeint ist, bleibt auch mit einem zweiten Turm weiter außen klar
 const h=new Chess('4k3/8/8/8/8/8/8/1RK2R1R w F - 0 1');assert.equal(h.fen().split(' ')[2],'F');assert.ok(h.move('O-O'));assert.equal(h.get('f1').type,'r');assert.equal(h.get('h1').type,'r')
})
test('Zugzahlen bekannter Prüfstellungen',()=>{
 const zahl=(g,d)=>{const L=g.moves({verbose:true});return d===1?L.length:L.reduce((n,m)=>{g.move(m);n+=zahl(g,d-1);g.undo();return n},0)}
 for(const [f,...soll] of [['bqnb1rkr/pp3ppp/3ppn2/2p5/5P2/P2P4/NPP1P1PP/BQ1BNRKR w HFhf - 2 9',21,528],['2nnrbkr/p1qppppp/8/1ppb4/6PP/3PP3/PPP2P2/BQNNRBKR w HEhe - 1 9',21,807],['b1q1rrkb/pppppppp/3nn3/8/P7/1PPP4/4PPPP/BQNNRKRB w GE - 1 9',20,479],['qbbnnrkr/2pp2pp/p7/1p2pp2/8/P3PP2/1PPP1KPP/QBBNNR1R w hf - 0 9',22,593],['1nbbnrkr/p1p1ppp1/3p4/1p3P1p/3Pq2P/8/PPP1P1P1/QNBBNRKR w HFhf - 0 9',28,1120],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',48,2039]])
  assert.deepEqual(soll.map((_,i)=>zahl(new Chess(f),i+1)),soll,f)
})
test('Im normalen Schach heißt die Rochade wie immer, und keine Stellung der App gilt als Schach960',()=>{
 const g=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');assert.equal(g.frc(),false)
 assert.deepEqual(g.moves({verbose:true}).filter(m=>/[kq]/.test(m.flags)).map(m=>[m.from+m.to,m.frc]),[['e1g1',undefined],['e1c1',undefined]]);assert.equal(g.move({from:'e1',to:'h1'}),null)
 const D=path.join(__dirname,'../data');let n=0
 for(const d of fs.readdirSync(D).filter(d=>d.endsWith('.json')))for(const [f] of fs.readFileSync(path.join(D,d),'utf8').matchAll(/[1-8pnbrqkPNBRQK]+(?:\/[1-8pnbrqkPNBRQK]+){7} [wb] [KQkq]+ (?:-|[a-h][36])(?: \d+ \d+)?/g)){n++;if(new Chess(/ \d+ \d+$/.test(f)?f:f+' 0 1').frc())assert.fail(d+': '+f)}
 assert.ok(n>100,'geprüft: '+n)
})
