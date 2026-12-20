/* Eigene Aufgaben mit überprüfbarem Auftrag. Bestehende IDs bleiben
   für gespeicherte Pläne und Wiederholungen lesbar. */
const {Chess}=require('../src/vendor/chess.js')
module.exports=function(deck){
 const seen=new Set(Object.values(deck).flat().map(x=>x[1].split(' ')[0]))
 const files='abcdefgh'
 function add(id,fen,pre,solutions,kind,level=800){
  const pos=fen.split(' ')[0]
  if(!solutions.length||seen.has(pos))return false
  seen.add(pos)
  const list=deck[id],uci=m=>m.from+m.to+(m.promotion||'')
  list.push(['school-'+id+'-'+list.length,fen,pre+' '+uci(solutions[0]),level,kind,solutions.map(uci)])
  return true
 }
 // Genau eine mögliche Eroberung. Der Schüler muss selbst das Ziel erkennen.
 for(let id=1;id<=6;id++){
  const type='rbnpqk'[id-1]
  for(let n=0;n<300&&deck[id].length<60;n++){
   const sq=(x,y)=>files[x]+y
   const x=n%6+1,y=Math.floor(n/6)%4+3
   const hops={r:[[0,-2],[2,0],[-2,0],[0,2]],b:[[2,-2],[-2,-2],[2,2],[-2,2]],n:[[-1,-2],[2,-1],[-2,1],[1,2]],p:[[-1,-1],[1,-1]],k:[[0,-1],[1,1],[-1,1]],q:[[0,-2],[2,0],[-2,-2],[2,-2]]}[type]
   const [dx,dy]=hops[Math.floor(n/24)%hops.length]
   if(x+dx<0||x+dx>7||y+dy<1||y+dy>8)continue
   const black=n%2===1,side=black?'b':'w',opp=black?'w':'b'
   const flip=s=>black?s[0]+(9-Number(s[1])):s
   const from=flip(sq(x+dx,y+dy)),to=flip(sq(x,y)),start=flip(sq(x,y+1))
   const pieces=[[side,type,from],[opp,'p',start],[opp,'k',flip(x<4?'h8':'a8')]]
   if(type!=='k')pieces.push([side,'k',flip(x<4?'a1':'h1')])
   if(new Set(pieces.map(p=>p[2])).size!==pieces.length)continue
   const g=new Chess();g.clear()
   for(const [color,type,s] of pieces)g.put({type,color},s)
   const fen=g.fen().replace(' w ',' '+opp+' ')
   if(['w','b'].some(c=>new Chess(fen.replace(' '+opp+' ',' '+c+' ')).in_check()))continue
   g.load(fen)
   if(!g.move({from:start,to})||g.in_check())continue
   const moves=g.moves({verbose:true}).filter(m=>m.captured)
   if(moves.length===1&&moves[0].from===from)add(id,fen,start+to,moves,'take',500)
  }
  if(deck[id].length<60)throw Error('Figur '+id+' '+deck[id].length)
 }
 // Beide zentralen Springerzüge zulassen, wenn sie die Aufgabe erfüllen.
 for(const group of require('../src/openings.json'))for(const line of group.lines){
  const g=new Chess()
  for(const u of line.uci.slice(0,12)){
   const fen=g.fen()
   if(!g.move({from:u.slice(0,2),to:u.slice(2,4)}))break
   if(g.in_check())continue
   const rank=g.turn()==='w'?'1':'8'
   const moves=g.moves({verbose:true}).filter(m=>m.piece==='n'&&m.from[1]===rank&&'bg'.includes(m.from[0])&&
    ['c','f'].includes(m.to[0])&&m.to[1]===(rank==='1'?'3':'6')&&!m.captured&&
    !g.SQUARES.some(t=>g.get(t)?.color!==g.turn()&&g.get(t)?.type==='p'&&Math.abs(t.charCodeAt(0)-m.to.charCodeAt(0))===1&&t[1]===(rank==='1'?'4':'5')))
   if(!moves.length)continue
   if(deck[15].length<60)add(15,fen,u,moves,'develop')
   else if(deck[39].length<60)add(39,fen,u,moves,'plan')
   else break
  }
  if(deck[39].length===60)break
 }
 for(const id of [15,39])if(deck[id].length<60)throw Error('Eröffnung '+id)
 // Ein isolierter Bauer, dazu ein verbundenes Bauernpaar.
 for(let i=0;i<6;i++)for(let r=2;r<=6;r++){
  const file=files[i],left=i<3,other=left?'g':'b',outer=left?'h':'a'
  const g=new Chess();g.clear()
  for(const [c,s] of [['K',outer+'1'],['R',file+'1'],['k',outer+'8'],['p',other+'6'],['p',outer+'6'],['p',file+(r+1)]]){
   g.put({type:c.toLowerCase(),color:c===c.toUpperCase()?'w':'b'},s)
  }
  const fen=g.fen().replace(' w ',' b '),start=other+'6',to=other+'5'
  g.load(fen)
  if(!g.move({from:start,to}))throw Error(fen)
  const moves=g.moves({verbose:true}).filter(m=>m.captured&&m.piece==='r')
  add(45,fen,start+to,moves,'isolated')
 }

 // Gegen den Randbauern die Umwandlungsecke besetzen. Der angreifende
 // König ist weit genug entfernt, um den Zugang nicht zu sperren.
 for(const side of ['w','b'])for(const x of ['a','h'])for(const r of [3,4,5,6]){
  const y=x==='a'?'b':'g',other=x==='a'?'h':'a',rank=n=>side==='w'?n:9-n
  const g=new Chess();g.clear()
  const color=side==='w'?'b':'w'
  g.put({type:'k',color:side},y+rank(1))
  g.put({type:'k',color},other+rank(7))
  g.put({type:'p',color},x+rank(r+1))
  const fen=g.fen().replace(' w ',' '+color+' ')
  g.load(fen)
  const pre=x+rank(r+1)+x+rank(r)
  if(!g.move({from:pre.slice(0,2),to:pre.slice(2)}))throw Error(pre)
  add(47,fen,pre,g.moves({verbose:true}).filter(m=>m.to===x+rank(1)),'hold',900)
 }
 // In das Bauernquadrat führen auch diagonale Königszüge.
 for(const row of deck[23]){
  const g=new Chess(row[1]),[pre]=row[2].split(' ')
  g.move({from:pre.slice(0,2),to:pre.slice(2)})
  const target=pre[2]+(g.turn()==='w'?'1':'8')
  row[4]='square'
  row[5]=g.moves({verbose:true}).filter(m=>Math.max(Math.abs(m.to.charCodeAt(0)-target.charCodeAt(0)),Math.abs(m.to[1]-target[1]))<=3).map(m=>m.from+m.to)
 }
}
