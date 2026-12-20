/* Ganze Partien ziehen, damit Züge einer Partie zusammenbleiben. */
function lpCompare(games,id,start){
 const groups=new Map(),seen=new Set()
 for(const g of games){
  if(!['lichess','chesscom','trainer'].includes(g.source)||!['w','b'].includes(g.my_color)||
   !['1-0','0-1','1/2-1/2'].includes(g.result)||!g.time_control||g.time_control==='-'||g.played_at*1000>Date.now())continue
  const key=g.source+' '+g.time_control,unique=key+' '+g.played_at+' '+g.my_color
  if(seen.has(unique))continue
  seen.add(unique)
  if(!groups.has(key))groups.set(key,[[],[]])
  const part=groups.get(key)[Number(g.played_at*1000>=start)]
  if(part.length>=30)continue
  const m=g.summary.mot2,events=m.events.filter(e=>e.id===id)
  part.push({n:m.moves,bad:events.filter(e=>e.loss>=150).length,chances:events.length})
 }
 const sum=(a,k)=>a.reduce((n,x)=>n+x[k],0)
 const score=pair=>Math.min(...pair.map(a=>Math.min(a.length/10,sum(a,'n')/600)))
 const [group,pair]=[...groups].sort((a,b)=>score(b[1])-score(a[1]))[0]||['',[[],[]]]
 const n=pair.map(a=>sum(a,'n')),count=pair.map(a=>a.length)
 if(score(pair)<1)return {n,count,group}
 const rate=a=>100*sum(a,'bad')/sum(a,'n')
 let seed=127
 function draw(a){
  let moves=0,bad=0
  for(let i=0;i<a.length;i++){
   seed=seed*16807%2147483647
   const x=a[Math.floor(seed*a.length/2147483647)]
   moves+=x.n;bad+=x.bad
  }
  return 100*bad/moves
 }
 const [before,after]=pair,diffs=Array.from({length:5000},()=>draw(after)-draw(before)).sort((a,b)=>a-b)
 const chances=sum(after,'chances'),success=chances-sum(after,'bad'),low=diffs[125],high=diffs[4874]
 const transfer=chances>=5&&after.filter(x=>x.chances).length>=3&&success>=.8*chances&&
  (high<0||rate(after)<=.5&&rate(before)<=.5&&rate(after)<=rate(before))
 return {group,n,count,before:rate(before),after:rate(after),low,high,success,chances,transfer}
}
function lpGains(){
 const s=lpLoad(),games=lpGames()
 return Object.entries(s.skills).filter(([id,x])=>x.attempts?.length&&x.start&&LP_SKILLS[id-1]).map(([id,x])=>{
  const skill=LP_SKILLS[id-1],r=lpCompare(games,+id,x.start)
  const detail=r.low==null?T('lp.few',{a:r.n[0],b:r.n[1],g:r.count[0],h:r.count[1]}):
   T('lp.rate',{a:r.before.toFixed(1),b:r.after.toFixed(1),l:r.low.toFixed(2),h:r.high.toFixed(2),n:r.success,m:r.chances})
  const safe=lpReady(x)&&r.transfer&&!skill.mastery.trainer
  return '<p class="tvPartNote"><b>'+esc(T(skill.label))+'</b> · '+esc(T('learn.clean')+' '+x.attempts.filter(y=>y.ok).length+'/'+x.attempts.length+' · '+T(lpReady(x)?'lp.solid':'lp.practice'))+
   (safe?' · '+esc(T('mentor.transfer')):'')+(+id>7?'<br>'+esc(r.group+' '+detail):'')+'</p>'
 }).join('')
}
