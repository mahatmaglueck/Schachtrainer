/* Der Grundstock bleibt (#347): Keine verbundene Stellung verschwindet oder wird unbemerkt ausgetauscht. Erst der echte Bestand, dann Gegenproben. */
const test=require('node:test'),assert=require('node:assert/strict'),{Chess}=require('../src/vendor/chess.js'),G=require('../tools/grundstock.cjs')
const M=G.sammeln(),Z=G.zeilen(),A=G.abgelegt()
// Ein Bestand, in dem eine Datei anders aussieht
const anders=(datei,f)=>({...G.ordner,lies:d=>d===datei?f(G.ordner.lies(d)):G.ordner.lies(d)})
const fehlt=von=>G.vergleich(G.sammeln(von),Z,A).fehlt
test('Alles Verbundene ist noch da oder mit Grund abgelegt',()=>{
 const {fehlt,neu}=G.vergleich(M,Z,A)
 assert.deepEqual(fehlt.slice(0,10),[],'Verschwunden. Zurückholen oder: node tools/grundstock.cjs --ablegen "Grund"')
 assert.deepEqual(neu.slice(0,10),[],'Noch nicht im Verzeichnis. Aufnehmen mit: node tools/grundstock.cjs --schreiben')
})
test('Verzeichnis und Ablage sind sauber',()=>{
 assert.equal(new Set(Z).size,Z.length,'nichts doppelt')
 const da=new Set(Z)
 for(const a of A){
  assert.ok(da.has(a.zeile),a.zeile);assert.ok(!M.has(a.zeile),a.zeile+' wird noch geübt');assert.equal(a.zeile.split(' ')[2],G.druck(a.inhalt),a.zeile+': Inhalt geändert')
  assert.ok(new Chess().load(a.inhalt[0]),a.zeile);assert.ok(a.grund.length>9,a.zeile);assert.match(a.seit,/^\d+\.\d+\.\d+$/);if(a.statt)assert.ok(da.has(a.statt),a.statt)
 }
 for(const b of ['karte','taktik','grundsatz','rettung','wissen','eroeffnung','strategie','app'])assert.ok(Z.some(z=>z.startsWith(b+' ')),b+' wird nicht erfasst')
})
test('Eine verschwundene, verschobene oder ausgetauschte Stellung fällt auf',()=>{
 const deck=f=>anders('data/learning-deck.json',t=>{const D=JSON.parse(t);f(D);return JSON.stringify(D)})
 assert.deepEqual(fehlt(deck(()=>{})),[],'unverändert')
 assert.equal(fehlt(deck(D=>D[31].pop())).length,1,'letzte Karte weg')
 assert.ok(fehlt(deck(D=>D[31].shift())).length>1,'erste Karte weg, alle rutschen')
 assert.equal(fehlt(deck(D=>D[31][3][2]=D[31][4][2])).length,1,'andere Lösung')
 assert.deepEqual(fehlt(deck(D=>D[31].push(['neu',...D[1][0].slice(1)]))),[],'eine neue Karte stört nicht')
 assert.equal(fehlt(anders('data/puzzles.json',t=>JSON.stringify(JSON.parse(t).slice(1)))).length,1,'Aufgabe weg')
 assert.equal(fehlt(anders('docs/schachwissen.md',t=>t.replace(/- \*\*Stellung:\*\* `8\/p7.*\n/,''))).length,1,'Stellung aus dem Schachwissen weg')
 assert.ok(fehlt({...G.ordner,liste:d=>G.ordner.liste(d).filter(f=>!f.includes('13-endspiele'))}).length>40,'Endspiele weg')
})
test('Aus dem Verzeichnis nimmt niemand etwas heraus',()=>{
 const alt=G.ordner,V='inhalte/grundstock/verzeichnis.txt',B='inhalte/grundstock/abgelegt.json'
 assert.deepEqual(G.geschrumpft(alt),[])
 assert.equal(G.geschrumpft(alt,anders(V,t=>t.split('\n').filter((_,i)=>i!==100).join('\n'))).length,1)
 assert.equal(G.geschrumpft(alt,anders(B,t=>JSON.stringify(JSON.parse(t).slice(1)))).length,1)
 assert.equal(G.geschrumpft(alt,anders(B,t=>t.replace('"grund":"','"grund":"x'))).length,1,'auch der Grund bleibt')
 assert.deepEqual(G.geschrumpft(anders(V,t=>t.split('\n').slice(0,-3).join('\n'))),[],'Wachsen ist erlaubt')
})
