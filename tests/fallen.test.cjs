/* Falle stellen (Ticket 248): Die Fallen passen zu ihrem Werkzeug, enden bei der Person, die sie stellt, und sind in allen Sprachen erklärt.
   Ob Köder, Strafe und sichere Antworten stimmen, rechnet tools/fallen.cjs nach. */
'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {lesen,fehler,QUELLE,zuege}=require('../tools/fallen.cjs'),{Chess}=require('../src/vendor/chess.js'),D=lesen()
test('Mindestens zwanzig geprüfte Fallen für beide Farben',()=>{assert.ok(D.length>=20);assert.deepEqual(fehler(D),[]);for(const c of [0,1])assert.ok(D.filter(x=>x.b%2===c).length>=8);assert.equal(new Set(D.map(x=>x.id)).size,D.length)})
test('Eine falsche Zugfolge fällt auf',()=>{const x=structuredClone(D);x[0].ok=x[0].u.split(' ')[x[0].b+1];assert.ok(fehler(x).length);const y=structuredClone(D);y[1].b++;assert.ok(fehler(y).length)})
// Was eine Seite höchstens gewinnt, wenn ab hier nur noch geschlagen wird. tief: so viele Züge weit
const wert={p:1,n:3,b:3,r:5,q:9,k:0},stand=(g,c)=>g.board().flat().filter(Boolean).reduce((s,f)=>s+(f.color===c?1:-1)*wert[f.type],0)
const matt=g=>g.moves().length===0&&(g.isCheck?.()??g.in_check()),zug=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
function schlagen(g,c,tief){const ich=g.turn()===c;let best=stand(g,c);if(!tief)return best;for(const m of g.moves({verbose:true}).filter(m=>m.captured||m.san.endsWith('#'))){g.move(m);const w=matt(g)?(ich?99:-99):schlagen(g,c,tief-1);g.undo();best=ich?Math.max(best,w):Math.min(best,w)}return best}
test('Am Ende jeder Strafe steht ein Matt oder ein Gewinn, den niemand mehr abwendet',()=>{
 for(const [id,b,t] of QUELLE){const Z=zuege(t),c=b%2?'b':'w',vor=stand(new Chess(Z[b+1].fen),c),g=new Chess(Z.at(-1).fen);zug(g,Z.at(-1).u);if(matt(g))continue
  const plus=Math.min(...g.moves({verbose:true}).map(m=>{g.move(m);const w=schlagen(g,c,3);g.undo();return w}))-vor
  // Hier gewinnt der Angriff und nicht der nächste Schlag: Bei der Arche ist der Läufer eingesperrt, bei der Angelrute droht Matt auf der h-Linie, und im Drachen kostet das Schlagen auf e6 den König. Bei Lasker holt der Läufer die Dame erst mit dem nächsten Schach.
  if(!['arche','angel','drache','lasker'].includes(id))assert.ok(plus>=1,id+' '+plus)}
})
test('Name und Erklärung gibt es in allen Sprachen',()=>{
 const Z=fs.readFileSync(path.join(__dirname,'../l10n/texts.csv'),'utf8').split('\n');for(const {id} of D)for(const k of ['n','w']){const z=Z.find(x=>x.startsWith('fa.'+k+'.'+id+','));assert.ok(z,id+' '+k);assert.ok(!/,,|,$/.test(z.replace(/"[^"]*"/g,'x')),'Lücke bei '+id)}
})
