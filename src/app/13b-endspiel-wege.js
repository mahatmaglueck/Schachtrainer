/* ================= Endspiele: der Lösungsweg =================
   Jedes Endspiel hat eine Leitfrage (end.<id>.q) und drei Schritte (end.<id>.1 bis .3). END_STEP erkennt am Brett, welcher dran ist.
   Der erste Tipp nennt den Schritt, der zweite die Figur, der dritte den Zug. Mattführung und Umwandlung spielt immer Weiß, Remis hält Schwarz.
   Alle Stellungen und ersten Züge sind mit der Endspieldatenbank geprüft (docs/didaktik.md, „Endspiele“). */
const endFile=s=>s.charCodeAt(0)-97,endRank=s=>+s[1]-1,endDist=(a,b)=>Math.max(Math.abs(endFile(a)-endFile(b)),Math.abs(endRank(a)-endRank(b)))
const END_STEP={
 kqk:({K,k})=>![endFile(k),endRank(k)].some(x=>x===0||x===7)?0:endDist(K,k)<=2?2:1,
 krk({K,k,R:[r]}){
  if(!r)return null
  const facing=(a,b)=>a(k)===a(K)&&Math.abs(b(k)-b(K))===2&&2*b(r)===b(k)+b(K)
  if(facing(endFile,endRank)||facing(endRank,endFile))return 2
  const cut=at=>Math.abs(at(k)-at(r))===1&&(at(K)-at(r))*(at(k)-at(r))<=0
  return endDist(k,r)>1&&(cut(endRank)||cut(endFile))?1:0
 },
 krrk({K,k,R}){
  if(R.length<2)return null
  if(R.some(r=>endDist(k,r)===1&&endDist(K,r)>1))return 2
  return R.some(r=>Math.abs(endRank(k)-endRank(r))===1||Math.abs(endFile(k)-endFile(r))===1)?1:0
 },
 kpk:({K,P:[p]})=>!p?null:endRank(p)>=5?2:endRank(K)<=endRank(p)?0:endRank(K)>=5?2:1,
 kpkd:({K,k,P:[p]})=>!p?null:endRank(K)>endRank(p)?2:endFile(k)===endFile(p)&&endRank(k)===endRank(p)+1?1:0,
 lucena:({k,P:[p],R:[r],r:[foe]})=>!p||!r||!foe?null:Math.abs(endFile(k)-endFile(p))<=2?0:endRank(r)!==3?1:2,
 philidor:({P:[p],r:[r],R:[foe]})=>!p||!r||!foe?null:endRank(p)>=5?2:endRank(r)===5?1:0
}
// Figuren als Felder: Könige K und k, sonst Listen. Großbuchstaben sind Weiß.
function endMen(g){
 const men={Q:[],q:[],R:[],r:[],P:[],p:[]}
 for(const s of STUDY_SQ){
  const x=g.get(s);if(!x)continue
  const key=x.color==='w'?x.type.toUpperCase():x.type
  if(x.type==='k')men[key]=s;else (men[key]||=[]).push(s)
 }
 return men
}
function endStep(id,g){try{return END_STEP[id]?.(endMen(g))??null}catch(e){stErr(e);return null}}
// Fridolin siezt. Die Texte stehen fest, deshalb genügt eine Liste der Stellen, an denen sie jemanden ansprechen.
const LEHR_SIE=[['nach deinem Zug','nach Ihrem Zug'],['deinem König','Ihrem König'],['deinen König','Ihren König'],['Dein König','Ihr König'],['dein König','Ihr König'],['dein Turm','Ihr Turm'],['deinen Turm','Ihren Turm'],
 ['Stell dich ihm','Stellen Sie sich ihm'],['Stell de','Stellen Sie de'],['Stell Ihren','Stellen Sie Ihren'],['Stell die','Stellen Sie die'],['Lass die','Lassen Sie die'],['und hol Ihren','und holen Sie Ihren'],['Setz mit','Setzen Sie mit'],['Bring Ihren','Bringen Sie Ihren'],['zieh ihn','ziehen Sie ihn'],['Zieh ihn','Ziehen Sie ihn'],
 ['Geh mit','Gehen Sie mit'],['Nimm die','Nehmen Sie die'],['Fehlt dir','Fehlt Ihnen'],['geh zur','gehen Sie zur'],['mach dem','machen Sie dem'],['Kannst du dich','Können Sie sich'],['kannst du dich','können Sie sich'],['Bleib auf','Bleiben Sie auf'],['Musst du','Müssen Sie'],['geh gerade','gehen Sie gerade'],
 ['Vertreib den','Vertreiben Sie den'],['Bau die','Bauen Sie die'],['geh auf','gehen Sie auf'],['stell Ihren','stellen Sie Ihren'],['Sperr den','Sperren Sie den'],['und gib von','und geben Sie von'],['Du bist matt','Sie sind matt'],['Merke dir','Merken Sie sich'],
 ['Schau dir den','Schauen Sie sich den'],[': Tippe auf',': Tippen Sie auf'],['Du spielst','Sie spielen'],['Zieh den','Ziehen Sie den'],['dann bist du dran','dann sind Sie dran'],['jetzt du','jetzt Sie']]
