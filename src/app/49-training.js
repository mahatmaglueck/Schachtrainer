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
function trainingWeek(today,history){
 const weekday=new Intl.DateTimeFormat(LANG,{weekday:'short',timeZone:'UTC'})
 return Array.from({length:7},(_,i)=>{
  const day=today-6+i
  return `<span><small>${esc(weekday.format(new Date(day*86400000)))}</small><i>${history[day]?icon('check'):'–'}</i></span>`
 }).join('')
}
function trainingHero(compact=false){
 const today=trainingDay(Date.now()),days=trainingHistory(today),n=trainingStreak(days,today)
 const date=i=>new Date(i*86400000)
 const format=opts=>new Intl.DateTimeFormat(LANG,{timeZone:'UTC',...opts})
 const month=format({month:'short'}),weekday=format({weekday:'short'}),full=format({dateStyle:'long'})
 const start=today-364,monday=start-(date(start).getUTCDay()+6)%7
 let weeks='',record=0,run=0
 for(let j=start;j<=today;j++){run=days[j]?run+1:0;record=Math.max(record,run)}
 for(let i=monday;i<=today;i+=7){
  const first=i<=today-14&&date(i+6).getUTCDate()<=7&&date(i+6).getUTCMonth()===date(Math.min(i+6,today)).getUTCMonth()
  let cells=''
  for(let j=i;j<i+7;j++){
   const k=days[j]||0
   cells+=j<start||j>today?'<i></i>':`<i data-day="${j}" data-heat="${k}" ${j===today?'aria-current="date"':''} title="${esc(full.format(date(j))+' · '+k+(k===4?'+':''))}"></i>`
  }
  weeks+=`<div><small>${first?esc(month.format(date(i+6))):''}</small>${cells}</div>`
 }
 const summary=T('train.active',{n:Object.keys(days).length})
 return `<section class="trainingHero">
 <div class="trainingFire">${icon('flame')}<strong>${n===365?'365+':n}</strong>
 <b>${esc(n===1?stT(['Tag in Folge','day in a row']):stT(['Tage in Folge','days in a row']))}</b>
 <span>${esc(T('train.record'))} · ${record}</span></div>
 ${compact?`<div class="trWeek trMobile">${trainingWeek(today,days)}</div>`:''}
 <div class="trainingYear"><b>${esc(summary)}</b>
 <div class="trainingChart"><div aria-hidden="true"><small></small>${Array.from({length:7},(_,i)=>`<small>${i%2?'':esc(weekday.format(date(monday+i)))}</small>`).join('')}</div>
 <div class="trainingScroll" tabindex="0" role="region" aria-label="${esc(summary)}">${weeks}</div></div>
 <div class="trDates"><span class="trDayNav"><button type="button" class="btn" data-dd="-1" aria-label="${esc(stT(['Vorheriger Tag','Previous day']))}">${icon('chevron','trPrev')}</button><button type="button" class="trSelected"></button><button type="button" class="btn" data-dd="1" aria-label="${esc(stT(['Nächster Tag','Next day']))}">${icon('chevron','trNext')}</button></span><div class="trainingKey"><span>0</span>${[0,1,2,3,4].map(k=>`<i data-heat="${k}"></i>`).join('')}<span>4+</span></div></div></div></section>`
}

