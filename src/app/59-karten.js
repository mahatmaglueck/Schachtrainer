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
 return {s:+s.toFixed(6),d:+d.toFixed(6),day,next:studyAddDay(day,Math.max(1,Math.round(s)))}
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
 if(rec?.qualified)return true
 const a=rec?.attempts||[]
 return a.length===5&&a.filter(x=>x.ok).length>=4&&new Set(a.map(x=>x.day)).size>=3&&a.at(-1).time-a[0].time>=172800000
}
// Der Zugang bleibt, auch wenn zuletzt eine Auffrischung nötig wurde.
function lpRefresh(r){
 const a=r?.recent||[]
 return a.length>=2&&a.slice(-3).filter(x=>!x).length>=2
}
function lpStatus(r){
 if(lpRefresh(r))return 'lp.refresh'
 if(lpReady(r))return 'lp.solid'
 return r?.placed?'lp.provisional':'lp.practice'
}
function lpActive(id,row){
 return ![1,2,3,4,5,6,15,39,45].includes(id)||!!row[4]
}
function lpPause(s){
 const days=Object.values(s.cards).map(x=>x.day).filter(Boolean).sort()
 return days.length?Math.floor((Date.parse(hjToday())-Date.parse(days.at(-1)))/86400000):0
}
function lpAvailable(s,id){
 return LP_SKILLS[id-1].requires.every(k=>{
  const n=1+LP_SKILLS.findIndex(x=>x.id===k)
  return lpReady(s.skills[n])||s.skills[n]?.placed||s.skills[n]?.reviewed
 })
}
function lpPlan(s,today,needs){
 const available=Object.keys(LP_DECK).map(Number).filter(id=>lpAvailable(s,id))
 // Zuweisungen enthalten nur lokale Karten-IDs, keine Namen oder fremden Spielstände.
 const priority=new Map()
 for(const a of s.assignments||[]){
  if(!/^(assigned|tournament):[^:]{1,128}$/.test(a.source)||a.until<today||a.from>today)continue
  if(!priority.has(a.source)||a.loss>priority.get(a.source).loss)priority.set(a.source,a)
 }
 const assigned=[],due=[],focus=[],fresh=[],done=new Set(),counts={}
 const blocked=new Set(s.blocked||[])
 for(const x of Object.values(s.cards))if(x.first===today)counts[x.id]=(counts[x.id]||0)+1
 for(const id of available){
  const skill=s.skills[id],history=skill?.recent||skill?.attempts?.map(x=>x.ok)||[]
  const rate=history.length?history.filter(Boolean).length/history.length:.7
  const rating=(skill?.rating?.r||1100)+(rate<.6?-180:rate>.85?80:0)-(s.cause==='rush'?120:0)
  for(const [i,[key,,,level]] of LP_DECK[id].entries()){
   if(blocked.has(key)&&!s.cards[key])continue
   const old=s.cards[key],card={id,i,key,diff:Math.abs(rating-level),next:old?.next}
   if(old?.day===today||old&&old.id!==id)continue
   if(old){if(old.next<=today)due.push(card);continue}
   if(!lpActive(id,LP_DECK[id][i])||(counts[id]||0)>=3)continue
   const item=[...priority.values()].find(x=>x.skill===LP_SKILLS[id-1].id&&(!x.key||x.key===key))
   if(item){assigned.push({...card,source:item.source});priority.delete(item.source)}
   else if(lpRefresh(skill)||needs.some(x=>x.id===id)||({miss:[8,13],calc:[14,43],rule:[10,11,12],rush:[7,8,9]})[s.cause]?.includes(id))focus.push(card)
   else if(!lpReady(skill))fresh.push(card)
  }
 }
 due.sort((a,b)=>a.next.localeCompare(b.next))
 if(s.returning&&due.length)due.sort((a,b)=>a.diff-b.diff)
 for(const group of [focus,fresh])group.sort((a,b)=>LP_SKILLS[a.id-1].stage-LP_SKILLS[b.id-1].stage||a.diff-b.diff)
 const selected=[],limit=Math.min(60,Math.max(1,Math.round(s.minutes*60/(s.seconds||60))))
 const take=group=>{
  const eligible=c=>!done.has(c.key)&&(c.next||(counts[c.id]||0)<3)
  const c=group.find(x=>eligible(x)&&x.id!==selected.at(-1)?.id)||group.find(eligible)
  if(c&&!c.next)counts[c.id]=(counts[c.id]||0)+1
  if(c){selected.push({id:c.id,i:c.i,key:c.key,source:c.source});done.add(c.key)}
 }
 for(let i=0;i<limit;i++){
  for(const g of [[due,focus,due,assigned.length?assigned:fresh][i%4],due,assigned,focus,fresh]){take(g);if(selected.length>i)break}
  if(selected.length===i)break
 }
 return selected
}
function lpCause(){
 try{
  const cause=JSON.parse(ls.get('ot-lp-cause','null'))
  if(cause&&Date.now()-cause.at<7*86400000&&['rush','miss','calc','rule'].includes(cause.k))return cause.k
 }catch(e){stErr(e)}
 return ''
}
function lpTask(){
 const s=lpLoad()
 if(s.probe?.active)return lpProbeTask(s.probe)
 if(!s.minutes)return null
 const cause=lpCause()
 s.cause=cause
 s.blocked=tdEvents().items.filter(e=>e.kind==='tac'&&e.puzzle).map(e=>e.puzzle)
 s.returning=lpPause(s)>=14
 // Bei längeren Einheiten Zeit für die praktische Anwendung freihalten.
 const reserve=s.minutes>=10?Math.floor(s.minutes*.4):0
 const cards=lpPlan({...s,minutes:s.minutes-reserve},hjToday(),lpNeeds())
 const own=chainCur(),step=own&&chainNext(own)
 if(['orig','cmp','rep','again'].includes(step)){
  cards.unshift({own:HJ.s.chain.cur,step,key:'own:'+own.game+':'+step})
  if(cards.length>Math.min(60,Math.max(1,Math.round((s.minutes-reserve)*60/(s.seconds||60)))))cards.pop()
 }
 return cards.length?{id:'lp',ic:'tac',action:'lp',cards,target:cards.length,min:Math.min(s.minutes,Math.ceil(cards.length*(s.seconds||60)/60)),solved:0}:null
}
function lpLaunch(t){
 const c=t.cards[t.solved]
 if(!c)return goTab('train')
 if(c.own){
  if(HJ.s.chain?.cur===c.own&&chainCur()&&chainNext(chainCur())===c.step){
   chainRun(c.step)
   if(STUDY?.chain)STUDY.chain.lp=c.key
  }else{tdEvent('lp',{key:c.key});goTab('train')}
  return
 }
 const row=LP_DECK[c.id]?.find(r=>r[0]===c.key)
 if(!row)return goTab('train')
 const [id,fen,moves,rating,kind,answers]=row
 const state=lpLoad(),rec=state.skills[c.id]
 const scaffold=!c.probe&&lpRefresh(rec)&&!rec.scaffold&&(!state.cards[id]||state.cards[id].day!==hjToday())
 const directed=scaffold||c.id<=6&&!kind
 const cause=lpCause()
 TC.state='idle';TC.mt=null;TC.p=null
 soPlay({id,fen,moves,rating,lp:{...c,directed,kind,answers,scaffold,cause,number:t.solved+1,total:t.target},review:1,themes_de:[T(LP_SKILLS[c.id-1].label)]})
}
function lpRecord(p,grade,outcome){
 if(p.lp.rule!=null)return outcome
 // Eine Vorführung beendet keinen Planpunkt. Eine spätere eigene Lösung bleibt unterstützt.
 const s=lpLoad(),id=p.lp.id,day=hjToday(),time=Date.now(),old=s.cards[p.id]
 if(p.lp.free&&old&&old.id!==id)return outcome
 const elapsed=(time-TC.t0)/1000
 if(!p.lp.free&&!p.lp.probe&&elapsed>=3&&elapsed<=300)s.seconds=.8*(s.seconds||60)+.2*Math.min(180,Math.max(20,elapsed))
 const rec=s.skills[id]||={attempts:[]}
 const shown=outcome==='shown',replay=old?.shown===day
 if(p.lp.directed||replay){grade=1;if(!shown)outcome='help'}
 if(!p.lp.probe&&old?.day!==day){
  rec.recent=[...(rec.recent||[]),grade===3].slice(-5)
  rec.scaffold=!!p.lp.scaffold
 }
 if(p.lp.probe){
  rec.probe=true
  if(!shown){
   rec.placed=rec.placed||grade===3&&!old
   if(s.probe?.cards[s.probe.solved]?.key===p.id){
    s.probe.solved++
    if(s.probe.solved>=s.probe.cards.length){s.probe.active=false;s.probe.finished=day}
   }
  }
 }else{
  rec.start||=time
  rec.last=outcome
  // Bei älteren, ausgeschöpften Kartenbeständen nur den Zugang öffnen.
  // Wiederholungen sind kein Nachweis für neue Stellungen.
  if(old&&!p.lp.directed&&!rec.reviewed&&!lpReady(rec)&&LP_DECK[id].every(row=>!lpActive(id,row)||s.cards[row[0]])){
   if(grade!==3)rec.reviews=[]
   else if(!rec.reviews?.some(x=>x.day===day||x.key===p.id)){
    ;(rec.reviews||=[]).push({day,key:p.id})
    if(rec.reviews.length>=3)rec.reviewed=day
   }
  }
  if(!old&&!p.lp.directed){
   // Maximal zwei Belege je Kalendertag. Der erste Versuch bleibt erhalten.
   if(rec.attempts.filter(x=>x.day===day).length<2){
    rec.attempts.push({day,time,ok:grade===3})
    rec.attempts=rec.attempts.slice(-5)
    if(lpReady(rec))rec.qualified||=day
   }
   if(id>6&&id!==10&&!p.lp.kind&&!p.id.startsWith('drill-'))rec.rating=lpRating(rec.rating,p.rating,[0,0,.5,1][grade])
  }
 }
 const schedule=old?.day===day?old:lpSchedule(old,grade,day)
 s.cards[p.id]={...schedule,id,first:old?.first||old?.day||day,...(shown?{shown:day}:{})}
 if(!shown&&!p.lp.probe&&(!p.lp.free||old?.day!==day||replay)){
  if(s.summary?.day!==day)s.summary={day,n:0,ok:0}
  s.summary.n++;if(grade===3)s.summary.ok++
 }
 lpStore(s)
 if(p.lp.free){if(!shown&&s.summary?.n===1)trainingRecord();return outcome}
 if(!shown){
  tdEvent('lp',{key:p.id,grade,outcome})
  if(tdEvents().items.filter(e=>e.kind==='lp'&&hjDayOf(e.t)===day).length===1)trainingRecord()
 }
 return outcome
}
function lpProbeTask(probe){
 return {id:'lp',ic:'tac',action:'lp',cards:probe.cards,target:probe.cards.length,min:probe.cards.length,solved:probe.solved,probe:true}
}
// Dieselbe Auswahl für Heute und Training. Aufgaben außerhalb der Zeit bleiben im gespeicherten Plan.
function lpBudget(tasks){
 const s=lpLoad(),probe=tasks.find(t=>t.probe)
 if(probe)return [probe]
 if(!s.minutes)return tasks
 let left=s.minutes
 const result=[]
 for(const t of tasks.slice().sort((a,b)=>Number(b.action==='lp')-Number(a.action==='lp'))){
  const min=t.min
  if(!(min>0)||min>left)continue
  result.push(t);left-=min
 }
 return result.length?result:tasks.filter(t=>t.done)
}
function lpFree(id){
 const s=lpLoad(),day=hjToday()
 const excluded=new Set([...(s.probe?.finished?[]:s.probe?.cards||[]),...(tdPlan().P.tasks.find(t=>t.action==='lp')?.cards||[])].map(c=>c.key))
 const pool=LP_DECK[id].filter(r=>lpActive(id,r)&&!excluded.has(r[0]))
 const rows=pool.filter(r=>!s.cards[r[0]]||s.cards[r[0]].id===id)
 // Ein bereits in einem anderen Thema belegtes Motiv nur frei wiederholen.
 if(!rows.length)rows.push(...pool)
 const priority=r=>s.cards[r[0]]?.day===day?3:s.cards[r[0]]?.next<=day?0:s.cards[r[0]]?2:1
 rows.sort((a,b)=>priority(a)-priority(b)||a[3]-b[3])
 const cards=rows.slice(0,3).map(r=>({id,key:r[0],free:true}))
 if(!cards.length){
  const task=tdPlan().tasks.find(t=>t.action==='lp'&&!t.done)
  return task?trainingLaunch(task):goTab('train')
 }
 lpFreeRound={cards,target:cards.length,solved:0}
 trainingLaunch({action:'lp',go:()=>lpLaunch(lpFreeRound)})
}
let lpFreeRound=null
function lpIntroduction(id){
 const rule=({7:1,8:2,9:11,10:7,13:1,14:12,15:8,19:15,21:15,22:9,23:21,24:10,30:17,32:20,38:15,39:3,40:20,43:11,45:2,46:18,48:18})[id]
 return rule==null?'':T('lp.rule'+rule)+' · '+T('lp.limit'+rule)
}
function lpOptions(){
 const s=lpLoad(),probe=s.probe
 const active=probe?.active
 const status=probe&&!probe.finished?' · '+probe.solved+'/'+probe.cards.length:''
 const title=probe&&!probe.finished?T('lp.resume'):T('prof.begin')
 const label=active?T('lp.probe')+status:s.minutes?s.minutes+' min':trRaw('Aus')
 const pick=Object.keys(s.skills).find(k=>lpRefresh(s.skills[k]))||Object.keys(LP_DECK).find(k=>lpAvailable(s,+k)&&!lpReady(s.skills[k])&&!s.skills[k]?.placed)||1
 const choices=LP_SKILLS.map((x,i)=>'<option value="'+(i+1)+'"'+(+pick===i+1?' selected':'')+'>'+esc(T(x.label))+'</option>').join('')
 const recap=s.summary?.day===hjToday()?T('lp.round',{a:s.summary.ok,b:s.summary.n,c:s.summary.n-s.summary.ok}):''
 return '<section class="lpHome" aria-labelledby="lpTitle"><h4 id="lpTitle">'+esc(T('lp.deck'))+'</h4>'+
 (lpPause(s)>=14?'<p>'+esc(T('lp.return'))+'</p>':'')+
 (recap?'<p role="status">'+esc(recap)+'</p>':'')+
 '<div class="lpChoice"><select id="lpTopic" aria-label="'+esc(T('lp.pick'))+'">'+choices+'</select><button class="btn" type="button" id="lpStart">'+esc(T('lp.start'))+'</button></div>'+
 '<p class="hint" id="lpIntro" aria-live="polite">'+esc(lpIntroduction(+pick))+'</p>'+
 (probe&&!probe.finished||lpPlacement(s)?'<button type="button" class="btn" id="lpProbe" data-lpmin="12">'+esc(title+status+(status?'':' · 12'))+'</button>':'')+
 '<details class="openingMore lpBudget"><summary>'+esc(T('lp.time')+' · '+label)+'</summary><div class="lpTimes">'+[0,5,10,20].map(n=>'<button type="button" class="btn" data-lpmin="'+n+'" aria-pressed="'+(!active&&s.minutes===n)+'">'+(n?n+' min':esc(trRaw('Aus')))+'</button>').join('')+'</div>'+

  '<p class="hint">'+esc(T('lp.info'))+'</p></details>'+
  '<details data-lprules><summary>'+esc(T('lp.rules'))+'</summary><div aria-live="polite"></div></details>'+
  '<details data-lppace><summary>'+esc(T('lp.rush'))+'</summary><div class="lpTimes">'+[9,21,13,20].map(id=>'<button type="button" class="btn" data-speed="'+id+'">'+esc(T(LP_SKILLS[id-1].label))+' · '+(id===9?10:30)+' s</button>').join('')+'</div></details></section>'
}
function lpOptionsBind(el){
 const start=el.querySelector('#lpStart')
 if(start){
  const topic=el.querySelector('#lpTopic')
  topic.onchange=()=>{el.querySelector('#lpIntro').textContent=lpIntroduction(+topic.value)}
  start.onclick=()=>lpFree(+topic.value)
 }
 el.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>lpExample(11,Number(b.dataset.speed)))
 const rules=el.querySelector('[data-lprules]')
 if(rules)rules.ontoggle=()=>{if(rules.open)lpRule(rules.querySelector('div'))}
 el.querySelectorAll('[data-lpmin]').forEach(b=>b.onclick=()=>{
  const {P}=tdPlan(),s=lpLoad(),n=Number(b.dataset.lpmin)
  const prev=P.tasks.find(t=>t.action==='lp')
  if(!s.probe&&prev?.cards[0]?.probe)s.probe={cards:prev.cards,solved:prev.solved,finished:prev.done?hjToday():null}
  if(n===12){
   if(!s.probe||s.probe.finished){
    const t=lpPlacement(s)
    if(!t)return
    s.probe={cards:t.cards,solved:0}
   }
   s.probe.active=true
  }else{
   if(s.probe)s.probe.active=false
   s.minutes=n
  }
  lpStore(s)
  P.tasks=P.tasks.filter(t=>t.action!=='lp')
  if(prev&&!prev.cards[0]?.probe)P.lpSaved=prev
  let task=lpTask()
  if(n!==12&&n&&P.lpSaved){
   const old=P.lpSaved,prefix=old.cards.slice(0,old.solved)
   const queue=(task?.cards||[]).filter(c=>!prefix.some(x=>x.key===c.key)).slice(0,Math.max(0,Math.round(n*60/(s.seconds||60))-prefix.length))
   if(prefix.length||queue.length)task={...old,cards:prefix.concat(queue),target:prefix.length+queue.length,done:!queue.length,min:Math.min(n,Math.ceil((prefix.length+queue.length)*(s.seconds||60)/60))}
  }
  if(task)P.tasks.unshift(task)
  if(!n){
   for(const t of tdCands())if(P.tasks.length<3&&!P.tasks.some(x=>x.id===t.id))P.tasks.push(t)
  }
  ls.set('ot-today',JSON.stringify(P));tdRender()
  const box=el.querySelector('.lpBudget')
  if(n===12){
   const more=el.querySelector('.trAlternative')
   if(more)more.open=true
   $('trainingStart')?.focus()
   return
  }
  if(box){box.open=true;(box.querySelector('[data-lpmin="'+n+'"]')||box.querySelector('summary')).focus({preventScroll:true})}
 })
}
function lpPlacement(s){
 const cards=[],seen=new Set([...Object.keys(s.cards),...tdEvents().items.map(e=>e.puzzle)])
 for(const id of [1,2,3,4,5,6,7,8,9,12,16,20]){
  const i=LP_DECK[id].findIndex(x=>lpActive(id,x)&&!seen.has(x[0]))
  if(i<0)return null
  const key=LP_DECK[id][i][0]
  seen.add(key);cards.push({id,i,key,probe:true})
 }
 return {id:'lp',ic:'tac',action:'lp',cards,target:12,min:12,solved:0}
}
/* Regelwissen bleibt getrennt vom selbständigen Finden eines Zuges. */
function lpRule(box){
 const s=lpLoad(),today=hjToday(),log=s.rules||{}
 const order=Array.from({length:22},(_,i)=>i).filter(i=>!log[i]||log[i].next<=today)
 order.sort((a,b)=>(log[a]?.next||'z').localeCompare(log[b]?.next||'z'))
 box.replaceChildren()
 const i=order[0]
 if(i==null){box.textContent=T('train.done');return}
 const q=document.createElement('p');q.textContent=T('lp.rule'+i)+' · '+T('lp.exception');box.append(q)
 const options=[i,(i+5)%22,(i+13)%22]
 for(let j=2;j>0;j--){
  const k=Math.floor(Math.random()*(j+1))
  ;[options[j],options[k]]=[options[k],options[j]]
 }
 for(const n of options){
  const b=document.createElement('button')
  b.type='button';b.className='btn sm';b.textContent=T('lp.limit'+n)
  b.onclick=()=>{
   const state=lpLoad(),rules=state.rules||={}
   rules[i]=lpSchedule(rules[i],i===n?3:1,today)
   lpStore(state)
   q.textContent=(i===n?'✓ ':'✗ ')+T('lp.rule'+i)+' · '+T('lp.limit'+i)
   box.replaceChildren(q)
   const next=document.createElement('button')
   next.type='button';next.className='btn sm';next.textContent=T('train.next');next.onclick=()=>lpRule(box)
   const play=document.createElement('button')
   play.type='button';play.className='btn sm';play.textContent=T('audit.practice')
   play.onclick=()=>lpExample(i)
   box.append(play,next);play.focus()
  }
  const p=document.createElement('p');p.append(b);box.append(p)
 }
}