const lehrSie=t=>HJ_DE()&&coach().id==='fridolin'?LEHR_SIE.reduce((s,[a,b])=>s.replaceAll(a,b),String(t||'')):t
const endStepText=(id,step)=>step==null?'':lehrSie(T('end.'+id+'.'+(step+1)))
// Bewertung im Endspiel: ausgerechnet, wo es geht (13a-endspiel-tabelle.js), sonst Stockfish. mate zählt die Züge von Weiß bis zum Ziel.
async function endEval(fen,ms){
 const x=etLook(fen)
 return x?{src:'exakt',cp:0,mate:x.n,best:null}:evalPos(fen,ms)
}
// Der Gegner wehrt sich so lange wie möglich. Bei gleich guten Zügen entscheidet der Zufall, damit nicht jede Partie gleich läuft.
function endDefend(fen){
 const g=new Chess(fen),out=[]
 for(const m of g.moves({verbose:true})){
  const h=new Chess(fen);h.move(m)
  const n=etLook(h.fen())?.n
  if(n!=null)out.push([m.from+m.to+(m.promotion||''),n])
 }
 const best=out.filter(x=>x[1]===Math.max(...out.map(y=>y[1])))
 return best.length?best[Math.floor(Math.random()*best.length)][0]:null
}
/* Hat der letzte Zug das Ziel verschenkt? a ist die Bewertung danach aus Sicht von Weiß.
   Gemessen an 183 Zügen: Erhaltene Gewinne ab +3,9, verschenkte bis +0,4. Erhaltenes Remis ab -0,6, verschenktes bis -3,3. */
function endSpoiled(goal,my,a){
 if(!a||!['Stockfish','exakt'].includes(a.src)||a.over)return false
 const sign=my==='w'?1:-1,mine=a.mate?sign*Math.sign(a.mate)*1e4:sign*(a.cp||0)
 return goal==='draw'?mine<=-200:mine<200
}
// Nur Figuren und Zugrecht, ohne Zugzähler
const endPlace=g=>g.fen().split(' ').slice(0,2).join(' ')
function endSeen(g){
 const seen=new Set(),h=g.history({verbose:true}),start=h.length?g.header?.().FEN:null
 if(!start)return seen
 const x=new Chess(start);seen.add(endPlace(x))
 for(const m of h){x.move(m);seen.add(endPlace(x))}
 return seen
}
// Züge, die zum laufenden Schritt passen, auch wenn sie ihn noch nicht abschließen. Beim letzten Schritt und auf der Treppe ist der beste Zug der Plan.
const END_FITS={
 kqk:{1:(m,a,b)=>m.piece==='k'&&endDist(b.K,b.k)<endDist(a.K,a.k)},
 krk:{1:(m,a,b)=>m.piece==='k'&&endDist(b.K,b.k)<endDist(a.K,a.k)},
 lucena:{0:(m,a)=>m.piece==='r'&&m.san.includes('+')&&endFile(m.to)===endFile(a.k)&&endRank(m.to)<=1},
 philidor:{1:m=>m.piece==='r'&&endRank(m.to)===5,2:m=>m.piece==='r'&&(endRank(m.from)>1?endRank(m.to)<=1:m.san.includes('+'))}
}
/* Derselbe Tipp, wenn alles ausgerechnet ist. Ein Zug, der zum Schritt passt, darf einen Umweg von einem Zug machen,
   aber nur solange das Zuglimit trotzdem sicher reicht. null: Hier hilft die Tabelle nicht weiter. */
