/* Ergänzende Stellungen. Die ursprünglichen IDs bleiben über Updates stabil.
   Nur Originalvarianten aus dem lokalen Lichess-Pool und eigene Zugaufträge. */
const fs=require('fs'),vm=require('vm'),{Chess}=require('../src/vendor/chess.js')
const ctx={Chess}
vm.runInNewContext(fs.readFileSync('src/app/58-diagnose.js','utf8'),ctx)
const move=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
const withoutClock=fen=>fen.split(' ').slice(0,4).join(' ')
function flip(fen){
 const a=fen.split(' ')
 a[1]=a[1]==='w'?'b':'w';a[3]='-'
 const g=new Chess()
 if(!g.load(a.join(' '))||g.in_check())return null
 return g
}
function candidates(row){
 const [id,fen,line,rating,tag]=row,seq=line.split(' '),g=new Chess(fen)
 const pre=move(g,seq[0]),side=g.turn(),u=seq[1],before=g.fen(),p=g.get(u.slice(0,2))
 const end=tag.includes('endgame'),out=[]
 const pieces=g.SQUARES.flatMap(s=>g.get(s)?[{s,...g.get(s)}]:[])
 const enemy=pieces.filter(x=>x.color!==side),own=pieces.filter(x=>x.color===side)
 const sameFile=(a,b)=>a[0]===b[0]
 const inCheck=g.in_check(),m=move(g,u),check=g.in_check()
 if(end&&p.type==='k'&&!m.captured&&/[c-f][3-6]/.test(m.to))out.push(22)
 if(end&&tag.includes('mateIn1')&&'rq'.includes(p.type))out.push(24)
 if(p.type==='r'&&!sameFile(m.from,m.to)&&!pieces.some(x=>x.type==='p'&&sameFile(x.s,m.to)))out.push(30)
 if(end&&p.type==='p'&&tag.includes('promotion'))out.push(32)
 if(end&&own.some(x=>x.type==='r')&&own.some(x=>x.type==='p'&&+x.s[1]*(side==='w'?1:-1)>=(side==='w'?5:-4)&&!enemy.some(y=>y.type==='p'&&Math.abs(y.s.charCodeAt(0)-x.s.charCodeAt(0))<2&&(y.s[1]-x.s[1])*(side==='w'?1:-1)>0)))out.push(40)
 if(tag.includes('opening')&&seq.length>=4)out.push(39)
 if(seq.length>=6&&rating>=1500&&!inCheck)out.push(43)
 if(!check&&!m.captured&&!m.promotion&&!inCheck&&seq.length>=4)out.push(44)
 if(end&&pieces.length<=8&&seq.length>=4&&!tag.includes('mate'))out.push(46)
 if(m.captured&&'rq'.includes(m.captured)&&pieces.length<=15&&pieces.length>=9&&seq.length>=4&&!tag.includes('mate'))out.push(48)
 const king=enemy.find(x=>x.type==='k').s
 if(check&&tag.includes('mate')&&!/[18]/.test(king[1]))out.push(38)
 if(tag.includes('hangingPiece')&&m.captured&&'nbrq'.includes(m.captured))out.push(45)
 if(seq.length>=4){
  const n=move(g,seq[2]),last=move(g,seq[3])
  if(m.captured&&n.captured&&last.captured&&n.to===m.to)out.push(14)
  if(pre.captured&&pre.to!==m.to&&check&&last.to===pre.to&&last.captured)out.push(36)
  if(tag.includes('deflection')&&m.captured&&n.captured&&m.to===n.to&&last.captured&&last.to!==n.to){
   const b=new Chess(before),r=ctx.lpRays(b,n.from)
   if([m.to,last.to].every(s=>r.some(([v])=>v.s===s)))out.push(35)
  }
 }
 if(tag.includes('pin')){
  const b=new Chess(before)
  for(const s of seq.slice(1)){
   move(b,s)
   if(b.turn()===side)continue
   for(const t of b.SQUARES){
    const piece=b.get(t)
    if(piece?.color!==side||!'rbq'.includes(piece.type))continue
    for(const [x,y] of ctx.lpRays(b,t)){
     if(!y||x.color===side||y.color===side||x.type==='k')continue
     if(y.type==='k')out.push(18)
     if(y.type==='q'&&x.type!=='q')out.push(25)
    }
   }
  }
 }
 if(tag.includes('defensiveMove')&&!inCheck){
  const b=flip(before)
  if(b&&b.moves().some(s=>s.endsWith('#')))out.push(21)
 }
 return [...new Set(out)]
}
module.exports=function(deck,pool,reserved){
 const used=new Set(Object.values(deck).flat().map(x=>x[0]))
 const pos=new Set(Object.values(deck).flat().map(x=>withoutClock(x[1])))
 const groups={}
 for(const row of pool){
  if(used.has(row[0])||reserved.has(row[0]))continue
  for(const id of candidates(row))(groups[id]||=[]).push(row)
 }
 for(const [id,rows] of Object.entries(groups).sort((a,b)=>a[1].length-b[1].length)){
  const list=deck[id]||=[]
  for(const row of rows){
   if(list.length===30)break
   const k=withoutClock(row[1])
   if(used.has(row[0])||pos.has(k))continue
   list.push(row.slice(0,4));pos.add(k);used.add(row[0])
  }
 }
 drills(deck,pos)
 if(process.env.COUNTS)console.log(Object.fromEntries(Object.entries(groups).map(([k,a])=>[k,a.length])))
}

