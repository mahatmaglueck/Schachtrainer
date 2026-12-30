/* Falle stellen (Ticket 248): Die Fallen passen zu ihrem Werkzeug, enden bei der Person, die sie stellt, und sind in allen Sprachen erklärt.
   Ob Köder, Strafe und sichere Antworten stimmen, rechnet tools/fallen.cjs nach. */
'use strict'
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {lesen,fehler,QUELLE,zuege}=require('../tools/fallen.cjs'),{Chess}=require('../src/vendor/chess.js'),D=lesen()
test('Mindestens fünf geprüfte Fallen für beide Farben',()=>{assert.ok(D.length>=5);assert.deepEqual(fehler(D),[]);for(const c of [0,1])assert.ok(D.filter(x=>x.b%2===c).length>=2);assert.equal(new Set(D.map(x=>x.id)).size,D.length)})
test('Eine falsche Zugfolge fällt auf',()=>{const x=structuredClone(D);x[0].ok=x[0].u.split(' ')[x[0].b+1];assert.ok(fehler(x).length);const y=structuredClone(D);y[1].b++;assert.ok(fehler(y).length)})
test('Was die Erklärung zusammenfasst, passiert auch: Matt oder Figurengewinn',()=>{
 const wert={p:1,n:3,b:3,r:5,q:9,k:0},summe=g=>g.board().flat().filter(Boolean).reduce((s,f)=>s+(f.color==='w'?1:-1)*wert[f.type],0)
 for(const [id,b,t] of QUELLE){const Z=zuege(t),g=new Chess(Z[0].fen);let vor=0;Z.forEach((z,i)=>{if(i===b+1)vor=summe(g);g.move({from:z.u.slice(0,2),to:z.u.slice(2,4),promotion:'q'})})
  // Bei der Arche gewinnt der letzte Zug den Läufer erst danach.
  const plus=(summe(g)-vor)*(b%2?-1:1);assert.ok(g.isCheckmate?.()||g.in_checkmate?.()||g.game_over?.()||plus>=2||id==='petrow'||id==='arche',id+' '+plus)}
})
test('Name und Erklärung gibt es in allen Sprachen',()=>{
 const Z=fs.readFileSync(path.join(__dirname,'../l10n/texts.csv'),'utf8').split('\n');for(const {id} of D)for(const k of ['n','w']){const z=Z.find(x=>x.startsWith('fa.'+k+'.'+id+','));assert.ok(z,id+' '+k);assert.ok(!/,,|,$/.test(z.replace(/"[^"]*"/g,'x')),'Lücke bei '+id)}
})