// Unbewertete Brettbeispiele. Eröffnungszüge sind Aufträge mit Zielfeld,
// keine Behauptung, dass es nur einen guten Entwicklungszug gibt.
function lpExample(i,pace=false){
 const examples=[
  'd4 d5 Nf3','e4 e5 Nf3 Nc6','e4 e5 Qh5 a6 Qxe5+','d4 d5 c4','e4 e5 Nf3 Nc6 Bc4',
  'e4 e5 Nf3 Nc6 Nc3','e4 d5 exd5 Qxd5 Nc3 Qa5','e4 e5 Nf3 Nc6 Bc4 Bc5 O-O',
  'e4 c5 Nf3',['7k/7p/8/8/8/8/P7/4K3 b - - 0 1','h7h6 e1e2'],
  ['7k/p7/6K1/8/8/8/8/4R3 b - - 0 1','a7a6 e1e8'],
  'e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#','e4 d5 exd5 Qxd5','e4 e5 Nf3','e4 c5 Nc3',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O d6 Nc3',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O d6 d3 Nf6 Nc3 O-O Be3 Bb6 Qd2',
  ['7k/pp4pp/8/8/8/8/PP4PP/R5K1 b - - 0 1','h7h6 a1e1'],
  ['7k/pp4pp/4r3/8/8/8/PP4PP/3RR1K1 b - - 0 1','e6e5 e1e5'],
  'e4 e5 Nf3',['8/1P6/6k1/8/8/8/6K1/8 b - - 0 1','g6g5 b7b8q'],
  ['7k/8/8/1p6/8/8/5K2/8 b - - 0 1','b5b4 f2e2']
 ]
 const item=examples[i]
 let fen,moves
 if(pace){
  const pool=LP_DECK[pace]
  ;[,fen,moves]=pool[Math.floor(Math.random()*pool.length)]
 }else if(Array.isArray(item)) [fen,moves]=item
 else{
  const g=new Chess(),san=item.split(' ')
  for(const u of san.slice(0,-2))g.move(u)
  fen=g.fen()
  moves=san.slice(-2).map(u=>{const m=g.move(u);return m.from+m.to}).join(' ')
 }
 TC.state='idle';TC.mt=null;TC.p=null
 soPlay({id:'example-'+i,fen,moves,lp:{rule:i,id:pace||9,pace:pace===9?10:pace?30:0,directed:!pace&&![10,11].includes(i),number:1,total:1},review:1,themes_de:[T('lp.rule'+i)]})
}

