/* ================= Heute: alles, was heute möglich ist =================
   Dein Training · Wartet auf dich · Nur für kurze Zeit · Deine Reise. Leere Gruppen entfallen.
   Eine Zeile startet etwas (go) oder klappt an Ort und Stelle auf (body). Höchstens eine Zeile ist offen.
   Kein Eintrag öffnet ein Fenster. Hierher gehören Tagesrätsel, Wochenziel, Tagesziel und Rätsel von Freunden. */
const TDL={open:null,run:false,items:new Map()}
// Aus „Heute“ gestartet: Der Rückweg am Brett führt wieder hierher (trainingBar).
function tdRun(go){TDL.run=true;go()}
function tdItem(x){
 const fold=!!x.body,open=fold&&TDL.open===x.id,state=` aria-expanded="${open}" aria-controls="td-${x.id}"`
 return `<li class="tdItem${x.done?' done':''}"><div class="tdLine"><button type="button" class="tdrow" data-td="${esc(x.id)}"${fold&&!x.go?state:''}>
 <span class="tdic${x.face?' tdFace':''}"${x.face||''}>${x.done?icon('check'):x.face?'':icon(x.ic)}</span>
 <span class="tdtx"><b>${esc(x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</span>${x.r?`<span class="tdmin${x.hot?' hot':''}">${esc(x.r)}</span>`:''}${fold&&!x.go?icon('chevron','tdDown'):tdIc('go')}</button>
 ${fold&&x.go?`<button type="button" class="btn tdMore" data-tdmore="${esc(x.id)}"${state} aria-label="${esc(x.more)}" title="${esc(x.more)}">${icon('trophy')}</button>`:''}</div>
 ${fold?`<div class="tdFold" id="td-${esc(x.id)}"${open?'':' hidden'}>${x.body}</div>`:''}</li>`
}
function tdGroup(id,title,items){
 return items.length?`<section class="tdGroup" id="${id}" aria-labelledby="${id}H"><h3 id="${id}H">${esc(title)}</h3><ul class="tdList">${items.map(tdItem).join('')}</ul></section>`:''
}

/* ---------- Wartet auf dich: Menschen und angefangene Partien ---------- */
function tdWaiting(tasks){
 const out=[],R=spLoad(),c=R&&spOpp(R.c),stage=stgCur()
 if(spOk(c)&&!tasks.some(t=>t.action==='resume'&&!t.done))
  out.push({id:'game',face:hjAv(c.id),t:T('today.game',{n:c.n}),s:T('mt.card.move',{n:Math.floor(R.m.length/2)+1}),r:T('today.resume'),hot:true,go:()=>{goTab('spielen');spResume()}})
 if(stage>=6){
  const all=(Array.isArray(MT.list)?MT.list:[]).filter(d=>d.status==='active'&&d.myTurn||d.status==='open'&&d.canJoin)
  for(const d of all.slice(0,3))
   out.push({id:'match-'+d.id,ic:'user',t:T(d.status==='open'?'today.invite':'today.moved',{n:d.oppName||T('mt.open.short')}),s:T('mt.card.move',{n:Math.floor(d.uci.length/2)+1}),r:d.status==='open'?T('rv.yes'):T('mt.yourturn'),hot:true,
    go:()=>{goTab('spielen');mtOpen(d.id)}})
  if(all.length>3)out.push({id:'matches',ic:'swords',t:T('today.games',{n:all.length-3}),go:()=>{goTab('spielen');$('sotabs').querySelector('[data-t="friends"]').click()}})
  const I=SO.inbox,open=(I?.in||[]).filter(x=>x.res==null).length,wait=(I?.sent||[]).some(x=>Object.keys(x.res||{}).length<(x.toNames||[]).length)
  if(I&&(open||wait||TDL.open==='inbox'))out.push({id:'inbox',ic:'mail',t:T('today.puzzles'),s:open?'':T('today.sent'),r:open?T('today.open',{n:open}):'',hot:true,body:soInboxHTML(),bind:soInboxBind})
 }
 const id=rvDue().find(k=>rvAsks(k)&&spOk(spOpp(k)))
 if(id)out.push({id:'rival',face:hjAv(id),t:T('rv.back',{n:spOpp(id).n}),s:T('rv.tag'),body:rvHTML(id),bind:el=>rvBind(el,yes=>{TDL.open=null;if(yes)rvReady(id);else tdListPaint()})})
 return out
}