// Die Matrix dient auch als Datumsauswahl. Ein einziger Tabstopp für 365 Tage.
function trainingCalendar(el){
 const grid=el.querySelector('.trainingScroll'),details=el.querySelector('.trSelected')
 const cells=[...grid.querySelectorAll('[data-day]')]
 let index=cells.length-1
 function select(i,scroll){
  cells[index].classList.remove('trChosen')
  index=Math.max(0,Math.min(cells.length-1,i))
  const cell=cells[index]
  cell.classList.add('trChosen')
  details.textContent=cell.title.split(' · ')[0]+' · '+(+cell.dataset.heat?T('train.units')+' '+cell.dataset.heat+(+cell.dataset.heat===4?'+':''):T('train.rest'))
  grid.setAttribute('aria-label',cell.title)
  if(scroll)cell.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function open(){
  const cell=cells[index],day=+cell.dataset.day
  const activities=new Map()
  function add(t,key){
   if(t>=(HJ.s.rst||0)&&trainingDay(t)===day)activities.set(key,(activities.get(key)||0)+1)
  }
  for(const entry of tdEvents().items){
   if(entry.kind==='opening'&&entry.passed)add(entry.t,'sub.openings')
   if(entry.kind==='tac')add(entry.t,entry.own?'own.title':'sub.tactics')
   if(entry.kind==='end')add(entry.t,'sub.endgames')
  }
  for(const game of HJ.s.eloH||[])add(game.t,'tab.play')
  const rows=[...activities].map(([key,count])=>`<li>${esc(T(key))} · ${count}</li>`).join('')
  const status=+cell.dataset.heat?T('train.units')+' · '+cell.dataset.heat+(+cell.dataset.heat===4?'+':''):T('train.rest')
  const dlg=hjModal('trainingDetail',esc(cell.title.split(' · ')[0]),`<p>${esc(status)}</p>${rows?'<ul>'+rows+'</ul>':''}`)
  const close=dlg.querySelector('[data-x]'),hide=close.onclick
  close.onclick=()=>{hide();details.focus()}
  dlg.onkeydown=e=>{if(e.key==='Escape')close.click()}
  close.focus()
 }
 grid.onclick=e=>{
  const cell=e.target.closest('[data-day]')
  if(cell){select(cells.indexOf(cell));details.focus({preventScroll:true})}
 }
 grid.onkeydown=e=>{
  const step={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1,Home:-365,End:365}[e.key]
  if(step){e.preventDefault();select(index+step,true)}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}
 }
 details.onclick=open
 el.querySelectorAll('[data-dd]').forEach(b=>b.onclick=()=>select(index+ +b.dataset.dd,true))
 const align=()=>{
  const left=grid.getBoundingClientRect().left
  grid.querySelectorAll('small').forEach(label=>{label.style.visibility=label.getBoundingClientRect().left<left?'hidden':'visible'})
 }
 grid.onscroll=align
 grid.scrollLeft=grid.scrollWidth
 align()
 select(index)
}

function trainingOptions(){
 const mot=TV.sk?.W?.mot||{}
 const kind=['hang','mate','mated','other'].sort((a,b)=>(mot[b]||0)-(mot[a]||0))[0]
 return [
  // Gruppe: basics = Grundlagen, apply = Anwendung, prep = Vorbereitung. Lernprobe und eigene Fehler mit verschiedenen Icons.
  // 1.76.0 (06): Untertitel nennen das Lernziel; Zusatzangaben (Wertung, Fortschritt, Fehlerart) als zweite Zeile.
  ['study','swords',T('learn.title'),T('tile.goal.study'),()=>studyStart(studySet()),'basics',studySummary()],
  ['taktik','puzzle',T('sub.tactics'),T('tile.goal.tactics'),()=>{TC.own=null;TC.inject=null;TC.mt=null;tvGo('tac')},'basics'],
  ['endspiel','rook',T('sub.endgames'),T('tv.l.endhead'),()=>tvGo('end'),'basics'],
  ['own','target',T('own.title'),T('tile.goal.own'),()=>{TC.inject=null;TC.mt=null;tvGo('mist:'+kind)},'apply',mot[kind]?ownFilter(kind):''],
  ['game','chart',stT(['Partieanalyse','Game analysis']),T('tile.goal.game'),()=>tvGo('games'),'apply'],
  ['open','compass',T('open.tile'),T('tile.goal.open'),()=>studyStart('open'),'apply',T('open.sub')],
  ['auto','book',T('sub.openings'),T('train.repertoire'),()=>tvGo('open'),'prep'],
  ['gegner','search',stT(['Gegner vorbereiten','Prepare for opponent']),T('train.prepare'),()=>setView('gegner'),'prep']
 ]
}
function trainingLaunch(item){
 HJ.train=null
 hjBackHide()
 trainingPending=['opening','tac','end','study','lp'].includes(item.action)?tdMethod():null
 try{item.go()}finally{trainingPending=null}
 if(view!=='training')window.scrollTo({top:0,behavior:'instant'})
 if(!item.done&&item.id&&['opening','tac','end','lp'].includes(item.action)){
  trainingCurrent=item.id
  if(item.action!=='tac')$('trainingLabel').textContent=item.t
 }
}
let trainingCurrent=null,trainingPending=null
function trainingBar(v){
 trainingCurrent=null
 trainingCoach=trainingPending
 if(!trainingCoach&&HJ.train&&['auto','taktik','endspiel'].includes(v)){
  const step=hjStep(HJ.train)
  if(step?.m)trainingCoach=tdMethod()
 }
 const bar=$('trainingBar')
 bar.classList.toggle('hide',v!=='study'&&!LVIEWS.includes(v)&&!UVIEWS.includes(v))
 if($('tacHeading')){
  document.querySelector('.bwrap .otop').prepend($('otitle'))
  document.querySelector('.bwrap .zeval').append($('oprogtx'))
 }
 document.body.classList.toggle('tacticView',v==='taktik')
 bar.replaceChildren()
 if(bar.classList.contains('hide'))return
 bar.innerHTML=`<button type="button" class="btn" id="trainingBack">${esc(T('train.back'))}</button><span id="trainingLabel" role="status"></span>`
 if(v==='taktik'&&epRun){
  $('trainingBack').textContent=T('journey.special')
  $('trainingBack').onclick=epBack
  $('trainingLabel').textContent=epRun.t
 }else $('trainingBack').onclick=()=>goTab('train')
 if(v==='taktik'&&window.__NC){
  const back=$('trainingBack'),heading=document.createElement('div')
  back.title=back.textContent
  back.innerHTML=icon('chevron')+'<span class="vh">'+esc(back.title)+'</span>'
  heading.id='tacHeading'
  heading.append($('otitle'),$('oprogtx'))
  back.after(heading)
 }
}
function trainingResult(){
 if(!trainingCurrent)return
 const {tasks}=tdPlan(),current=tasks.find(t=>t.id===trainingCurrent)
 if(!current)return
 const label=$('trainingLabel')
 if(!current.done){label.textContent=current.action==='tac'?(current.s||''):current.t+(current.s?' · '+current.s:'');return}
 trainingCurrent=null
 const next=tasks.find(t=>!t.done)
 label.classList.add('trSuccess')
 if(fxLevel()==='voll')label.classList.add('trCelebrate')
 label.innerHTML=icon('check')+'<span>'+esc(T('train.progress',{n:tasks.filter(t=>t.done).length,m:tasks.length}))+'</span>'
 if(current.action==='tac'&&current.solved){
  const detail=document.createElement('span')
  detail.textContent=tdPracticeText(current);label.append(detail)
 }
 if(!next)return
 const button=document.createElement('button')
 button.className='btn'
 button.textContent=T('train.next')
 button.onclick=()=>trainingLaunch(next)
 $('trainingBar').append(button)
}

