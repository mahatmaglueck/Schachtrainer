/* Der Index: Einordnung der mitgelieferten Aufgaben, Schwächen im Bauernbild, Zugtiefe */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const X=require('../tools/stellungsindex.cjs'),app=X.app(),deck=require('../data/learning-deck.json')
test('data/stellungsindex.json passt zu Aufgaben, Karten und Erkennung (sonst: node tools/stellungsindex.cjs --schreiben)',()=>assert.deepEqual(JSON.parse(fs.readFileSync(X.FILE,'utf8')),X.index()))
test('Jede eingeordnete Karte zeigt die Struktur in der Stellung, die man sieht',()=>{const I=JSON.parse(fs.readFileSync(X.FILE,'utf8'));let n=0;for(const [k,L] of Object.entries(I.lp))for(const [id,i] of L){assert.equal(app.bsFind(X.sicht(deck[id][i][1],deck[id][i][2])).k,k);n++}assert.ok(n>150)})
test('Bauernschwächen gelten für die eigene Farbe',()=>{
 const f=(p,my)=>app.ixSchwach(p+' w - - 0 1',my),dreh=p=>p.split('/').reverse().map(r=>[...r].map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join('')).join('/')
 for(const [p,w,b] of [
  ['4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3','',''],                 // Grundstellung
  ['4k3/ppp2ppp/4p3/8/3P4/8/PP3PPP/4K3','i',''],               // Isolani
  ['4k3/ppp2ppp/8/8/8/2P5/P1P2PPP/4K3','di',''],               // Doppelbauer, dazu a2 und c2/c3 allein
  ['4k3/8/8/8/8/8/P7/4K3','if',''],                            // Freibauer
 ]){assert.equal(f(p,'w'),w,p);assert.equal(f(p,'b'),b,p);assert.equal(f(dreh(p),'b'),w,'gespiegelt '+p)}
 assert.equal(f('4k3/ppp2ppp/3p4/4p3/4P3/2N5/PPP2PPP/4K3','b'),'','c- und b-Bauer können d6 noch decken')
 assert.equal(f('4k3/5ppp/3p4/2p1p3/4P3/8/PPP2PPP/4K3','b'),'r','d6: Nachbarn sind vorbei, e4 beherrscht d5')
})
test('Zugtiefe: der wievielte Zug des Gegners die Strafe zeigt, ohne Beleg bleibt sie leer',()=>{
 const t=(n,net,mate)=>app.ixTiefe({n,net,mate});assert.deepEqual([t(1,3),t(3,3),t(4,2),t(5,0,true),t(3,1),t(40,9)],[1,2,2,3,0,9])
})
