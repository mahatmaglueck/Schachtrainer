/* Prüft die eingebaute Notfall-Engine (src/engine.js) an Stellungen, deren gute Züge Stockfish 16 (Tiefe 18) festgelegt hat:
   erlaubt sind alle Züge höchstens 0,6 Bauern schlechter als der beste. Aufruf: node tests/engine.test.js [engine.js] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Date }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'src/vendor/chess.js'), 'utf8') + '\n;this.Chess=Chess;', ctx);
vm.runInContext(fs.readFileSync(process.argv[2] || path.join(root, 'src/engine.js'), 'utf8') + '\n;this.ENG=ENG;', ctx);
// Die tatsächlichen Funktionen der Übungsansicht gegen legale Stellungen prüfen.
{
 const assert = require('node:assert/strict')
 const read = file=>fs.readFileSync(path.join(root,'src/app',file),'utf8')
 const tac=read('10-taktik.js'),study=read('50-study.js')
 vm.runInContext(`
  function mvUci(g,u){return g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})}
  ${study.slice(study.indexOf('const STUDY_SQ ='),study.indexOf('function studyHits'))}
  function studyFind(g,test){return STUDY_SQ.filter(sq=>g.get(sq)&&test(g.get(sq),sq))}
  ${read('49b-fehler.js').match(/function ownLoose\([\s\S]*?\n}\n/)[0]}
  ${tac.slice(tac.indexOf('function ownHang'),tac.indexOf('// Neues Thema: erst der erklärende Satz'))}
 `,ctx)
 const hanging=(fen,move,reply)=>{
  const g=new ctx.Chess(fen)
  assert.ok(ctx.mvUci(g,move))
  return ctx.ownHang(fen,g.fen(),reply)
 }
 assert.equal(hanging('4k3/8/8/3p4/8/8/5N2/4K3 w - - 0 1','f2e4','d5e4'),true)
 assert.equal(hanging('4k3/8/8/3p4/8/3P4/5N2/4K3 w - - 0 1','f2e4','d5e4'),false)
 assert.equal(hanging('4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1','e2e4','d5e4'),false)
 assert.equal(hanging('4k3/8/8/3p4/4b3/8/5N2/4K3 w - - 0 1','f2e4','d5e4'),false)
 assert.equal(hanging('4k3/8/8/3p4/8/8/5N2/4K3 w - - 0 1','f2e4','d5d4'),false)
}
const CASES = [
 {
  "name": "Matt in 1 (Grundreihe)",
  "fen": "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1",
  "depth": 2,
  "ok": [
   "d1d8"
  ]
 },
 {
  "name": "Umwandlung",
  "fen": "8/P6k/8/8/8/8/8/K7 w - - 0 1",
  "depth": 2,
  "ok": [
   "a7a8q"
  ]
 },
 {
  "name": "Patt vermeiden",
  "fen": "7k/8/6Q1/8/8/8/8/K7 w - - 0 1",
  "depth": 2,
  "ok": [
   "g6g1",
   "g6g3",
   "g6g5",
   "g6d3",
   "g6e4",
   "g6h5",
   "g6c2",
   "g6g2",
   "g6g4",
   "g6f6",
   "g6d6",
   "g6b6",
   "g6e8",
   "g6e6",
   "g6h6",
   "g6f5",
   "g6c6",
   "g6b1",
   "g6a6"
  ]
 },
 {
  "name": "Ruhesuche: Schach in der Schlagfolge",
  "fen": "rn2kb1r/pp3ppp/2b5/3pq3/2P3P1/3B1N2/PP1BQPP1/R3K2R w KQ - 2 18",
  "depth": 1,
  "ok": [
   "e2e5",
   "f3e5"
  ]
 },
 {
  "name": "Ruhesuche: Figur retten",
  "fen": "rn1k4/pp1b3r/2p1ppQn/3pN3/4P3/3P2P1/PPP2PBP/RN3RK1 b - - 1 14",
  "depth": 1,
  "ok": [
   "f6e5",
   "d8c7",
   "b7b6",
   "b8a6",
   "b7b5",
   "a7a5",
   "d5e4",
   "h7e7",
   "d7c8",
   "a7a6",
   "d8c8",
   "h6f7",
   "h7f7"
  ]
 }
];
let bad = 0;
for (const t of CASES) {
  const r = ctx.ENG.best(t.fen, 1e9, t.depth), uci = r ? r.from + r.to + (r.promotion || '') : '-';
  const g = new ctx.Chess(t.fen); if (r) g.move({ from: r.from, to: r.to, promotion: r.promotion });
  const ok = t.ok.includes(uci) && !g.in_stalemate();
  console.log((ok ? 'ok   ' : 'FEHLER ') + t.name + ': ' + uci + (ok ? '' : ' (erwartet: ' + t.ok.slice(0, 5).join(', ') + ')'));
  if (!ok) bad++;
}
/* Legalität und Sonderfälle */
const legal = ['8/8/8/8/8/5k2/6q1/7K w - - 0 1', '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'];
for (const f of legal) { const r = ctx.ENG.best(f, 1e9, 3); const exp = new ctx.Chess(f).moves().length; if ((r === null) !== (exp === 0)) { console.log('FEHLER Endstellung: ' + f); bad++ } else console.log('ok   Endstellung ohne Züge erkannt: ' + f) }
if (bad) { console.error(bad + ' Engine-Test(s) fehlgeschlagen'); process.exit(1) }
console.log('Alle Engine-Tests bestanden');
require('./content184.cjs')
require('./diagnose184.cjs')
require('./cards184.cjs')

