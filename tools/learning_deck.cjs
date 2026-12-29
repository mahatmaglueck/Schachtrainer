/* Reproduzierbare Auswahl aus dem mitgelieferten Lichess-Pool. */
const fs=require('fs'),{Chess}=require('../src/vendor/chess.js')
const reserved=new Set(fs.readFileSync('lib/Service/Puzzles.php','utf8').split('private const RESERVED = [')[1].split('];')[0].match(/[a-zA-Z0-9]{5}/g))
const skills=require('../data/skills.json'),pool=require('../data/puzzles.json'),deck={}
for(const row of pool){
 const [id,fen,line,rating,tags]=row
 if(reserved.has(id))continue
 const [pre,u]=line.split(' '),g=new Chess(fen)
 g.move({from:pre.slice(0,2),to:pre.slice(2,4),promotion:pre[4]||'q'})
 const p=g.get(u.slice(0,2)).type
 const basic='rbnpqk'.indexOf(p)+1
 const insert=(k,steps)=>{
  const list=deck[k]||=[]
  if(list.length<30&&!list.some(r=>r[1]===fen))list.push([id,fen,steps,rating])
 }
 if(!g.in_check()&&u.length===4)insert(basic,pre+' '+u)
 if(g.in_check())insert(7,line)
 for(const [i,s] of skills.entries()){
  if(!s.themes.some(t=>tags.split(' ').includes(t)))continue
  if(i===15&&p!=='n'||i===16&&p==='n'||[17,24,39].includes(i))continue
  insert(i+1,line)
 }
}
// Rochade aus echten Kataloglinien, ohne eine beliebige Taktik als Rochadeaufgabe zu etikettieren.
const castles=[]
for(const group of require('../src/openings.json'))for(const line of group.lines){
 const g=new Chess()
 let before
 for(const [i,u] of line.uci.entries()){
  const fen=g.fen(),m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
  if(i&&castles.length<30&&/[kq]/.test(m.flags)&&!castles.some(c=>c[1]===before)){
   castles.push(['castle'+castles.length,before,line.uci[i-1]+' '+u,1000])
  }
  before=fen
 }
}
if(castles.length>=30)deck[10]=castles
require('./lernstellungen.cjs')(deck,pool,reserved)
require('./unterricht.cjs')(deck)
require('./kartenreserve.cjs')(deck,pool,skills,reserved)
require('./leichtekarten.cjs')(deck,pool,skills,reserved)
// „Angegriffene Figur retten“: eigene Stellungen aus den Eröffnungen, jede Antwort mit Stockfish geprüft (tools/rettungen.cjs)
require('../data/rettungen.json').forEach(([fen,pre,answers,level],i)=>deck[13].push(['save-'+i,fen,pre+' '+answers[0],level,'save',answers]))
// Vorrat zuletzt, damit alle früheren Plätze bleiben
require('./leichtekarten.cjs')(deck,pool,skills,reserved,true)
// Auch dieser Vorrat hinten: Fesselungen, die ein Einsteiger lösen kann
require('./fesselungen.cjs')(deck,pool,reserved)
// Karten für die höheren Stufen der Zugtiefe
const zugtiefe=require('./zugtiefe.cjs')
zugtiefe.anhaengen(deck)
// Ganz zum Schluss: fachlich falsche eigene Karten ersetzen, Platz und ID bleiben
require('./kartenpruefung.cjs').pruefen(deck)
fs.writeFileSync('data/learning-deck.json',JSON.stringify(deck)+'\n')
zugtiefe.schreiben(deck)
console.log(Object.entries(deck).map(([k,a])=>k+'='+a.length).join(' '))
