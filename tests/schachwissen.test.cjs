/* docs/schachwissen.md: Jedes Thema ist vollständig, jede Stellung und jeder Zug ist erlaubt. Ob das Ergebnis stimmt, rechnet tools/schachwissen.cjs nach. */
const test=require('node:test'),assert=require('node:assert/strict'),{lies}=require('../tools/schachwissen.cjs'),{Chess}=require('../src/vendor/chess.js')
test('Themen sind vollständig',()=>{
 const L=lies();assert.deepEqual(L.map(t=>t.nr),L.map((_,i)=>i+1),'fortlaufend nummeriert')
 for(const t of L){assert.deepEqual(Object.keys(t.feld),['Idee','Denkfehler','Frage','Spielstärke','Fundstelle'],t.titel);assert.ok(t.stellungen.length,t.titel);assert.ok(t.feld.Frage.includes('?'),t.titel);assert.match(t.feld['Spielstärke'],/^ab etwa \d{3,4}$/)}
})
test('Stellungen und Züge sind erlaubt',()=>{
 for(const t of lies())for(const s of t.stellungen){const g=new Chess();assert.ok(g.load(s.fen),s.fen);assert.equal(g.game_over(),false,s.fen)
  for(const z of [s.richtig,s.falsch].filter(Boolean))assert.ok(new Chess(s.fen).move(z),z+' in '+s.fen);if(s.richtig)assert.notEqual(s.richtig,s.falsch)}
})
test('Eine falsch geschriebene Stellung fällt auf',()=>{
 assert.throws(()=>lies('### 1 · Probe\n- **Stellung:** `8/8/8/8/8/8/8/8 w - - 0 1` richtig a4, Ergebnis Gewinn\n'),/Probe/)
 assert.throws(()=>lies('### 1 · Probe\n- Idee: ohne Fettdruck\n'),/Probe/)
})