// Zeitverteilung und tatsächliche Zugfreigabe mit virtueller Uhr.
{
 const assert = require('node:assert/strict')
 const source = name => fs.readFileSync(path.join(root,'src/app',name+'.js'),'utf8')
 const clock=source('12-uhr-analysebrett-zen'),bot=source('15-schatten')
 const code=clock.slice(clock.indexOf('function ckBotBudget'),clock.indexOf('function ckFmt'))+
  bot.slice(bot.indexOf('function botRushChance'),bot.indexOf('function trace('))
 const env={assert,Chess:ctx.Chess}
 vm.runInNewContext(code+`
 Math.random=()=>.5
 assert.equal(botRushChance(60000,0,600),0)
 for(const elo of [600,1200,1900,2400]){
  assert.ok(botRushChance(5000,0,elo)>botRushChance(30000,0,elo))
  assert.ok(botRushChance(5000,0,elo)>botRushChance(5000,5000,elo))
  assert.ok(botRushChance(5000,5000,elo)>botRushChance(5000,5000,elo+100))
 }
 const start=new Chess(),rush=botRushMove(start.fen(),'e2e4',1900)
 assert.notEqual(rush,'e2e4')
 assert.ok(start.move(rush))
 const mate=new Chess()
 for(const move of ['f3','e5','g4'])mate.move(move)
 assert.equal(botRushMove(mate.fen(),'d8h4',600),'d8h4')
 const forced=new Chess('7k/8/6K1/8/8/8/8/7R b - - 0 1')
 assert.equal(forced.moves().length,1)
 assert.equal(botRushMove(forced.fen(),'h8g8',600),'h8g8')
 assert.ok(botLookChance(600,false,600000,0)>botLookChance(1500,false,600000,0))
 assert.equal(botLookChance(1900,false,600000,0),0)
 assert.ok(botLookChance(1900,true,600000,0)>0)
 assert.ok(botLookChance(1900,false,5000,5000)>botLookChance(1900,false,30000,5000))
 const budget=(left,ply,choices,check=false,book=false)=>ckBotBudget(left,5000,ply,choices,check,book,'vera')
 for(const inc of [0,5000]){
  let left=600000
  for(let turn=1;turn<=40;turn++){
   left+=inc-ckBotBudget(left,inc,turn*2-1,26,false,turn<=5,'vera')
   if(turn===20)assert.ok(left>240000&&left<370000)
  }
  assert.ok(left>0&&left<60000)
 }
 assert.ok(budget(300000,31,1)<budget(300000,31,24))
 assert.ok(budget(300000,31,24)<budget(300000,31,24,true))
 assert.ok(budget(2000,81,35)<=500)
 let book=true
 const SP={said:{}},PG={},CK={run:'b',last:0,t:{b:600000},inc:5000},window={}
 const mode='play',view='spiel',curChar=()=>({id:'vera',elo:1900,bl:0}),charBook=()=>book?{u:'e7e5',l:{name:'Buch'}}:null
 let game,thinking,now,timed,expired
 const queue=[],setTimeout=(fn,ms)=>queue.push([fn,now+ms]),performance={now:()=>now}
 let gestures=0
 const botLook=()=>gestures++,ckFmt=String,$=()=>({textContent:''}),think=(fen,ms,callback)=>callback('e7e5')
 const ckOn=()=>timed,ckLeft=()=>CK.t.b-now,ckTick=()=>{expired=true}
 const pickSay=()=>'',trace=()=>{},afterMove=()=>true
 function tick(){const [fn,at]=queue.sort((a,b)=>a[1]-b[1]).shift();now=Math.max(now,at);fn()}
 for(const state of ['normal','off','resign','expired','replace']){
  game=new Chess();game.move('e4');thinking=true;now=0;timed=state!=='off';PG.over=null
  charMove();tick()
  if(!timed){assert.equal(now,500);assert.equal(game.history().length,2);continue}
  assert.equal(game.history().length,1)
  if(state==='resign')PG.over={}
  if(state==='expired')now=600001
  if(state==='replace'){game=new Chess();game.move('e4')}
  tick()
  assert.equal(game.history().length,state==='normal'?2:1)
  if(state==='normal')assert.equal(now,budget(600000,1,20,false,true))
  if(state==='expired')assert.equal(expired,true)
 }
 book=false
 for(const [clock,remaining,roll,change] of [[false,5000,0,false],[true,120000,0,false],[true,5000,.8,false],[true,5000,.01,true]]){
  game=new Chess();game.move('e4');thinking=true;now=0;timed=clock;CK.t.b=remaining
  Math.random=()=>roll
  charMove()
  while(queue.length)tick()
  assert.equal(game.history().length,2)
  assert.equal(game.history()[1]!=='e5',change)
  assert.equal(gestures,change?1:0)
  if(change)assert.equal(now,ckBotBudget(remaining,5000,1,20,false,false,'vera',roll))
 }
 `,env)
 console.log('ok   Bot-Uhr, Vera 10+5 und 10+0, Zeitnot und verspätete Züge')
}
require('./plan185.cjs')
