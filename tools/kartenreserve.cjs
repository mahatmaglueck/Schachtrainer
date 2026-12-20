/* Gleiche Partiepositionen zählen über Themen hinweg nur einmal.
   Pro Fähigkeit eigene frische Stellungen vorhalten. Bestehende
   Schlüssel und Indizes bleiben für begonnene Übungen erhalten. */
const {Chess}=require('../src/vendor/chess.js')
module.exports=function(deck,pool,skills,reserved){
 const all=Object.values(deck).flat(),count=new Map()
 const position=f=>f.split(' ').slice(0,4).join(' ')
 const seen=new Set(all.map(r=>position(r[1])))
 for(const row of all)count.set(row[0],(count.get(row[0])||0)+1)
 const play=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
 const entries=Object.entries(deck).map(([id,list])=>({id:Number(id),list,n:list.filter(r=>count.get(r[0])===1).length}))
 for(const {id,list,n} of entries.sort((a,b)=>a.n-b.n)){
  let need=18-n
  if(need<=0)continue
  for(const row of pool){
   const [key,fen,line,,tags]=row
   if(count.has(key)||reserved.has(key)||seen.has(position(fen)))continue
   if(id!==7&&!skills[id-1].themes.some(t=>tags.split(' ').includes(t)))continue
   const g=new Chess(fen),[pre,u]=line.split(' ')
   if(!play(g,pre))continue
   const check=g.in_check(),before=g.fen(),m=play(g,u)
   if(!m||id===7&&!check||id===12&&!m.promotion||id===16&&m.piece!=='n'||id===17&&m.piece==='n')continue
   if(id===8&&(!m.captured||m.captured==='p'||g.moves({verbose:true}).some(r=>r.to===m.to)))continue
   if(id===13){
    if(check||!'nbrq'.includes(m.piece)||g.moves({verbose:true}).some(r=>r.to===m.to))continue
    const a=before.split(' ');a[1]=g.turn();a[3]='-'
    const enemy=new Chess(a.join(' '))
    if(!enemy.moves({verbose:true}).some(r=>r.to===m.from))continue
   }
   count.set(key,1);seen.add(position(fen));list.push(row.slice(0,4))
   if(!--need)break
  }
  if(need)throw Error('Fehlende Reserve '+id+' / '+need)
 }
}
