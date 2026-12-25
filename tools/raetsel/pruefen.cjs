/* Prüft ein Rätselpaket am Brett, bevor es unterschrieben wird: node tools/raetsel/pruefen.cjs <Ordner>
   Jeder Zug ist erlaubt, der letzte gehört dem Spieler, „Matt in N“ endet wirklich nach N Zügen matt, keine Aufgabe doppelt oder schon in der App. */
const fs=require('node:fs'),path=require('node:path'),{Chess}=require('../../src/vendor/chess.js')
const MATE={mateIn1:1,mateIn2:2,mateIn3:3}
function pruefe(rows,known=new Set){
 const bad=[],ids=new Set,themes={}
 for(const [id,fen,moves,rating,th] of rows){
  const g=new Chess,seq=moves.split(' '),say=t=>bad.push(id+': '+t)
  if(ids.has(id)||known.has(id))say('doppelt');ids.add(id)
  if(!Number.isInteger(rating)||!th)say('ohne Wertung oder Thema')
  if(!g.load(fen)){say('Stellung');continue}
  if(seq.length<2||seq.length%2)say('Zugzahl')
  if(!seq.every(u=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]}))){say('unerlaubter Zug');continue}
  for(const t of th.split(' ')){themes[t]=(themes[t]||0)+1;if(MATE[t]&&(!g.in_checkmate()||seq.length!==2*MATE[t]))say(t+' ist kein Matt in '+MATE[t])}
 }
 return{bad,themes}
}
module.exports={pruefe}
if(require.main===module){
 const dir=process.argv[2],p=JSON.parse(fs.readFileSync(path.join(dir,'verzeichnis.txt'),'utf8')).pack,raw=fs.readFileSync(path.join(dir,path.basename(p.url))),[a,n]=p.index['raetsel.json']
 const known=new Set(['puzzles.json','puzzles-lang.json'].flatMap(f=>require('../../data/'+f).map(r=>r[0]))),rows=JSON.parse(raw.subarray(a,a+n))
 const {bad,themes}=pruefe(rows,known),fresh=pruefe(rows.slice(-p.fresh)).themes
 if(rows.length!==p.count)bad.push('Zahl stimmt nicht')
 if(Object.keys(fresh).length!==18)bad.push('Unter den neuen fehlen Themen: nur '+Object.keys(fresh).length+' von 18')
 if(bad.length){console.error(bad.slice(0,20).join('\n'));process.exit(1)}
 console.log(`${rows.length} Rätsel am Brett geprüft, ${Object.keys(themes).length} Themen`)
}
