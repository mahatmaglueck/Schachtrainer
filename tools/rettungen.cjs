/* Leichte Aufgaben „Angegriffene Figur retten“ aus den Eröffnungen der App. Die Lichess-Sammlung hat dafür fast nichts bis 900.
   Der Gegner greift mit seinem Zug eine Figur an. Angenommen wird jeder Zug, den Stockfish höchstens zwei Bauern schlechter sieht als
   den besten, und nur Stellungen, in denen all diese Züge die Figur wirklich retten. So gilt keine gute Antwort als falsch.
   Neu rechnen: node tools/rettungen.cjs (schreibt data/rettungen.json, etwa eine Minute). learning_deck.cjs liest nur die Datei. */
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{Chess}=require('../src/vendor/chess.js')
const V={p:1,n:3,b:3,r:5,q:9,k:99},DEPTH=11,LOSS=200
const play=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'}),uci=m=>m.from+m.to+(m.promotion||'')
// Was der Gegner schlagen könnte, wäre er noch einmal am Zug: Figur ungedeckt oder mehr wert als der Angreifer
function hits(g){
 const a=g.fen().split(' ');a[1]=a[1]==='w'?'b':'w';a[3]='-'
 const h=new Chess();if(!h.load(a.join(' ')))return null
 return h.moves({verbose:true}).filter(m=>{
  if(!m.captured||V[m.captured]<3)return false
  const t=new Chess(h.fen());t.move(m);return V[m.captured]>V[m.piece]||!t.moves({verbose:true}).some(x=>x.to===m.to)
 })
}
function candidates(){
 const out=[],seen=new Set()
 const look=(fen,u,name)=>{
  const g=new Chess(fen),m=play(g,u);if(!m||m.captured||m.promotion||g.in_check())return
  const now=(hits(g)||[]).filter(h=>h.from===m.to);if(now.length!==1)return
  const key=u+now[0].to;if(seen.has(key))return
  seen.add(key);out.push({fen,u,at:now[0].to,by:m.to,piece:now[0].captured,foe:m.piece,name})
 }
 const lines=require('../src/openings.json').flatMap(x=>x.lines)
 // Zuerst, was in den Eröffnungen wirklich vorkommt, dann naheliegende Angriffe mit einem Bauern aus denselben Stellungen.
 for(const real of [true,false])for(const line of lines){
  const g=new Chess()
  for(const [i,u] of line.uci.entries()){
   const fen=g.fen()
   if(real)look(fen,u,line.name)
   else if(i>=4)for(const m of g.moves({verbose:true}))if(m.piece==='p'&&!m.captured&&uci(m)!==u)look(fen,uci(m),line.name)
   if(!play(g,u))break
  }
 }
 return out
}
async function main(){
 const child=spawn(process.execPath,[path.join(__dirname,'../js/stockfish-19-lite-single.js')]),rl=require('node:readline').createInterface({input:child.stdout})
 const until=(cmd,re)=>new Promise((ok,no)=>{const L=[],t=setTimeout(()=>no(Error('Zeit: '+cmd)),60000),on=l=>{L.push(l);if(re.test(l)){clearTimeout(t);rl.off('line',on);ok(L)}};rl.on('line',on);child.stdin.write(cmd+'\n')})
 const rows=[],why={}
 try{
  await until('uci',/^uciok/);child.stdin.write('setoption name MultiPV value 60\n')
  for(const c of candidates()){
   const g=new Chess(c.fen);play(g,c.u)
   child.stdin.write('position fen '+g.fen()+'\n')
   const score={};for(const l of await until('go depth '+DEPTH,/^bestmove/)){const m=/^info depth (\d+) .*? score (cp|mate) (-?\d+) .*? pv (\S+)/.exec(l);if(m&&+m[1]===DEPTH)score[m[4]]=m[2]==='cp'?+m[3]:Math.sign(+m[3])*9000}
   const best=Math.max(...Object.values(score)),legal=g.moves({verbose:true}),no=x=>why[x]=(why[x]||0)+1
   if(Object.keys(score).length<legal.length){no('unvollständig');continue}
   if(best<-150||best>150){no('nicht ausgeglichen');continue}
   const saves=m=>{if(m.to===c.by)return true;const t=new Chess(g.fen());t.move(m);const sq=m.from===c.at?m.to:c.at;return!t.moves({verbose:true}).some(x=>x.to===sq&&x.captured&&(V[x.captured]>V[x.piece]||(()=>{const z=new Chess(t.fen());z.move(x);return!z.moves({verbose:true}).some(y=>y.to===sq)})()))}
   const good=legal.filter(m=>best-score[uci(m)]<=LOSS).sort((a,b)=>score[uci(b)]-score[uci(a)])
   if(!good.every(saves)){no('Gegenschlag möglich');continue}
   if(good.length>8){no('zu viele Antworten');continue}
   // Rettet ein Zug die Figur und gilt trotzdem als falsch, wäre das unfair: Dann muss er wirklich etwas verlieren.
   if(legal.some(m=>m.from===c.at&&saves(m)&&!good.includes(m)&&best-score[uci(m)]<300)){no('Grenzfall');continue}
   rows.push({...c,answers:good.map(uci),level:c.foe==='p'?good.length>=3?500:650:good.length>=3?700:850})
  }
 }finally{child.stdin.write('quit\n');child.kill()}
 return{rows,why}
}
module.exports={candidates,hits}
if(require.main===module)main().then(({rows,why})=>{
 fs.writeFileSync(path.join(__dirname,'../data/rettungen.json'),'[\n'+rows.map(r=>' '+JSON.stringify([r.fen,r.u,r.answers,r.level,r.name])).join(',\n')+'\n]\n')
 console.log(rows.length+' Stellungen',why);const n={};rows.forEach(r=>{n[r.level+' '+r.piece]=(n[r.level+' '+r.piece]||0)+1});console.log(n)
 rows.slice(0,40).forEach(r=>console.log(r.name,r.u,'greift',r.piece,r.at,'an →',r.answers.join(' ')))
})
