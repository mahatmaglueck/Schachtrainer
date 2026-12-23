// Regeln und Gegner der Minispiele (src/app/43-minispiele.js) ohne Browser prüfen.
// Aufruf: node --test tests/minispiele.test.cjs
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');
const ctx={console,Math,JSON,performance,setTimeout,EXTM:[],extG(){},extTap(){},extCard(){},$:()=>({onclick:null}),hjOverview(){},hjRenderCh(){},oTab(){},stT:a=>a[0],HJ:{s:{}},HCH:[{id:'dorf'},{id:'bruecke'},{id:'festung'}],CHARS:[]};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(R+'/src/vendor/chess.js','utf8').replace(/^export\s+/m,'')+'\nthis.Chess=Chess;',ctx);
vm.runInContext(fs.readFileSync(R+'/src/app/43-minispiele.js','utf8')+'\nObject.assign(this,{MG,mgMoves,mgResult,mgPass,mgBotMove,mgLadder});',ctx);
const {Chess,MG,mgMoves,mgResult,mgPass,mgBotMove}=ctx;
test('Bauernkloppe: Start hat 16 Züge, Umwandlung gewinnt',()=>{
 const g=new Chess(MG.bauern.fen);assert.strictEqual(mgMoves('bauern',g).length,16);
 const h=new Chess('8/P7/8/8/8/8/7p/8 w - - 0 1');const m=h.move({from:'a7',to:'a8',promotion:'q'});assert.strictEqual(mgResult('bauern',h,m),'w')});
test('Bauernkloppe: wer keine Bauern oder keinen Zug hat, verliert',()=>{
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
 // Bauernkloppe rechnet am schnellsten. Seiten wechseln, damit der Anzug nicht entscheidet.
 const duel=(hi,lo,n)=>{let w=0;for(let k=0;k<n;k++){const g=new Chess(MG.bauern.fen),a=k%2?'w':'b';let r=null
  while(!r){const m=mgBotMove('bauern',g,g.turn()===a?hi:lo);if(!m){r=g.turn()==='w'?'b':'w';break}g.move(m);r=mgResult('bauern',g,m)}if(r===a)w++}return w/n}
 for(const [hi,lo] of [[3,1],[5,2],[2.5,1]])assert.ok(duel(hi,lo,30)>.6,hi+' gegen '+lo)});
test('Leiter: aufsteigend, keine zwei gleich, in der Höhle zuerst der Schatten',()=>{
 const C=[['vera',1900],['lotte',600],['schatten',1300],['geheim',100,1],['ben',900]].map(([id,elo,hid])=>({id,elo,hid}));ctx.CHARS.splice(0,99,...C)
 const L=ctx.mgLadder('bauern');assert.deepStrictEqual([...L.map(x=>x.c.id)],['lotte','ben','vera']);assert.deepStrictEqual([...L.map(x=>x.lvl)],[1,3.5,6])
 assert.strictEqual(ctx.mgLadder('ueberleben')[0].c.id,'schatten')});
