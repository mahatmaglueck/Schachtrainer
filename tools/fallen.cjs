/* Erzeugt src/app/73j-fallen-daten.js: geprüfte Eröffnungsfallen für „Falle stellen“ (#248).
   Jede Falle ist eine Zugfolge bis zum Ende der Strafe. Der Köder ist der Zug, nach dem die andere Person selbst entscheidet.
   Geprüft wird: Hineintappen kostet mindestens 150 Hundertstel mehr als die beste Antwort, wer die Falle stellt, spielt danach immer einen
   der besten Züge, und bis zum Köder ist kein Zug grob falsch. Als sichere Antwort gilt alles, was höchstens 100 Hundertstel schlechter ist.
   Neu rechnen: node tools/fallen.cjs (drei Rechenwege nebeneinander). Mit --check nur prüfen, ob die Datei zu den Zugfolgen passt. */
'use strict'
const fs=require('node:fs'),path=require('node:path'),{Chess}=require('../src/vendor/chess.js'),{maschine}=require('./auftraege.cjs')
const ZIEL=path.join(__dirname,'../src/app/73j-fallen-daten.js'),TIEFE=12,GILT=100,KOSTET=150,GROB=110,STRAFE=80
// Leichte zuerst. Die Zahl ist der Halbzug des Köders, gezählt ab null.
const QUELLE=[
 ['schaefer',4,'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#'],
 ['skandi',4,'e4 d5 exd5 Qxd5 Nc3 Qc6 Bb5 Qxb5 Nxb5'],
 ['tromp',3,'d4 Nf6 Bg5 c6 e3 Qa5+'],
 ['hollaendisch',6,'d4 f5 Bg5 h6 Bh4 g5 e3 gxh4 Qh5#'],
 ['from',5,'f4 e5 fxe5 d6 exd6 Bxd6 Nc3 Qh4+ g3 Qxg3+ hxg3 Bxg3#'],
 ['sizilianisch',6,'e4 c5 Nf3 d6 c3 Nf6 Be2 Nxe4 Qa4+'],
 ['blackburne',5,'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#'],
 ['petrow',6,'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+'],
 ['caro',8,'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#'],
 ['englund',9,'d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#'],
 ['greco',10,'e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#'],
 ['mortimer',7,'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Ne7 Nxe5 c6 Bc4 Qa5+'],
 ['franz',12,'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Nxd4 Nxd4 Qxd4 Bb5+'],
 ['englisch',9,'c4 e5 Nc3 Nc6 Nf3 Nf6 g3 Nd4 Nxe5 Qe7 Nd3 Nf3#'],
 ['smith',14,'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 Bc4 g6 Nxc6 bxc6 e5 dxe5 Bxf7+ Kxf7 Qxd8'],
 ['elefant',9,'d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8'],
 ['angel',9,'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Ne1 Qh4'],
 ['drache',16,'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4 O-O Bb3 Na5 e5 Ne8 Bxf7+ Kxf7 Ne6'],
 ['lasker',9,'d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+'],
 ['arche',13,'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4'],
 ['sibirisch',15,'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4'],
 ['budapest',13,'d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5 axb4 Nd3#'],
]
const uci=m=>m.from+m.to+(m.promotion||''),zuege=t=>{const g=new Chess();return t.split(' ').map(s=>{const fen=g.fen(),m=g.move(s);if(!m)throw Error('Zug '+s+' geht nicht in '+t);return{fen,u:uci(m)}})}
async function pruefen(M,[id,b,t]){
 const Z=zuege(t),F=[];let ok=[]
 for(const [i,{fen,u}] of Z.entries()){
  // Was die andere Person nach dem Hineintappen spielt, darf schlecht sein. Es zeigt, wohin die Falle führt.
  if(i>b+1&&i%2!==b%2)continue
  // Alle Antworten braucht es nur auf den Köder. Sonst genügen die besten, und nur wenn der Zug fehlt, rechnet es alle.
  let w=await M.werte(fen,TIEFE,i===b+1?60:5);if(!w.some(x=>x[0]===u))w=await M.werte(fen,TIEFE,60)
  const kostet=w[0][1]-(w.find(x=>x[0]===u)?.[1]??-9999)
  if(i===b+1){if(kostet<KOSTET)F.push(id+': '+u+' kostet nur '+kostet);ok=w.filter(x=>w[0][1]-x[1]<=GILT).map(x=>x[0])}
  else if(kostet>(i>b?STRAFE:GROB))F.push(id+': '+u+' kostet '+kostet)
 }
 return{F,x:{id,b,u:Z.map(z=>z.u).join(' '),ok:ok.join(' ')}}
}
const lesen=()=>JSON.parse(/= (\[[\s\S]*\]);/.exec(fs.readFileSync(ZIEL,'utf8'))[1])
// Ohne Schachprogramm: Passen Zugfolge, Köder und Antworten zusammen?
function fehler(D){
 const F=[];if(D.map(x=>x.id).join()!==QUELLE.map(x=>x[0]).join())F.push('andere Fallen als im Werkzeug')
 for(const {id,b,u,ok} of D){const q=QUELLE.find(x=>x[0]===id);if(!q){F.push(id+' gibt es nicht');continue}
  const Z=zuege(q[2]),A=ok.split(' ');if(q[1]!==b||Z.map(z=>z.u).join(' ')!==u)F.push(id+': andere Züge');const g=new Chess(Z[b+1].fen),L=g.moves({verbose:true}).map(uci)
  if(!ok||!A.every(x=>L.includes(x)))F.push(id+': Antwort geht nicht');if(A.includes(Z[b+1].u))F.push(id+': Hineintappen gilt als sicher');if(Z.length%2!==(b+1)%2)F.push(id+': Der letzte Zug gehört der Falle')}
 return F
}
module.exports={QUELLE,lesen,fehler,zuege,pruefen}
if(require.main===module)(async()=>{
 let F=[]
 if(!process.argv.includes('--check')){
  const R=[],t0=Date.now();let n=0;await Promise.all([0,1,2].map(async()=>{const M=maschine();await M.start();try{while(n<QUELLE.length){const k=n++;R[k]=await pruefen(M,QUELLE[k]);if(process.argv.includes('--laut'))console.log(QUELLE[k][0],Math.round((Date.now()-t0)/1000)+'s',R[k].F.join('; ')||'ja')}}finally{M.ende()}}));F=R.flatMap(r=>r.F)
  if(!F.length)fs.writeFileSync(ZIEL,'// Erzeugt von tools/fallen.cjs, nicht von Hand ändern.\n// Je Falle: id, Halbzug des Köders (b), alle Züge bis zum Ende der Strafe (u), sichere Antworten auf den Köder, die beste zuerst (ok)\n// prettier-ignore\nconst FALLEN = '+JSON.stringify(R.map(r=>r.x)).replace(/\},\{/g,'},\n{')+';\n')
 }
 F.push(...fehler(lesen()));console.log(lesen().length+' Fallen',F.length?F:'alle geprüft');if(F.length)process.exitCode=1
})()
