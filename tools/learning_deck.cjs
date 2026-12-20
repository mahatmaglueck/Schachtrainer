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
fs.writeFileSync('data/learning-deck.json',JSON.stringify(deck)+'\n')
console.log(Object.entries(deck).map(([k,a])=>k+'='+a.length).join(' '))