// Der Link bietet genau eine Stellung an. Erst die bewusste Auswahl öffnet das Brett.
let bellPractice=null
function bellPracticeItem(kind){
 const log=HJ.s.study||{}
 const skill=kind==='pause'?STUDY_GOALS.find(k=>log.review?.[k])||'take':kind
 if(!STUDY_GOALS.includes(skill))return null
 const level=kind==='pause'?0:Math.max(0,Number(log.sched?.[skill]?.lvl)||0)
 const id=studyPick(skill,level,log.side==='w'?'b':'w',log)
 return {position:id,skill,t:T(kind==='pause'?'mentor.warm':'skill.'+skill),
  s:exCo(coach().id).n+' · '+T(coach().id==='fridolin'?'mentor.formal':'mentor.pause')+' '+T('learn.unrated')}
}
function trainingRender(el,{tasks,co,first,mins,say,date,scene,av}){
 const repeats=[];studyExtras(repeats)
 const options=trainingOptions(),good=tasks.filter(t=>t.done).length
 const jump=`<p class="trJump">${first?`<button type="button" class="pvlink trMobile" id="trPlanToggle" aria-expanded="false" aria-controls="trPlanList trCue">${esc(T('train.plan'))} ${icon('chevron')}</button>`:''}<button type="button" class="pvlink" id="trJumpFree"><span class="tvDesktop">${esc(stT(['Direkt zum freien Training','Go to free practice']))}</span><span class="trMobile">${esc(T('train.free'))} ${icon('chevron')}</span></button></p>`
 const reason=first&&(first.practice?first.f:tdReason(first))
 const plan=tasks.length&&!first?`<section class="trainingTasks"><div class="trSteps"><details><summary class="trDone">${icon('check')} ${esc(T('train.plan'))} · ${esc(T('train.progress',{n:good,m:tasks.length}))}</summary><ol class="tdlist">${tdRows(tasks,0,null)}</ol></details>${jump}</div></section>`:tasks.length?`<section class="trainingTasks">
 <div class="tdph"><h3>${esc(T('train.plan'))}</h3><span>${esc(T('train.progress',{n:good,m:tasks.length}))}${mins?' · '+esc(T('today.duration',{m:mins})):''}</span></div>
 <div class="trPlan tdplan"><div class="trGoal">
 <div class="trMentor"><span class="trPortrait" aria-hidden="true" ${av} title="${esc(co.n)}"></span><div><b>${esc(T('train.goal'))}</b><span class="trAim">${esc(tdGoal(first))}</span><p id="trCue">${esc(say||'')}</p></div></div>
 </div>
 <div class="trSteps">
 <div class="trFirst" id="trainingFirst"><div class="tdrow" id="trainingNext" data-i="${tasks.indexOf(first)}" aria-current="step">
 <span class="tdtx"><span class="trNextLabel">${esc(T('train.next'))}${tdTaskMin(first)?` · <span class="tdmin trFirstMin">${esc(tdTaskMin(first))}</span>`:''}</span>
 <b>${esc(first.t)}</b>${first.s&&first.s!==first.t&&first.s!==say?`<small>${esc(first.s)}</small>`:''}</span></div></div>
 <button type="button" class="btn pri" id="trainingStart" aria-describedby="trainingNext">${esc(good||first.solved?T('train.continue'):stT(['Training beginnen','Start training']))}</button>
 ${reason&&!say.includes(reason)?`<details class="openingMore"><summary>${esc(T('path.reason'))}</summary>${esc(reason)}</details>`:''}
 ${jump}<ol class="tdlist" id="trPlanList">${tdRows(tasks,0,first)}</ol>
 </div></div></section>`:''
 const groups=['basics','apply','prep'].map(g=>`<div class="trGroup" data-group="${g}"><h4>${esc(T('train.g.'+g))}</h4><div class="trGrid">${options.filter(o=>o[5]===g).map(([id,ic,title,sub,,,meta])=>`<button type="button" id="free-${id}" class="trTile" title="${esc(sub)}">${icon(ic)}<span class="tdtx"><b>${esc(title)}</b><small>${esc(sub)}</small>${meta?`<small class="trMeta">${esc(meta)}</small>`:''}</span></button>`).join('')}</div></div>`).join('')
 const ext=tasks.length?'':jump
 el.innerHTML=`<div class="trHead"><h2 tabindex="-1">${esc(T('train.title'))}</h2><small>${esc(date)}</small></div>
 ${bellPractice?`<section class="tbox"><button type="button" id="bellPractice" class="trow sprow">${icon('puzzle')}<span class="tgh"><b>${esc(bellPractice.t)}</b><small>${esc(bellPractice.s)}</small></span></button></section>`:''}
 ${bellPractice&&first?`<details class="trAlternative"><summary>${esc(T('train.plan'))}</summary>${plan}</details>`:plan}${ext}
 ${repeats.length?`<section class="tdextras trRepeat"><h3>${esc(T('train.repeat'))}</h3><ul class="tdlist">${tdRows(repeats,tasks.length)}</ul></section>`:''}
 <section id="trainingFree"><h3 tabindex="-1" id="trainingFreeH">${esc(T('train.free'))}</h3><button type="button" class="trMobile pvlink" id="trExplain" aria-expanded="false">${esc(trRaw('Beschreibung'))} ${icon('chevron')}</button>${groups}</section>
 ${window.__SERVER?lpOptions():''}
 ${trainingHero(true)}`
 if(repeats.length)mobileDetails(el.querySelector('.trRepeat .tdlist'),'trRepeatChoices',el.querySelector('.trRepeat h3'))
 lpOptionsBind(el)
 trainingCalendar(el)
 stgApply()
 if($('bellPractice')){
  const alternative=el.querySelector('.trAlternative')
  const entry=$('bellPractice'),start=$('trainingStart')
  const sync=()=>{
   entry.classList.toggle('pri',!alternative?.open)
   start?.classList.toggle('pri',!!alternative?.open)
  }
  if(alternative)alternative.ontoggle=sync
  sync()
  $('bellPractice').onclick=()=>{
   const item=bellPractice
   if(!item||view!=='training')return
   bellPractice=null
   trainingLaunch({go:()=>studyStart('review',null,item.position,true)})
  }
 }
 const explain=$('trExplain')
 explain.onclick=()=>explain.setAttribute('aria-expanded',String(explain.getAttribute('aria-expanded')!=='true'))
 const toggle=$('trPlanToggle')
 if(toggle)toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))
 if(first)$('trainingStart').onclick=()=>trainingLaunch(first)
 if($('trJumpFree'))$('trJumpFree').onclick=()=>{const h=$('trainingFreeH');h.scrollIntoView({block:'start',behavior:REDUCED?'auto':'smooth'});h.focus({preventScroll:true})}
 for(const [id,,,,go] of options)$('free-'+id).onclick=()=>trainingLaunch({go})
 const entries=tasks.concat(repeats)
 el.querySelectorAll('button.tdrow[data-i]').forEach(b=>b.onclick=()=>trainingLaunch(entries[+b.dataset.i]))
 const free=el.querySelector('#trainingFree')
 vgTraining(free.querySelector('[data-group="apply"]'))
}
