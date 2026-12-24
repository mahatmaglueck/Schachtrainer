// Regeln und Gegner der Minispiele (src/app/43-minispiele.js) ohne Browser prüfen.
// Aufruf: node --test tests/minispiele.test.cjs
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
const ctx={console,Math,JSON,performance,setTimeout,EXTM:[],extG(){},extTap(){},extCard(){},$:()=>({onclick:null}),hjOverview(){},hjRenderCh(){},oTab(){},stT:a=>a[0],HJ:{s:{}},HCH:[{id:'dorf'},{id:'bruecke'},{id:'festung'}],CHARS:[]};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(R+'/src/vendor/chess.js','utf8').replace(/^export\s+/m,'')+'\nthis.Chess=Chess;',ctx);
vm.runInContext(fs.readFileSync(R+'/src/app/42c-naschen.js','utf8')+'\n'+fs.readFileSync(R+'/src/app/43-minispiele.js','utf8')+'\nObject.assign(this,{NA,NA_SOLO,naGame,naSet,naPar,naBot,naKey,naSq,naStars,MG,mgMoves,mgResult,mgPass,mgBotMove,mgLadder});',ctx);
const {Chess,MG,mgMoves,mgResult,mgPass,mgBotMove}=ctx;
test('Bauernlauf: Start hat 16 Züge, Umwandlung gewinnt',()=>{
 const g=new Chess(MG.bauern.fen);assert.strictEqual(mgMoves('bauern',g).length,16);
 const h=new Chess('8/P7/8/8/8/8/7p/8 w - - 0 1');const m=h.move({from:'a7',to:'a8',promotion:'q'});assert.strictEqual(mgResult('bauern',h,m),'w')});
test('Bauernlauf: wer keine Bauern oder keinen Zug hat, verliert',()=>{
 assert.strictEqual(mgResult('bauern',new Chess('8/8/8/8/8/8/P7/8 b - - 0 1'),null),'w');
 assert.strictEqual(mgResult('bauern',new Chess('8/8/8/8/p7/P7/8/8 w - - 0 1'),null),'b')});
test('King of the Hill: König im Zentrum gewinnt',()=>{
 const g=new Chess('4k3/8/8/8/8/3K4/8/8 w - - 0 1');const m=g.move('Kd4');assert.strictEqual(mgResult('huegel',g,m),'w')});
test('Würfelschach: nur die gewürfelte Figur, im Schach alle Züge, Aussetzen wechselt die Seite',()=>{
 const g=new Chess(MG.wuerfel.fen);assert.strictEqual(mgMoves('wuerfel',g,'n').length,4);assert.strictEqual(mgMoves('wuerfel',g,'b').length,0);
 const c=new Chess('4k3/8/8/8/8/8/3PPP2/R3K2r w - - 0 1');assert.ok(c.in_check());assert.strictEqual(mgMoves('wuerfel',c,'p').length,mgMoves('wuerfel',c,null).length);
 mgPass(g);assert.strictEqual(g.turn(),'b')});
test('Gegner findet den Gewinnzug',()=>{
 const g=new Chess('8/8/8/8/8/8/p6P/8 b - - 0 1');
 for(let i=0;i<10;i++){const m=mgBotMove('bauern',g,2);assert.strictEqual(m.to,'a1')}
 const h=new Chess('8/8/4k3/8/8/8/8/K7 b - - 0 1');for(let i=0;i<10;i++)assert.ok(['d5','e5'].includes(mgBotMove('huegel',h,2).to))});
test('Vorteil verwerten: Remis zählt als Niederlage; Überleben: Remis besteht',()=>{
 const g=new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');assert.ok(g.in_stalemate());
 assert.strictEqual(mgResult('vorteil',g,null),'b');assert.strictEqual(mgResult('ueberleben',g,null),'w');
 assert.strictEqual(mgMoves('vorteil',new Chess(MG.vorteil.fen)).length,20)});
test('Sechs Stufen: jede höhere gewinnt öfter gegen die niedrigere',()=>{
 // Bauernlauf rechnet am schnellsten. Seiten wechseln, damit der Anzug nicht entscheidet.
 const duel=(hi,lo,n)=>{let w=0;for(let k=0;k<n;k++){const g=new Chess(MG.bauern.fen),a=k%2?'w':'b';let r=null
  while(!r){const m=mgBotMove('bauern',g,g.turn()===a?hi:lo);if(!m){r=g.turn()==='w'?'b':'w';break}g.move(m);r=mgResult('bauern',g,m)}if(r===a)w++}return w/n}
 for(const [hi,lo] of [[3,1],[5,2],[2.5,1]])assert.ok(duel(hi,lo,30)>.6,hi+' gegen '+lo)});
test('Leiter: aufsteigend, keine zwei gleich, in der Höhle zuerst der Schatten',()=>{
 const C=[['vera',1900],['lotte',600],['schatten',1300],['geheim',100,1],['ben',900]].map(([id,elo,hid])=>({id,elo,hid}));ctx.CHARS.splice(0,99,...C)
 const L=ctx.mgLadder('bauern');assert.deepStrictEqual([...L.map(x=>x.c.id)],['lotte','ben','vera']);assert.deepStrictEqual([...L.map(x=>x.lvl)],[1,3.5,6])
 assert.strictEqual(ctx.mgLadder('ueberleben')[0].c.id,'schatten')});