/* ---------- Nur für kurze Zeit: läuft heute, diese Woche oder in wenigen Tagen ab ---------- */
const tdLeft=n=>n<=1?T('today.last'):T('today.left',{n})
function tdBrief(tasks){
 const out=[],stage=stgCur(),D=SO.daily
 if(stage>=6&&D?.p){
  const me=D.me,board=D.board||[]
  out.push({id:'daily',ic:'puzzle',done:!!me?.ok,t:stT(['Tagesrätsel','Daily puzzle']),s:me?me.ok?T('today.solved',{t:soFmt(me.ms)})+(me.help?' · '+T('today.help'):''):T('today.failed'):T('today.same'),r:me?'':'≈ '+D.p.rating,
   go:me?soReview:soDaily,more:T('today.board'),body:board.length?soBoardHTML(board):''})
 }
 for(const c of hjSideOpen().filter(c=>c.nar&&!narHave(c)))if(!tasks.some(t=>t.nar===c.id&&!t.done))
  out.push({id:'nar-'+c.id,face:hjAv('gustav'),t:HL(c,'t'),s:stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar']),r:tdLeft(narLeft(c)),go:()=>{HJ.open=c.id;goTab('held')}})
 if(stage>=2){
  const e=epTasks()[0]
  out.push({id:'episode',face:hjAv(e.who),done:e.done,t:e.t,s:e.teaser,r:e.done?'':T('today.of',{n:Math.min(e.solved,2),m:2}),go:()=>{goTab('held');epRead(e)}})
 }
 const M=stage>=4&&wmEnsure()
 if(M)out.push({id:'week',ic:'shield',done:M.done,t:T('today.week'),s:wmL(M.type,1).replace('{n}',M.target),r:T('today.of',{n:M.p,m:M.target}),body:wmMisHTML(M)})
 return out
}

/* ---------- Serie: klappt unter der Begrüßung auf ---------- */
function tdStreakHTML(days,today){
 const day=HJ.s.day||{},n=day.d===hjToday()?day.n:0,stage=stgCur()
 let best=0,run=0
 for(let d=today-364;d<=today;d++){run=days[d]?run+1:0;best=Math.max(best,run)}
 const row=(ic,t,v)=>`<div><dt>${icon(ic)}<span>${esc(t)}</span></dt><dd>${esc(v)}</dd></div>`,list=x=>T('today.days',{n:x})
 return `<dl>${row('target',HJT('goal'),T('today.of',{n:Math.min(n,HJ_GOAL),m:HJ_GOAL}))}${row('trophy',stT(['Beste Serie','Best streak']),list(best))}${row('flame',stT(['Tagesziel-Serie','Daily goal streak']),list(hjStreak()))}${stage>=6?row('puzzle',stT(['Tagesrätsel-Serie','Daily puzzle streak']),list(SO.daily?.streak||0)):''}${stage>=4?row('shield',stT(['Missionen in Folge','Missions in a row']),String(wmWeekStreak())):''}</dl><p>${esc(T('profile.goalHint',{g:HJ_GOAL}))}</p>`
}
function tdStreakBind(){
 const b=$('tdStreak')
 if(b)b.onclick=()=>{const box=$('tdStreakBox'),open=box.hidden,day=trainingDay(Date.now());if(open)box.innerHTML=tdStreakHTML(trainingHistory(day),day);box.hidden=!open;b.setAttribute('aria-expanded',String(open))}
}

/* ---------- Neu für dich: Freischaltungen ohne Fenster (39-held-stufen.js) ---------- */
function tdNewsHTML(){
 const i=HJ.s.stgQ?.[0],st=STG[i]
 return st?`<section class="tdNews" aria-labelledby="tdNewsH"><span class="tdic tdFace"${hjAv(st.m)}></span><div><h3 id="tdNewsH">${esc(stT(['Neu für dich','New for you']))}</h3><p>${esc(stT(st.t))}</p>
 <div class="cobtns"><button type="button" class="btn" id="stggo">${esc(stT(['Zeig’s mir','Show me']))}</button><button type="button" class="btn" id="stglater">${esc(stT(['Später','Later']))}</button></div>
 ${i===1?`<button type="button" class="pvlink" id="stgall">${esc(stT(['Ich kenne Schach schon – alles freischalten','I already know chess – unlock everything']))}</button>`:''}</div></section>`:''
}
function tdNewsBind(){
 const i=HJ.s.stgQ?.[0],st=STG[i]
 if(!st||!$('stggo'))return
 const done=()=>{HJ.s.stgQ=HJ.s.stgQ.filter(x=>x!==i);hjSave();tdListPaint()}
 $('stglater').onclick=()=>{done();($('stglater')||$('tdgo'))?.focus({preventScroll:true})}
 $('stggo').onclick=()=>{done();stgToastOff();try{st.go()}catch(e){stErr(e)}}
 if($('stgall'))$('stgall').onclick=()=>{stgAllSet(true);hjSave();stgApply();tdRender()}
}

/* Nur die Listen neu zeichnen. Training, Fokus und Scrollstand bleiben. */
function tdListPaint(){
 const wait=$('tdWait'),brief=$('tdShort')
 if(view!=='heute'||!wait||!brief)return
 const a=document.activeElement?.dataset||{},focus=a.td?`[data-td="${a.td}"]`:a.tdmore?`[data-tdmore="${a.tdmore}"]`:''
 const {tasks}=tdPlan(),W=tdWaiting(tasks),B=tdBrief(tasks)
 TDL.items=new Map([...W,...B].map(x=>[x.id,x]))
 if(!TDL.items.get(TDL.open)?.body)TDL.open=null
 $('tdNew').innerHTML=tdNewsHTML();tdNewsBind()
 wait.innerHTML=tdGroup('tdWaiting',T('today.waiting'),W)
 brief.innerHTML=tdGroup('tdBrief',T('today.brief'),B)
 const el=$('today'),toggle=id=>{TDL.open=TDL.open===id?null:id;tdListPaint()}
 el.querySelectorAll('[data-td]').forEach(b=>b.onclick=()=>{const x=TDL.items.get(b.dataset.td);if(x.go)tdRun(x.go);else toggle(x.id)})
 el.querySelectorAll('[data-tdmore]').forEach(b=>b.onclick=()=>toggle(b.dataset.tdmore))
 const x=TDL.items.get(TDL.open)
 if(x?.bind)x.bind($('td-'+x.id))
 if(focus)el.querySelector(focus)?.focus({preventScroll:true})
}
/* Freundespartien und Rätsel kommen nach. Ohne Server oder bei einem Fehler bleibt die Seite vollständig bedienbar. */
async function tdLoad(){
 const jobs=[soLoad()]
 if(mtOK()&&stgCur()>=6)jobs.push(api('/api/matches').then(l=>{if(Array.isArray(l))MT.list=l}).catch(stErr))
 await Promise.all(jobs)
 tdListPaint()
}
function tdShow(id){TDL.open=id;if(view!=='heute')goTab('heute');tdListPaint();const b=$('today').querySelector(`[data-td="${id}"]`);if(b){b.scrollIntoView({block:'center'});b.focus({preventScroll:true})}}
