/* Der Index: Einordnung der mitgelieferten Aufgaben, Schwächen im Bauernbild, Zugtiefe */
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const X=require('../tools/stellungsindex.cjs'),app=X.app(),deck=require('../data/learning-deck.json')
test('data/stellungsindex.json passt zu Aufgaben, Karten und Erkennung (sonst: node tools/stellungsindex.cjs --schreiben)',()=>assert.deepEqual(JSON.parse(fs.readFileSync(X.FILE,'utf8')),X.index()))
test('Jede eingeordnete Karte zeigt die Struktur in der Stellung, die man sieht',()=>{const I=JSON.parse(fs.readFileSync(X.FILE,'utf8'));let n=0;for(const [k,L] of Object.entries(I.lp))for(const [id,i] of L){assert.equal(app.ixFind(X.sicht(deck[id][i][1],deck[id][i][2])).k,k);n++}assert.ok(n>150)})
test('Bauernschwächen gelten für die eigene Farbe',()=>{
 const f=(p,my)=>app.ixSchwach(p+' w - - 0 1',my),dreh=p=>p.split('/').reverse().map(r=>[...r].map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join('')).join('/')
 for(const [p,w,b] of [
  ['4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3','',''],                 // Grundstellung
  ['4k3/ppp2ppp/4p3/8/3P4/8/PP3PPP/4K3','in',''],              // Isolani, drei Inseln gegen zwei
  ['4k3/ppp2ppp/8/8/8/2P5/P1P2PPP/4K3','din',''],              // Doppelbauer, dazu a2 und c2/c3 allein
  ['4k3/8/8/8/8/8/P7/4K3','if',''],                            // Freibauer
 ]){assert.equal(f(p,'w'),w,p);assert.equal(f(p,'b'),b,p);assert.equal(f(dreh(p),'b'),w,'gespiegelt '+p)}
 assert.equal(f('4k3/ppp2ppp/3p4/4p3/4P3/2N5/PPP2PPP/4K3','b'),'','c- und b-Bauer können d6 noch decken')
 assert.equal(f('4k3/5ppp/3p4/2p1p3/4P3/8/PPP2PPP/4K3','b'),'r','d6: Nachbarn sind vorbei, e4 beherrscht d5')
})
test('Zugtiefe: der wievielte Zug des Gegners die Strafe zeigt, ohne Beleg bleibt sie leer',()=>{
 const t=(n,net,mate)=>app.ixTiefe({n,net,mate});assert.deepEqual([t(1,3),t(3,3),t(4,2),t(5,0,true),t(3,1),t(40,9)],[1,2,2,3,0,9])
})
const lies=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f),'utf8'),WEITERE=[...lies('src/app/58d-index.js').matchAll(/^ {2}\['(\w+)', \(a, b\)/gm)].map(m=>m[1])
// Je Struktur eine übliche Zugfolge bis zum typischen Bauernbild
const WEGE=`benoni|d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6
wolga|d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6
benalt|d4 Nf6 c4 c5 d5 d6 Nc3 g6
nimzo|d4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 c5
gruenf|d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7
span|e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4
spantausch|e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 d4 exd4 Qxd4
drache|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6
schev|e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6
paulsen|e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6
leningr|d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6
katal|d4 Nf6 c4 e6 g3 d5
slaw|d4 d5 c4 c6 Nf3 Nf6
dgambit|d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7
damenind|d4 Nf6 c4 e6 Nf3 b6 e3 Bb7
botw|c4 e5 Nc3 Nc6 g3 g6 Bg2 Bg7 e4 d6 d3
engl|c4 e5 Nc3 Nf6 g3 d6 Bg2 g6 d3
kiangriff|e4 e6 d3 d5 Nd2 Nf6 Ngf3 c5 g3
london|d4 d5 Bf4 Nf6 e3 e6 c3
pirc|e4 d6 d4 Nf6 Nc3 g6
zentrum|d4 d5 c4 dxc4 e4 Nf6
kgambit|e4 e5 f4 exf4 Nf3 d6 Bc4
klein|e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6
rubin|e4 e6 d4 d5 Nc3 dxe4 Nxe4 Nd7
franztausch|e4 e6 d4 d5 exd5 exd5
offen|e4 e5 Nf3 d6 d4 exd4 Qxd4 Nf6 e5 dxe5 Qxd8+ Kxd8 Nxe5 Ke8
iso|e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7 cxd5 Nxd5`.split('\n').map(z=>z.split('|'))
const {Chess}=require('../src/vendor/chess.js'),fen=m=>{const g=new Chess();for(const s of m.split(' '))assert.ok(g.move(s),m+': '+s);return g.fen()}
// Dieselbe Stellung mit vertauschten Farben
const tausch=f=>f.split(' ')[0].split('/').reverse().map(r=>[...r].map(c=>c===c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join('')).join('/')+' w - - 0 1'
test('Weitere Bauernstrukturen: jede wird erkannt, mit beiden Farben, und die zwölf mit Plan gehen vor',()=>{
 assert.ok(WEITERE.length>=22);assert.equal(new Set(WEITERE).size,WEITERE.length)
 assert.deepEqual(WEGE.map(w=>w[0]).filter(k=>k!=='iso').sort(),[...WEITERE].sort(),'je Struktur eine Zugfolge')
 for(const [k,m] of WEGE){const f=fen(m),x=app.ixFind(f),y=app.ixFind(tausch(f));assert.equal(x?.k,k,m);assert.equal(y?.k,k,'gespiegelt '+k);if(!['franztausch','offen'].includes(k))assert.notEqual(x.side,y.side,k)} // Die beiden sehen für Weiß und Schwarz gleich aus
 assert.equal(app.ixFind('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'),null)
})
test('Strukturen ohne Plan bleiben im Index: kein Text, keine Übung, der Server kennt sie',()=>{
 const text=lies('l10n/texts.csv'),php=lies('lib/Service/Analyser.php').match(/STRUCTURES = \[([^\]]*)\]/)[1],server=[...php.matchAll(/'(\w+)'/g)].map(m=>m[1])
 for(const k of WEITERE){assert.equal(app.ixPlan(k),false,k);assert.ok(!text.includes('\nbs.'+k+','),k);assert.ok(server.includes(k),'Analyser.php: '+k)}
 const mit=server.filter(k=>!WEITERE.includes(k));assert.equal(mit.length,12);for(const k of mit)assert.ok(app.ixPlan(k),k)
 assert.equal(+lies('src/app/58d-index.js').match(/IX_V = (\d+)/)[1],+lies('lib/Service/Analyser.php').match(/INDEX = (\d+)/)[1],'gleiche Fassung')
})
test('Jeder Übungsbereich meldet sich im Index (58e-uebungen.js)',()=>{
 const s=lies('src/app/58e-uebungen.js'),Q=[...s.match(/IX_QUELLEN = \{([^}]*)\}/)[1].matchAll(/(\w+): '([\w-]+)'/g)].map(m=>[m[1],m[2]]);assert.equal(Q.length,12)
 for(const [q,f] of Q){assert.ok(new RegExp("ixNotiz\\([^;]*'"+q+"'").test(s+lies('src/app/'+f+'.js')),q);assert.match(lies('src/app/'+f+'.js'),/\bix(Notiz|Taktik|Puzzle|Ende|Runde)\(|tdEvent\(/,f)}
 // Wer ein Ergebnis an den Tagesplan meldet, liegt in einer Datei, die auch der Index kennt.
 const bekannt=[...new Set(Q.map(x=>x[1])),'40-heute','54-kette','59-karten','73b-zuzweitlernen']
 for(const f of fs.readdirSync(require('node:path').join(__dirname,'../src/app')))if(f.endsWith('.js')&&/\btdEvent\(/.test(lies('src/app/'+f)))assert.ok(bekannt.includes(f.slice(0,-3)),f+' meldet Übungen, aber nicht an den Index')
})
/* ---- Stellungen beim Namen (#347) ---- */
const wissen=require('../tools/schachwissen.cjs').lies(),namen=Object.keys(require('node:vm').runInNewContext('IX_NAMEN',app))
const regel=k=>require('node:vm').runInNewContext('IX_NAMEN',app)[k]
const aufgabe=new Map([...require('../data/puzzles.json'),...require('../data/puzzles-lang.json')].map(r=>[r[0],r]))
const spiele=(fen,moves)=>{const g=new Chess(fen),L=moves.split(' '),m=g.move({from:L[0].slice(0,2),to:L[0].slice(2,4),promotion:L[0][4]||'q'});return[g.fen(),L.slice(1),m]}
// Dieselbe Aufgabe mit vertauschten Farben
const kipp=u=>u.replace(/[1-8]/g,c=>9-c),kippFen=f=>tausch(f).split(' ')[0]+(f.split(' ')[1]==='w'?' b':' w')+' '+([...'KQkq'].filter(c=>f.split(' ')[2].includes(c===c.toUpperCase()?c.toLowerCase():c.toUpperCase())).join('')||'-')+' '+(f.split(' ')[3]==='-'?'-':kipp(f.split(' ')[3]))+' 0 1'
test('Jedes Thema gehört zu einem Eintrag im Schachwissen, der Server kennt dieselben Namen',()=>{
 for(const k of namen)assert.ok(wissen.some(t=>t.nr===regel(k).nr&&t.feld.Frage),k)
 const php=lies('lib/Service/Analyser.php').match(/NAMES = \[([^\]]*)\]/)[1];assert.deepEqual([...php.matchAll(/'(\w+)'/g)].map(m=>m[1]),namen)
 const nm=JSON.parse(fs.readFileSync(X.FILE,'utf8')).nm;assert.deepEqual(Object.keys(nm).sort(),[...namen].sort());for(const k of namen)assert.ok(nm[k].length>=20,k+' '+nm[k].length)
})
test('Themen: von Hand geprüfte Aufgaben tragen ihren Namen, mit beiden Farben',()=>{
 for(const z of `h7 oG35u u9gV7 IEkKX uwVaX
zwischen CRkba RJ11v VKbCH rwAjp
dame CwMZX Sx6ZG 0VH67 VuSaN
bauer UvBEJ JnyNs AwS9q kuzZt
waechter 0BYfa AP3l5 ksL7n pLbkG
durch LirRk XhUe1 Pochb YROys
wettlauf iKsXx WPegd e5v5H pkFet
still 9f6WX jeUZ8 mMGgI W153t`.split('\n')){const [k,...L]=z.split(' ');for(const id of L){const [,f,m]=aufgabe.get(id);assert.equal(app.ixName(...spiele(f,m)),k,id);assert.equal(app.ixName(...spiele(kippFen(f),m.split(' ').map(kipp).join(' '))),k,'gespiegelt '+id)}}
})
test('Themen: Was nur ähnlich aussieht, bekommt den Namen nicht',()=>{
 const nicht=(id,k)=>{const [,f,m]=aufgabe.get(id);assert.notEqual(app.ixName(...spiele(f,m)),k,id)}
 // Der Läufer schlägt auf h2, gemeint ist aber der Abzug auf die Dame
 for(const id of ['Cimdg','JV2Xq','PGD3f','m8TnL'])nicht(id,'h7')
 // Bauern werden nur getauscht, niemand bricht durch
 for(const id of ['0kB0H','lmi3c','8ROh4','WwpeN'])nicht(id,'durch')
 // Nach dem Schlagen zuerst zurückschlagen ist kein Zwischenzug, und ein einzelner Zug hat keinen Namen
 assert.equal(app.ixName('4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1',['e4d5']),'');assert.equal(app.ixName('4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1',undefined),'')
})