// ---------- Naschspiele (42c-naschen.js) ----------
const {NA,NA_SOLO,naGame,naSet,naPar,naBot,naKey,naSq,naStars}=ctx,DUEL=Object.keys(NA).filter(id=>!NA[id].solo)
const men=o=>Object.entries(o).map(([k,v])=>({q:naSq(k),c:v[0],t:v[1]})),food=(...L)=>L.map(k=>[naSq(k.slice(0,2)),k[2]||'f']),to=g=>Array.from(g.moves(),m=>m.to).sort().join()
test('Naschen: Züge wie im Schach, ein Stück beendet den Zug',()=>{
 assert.equal(to(naGame({men:men({b1:'wn',g8:'bn'}),food:food('c3')})),'a3,c3,d2')
 const g=naGame({men:men({a1:'wr',h8:'br'}),food:food('a3','c1')});assert.equal(to(g),'a2,a3,b1,c1');assert.equal(g.moves().find(m=>m.to==='a3').flags,'c')
 assert.equal(g.fen(),'7r/8/8/8/8/8/8/R7 w - - 0 1')})
test('Naschen: Könige berühren sich nie, eigene Figuren versperren, fremde Bärchen auch',()=>{
 assert.equal(to(naGame({men:men({e4:'wk',e6:'bk'}),food:[]})),'d3,d4,e3,f3,f4')
 assert.equal(to(naGame({own:true,men:men({a1:'wk',h8:'bk'}),food:food('a2w','b1b')})),'a2,b2')
 assert.ok(!to(naGame({men:men({a1:'wr',b1:'wr',d8:'bq'}),food:food('h5')})).split(',').includes('b1'))})
test('Naschen: gewinnen durch Fangen, Mehrheit oder eigene Sorte, sonst wird gezählt',()=>{
 let g=naGame({men:men({a1:'wr',a8:'br'}),food:food('c3','d4')});g.move({from:'a1',to:'a8'});assert.equal(g.result(),'w')
 g=naGame({men:men({a1:'wr',h8:'br'}),food:food('a2','a3','d4')});assert.equal(g.result(),null);g.move({from:'a1',to:'a2'});assert.equal(g.result(),null);g.move({from:'h8',to:'h7'});g.move({from:'a2',to:'a3'});assert.equal(g.result(),'w')
 g=naGame({own:true,men:men({a1:'wk',h8:'bk'}),food:food('a2w','h2b')});g.move({from:'a1',to:'a2'});assert.equal(g.result(),'w')
 g=naGame({men:men({a1:'wr',h8:'br'}),food:food('d4','e5')});for(let i=0;i<5;i++){g.move({from:'a1',to:'a2'});g.move({from:'h8',to:'h7'});g.move({from:'a2',to:'a1'});g.move({from:'h7',to:'h8'})}assert.equal(g.result(),'d')})
test('Naschen: Zurücknehmen stellt alles wieder her',()=>{
 for(const id of DUEL){const g=naGame(naSet(id,1)),was=[],show=()=>JSON.stringify([g.fen(),[...g.na.food].sort(),g.na.score,g.na.quiet]);for(let i=0;i<30&&!g.result();i++){was.push(show());const L=g.moves();g.move(L[i*7%L.length])}while(was.length){g.undo();assert.equal(show(),was.pop(),id)}}})
test('Kuchen: der kürzeste Weg stimmt, jede Stufe ist lösbar',()=>{
 assert.equal(naPar('r',naSq('a1'),['a5','e5'].map(naSq)),2);assert.equal(naPar('r',naSq('a1'),[naSq('c3')]),2);assert.equal(naPar('b',naSq('a1'),[naSq('a2')]),null);assert.equal(naPar('n',naSq('a1'),[naSq('b2')]),4);assert.equal(naPar('k',naSq('a1'),[naSq('h8')]),7)
 NA_SOLO.forEach(([t,n],i)=>{for(let k=0;k<6;k++){const s=naSet('kuchen',i+1);assert.equal(s.men[0].t,t);assert.equal(s.food.length,n);assert.ok(s.par>=n&&s.par<=n*3,t+n+': '+s.par)
  // Gegenprobe: ein anderer Weg zum selben Ergebnis, erschöpfende Suche mit begrenzter Tiefe
  if(n<=4){const g=naGame(s),go=d=>g.result()?true:d?g.moves().some(m=>{g.move(m);const r=go(d-1);g.undo();return r}):false;if(s.par<=4){assert.equal(go(s.par),true);assert.equal(go(s.par-1),false)}}}})
 assert.deepEqual([3,4,5,6].map(mine=>naStars({mine,set:{par:3},g:{na:{solo:true}}})),[3,2,2,1])})
test('Naschen gegeneinander: gleiche Wege für beide, kein Bissen und kein Schlag im ersten Zug',()=>{
 for(const id of DUEL)for(let k=0;k<20;k++){const s=naSet(id,1),at=new Map(s.food);assert.equal(at.size,NA[id].pairs*2);for(const [q,c] of at){const r=at.get(id==='zwei'?q^7:63-q);assert.equal(r,c==='w'?'b':c==='b'?'w':'f',id)}assert.ok(naGame(s).moves().every(m=>m.flags==='n'),id)}})
test('Naschgegner: höhere Stufen gewinnen, und jede Partie endet',()=>{
 for(const id of DUEL){let good=0,bad=0
  for(let k=0;k<12;k++){const g=naGame(naSet(id,1)),strong=k%2?'w':'b';let r=null,n=0;while(!(r=g.result())&&n++<200)g.move(naBot(g,g.turn()===strong?4:1));assert.ok(r,id+' endet');if(r===strong)good++;else if(r!=='d')bad++}
  assert.ok(good>bad,`${id}: ${good} zu ${bad}`)}})