// Der Entwicklungszug allein genügt im zweiten Kurs nicht. Beide vom
// Springer kontrollierten Zentrumsfelder müssen erkannt werden.
function lpCentre(to){
 const fields=['d4','e4','d5','e5']
 const right=fields.filter(t=>Math.abs((t.charCodeAt(0)-to.charCodeAt(0))*(t[1]-to[1]))===2)
 const choices=[['d4','e5'],['e4','d5'],['d4','e4'],['d5','e5']]
 const p=TC.p
 let answered=false
 TC.busy=true
 const box=hjModal('lpCentre',esc(T('skill.opening.plan')),
  '<p>'+esc(T('learn.tip.reach',{sq:to}))+'</p><div class="lpTimes">'+choices.map(pair=>'<button type="button" class="btn" data-pair="'+pair.join('')+'">'+pair.join(' · ')+'</button>').join('')+'</div><p role="status"></p>',()=>{
   if(TC.p!==p)return
   TC.busy=false
   if(!answered)TC.hinted=true
   tacDone(true)
  })
 for(const b of box.querySelectorAll('[data-pair]'))b.onclick=()=>{
  if(b.dataset.pair!==right.join('')){
   TC.help=true
   box.querySelector('[role=status]').textContent=T('skill.retry')+' · '+T('lp.rule3')
   return
  }
  answered=true;box.__close()
 }
}