function endExactMove(id,g,goal,top){
 const fen=g.fen(),here=etLook(fen),now=endStep(id,g),men=endMen(g),used=Math.ceil(g.history().length/2),lim=ENDG.find(e=>e.id===id).lim
 if(!here||goal!=='draw'&&here.n==null||goal==='draw'&&here.n!=null)return null
 const seen=endSeen(g),all=[]
 for(const m of g.moves({verbose:true})){
  const h=new Chess(fen),u=m.from+m.to+(m.promotion||'');h.move(m)
  if(h.in_checkmate())return{u,plan:true}
  // Umwandeln ist das Ziel. Die Dame zuerst, der Turm nur, wenn sie patt setzen würde.
  if(m.promotion){if(here.n===1&&'qr'.includes(m.promotion)&&!h.in_stalemate())all.push({u,n:m.promotion==='q'?0:.5,step:2,fit:true});continue}
  const n=etLook(h.fen())?.n,step=endStep(id,h)
  if(goal==='draw'?n!=null:n==null)continue
  const fit=now!=null&&(step>now&&(goal==='draw'||step>top)||!!END_FITS[id]?.[now]?.(m,men,endMen(h)))
  all.push({u,n:n||0,step,fit,seen:seen.has(endPlace(h))})
 }
 if(!all.length)return null
 const least=Math.min(...all.map(x=>x.n)),near=(a,b)=>a.n-b.n||(b.step??-1)-(a.step??-1)
 const fits=all.filter(x=>x.fit&&(goal==='draw'||!x.seen&&x.n<=least+1&&used+1+x.n<=lim)).sort(near)
 const pick=fits[0]||all.sort(near)[0]
 return{u:pick.u,plan:pick.fit||now===2||id==='krrk'&&now===1}
}
/* Der Zug für den dritten Tipp. Lieber einer, der zum Schritt passt (plan), aber nur, wenn er genauso vorankommt wie der beste Zug.
   Ein Matt darf höchstens einen Zug länger dauern. Beim Gewinnen führt kein Tipp in eine Stellung zurück, die schon da war. Ein Schritt, der schon einmal erreicht war (top), wird nicht neu angesteuert, sonst dreht man sich im Kreis. */
async function endPlanMove(id,g,goal,my,top=-1){
 const sure=endExactMove(id,g,goal,top)
 if(sure)return sure
 const fen=g.fen(),now=endStep(id,g),men=endMen(g),fits=[],fresh=[],seen=goal==='draw'?new Set():endSeen(g)
 for(const m of g.moves({verbose:true})){
  const h=new Chess(fen),u=m.from+m.to+(m.promotion||'');h.move(m)
  if(h.in_checkmate())return{u,plan:true}
  if(h.game_over()||seen.has(endPlace(h)))continue
  fresh.push([u,h.fen()])
  if(now==null)continue
  const step=endStep(id,h)
  if(step>now&&(goal==='draw'||step>top)||END_FITS[id]?.[now]?.(m,men,endMen(h)))fits.push([u,h.fen()])
 }
 let best=await evalPos(fen,500),pick=null
 // Der beste Zug würde wiederholen: unter den neuen Stellungen das schnellste Matt suchen, sonst die beste Bewertung.
 if(best?.src==='Stockfish'&&!fresh.some(x=>x[0]===best.best)){
  let top=null
  for(const [u,f] of fresh.slice(0,24)){
   const a=await endEval(f,80),v=!a||endSpoiled(goal,my,a)?null:a.mate?1e5-Math.abs(a.mate):Math.abs(a.cp||0)
   if(v!=null&&(!top||v>top.v))top={u,v}
  }
  if(top)best={...best,best:top.u,mate:top.v>5e4?1e5-top.v:null}
 }
 if(best?.src==='Stockfish')for(const [u,f] of fits.slice(0,8)){
  const a=await endEval(f,150)
  if(!a||endSpoiled(goal,my,a))continue
  const far=a.mate?Math.abs(a.mate):99
  // Ist das Matt noch zu weit weg zum Ausrechnen, genügt, dass der Gewinn bleibt.
  if(goal==='mate'&&best.mate&&far>Math.abs(best.mate)+1)continue
  if(!pick||far<pick.far)pick={u,far}
 }
 return pick?{u:pick.u,plan:true}:best?.best?{u:best.best,plan:now===2||id==='krrk'&&now===1||fits.some(x=>x[0]===best.best)}:null
}
