/* Leichte Stellungen für alle, die am Anfang stehen. Der Grundbestand nimmt, was im Pool zuerst kommt, und das ist meist schwer:
   Bei „Schach abwehren“ waren nur 2 von 40 Karten bis 900. Hier kommen je Thema weitere hinzu, gleichmäßig verteilt von ganz leicht bis 900.
   Angehängt wird hinten, damit vorhandene Schlüssel und Plätze bleiben.
   Danach kommt der Vorrat für Monate: je Thema und Stufe mindestens STOCK Stellungen, soweit der Pool sie hergibt. Ohne ihn waren die
   passenden Karten nach etwa drei Monaten zu zehn Minuten am Tag verbraucht. */
const {Chess}=require('../src/vendor/chess.js')
const EASY=900,WANT=16,STOCK=8,STEPS=[0,550,700,850,1000,1150,1300,1450,1600,1800,2000,2300]
// Diese Themen brauchen eine eigene Prüfung (lernstellungen.cjs) oder gebaute Stellungen, das Etikett genügt dort nicht.
const OWN=[1,2,3,4,5,6,10,11,15,18,21,23,25,31,39,40,45,47]
module.exports=function(deck,pool,skills,reserved,later){
 const position=f=>f.split(' ').slice(0,4).join(' ')
 const play=(g,u)=>g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'})
 const used=new Set(Object.values(deck).flat().map(r=>r[0])),seen=new Set(Object.values(deck).flat().map(r=>position(r[1])))
 // Passt der erste eigene Zug zum Thema? Das Etikett der Sammlung allein genügt nicht.
 const fits={
  7:x=>x.check,
  8:x=>x.m.captured&&x.m.captured!=='p'&&!x.back,
  9:x=>x.g.in_checkmate(),
  12:x=>x.line.some(u=>u.length===5),
  13:x=>!x.check&&'nbrq'.includes(x.m.piece)&&!x.back&&x.hunted(),
  14:x=>x.line.length>=4&&x.m.captured&&x.next(2)?.to===x.m.to&&x.next(2).captured&&x.next(3)?.captured,
  16:x=>x.m.piece==='n',
  17:x=>x.m.piece!=='n',
  19:()=>true,20:()=>true,26:()=>true,27:()=>true,28:()=>true,29:()=>true
 }
 const open=pool.filter(r=>!reserved.has(r[0])).sort((a,b)=>a[3]-b[3]||(a[0]<b[0]?-1:1))
 // Seltene Themen wählen zuerst, sonst nähmen häufige ihnen die Stellungen weg.
 const choose=(ids,rows)=>ids.map(id=>({id,rows:rows.filter(r=>{
  if(skills[id-1].themes.length&&!skills[id-1].themes.some(t=>r[4].split(' ').includes(t)))return false
  const line=r[2].split(' '),g=new Chess(r[1]);if(!play(g,line[0]))return false
  const check=g.in_check(),before=g.fen(),m=play(g,line[1]);if(!m)return false
  const back=g.moves({verbose:true}).some(y=>y.to===m.to)
  return (fits[id]||(()=>true))({check,m,g,line,back,
   next:n=>{const h=new Chess(before);let y=null;for(let i=1;i<=n;i++)y=line[i]&&play(h,line[i]);return y},
   hunted:()=>{const a=before.split(' ');a[1]=g.turn();a[3]='-';const h=new Chess(a.join(' '));return h.moves({verbose:true}).some(y=>y.to===m.from)}})
 })})).sort((a,b)=>a.rows.length-b.rows.length)
 const list=later?[]:choose(Object.keys(fits).map(Number),open.filter(r=>r[3]<=EASY))
 for(const {id,rows} of list){
  const steps=[[0,550],[550,725],[725,EASY+1]].map(([a,b])=>rows.filter(r=>r[3]>=a&&r[3]<b)),free=r=>!used.has(r[0])&&!seen.has(position(r[1]))
  for(let need=WANT-deck[id].filter(r=>r[3]<=EASY).length,k=0,empty=0;need>0&&empty<steps.length;k++){
   const r=steps[k%steps.length].find(free)
   if(!r){empty++;continue}
   empty=0;need--
   used.add(r[0]);seen.add(position(r[1]));deck[id].push(r.slice(0,4))
  }
 }
 if(!later)return
 const stock=choose(skills.map((_,i)=>i+1).filter(id=>!OWN.includes(id)&&(skills[id-1].themes.length||fits[id])),open)
 for(let k=0;k<STEPS.length-1;k++){
  const inside=r=>r[3]>=STEPS[k]&&r[3]<STEPS[k+1]
  // Reihum je eine Stellung, damit ein häufiges Thema den anderen nichts wegnimmt.
  const need=stock.map(x=>({id:x.id,rows:x.rows.filter(inside),n:STOCK-deck[x.id].filter(inside).length}))
  for(let more=true;more;){
   more=false
   for(const x of need){
    if(x.n<=0)continue
    const r=x.rows.find(r=>!used.has(r[0])&&!seen.has(position(r[1])))
    if(!r){x.n=0;continue}
    used.add(r[0]);seen.add(position(r[1]));deck[x.id].push(r.slice(0,4));x.n--;more=true
   }
  }
 }
}