// Zugaufträge mit festem Ziel. Spiegelung und Farbwechsel erhalten die Zugrichtung.
function drills(deck,pos){
 const files='abcdefgh'
 function add(id,pieces,line){
  const list=deck[id]||=[]
  for(let mode=0;mode<4&&list.length<30;mode++){
   const swap=mode&1
   const sq=s=>(mode&2?files[7-files.indexOf(s[0])]:s[0])+(swap?9-Number(s[1]):s[1])
   const g=new Chess()
   g.clear()
   for(const [ch,x,y] of pieces.split(' ')){
    const s=sq(x+y)
    if(g.get(s)||!g.put({type:ch.toLowerCase(),color:(ch===ch.toUpperCase())!==!!swap?'w':'b'},s))throw Error(pieces)
   }
   const fen=swap?g.fen():g.fen().replace(' w ',' b ')
   if(pos.has(withoutClock(fen))||!flip(fen)||!g.load(fen)||g.in_check())continue
   const seq=line.split(' ').map(u=>sq(u.slice(0,2))+sq(u.slice(2)))
   if(!move(g,seq[0])||(id!==47&&g.in_check()))continue
   if(id===21&&!flip(g.fen())?.moves().some(s=>s.endsWith('#')))continue
   if(!move(g,seq[1]))continue
   if(id===47&&!g.insufficient_material())throw Error(line)
   if(id===21&&g.moves().some(s=>s.endsWith('#')))continue
   pos.add(withoutClock(fen))
   list.push(['drill-'+id+'-'+list.length,fen,seq.join(' '),1000])
  }
 }
 for(const k of ['h8','g8','f8','h7']){
  for(let i=0;i<5;i++){
   const a=files[i],b=files[i+1]
   add(11,'Kh1 k'+k+' p'+a+'7 P'+b+'5',a+'7'+a+'5 '+b+'5'+a+'6')
   add(47,'K'+b+'3 k'+k+' p'+a+'5',a+'5'+a+'4 '+b+'3'+a+'4')
   for(const r of [2,3])add(23,'K'+files[i+4]+r+' k'+k+' p'+a+'5',a+'5'+a+'4 '+files[i+4]+r+files[i+3]+r)
  }
  for(const a of 'abcde')add(21,'Kg1 k'+k+' Pf2 Pg2 Ph2 r'+a+'8 pa7','a7a6 h2h3')
 }
 for(const x of 'bcde')for(const r of [2,3,4]){
  add(31,'K'+x+r+' k'+x+(r+4)+' Ph2',x+(r+4)+x+(r+3)+' '+x+r+x+(r+1))
 }
 for(let id=1;id<=48;id++)if(deck[id]?.length!==30)throw Error('Karten fehlen für '+id+' '+deck[id]?.length)
}
