/* Lernkarten nach Zugtiefe: Vorrat je Stufe, Tiefe jeder Karte und das Auf und Ab auf der Leiter */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const deck=require('../data/learning-deck.json'),Z=require('../data/zugtiefe.json'),W=require('../tools/zugtiefe.cjs'),skills=require('../data/skills.json')
const zahl=(id,n)=>[...Z.tiefe[id]].filter(z=>+z===n).length
test('„Ungedeckte Figur“ hat bis Stufe 5 je zehn und für 6 und 7 je fünf Karten',()=>{assert.equal(skills[7].id,'safety.hanging');for(let n=1;n<=7;n++)assert.ok(zahl(8,n)>=(n<6?10:5),`Stufe ${n}: ${zahl(8,n)}`)})
test('Tiefe und Leiter passen zum Stapel, jede Stufe hat mindestens drei Karten',()=>{
 for(const id of W.THEMEN){const z=deck[id].map(r=>Math.min(9,W.tiefe(r))).join(''),l=W.stufen(z);assert.equal(Z.tiefe[id],l?z:undefined,'Thema '+id+': node tools/learning_deck.cjs');assert.deepEqual(Z.leiter[id],l||undefined)
  if(l)for(let n=l[0];n<=l[1];n++)assert.ok(zahl(id,n)>=3)}
 assert.deepEqual(Object.keys(Z.leiter).filter(id=>!W.THEMEN.includes(+id)),[])
})
test('Neue Karten: vor dem Ende ist nichts gewonnen, bei „Ungedeckte Figur“ fällt sie ungedeckt mit dem letzten Zug',()=>{
 for(const [id,L] of Object.entries(Z.neu))for(const r of L){const v=W.verlauf(r[1],r[2]);assert.ok(v,r[0]);if(id==='8'){assert.ok(v.zuege.at(-1).lose,r[0]);assert.ok(v.zuege.every(z=>z.vor<=0),r[0])}}
})
function welt(elo){const ctx={HJ:{s:{}},ST_LEARNING:require('../src/learning.js'),LP_SKILLS:skills,LP_DECK:deck,LP_LEITER:Z.leiter,LP_TIEFEN:Z.tiefe,strategyElo:()=>elo,T:(k,o)=>k+(o?.n??''),ls:{get:(k,d)=>d}}
 for(const f of ['52-wiederholung','59-karten','59b-zugtiefe'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/app',f+'.js'),'utf8'),ctx);ctx.s={skills:{},cards:{}}
 ctx.key=(n,k=0)=>deck[8].filter((r,i)=>+Z.tiefe[8][i]===n)[k][0];ctx.los=(n,k,o)=>ctx.lpStufeNeu(ctx.s,8,ctx.key(n,k),o);return ctx}
test('Der Anfang richtet sich nach der Elo',()=>{for(const [e,n] of [[600,1],[900,2],[1300,3],[1700,4],[2300,5]])assert.equal(welt(e).lpStufe({skills:{},cards:{}},8),n);assert.equal(welt(2300).lpStufe({skills:{},cards:{}},36),3,'nie über die Leiter hinaus');assert.equal(welt(600).lpStufe({skills:{},cards:{}},1),0)})
test('Drei verschiedene allein gelöst: höher. Dieselbe zählt nicht doppelt, ein Tipp zählt gar nicht.',()=>{
 const w=welt(600);assert.equal(w.los(1,0,'ok')+w.los(1,0,'ok')+w.los(1,1,'ok')+w.los(1,2,'help'),'');assert.equal(w.lpStufe(w.s,8),1);assert.equal(w.los(1,3,'ok'),'zt.hoch');assert.equal(w.lpStufe(w.s,8),2)
 assert.equal(w.los(1,4,'ok')+w.los(1,5,'ok')+w.los(1,6,'ok'),'','Leichteres hebt die Stufe nicht')
})
test('Zweimal hintereinander daneben: eine zurück, unten bleibt es dabei',()=>{
 const w=welt(900);assert.equal(w.los(2,0,'retry'),'');w.los(2,1,'ok');assert.equal(w.los(2,2,'shown'),'','dazwischen gelungen');assert.equal(w.los(3,0,'retry'),'','zu schwer zählt nicht');assert.equal(w.los(2,3,'retry'),'zt.runter');assert.equal(w.lpStufe(w.s,8),1);assert.equal(w.los(1,0,'retry')+w.los(1,1,'retry'),'');assert.equal(w.lpStufe(w.s,8),1)
})
test('Eine Wiederholung nimmt eine andere Stellung derselben Stufe, solange der Vorrat reicht',()=>{
 const w=welt(1500),key=w.key(1,40),j=w.lpAndere(w.s,8,key,new Set());assert.ok(j>=0&&deck[8][j][0]!==key);assert.equal(+Z.tiefe[8][j],1);for(const r of deck[8])w.s.cards[r[0]]={id:8};assert.equal(w.lpAndere(w.s,8,key,new Set()),-1)
})
