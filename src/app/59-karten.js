/* FSRS-6, Standardgewichte. Tagesgenaue Wiederholung bei Zielabruf 90 %. */
function lpSchedule(old,grade,day){
 const w=[.212,1.2931,2.3065,8.2956,6.4133,.8334,3.0194,.001,1.8722,.1666,.796,1.4835,.0614,.2629,1.6483,.6014,1.8729,.5425,.0912,.0658,.1542]
 const clamp=x=>Math.min(10,Math.max(1,x)),init=g=>w[4]-Math.exp(w[5]*(g-1))+1
 let s=w[grade-1],d=clamp(init(grade))
 if(old){
  const S=old.s,D=old.d,t=Math.max(0,(Date.parse(day)-Date.parse(old.day))/86400000)
  const r=(1+(Math.pow(.9,-1/w[20])-1)*t/S)**(-w[20])
  d=clamp(w[7]*init(4)+(1-w[7])*(D-w[6]*(grade-3)*(10-D)/9))
  if(t===0)s=S*Math.max(grade>=3?1:0,Math.exp(w[17]*(grade-3+w[18]))*S**(-w[19]))
  else if(grade===1)s=Math.min(S/Math.exp(w[17]*w[18]),w[11]*D**(-w[12])*((S+1)**w[13]-1)*Math.exp(w[14]*(1-r)))
  else s=S*(1+Math.exp(w[8])*(11-D)*S**(-w[9])*(Math.exp(w[10]*(1-r))-1)*(grade===2?w[15]:1)*(grade===4?w[16]:1))
 }
 s=Math.min(36500,Math.max(.001,s))
 return {s,d,day,next:studyAddDay(day,Math.max(1,Math.round(s)))}
}
// Glicko-2, eine neue Stellung pro Periode, konstante Aufgaben-RD 60.
function lpRating({r=1200,rd=350,sigma=.06}={},rating,result){
 const scale=173.7178,phi=rd/scale,g=1/Math.sqrt(1+3*(60/scale)**2/Math.PI**2)
 const E=1/(1+Math.exp(g*(rating-r)/scale)),v=1/(g*g*E*(1-E)),delta=v*g*(result-E)
 const a=Math.log(sigma*sigma),q=phi*phi+v
 const f=x=>Math.exp(x)*(delta**2-q-Math.exp(x))/(2*(q+Math.exp(x))**2)-(x-a)/.25
 let lo=a-10,hi=a+10
 for(let i=0;i<40;i++){const m=(lo+hi)/2;if(f(m)>0)lo=m;else hi=m}
 sigma=Math.exp((lo+hi)/4)
 const p=1/Math.sqrt(1/(phi*phi+sigma*sigma)+1/v)
 return {r:r+scale*p*p*g*(result-E),rd:scale*p,sigma}
}
function lpLoad(){
 try{const x=JSON.parse(ls.get('ot-lp','null'));if(x?.v===1&&x.cards&&x.skills)return x}catch(e){stErr(e)}
 return {v:1,minutes:0,cards:{},skills:{}}
}
function lpStore(s){
 s.at=Date.now()
 ls.set('ot-lp',JSON.stringify(s));stPush('lp')
}
function lpReady(rec){
 const a=rec?.attempts||[]
 return a.length===5&&a.filter(x=>x.ok).length>=4&&new Set(a.map(x=>x.day)).size>=3&&a.at(-1).time-a[0].time>=172800000
}
function lpAvailable(s,id){
 return LP_SKILLS[id-1].requires.every(k=>{
  const n=1+LP_SKILLS.findIndex(x=>x.id===k)
  return lpReady(s.skills[n])||s.skills[n]?.placed
 })
}
function lpPlan(s,today,needs){
 const available=Object.keys(LP_DECK).map(Number).filter(id=>lpAvailable(s,id))
 const due=[],focus=[],fresh=[],done=new Set()
 for(const id of available){
  const skill=s.skills[id],rating=skill?.rating?.r||1100
  for(const [i,[key,,,level]] of LP_DECK[id].entries()){
   const old=s.cards[key],card={id,i,key,diff:Math.abs(rating-level),next:old?.next}
   if(old?.day===today||old&&old.id!==id)continue
   if(old){if(old.next<=today)due.push(card);continue}
   if(needs.some(x=>x.id===id))focus.push(card)
   else if(!lpReady(skill))fresh.push(card)
  }
 }
 due.sort((a,b)=>a.next.localeCompare(b.next))
 for(const group of [focus,fresh])group.sort((a,b)=>LP_SKILLS[a.id-1].stage-LP_SKILLS[b.id-1].stage||a.diff-b.diff)
 const selected=[],limit=Math.min(60,s.minutes)
 const take=group=>{
  const k=group.findIndex(c=>!done.has(c.key)&&c.id!==selected.at(-1)?.id)
  const c=k<0?group.find(x=>!done.has(x.key)):group[k]
  if(c){selected.push({id:c.id,i:c.i,key:c.key});done.add(c.key)}
 }
 for(let i=0;i<limit;i++){
  for(const g of [[due,focus,due,fresh][i%4],due,focus,fresh]){take(g);if(selected.length>i)break}
  if(selected.length===i)break
 }
 return selected
}
function lpTask(){
 const s=lpLoad()
 if(!s.minutes||!window.__SERVER)return null
 const cards=lpPlan(s,hjToday(),lpNeeds())
 return cards.length?{id:'lp',ic:'tac',action:'lp',cards,target:cards.length,min:cards.length,solved:0}:null
}
function lpLaunch(t){
 const c=t.cards[t.solved]
 if(!c)return goTab('train')
 const [id,fen,moves,rating]=LP_DECK[c.id][c.i]
 TC.state='idle';TC.mt=null;TC.p=null
 soPlay({id,fen,moves,rating,lp:c,review:1,themes_de:[T(LP_SKILLS[c.id-1].label)]})
}
function lpRecord(p,grade){
 const s=lpLoad(),id=p.lp.id,day=hjToday(),time=Date.now(),old=s.cards[p.id]
 const rec=s.skills[id]||={start:time,attempts:[]}
 if(!old){
  rec.attempts.push({day,time,ok:grade===3})
  rec.attempts=rec.attempts.slice(-5)
  if(id>6)rec.rating=lpRating(rec.rating,p.rating,[0,0,.5,1][grade])
 }
 s.cards[p.id]={id,...lpSchedule(old,grade,day)}
 lpStore(s)
 tdEvent('lp',{key:p.id,grade})
}
function lpOptions(){
 const s=lpLoad()
 return '<details class="openingMore"><summary>'+esc(T('lp.deck'))+'</summary>'+[0,5,10,20].map(n=>'<button type="button" class="btn sm" data-lpmin="'+n+'" aria-pressed="'+(s.minutes===n)+'">'+(n?n+' min':esc(trRaw('Aus')))+'</button>').join(' ')+'<p>'+esc(T('learn.unrated'))+'</p></details>'
}
function lpOptionsBind(el){
 el.querySelectorAll('[data-lpmin]').forEach(b=>b.onclick=()=>{
  const s=lpLoad();s.minutes=Number(b.dataset.lpmin);lpStore(s)
  const {P}=tdPlan(),task=lpTask()
  P.tasks=P.tasks.filter(t=>t.action!=='lp')
  if(task)P.tasks.splice(P.tasks.filter(t=>t.done||t.solved).length,0,task)
  ls.set('ot-today',JSON.stringify(P));tdRender()
 })
}
