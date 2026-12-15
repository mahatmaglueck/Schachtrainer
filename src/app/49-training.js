// Lokale Kalendertage als fortlaufende Nummern, auch beim Wechsel der Sommerzeit.
function trainingDay(t){
 const d=new Date(t)
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
function trainingCounts(today,...sources){
 const counts={}
 for(const source of sources)for(const [key,n] of Object.entries(source||{})){
  const day=Number(key)
  if(Number.isInteger(day)&&day>today-365&&day<=today&&Number.isInteger(n)&&n>0)
   counts[day]=Math.max(counts[day]||0,Math.min(n,4))
 }
 return counts
}
function trainingHistory(today){
 const retained={}
 for(const e of [...tdEvents().items,...(HJ.s.eloH||[])]){
  if(!e||!Number.isFinite(e.t)||e.t<(HJ.s.rst||0))continue
  if(e.kind && !(e.kind==='tac'||e.kind==='end'||(e.kind==='opening'&&e.passed)))continue
  const day=trainingDay(e.t)
  retained[day]=(retained[day]||0)+1
 }
 return trainingCounts(today,retained,HJ.s.trainDays)
}
// Vor dem Eintragen ins begrenzte Ereignisprotokoll sichern, damit nichts doppelt zählt.
function trainingRecord(){
 if(!HJ.s)return
 const today=trainingDay(Date.now()),days=trainingHistory(today)
 days[today]=Math.min(4,(days[today]||0)+1)
 HJ.s.trainDays=days
 hjSave()
}
function trainingStreak(days,today){
 let n=0,last=days[today]?today:today-1
 while(days[last-n])n++
 return n
}
function trainingHero(){
 const today=trainingDay(Date.now()),days=trainingHistory(today),n=trainingStreak(days,today)
 const date=i=>new Date(i*86400000)
 const format=opts=>new Intl.DateTimeFormat(LANG,{timeZone:'UTC',...opts})
 const month=format({month:'short'}),weekday=format({weekday:'short'}),full=format({dateStyle:'long'})
 const start=today-364,monday=start-(date(start).getUTCDay()+6)%7
 let weeks=''
 for(let i=monday;i<=today;i+=7){
  const first=date(i+6).getUTCDate()<=7&&date(i+6).getUTCMonth()===date(Math.min(i+6,today)).getUTCMonth()
  let cells=''
  for(let j=i;j<i+7;j++){
   const k=days[j]||0
   cells+=j<start||j>today?'<i></i>':`<i data-heat="${k}" ${j===today?'aria-current="date"':''} title="${esc(full.format(date(j))+' · '+k+(k===4?'+':''))}"></i>`
  }
  weeks+=`<div><small>${first?esc(month.format(date(i+6))):''}</small>${cells}</div>`
 }
 const summary=T('train.active',{n:Object.keys(days).length})
 return `<section class="trainingHero">
 <div class="trainingFire">${icon('flame')}<strong>${n===365?'365+':n}</strong>
 <b>${esc(n===1?stT(['Tag in Folge','day in a row']):stT(['Tage in Folge','days in a row']))}</b>
 <span>${esc(T(days[today]?'train.done':'train.prompt'))}</span></div>
 <div class="trainingYear"><b>${esc(summary)}</b>
 <div class="trainingChart"><div aria-hidden="true"><small></small>${Array.from({length:7},(_,i)=>`<small>${i%2?'':esc(weekday.format(date(monday+i)))}</small>`).join('')}</div>
 <div class="trainingScroll" tabindex="0" role="region" aria-label="${esc(summary)}">${weeks}</div></div>
 <div class="trainingKey"><span>0</span>${[0,1,2,3,4].map(k=>`<i data-heat="${k}"></i>`).join('')}<span>4+</span></div></div></section>`
}
