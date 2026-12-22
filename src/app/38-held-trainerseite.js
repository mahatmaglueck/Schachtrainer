/* ================= Trainer-Seite: alles als kompakte Kacheln mit Popup ================= */
function tvPop(title,nodes,after,origin){let w=$('tvpw');if(!w){w=document.createElement('div');w.id='tvpw';w.className='cedw';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');document.body.appendChild(w)}
 w.innerHTML=`<div class="ced hjmod tvpop"><div class="ced-h"><b>${title}</b><button class="btn" data-x="1" aria-label="${esc(HJT('close'))}">${icon('x')}</button></div><div class="ced-b"></div></div>`;
 const body=w.querySelector('.ced-b'),back=[];nodes.filter(Boolean).forEach(n=>{const ph=document.createComment('tvpop');n.parentNode.insertBefore(ph,n);back.push([n,ph]);body.appendChild(n)});
 w.classList.remove('hide');document.body.classList.add('modal-on');
 const close=()=>{back.forEach(([n,ph])=>{try{ph.parentNode.insertBefore(n,ph);ph.remove()}catch(e){stErr(e)}});w.classList.add('hide');document.body.classList.remove('modal-on');w.onkeydown=null;origin?.focus()};
 if(origin)w.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
 w.querySelector('[data-x]').onclick=close;w.onclick=e=>{if(e.target===w)close()};body.addEventListener('click',e=>{if(e.target.closest('[data-tvgo],.cobtns .btn'))setTimeout(close,0)});if(after)after(body);return w}
function tvMini(id,ico,lbl,val,sub,extra){return`<button class="tvmt" id="${id}">${ico}<span class="tvmtx"><small>${lbl}</small><b>${val}</b>${extra||''}<small>${sub}</small></span></button>`}
/* „Aus deinen Partien“: beschreibende Beobachtung aus derselben Stichprobe wie der Tagesplan (gameSample/tacticFocus).
   Liest ot-today nur, erzeugt oder ändert den Plan nie. */
function devObs(){
 if(!TV.data)return{state:'loading'}
 const now=Date.now(),reset=HJ.s.rst||0,games=TV.data.games||[]
 const sample=ST_LEARNING.gameSample(games,now,reset)
 if(sample.length<3)return{state:'few',n:sample.length,other:games.length>sample.length}
 const range=tvRange(sample[sample.length-1].played_at*1000,sample[0].played_at*1000)
 let r=null;try{r=ST_LEARNING.tacticFocus(tdEvents().items,now,games,tvPuzzleRating(),reset)}catch(e){stErr(e)}
 if(!r||!r.motif)return{state:'none',range}
 return{state:'obs',r,range,plan:devPlan(r)}
}
function devPlan(r){let P=null;try{P=JSON.parse(ls.get('ot-today','null'))}catch(e){return'none'}
 if(!P||P.v!==2||P.d!==hjToday()||P.coach!==tdMentor().id||P.method&&P.method!==tdMethod().id||!Array.isArray(P.tasks))return'none'
 const t=P.tasks.find(t=>t.action==='tac'&&!t.done),p=t&&t.practice;if(!t||!p||!p.motif)return'none'
 if(p.motif!==r.motif||t.theme!==r.theme)return'none'
 const same=p.hits===r.hits&&p.total===r.total&&p.last===r.last
 if(!same)return'conflict'
 if(!Array.isArray(p.ids)||p.ids.join()!==(r.ids||[]).join()||p.from!==r.from||p.to!==r.to)return'none'
 return'link'}
function devMissing(n){const k=3-n;return k===1?T('prof.trend.missing1'):T('prof.trend.missing',{n:k})}
function devHow(o){
 const rows=[T('prof.how')]
 if(o.state==='few')rows.push(T('dev.minimum',{n:o.n}))
 if(o.other)rows.push(stT(['Es zählen analysierte Partien der letzten 28 Tage, in denen du eine eigene Farbe hattest und die Analyse Fehlermotive erkannt hat – höchstens die letzten fünf. Neue Partien holst du unter „Meine Partien“.','Analysed games from the last 28 days count if you played one of the colours and the analysis found mistake motifs – at most the last five. Fetch new games under “My games”.']))
 return`<details class="tvFromWhy"><summary>${esc(T('prof.howTitle'))}</summary>${rows.map(r=>`<p>${esc(r)}</p>`).join('')}</details>`
}
function devHTML(){const o=devObs()
 if(o.state==='loading'||o.state==='none')return''
 // 1.76.0 (08): eine Aussage zur Datenlage; Berechnung hinter „Wie wird das ermittelt?“
 if(o.state==='few')return`<section class="tvFrom"><p class="tvNeedWhy">${esc(devMissing(o.n))}</p>${devHow(o)}</section>`
 if(o.plan==='conflict')return''
 const r=o.r
 return`<section class="tvFrom" aria-labelledby="tvFromH"><div class="tvFromH"><h3 id="tvFromH">${esc(T('dev.fromGames'))}</h3><small>${esc(o.range)}</small></div>
  <p>${esc(T('dev.'+r.motif,{n:r.hits,m:r.total}))}</p>${devHow(o)}
  ${o.plan==='link'?`<div class="tvFromPlan"><b>${esc(T('dev.planned',{theme:tvTheme(r.theme)}))}</b><button type="button" class="btn" id="devPlan">${esc(T('train.preview'))} ${icon('chevron','devGo')}</button></div>`:''}</section>`}
function tvMilestones(log){
 const entries=[]
 for(const goal of STUDY_GOALS){
  const first=Object.keys(log.clean||{}).filter(id=>STUDY_BANK[id]?.[2]===goal).map(id=>log.clean[id]).sort()[0]
  if(first)entries.push([first,T('skill.'+goal),T('profile.first')])
  if(first&&log.transfer?.[goal]>first)entries.push([log.transfer[goal],T('skill.'+goal),T('skill.transfer')])
 }
 const mixed=Object.values(log.mixed||{}).map(r=>r.solo).filter(Boolean).sort()[0]
 if(mixed)entries.push([mixed,T('open.tile'),T('profile.first')])
 if(log.game?.day)entries.push([log.game.day,T('skill.used'),T('prof.game',{d:chainDay(log.game.day)}),true])
 const rows=entries.sort(([a],[b])=>b.localeCompare(a)).map(([day,name,label,dated])=>
  `<li><b>${esc(name)}</b><small>${esc(label)}${dated?'':' · '+esc(chainDay(day))}</small></li>`)
 return rows.length?`<ol class="tvSteps">${rows.join('')}</ol>`:''
}
function tvResults(games){
 const seen=new Set(),results=[]
 for(const g of games){
  if(!['w','b'].includes(g.my_color)||!['1-0','0-1','1/2-1/2'].includes(g.result)||!(g.played_at*1000>=(HJ.s.rst||0)))continue
  if(g.id!=null&&seen.has(g.id))continue
  seen.add(g.id)
  results.push([tvScore(g),g.played_at*1000])
 }
 if(!results.length)return ''
 const n=x=>results.filter(([v])=>v===x).length,dates=results.map(r=>r[1])
 return `<p class="tvResults">${esc(T('profile.results',{w:n(1),d:n(.5),l:n(0)}))}<small>${esc(tvRange(Math.min(...dates),Math.max(...dates)))}</small></p>`
}
function tvDevelopment(){
 const block=$('tvDevelopment'),cards=[...$('tvprog').querySelectorAll('.tvpg')]
 const today=trainingDay(Date.now()),history=trainingHistory(today)
 const days=Array.from({length:7},(_,i)=>today-6+i)
 const count=days.filter(day=>history[day]).length
 const week=trainingWeek(today,history)
 const active=block.querySelector('[data-series][aria-pressed="true"]')?.dataset.series
 const titles=cards.map(c=>c.querySelector('.tvpgh span').textContent)
 const keys=titles.map(t=>t===T('prog.acc')?'acc':t===T('prog.tac')?'tac':'elo')
 const selected=keys.includes(active)?active:keys[0]
 const switcher=cards.length>1?`<div class="tvPick" role="group" aria-label="${esc(T('prof.part.charts'))}">${keys.map(k=>`<button type="button" aria-pressed="${k===selected}" data-series="${k}">${esc(k==='elo'?'Elo':T('tv.net.'+k))}</button>`).join('')}</div>`:''
 const rows=cards.map((card,i)=>{
  const title=card.querySelector('.tvpgh span').textContent
  const last=card.dataset.last
  const dates=[...card.querySelectorAll('.tvpgx span')].map(e=>e.textContent)
  const chart=card.querySelector('svg').cloneNode(true)
  chart.setAttribute('aria-hidden','true')
  return `<button type="button" class="tvmt" data-curve="${keys[i]}" data-tvc="${i}" aria-haspopup="dialog">
   <span class="tvSeriesName">${esc(title)} ${icon('chevron')}</span>
   <span class="tvValues">${esc(card.dataset.start)} → <b>${esc(last)}</b></span>
   <span class="tvmsv">${chart.outerHTML}</span>
   <small>${card.dataset.meta?`<b>${esc(card.dataset.meta)}</b> `:''}${esc(card.dataset.range||dates.join(' – '))}</small></button>`
 }).join('')
 const historyOpen=$('tvHistory')?.open,yearOpen=$('tvYear')?.open
 const part=(k,body,title)=>`<section class="tvPart" id="tvPanel-${k}" data-part="${k}" aria-labelledby="tvPart-${k}"><h3 id="tvPart-${k}">${esc(T(title))}</h3>${body}</section>`
 const groups=studyProfile(true)
 const chain=(()=>{try{return chainHTML()}catch(e){stErr(e);return''}})()
 // 1.76.0 (07): Gibt es eine konkrete Übung, steht ihr nächster Schritt zuerst; allgemeine Aufforderungen weichen einem Hinweis zur Datenlage.
 const skills=groups.solo||`<p class="tvPartNote">${esc(T('prof.skills.noneShort'))}</p>`
 const obs=(()=>{try{return devObs()}catch(e){stErr(e);return{state:'loading'}}})()
 const need=lpProfile()+(()=>{try{return devHTML()}catch(e){stErr(e);return''}})()+
  (obs.state==='none'?`<p class="tvNeedClear">${esc(T('dev.clear',{range:obs.range}))}</p>${devHow(obs)}`:'')
 const start=!groups.solo&&!groups.practice&&!chain&&obs.state==='few'&&!obs.n
 const log=HJ.s.study||{}
 const skill=!chain&&!start&&obs.state!=='obs'&&(
  STUDY_GOALS.find(k=>log.review?.[k])||
  STUDY_GOALS.find(k=>log.practised?.[k]&&!Object.keys(log.clean||{}).some(id=>STUDY_BANK[id]?.[2]===k))||
  STUDY_GOALS.find(k=>log.practised?.[k]&&!log.transfer?.[k]))
 const next=chain||(obs.plan==='link'?`<button type="button" class="btn" id="profPlan">${esc(T('train.preview'))} · ${esc(tvTheme(obs.r.theme))}</button>`:'')||(skill?`<button type="button" class="btn" id="profPractice">${esc(T('path.next'))} · ${esc(T('skill.'+skill))}</button>`:'')||`<p class="tvPartNote">${esc(T(obs.state==='loading'?'prof.next.load':'prof.next.none'))}</p>`
 const old=HCH.map(c=>hjChapterSkills(c,true)).filter(Boolean)
 const transfers=Object.values(HJ.s.chain?.items||{}).filter(x=>x.transfer).sort((a,b)=>b.transfer.t-a.transfer.t).slice(0,3)
 const milestones=chainHistory()+transfers.map(x=>`<p class="tvPartNote"><b>${esc(chainTopic(x))}</b> · ${esc(chainDay(x.transfer.day))}<br>${esc(chainProgress(x))}</p>`).join('')+tvMilestones(log)+(old.length?`<details class="openingMore"><summary>${esc(T('journey.legacy'))}</summary>${esc(old.join(' · '))}</details>`:'')
 const progress=lpGains()+milestones+(groups.practice?`<h3>${esc(T('prof.practisedTitle'))}</h3>${groups.practice}`:'')||`<p class="tvPartNote">${esc(T('profile.noGains'))}</p>`
 const begin=`<p class="tvPartNote">${esc(T('prof.skills.none'))}</p><button class="btn" type="button" id="profBegin">${esc(T('prof.begin'))}</button>`
 const panels={
  skills:part('skills',skills,groups.solo?'prof.part.skills':'prof.emptyTitle'),
  gains:part('gains',progress,'profile.gains'),
  need:part('need',need||`<p class="tvPartNote">${esc(T(obs.state==='loading'?'prof.next.load':'prof.next.none'))}</p>`,'dev.fromGames'),
  next:part('next',start?begin:next,start?'prof.emptyTitle':'prof.part.next')
 }
 const nav=[['skills','target','profile.skillsNav'],['gains','chart','profile.gains'],['need','compass','profile.need'],['next','flag','profile.next']]
 const initial=chain||start||skill?'next':obs.plan==='link'?'need':groups.solo?'skills':groups.practice?'gains':'need'
 const previous=block.querySelector('[data-panel][aria-pressed="true"]')
 const chosen=previous?.dataset.chosen==='yes'&&block.dataset.initial===initial?previous.dataset.panel:null
 const focused=block.contains(document.activeElement)?document.activeElement?.dataset.panel:null
 block.dataset.initial=initial
 const order=chain?['next','skills','gains','need']:['skills','gains','need','next']
 block.innerHTML=`<section class="tvLearning" aria-labelledby="tvDevTitle"><h2 id="tvDevTitle">${esc(T('profile.development'))}</h2>
  <div class="tvChoices" role="group" aria-labelledby="tvDevTitle">${nav.map(([key,ic,label])=>`<button type="button" data-panel="${key}" aria-controls="tvPanel-${key}" aria-pressed="false">${icon(ic)}<span>${esc(T(label))}</span></button>`).join('')}</div>
  ${order.map(k=>panels[k]).join('')}</section>
  <details class="tvPart" id="tvHistory" data-part="charts"${historyOpen?' open':''}><summary id="tvPart-charts">${esc(T('profile.stats'))}</summary>
  <div class="tvWeekH">${esc(T('profile.activeWeek',{n:count}))}</div><div class="tvWeek">${week}</div>
  ${rows?`${switcher}<div class="tvSeries">${rows}</div>`:`<p class="hint">${esc(T(stgCur()>=2?'profile.firstTrend':'profile.firstGames'))}</p>`}
  ${tvResults(TV.data?.games||[])}
  <details id="tvYear"${yearOpen?' open':''}><summary>${esc(T('train.active',{n:Object.keys(history).length}))}</summary></details></details>`
 lpBind(block)
 function selectPanel(key,explicit){
  block.querySelectorAll('[data-panel]').forEach(btn=>{
   btn.setAttribute('aria-pressed',String(btn.dataset.panel===key))
   btn.dataset.chosen=explicit?'yes':'no'
  })
  block.querySelectorAll('.tvLearning [data-part]').forEach(el=>el.hidden=el.dataset.part!==key)
 }
 block.querySelectorAll('[data-panel]').forEach(btn=>btn.onclick=()=>selectPanel(btn.dataset.panel,true))
 selectPanel(chosen||initial,!!chosen)
 if(focused)block.querySelector(`[data-panel="${focused}"]`)?.focus({preventScroll:true})
 const year=$('tvYear')
 year.ontoggle=()=>{
  if(!year.open||!year.isConnected)return
  if(!year.querySelector('.trainingHero')){
   year.insertAdjacentHTML('beforeend',trainingHero())
   trainingCalendar(year)
  }
 }
 function showSeries(k){
  block.querySelectorAll('[data-series]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.series===k)))
  block.querySelectorAll('[data-curve]').forEach(card=>card.classList.toggle('tvOther',card.dataset.curve!==k))
 }
 block.querySelectorAll('[data-series]').forEach(btn=>btn.onclick=()=>showSeries(btn.dataset.series))
 showSeries(selected)
 const action=$('chainGo')||$('chainOther')||$('profBegin')||$('devPlan')||$('profPractice')
 action?.classList.add('pri')
 {const b=$('profPractice');if(b)b.onclick=()=>{
  const item=bellPracticeItem(skill)
  if(item)studyStart('review',null,item.position,true)
 }}
 {const b=$('profBegin');if(b)b.onclick=()=>studyStart(studySet())}
 {const b=$('chainGo');if(b)b.onclick=()=>chainRun(b.dataset.step)}
 {const b=$('chainOther');if(b)b.onclick=b.dataset.target==='tab.play'?()=>goTab('spielen'):tdGoPlan}
 if(TV.data&&!CHAIN.busy&&(CHAIN.data!==TV.data||CHAIN.day!==hjToday())){
  CHAIN.data=TV.data;CHAIN.day=hjToday()
  chainSync().then(ch=>{if(view==='coach'&&(ch||CHAIN.data!==TV.data))tvDevelopment()}).catch(stErr)
 }
 const replay=$('studyGameReplay')
 if(replay)replay.onclick=()=>studyStart('game',HJ.s.study.game)
 for(const b of block.querySelectorAll('#devPlan,#profPlan'))b.onclick=tdGoPlan
 block.querySelectorAll('[data-tvc]').forEach(button=>button.onclick=()=>{
  const card=cards[+button.dataset.tvc]
  const popup=tvPop(esc(card.querySelector('.tvpgh span').textContent),[card],null,button)
  const close=popup.querySelector('[data-x]')
  close.focus()
 })
}
function tvCompact(){const tv=$('tview');if(!tv)return;const de=HJ_DE();let g=$('tvgrid');if(!g){g=document.createElement('div');g.id='tvgrid';tv.insertBefore(g,tv.firstChild)}
 ['tvrate','tvprog','tvnet','tvnote','tvcosel','tvhello'].forEach(id=>{const e=$(id);if(e)e.classList.add('tvbig')});
 /* Du */
 try{hjEloInit()}catch(e){stErr(e)}const rt=(TV.rt)||{},li=rt.li&&(rt.li.rapid||rt.li.blitz||rt.li.classical),cc=rt.cc&&(rt.cc.rapid||rt.cc.blitz),lE=((HJ.s.eloH||[]).slice(-1)[0]);
 const ext=[li?'Lichess '+(li.r||li):'',cc?'Chess.com '+(cc.r||cc):''].filter(Boolean).join(' · ')||(de?'nur Schachtrainer':'Schachtrainer only');
 const co=coach(),A=hjAch(),aok=A.filter(a=>a.ok).length,B=HJ.s.badges||[];
 const rec=(()=>{const b=$('tvhello')&&$('tvhello').querySelector('[data-tvgo]');return b?b.textContent:(de?'Kommentar lesen':'Read comment')})();
 const today=trainingDay(Date.now()),streak=trainingStreak(trainingHistory(today),today)
 const tac=TV.data?.tac
 const recent=Object.entries(tac?.hist||{}).filter(([date,r])=>Number.isFinite(Date.parse(date))&&Number.isFinite(r)).sort(([a],[b])=>a.localeCompare(b)).at(-1)?.[1]
 const rating=tac?.n&&Number.isFinite(tac.rating)?tac.rating:recent
 const score=Number.isFinite(rating)?Math.round(rating):'–'
 const avatar=window.__NC?.uid?`<img alt="" width="32" height="32" src="${esc(window.__NC.webroot||'')}/index.php/avatar/${encodeURIComponent(window.__NC.uid)}/64">`:''
 let h=`<p class="gl-h"><span class="tvDesktop">${esc(T('tab.profile'))}</span><span class="trMobile tvPlayer">${avatar}${esc(hjName())}</span></p><div class="tvmini">`;
 h+=tvMini('tvc-elo',hjCrest({ico:'♞',col:[ART.amber57b,ART.amber24],ok:true},true),'Elo',`${hjEloText()}${lE&&lE.d?` <em class="${lE.d<0?'neg':'pos'}">${lE.d>0?'+':'−'}${Math.abs(lE.d)}</em>`:''}`,esc(ext));
 h+=`<span class="trMobile tvMetric"><small>${esc(T('sub.tactics'))}</small><b>${score}</b></span>
 <span class="trMobile tvMetric"><small>${esc(streak===1?stT(['Tag in Folge','day in a row']):stT(['Tage in Folge','days in a row']))}</small><b>${streak===365?'365+':streak}</b></span>`
 h+=`<button class="tvmt" id="tvc-co"><span class="coav tvmav"${hjAv(co.id)}>${co.e}</span><span class="tvmtx"><small>${esc(T('profile.coach'))}</small><b>${esc(co.n)}</b><small>${esc(rec)}</small>${(()=>{const m=tdMentor();return m.id!==co.id?`<small>${esc(T('path.role',{n:m.n}))}</small>`:''})()}</span></button>`;
 h+='</div>';
 /* Trophäen: Errungenschaften, Wappen, Narrenkalender – ein offenes Kalenderblatt erscheint nur in seiner Woche */
 let tr='';try{const op=HNAR.filter(narOpen),hv=HNAR.filter(narHave).length,nx=HNAR.filter(c=>!narOpen(c)).map(c=>({c,d:narNext(c)})).sort((a,b)=>a.d-b.d)[0];
  op.forEach(c=>{const st=narStart(c)||new Date(),en=new Date(st.getTime()+(narDays(c)-1)*HJ_DAY);tr+=`<button class="tvmt narev${narHave(c)?'':' narnow'}" data-narev="${c.id}"><span class="narico tvmav" data-ui="background" style="--ui-background:linear-gradient(160deg,${c.g[0]},${c.g[1]})">${c.ico}</span><span class="tvmtx"><small>${icon('cal')} <span>${esc(stT(['Heute aufgeschlagen','Open today']))}</span></small><b>${esc(HL(c,'t'))}</b><small>${narHave(c)?icon('check')+' '+esc(stT(['gesammelt','collected'])):'<span>'+esc(stT(['offen bis','open until']))+'</span> '+esc(narFmt(en))}</small></span></button>`});
  tr+=tvMini('tvc-ach',hjBadge({ico:'🏅',col:[ART.amber57b,ART.amber24],n:aok?1:0},true),de?'Errungenschaften':'Achievements',`${aok} / ${A.length}`,de?'alle ansehen →':'view all →');
  tr+=tvMini('tvc-crest',hjCrest(B.length?{ico:(WM_T[B[0].type]||WM_T.play).ico,col:(WM_T[B[0].type]||WM_T.play).col,ok:true,wk:B[0].wk}:{ico:'🛡️',col:[ART.blue66,ART.blue30],ok:false},true),de?'Wappen':'Crests',String(B.length),esc(T('profile.collect')));
  const goals=tvLearningGoals(),earned=goals.filter(g=>g.best);
  const top=goals.reduce((a,b)=>a.best>=b.best?a:b);
  tr+=tvMini('tvc-learning',tvLearningCrest(top),esc(T('skill.title')),`${earned.length} / ${goals.length}`,
    TV_METALS.slice(1).map((_,i)=>esc(tvMetal(i+1))+' '+goals.filter(g=>g.best===i+1).length).join(' · '));
  const now=new Date();tr+=`<button class="tvmt" id="tvc-nar"><span class="hjimg sm narpad tvmav"><span class="narday">${now.getDate()}</span><span class="narmon">${esc(now.toLocaleDateString(LANG||'de',{month:'short'}))}</span></span><span class="tvmtx"><small>${esc(stT(['Gustavs Narrenkalender','Gustav’s fool’s calendar']))}</small><b>${hv} / ${HNAR.length} Sticker</b><small>${op.length?esc(stT(['jetzt offen','open now'])):nx?'<span>'+esc(stT(['Nächstes Blatt','Next sheet']))+'</span>: '+esc(narFmt(nx.d)):''}</small></span></button>`}catch(e){stErr(e)}
 let tro=$('tvtro');if(!tro){tro=document.createElement('details');tro.id='tvtro'}const tt=$('tvtiles');if(tt&&tt.parentNode&&tro.previousElementSibling!==tt)tt.parentNode.insertBefore(tro,tt.nextSibling);else if(!tro.parentNode)tv.appendChild(tro);
 tro.innerHTML=`<summary>${icon('trophy')} <span>${de?'Trophäen':'Trophies'}</span></summary><div class="tvmini">${tr}</div>`;
 tvDevelopment()
 const net=$('tvnet')&&$('tvnet').childElementCount?{outerHTML:$('tvnet').outerHTML.replace('id="tvnet"','class="tvmnetsvg"')}:null;let best='';try{const sk=TV.sk;const ok=TVK.filter(k=>sk&&sk[k]&&sk[k].v!=null);if(ok.length){const b=ok.sort((a,c)=>sk[c].v-sk[a].v)[0];best=(de?'stärkste: ':'best: ')+sk[b].l+' '+Math.round(sk[b].v*10)+' %'}}catch(e){stErr(e)}
 // Das Netz ergänzt die fünf Lernbereiche direkt unter den Trophäen.
 const oldNet=$('tvc-net')
 if(oldNet)oldNet.remove()
 $('tvskills').insertAdjacentHTML('beforeend',`<button type="button" class="tvmt tvmc" id="tvc-net"><span class="tvmtx"><small>${de?'Fähigkeiten':'Skills'}</small><b>${esc(best||(de?'Skill-Netz':'Skill web'))}</b>${net?`<span class="tvmnet">${net.outerHTML}</span>`:''}</span></button>`);
 if(window.__SERVER&&!$('tvc-cloud'))g.insertAdjacentHTML("afterend",`<section class="jrCloud"><button class="btn" id="tvc-cloud" aria-controls="hjboard" aria-expanded="false">${icon('trophy')} ${esc(HJT('board'))}</button><div id="hjboard" hidden></div></section>`)
 g.innerHTML=h;
 const photo=g.querySelector('.tvPlayer img')
 if(photo){
  photo.onerror=()=>photo.remove()
  if(photo.complete&&!photo.naturalWidth)photo.remove()
 }
 const details=$('tvBreakdown')
 details.querySelector('summary').textContent=T('profile.skills')
 const measured=$('tvskills').querySelector('[data-measured="yes"]')
 $('tvc-net').classList.toggle('hide',!best)
 details.classList.toggle('noMetrics',!measured&&!best)
 if($('tvc-cloud')){
  $('tvc-cloud').onclick=()=>{
   const board=$('hjboard')
   board.hidden=!board.hidden
   $('tvc-cloud').setAttribute('aria-expanded',String(!board.hidden))
   if(!board.hidden){HJ.det=null;board.textContent=HJT('load');hjBoard()}
  }
 }
 $('tvc-elo').onclick=()=>tvPop('Elo',[$('tvrate')]);
 $('tvc-co').onclick=()=>tvPop(esc(de?'Dein Trainer':'Your coach'),[$('tvcosel'),$('tvhello')]);
 const learning=$('tvc-learning');if(learning)learning.onclick=()=>tvCrestCollection();
 $('tvc-ach').onclick=hjAchOpen;{const c=$('tvc-crest');if(c)c.onclick=hjAchOpen;const n=$('tvc-nar');if(n)n.onclick=narAlbum;document.querySelectorAll('#tvtro [data-narev]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.narev;HJ.read=null;goTab('held');setTimeout(()=>{hjRender();window.scrollTo({top:0,behavior:'smooth'})},60)})}
 $('tvc-net').onclick=()=>tvPop(esc(de?'Fähigkeiten':'Skills'),[$('tvnet'),$('tvnote')]);
 try{tvGamesRow()}catch(e){stErr(e)}
}
{const st=document.createElement('style');st.textContent=`#tview .tvbig{display:none!important}#tview #wmach{display:none}.tvpop .tvbig{display:block!important}.tvpop #tvprog .tvpg,.tvpop .tvpg{display:block}
#tview #tvgrid{order:1}#tview .tvmh{order:2}#tview .tvmini{order:3}#tview #tvtro{order:4}
.tvmt .tvmav{width:40px;height:40px;flex:0 0 40px;font-size:var(--fs-xl);border-radius:50%;background-size:cover;background-position:center;display:inline-flex;align-items:center;justify-content:center}
.tvmtx b em{font-style:normal;font-size:var(--fs-xs);font-weight:var(--fw-b)}.tvmtx b em.neg{color:var(--art-red60b)}.tvmtx b em.pos{color:var(--art-pine47)}
.tvmc{align-items:stretch}.tvmsv{display:block;height:30px;margin-top:var(--sp-1)}.tvmsv svg{width:100%;height:30px}.tvmsv .ar{fill:var(--line)}.tvmsv .ln{fill:none;stroke:var(--art-amber60bbb);stroke-width:3}.tvmsv .pt{display:none}
.tvmnet{display:block;height:70px;margin-top:calc(var(--sp-1) * 0.5)}.tvmnet svg{width:100%;height:70px}.tvmnet text{display:none}.tvmnet .g{fill:none;stroke:var(--mute);stroke-width:2;opacity:.45}.tvmnet .poly{fill:color-mix(in srgb,var(--ok) 22%,transparent);stroke:var(--ok);stroke-width:3}.tvmnet .pt{fill:var(--ok)}
.tvpop .ced-b>#tvnet svg{max-width:420px;margin:0 auto;display:block}`;document.head.appendChild(st)}

{const st=document.createElement('style');st.textContent=`button.ach{background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:var(--sp-1);border-radius:var(--r-m)}button.ach:hover{background:var(--surf,var(--card))}
.achc{position:relative;display:inline-block}.achn{position:absolute;right:-4px;bottom:2px;background:var(--art-gold);color:var(--art-grey17);font:700 var(--fs-xs)/1 system-ui,sans-serif;font-style:normal;padding:calc(var(--sp-1) * 0.75) calc(var(--sp-1) * 1.25);border-radius:var(--r-s);border:2px solid var(--bg,var(--art-white))}
.achp{display:block;width:80%;height:4px;border-radius:var(--r-xs);background:var(--line);overflow:hidden;margin:calc(var(--sp-1) * 0.5) auto}.achp i{display:block;height:100%;background:var(--ok,var(--art-pine49))}.achp.big{width:100%;height:6px;margin:var(--sp-2) 0 var(--sp-1)}
.achdet{background:var(--surf,var(--card));border-radius:var(--r-l);padding:var(--sp-3) calc(var(--sp-1) * 3.5);margin:0 0 var(--sp-3)}.achdh{display:flex;align-items:center;gap:var(--sp-3)}.achdh .crest{width:52px;height:60px}.achdh>div{flex:1;display:flex;flex-direction:column}.achdh b{font-size:var(--fs-m)}.achdh small{color:var(--mute)}.achdet p{margin:calc(var(--sp-1) * 2.5) 0 0;line-height:1.5}`;document.head.appendChild(st)}

/* ---------- Charakterseite: ein Popup für dich, Trainer, Bots, nachgebaute Spieler und Nextcloud-Spieler ---------- */
const CP_SK={open:['Eröffnung','Opening'],mid:['Mittelspiel','Middlegame'],end:['Endspiel','Endgame'],tac:['Taktik','Tactics'],safe:['Sicherheit','Safety']};
function cpBase(){return(location.pathname.split('/index.php')[0]||'')}
function cpNcAv(r,i){const ini=esc(String(r.name||'?').trim().slice(0,1).toUpperCase());
 if(r.me)return`<span class="cprav hjav"${hjAv('held')}>${ini}</span>`;
 return`<span class="cprav" data-cp="nc:${i}">${r.uid?`<img alt="" src="${cpBase()}/index.php/avatar/${encodeURIComponent(r.uid)}/64">`:ini}</span>`}
function cpAchTop(S,max){const de=HJ_DE(),ac=S.ac||{},cn=S.cnt||{};
 return HJ_RA.map(a=>{const n=(ac[a[0]]!=null?ac[a[0]]:cn[a[0]])||0;return{ico:a[2],t:de?a[4]:a[5],lv:Math.floor(n/a[8]),n}}).filter(x=>x.lv>0).sort((x,y)=>y.lv-x.lv||y.n-x.n).slice(0,max||3)}
function cpSpark(v,best){if(!v||v.length<3)return'';const W=300,H=60,mx=Math.max(best||0,...v),mn=Math.min(...v),sp=(mx-mn)||1,y=r=>(8+(mx-r)/sp*(H-12)).toFixed(1),x=i=>(2+i/(v.length-1)*(W-8)).toFixed(1),pts=v.map((r,i)=>x(i)+','+y(r)).join(' '),up=v[v.length-1]>=v[0];
 return`<div class="hhchart cpch ${up?'up':'down'}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${best?`<line x1="0" x2="${W}" y1="${y(best)}" y2="${y(best)}" class="hhbest"/>`:''}<polygon points="${x(0)},${H} ${pts} ${x(v.length-1)},${H}" class="hhfill"/><polyline points="${pts}" class="hhline" vector-effect="non-scaling-stroke"/></svg><div class="hhax"><span>${HJ_DE()?'vor '+v.length+' Partien':v.length+' games ago'}</span><span>${HJ_DE()?'heute':'today'}</span></div></div>`}
function cpWdl(w,d,l){const t=w+d+l;if(!t)return'';const P=x=>Math.round(x/t*100);return`<i class="cpwdl"><i data-ui="width win" style="--ui-width:${P(w)}%"></i><i data-ui="width draw" style="--ui-width:${P(d)}%"></i><i data-ui="width loss" style="--ui-width:${P(l)}%"></i></i><small>${w} S · ${d} R · ${l} N</small>`}
function cpData(key){const de=HJ_DE(),B=(HJ.board&&HJ.board.list)||[];
 if(key=='held'){const S=HJ.s,o=Object.values(S.opp||{}),w=o.reduce((a,x)=>a+(x.w||0),0),d=o.reduce((a,x)=>a+(x.d||0),0),l=o.reduce((a,x)=>a+(x.l||0),0),ri=B.findIndex(r=>r.me),sk=(typeof TV!='undefined')&&TV.sk,tg=[];
  if(sk){const L=Object.keys(CP_SK).filter(k=>sk[k]&&sk[k].v!=null).sort((a,b)=>sk[b].v-sk[a].v);if(L.length){tg.push(['ok',(de?'stark: ':'strong: ')+CP_SK[L[0]][de?0:1]]);if(L.length>1)tg.push(['bad',(de?'übt noch: ':'working on: ')+CP_SK[L[L.length-1]][de?0:1]])}}
  if(hjStreak())tg.push(['hot',''+hjStreak()+(de?' Tage Serie':'-day streak')]);
  return{kind:'me',badge:de?'Du':'You',av:`<span class="cpav hjav"${hjAv('held')}>${esc(hjName().trim().slice(0,1).toUpperCase())}</span>`,n:hjName(),sub:(S.title||HJT('appr'))+(S.ngp?' · '+HJT('ngptag',{n:S.ngp+1}):''),q:S.q||'',edit:1,
   elo:hjEloShown(),rank:ri>=0&&B.length>1?[ri+1,B.length]:null,eh:(S.eloH||[]).slice(-20).map(x=>x.r),best:S.eloBest,tot:[w,d,l],tags:tg,ach:cpAchTop(S),acts:[['ach',de?'Alle Errungenschaften':'All achievements']]}}
 if(key.startsWith('nc:')){const r=B[+key.slice(3)];if(!r)return null;if(r.me)return cpData('held');const P=r.prof,tg=[];
  if(r.streak)tg.push(['hot',''+r.streak+(de?' Tage Serie':'-day streak')]);if(r.ch)tg.push(['',(de?'Kapitel ':'Chapter ')+Math.min(r.ch+1,HCH.length)]);
  return{kind:'nc',badge:de?'Spieler':'Player',av:`<span class="cpav">${r.uid?`<img alt="" src="${cpBase()}/index.php/avatar/${encodeURIComponent(r.uid)}/128">`:esc(String(r.name).slice(0,1))}</span>`,n:r.name,sub:r.title||HJT('appr2'),q:P?P.q:'',
   elo:r.elo,rank:[+key.slice(3)+1,B.length],eh:P?P.eh:null,best:P?P.best:0,tot:P?P.wdl:null,tags:tg,ach:P?cpAchTop({ac:P.ac,cnt:r.cnt}):null,priv:!P,acts:[]}}
 const co=(typeof COACHES!='undefined')&&COACHES.find(c=>c.id==key);
 if(co)return{kind:'coach',badge:de?'Trainer':'Coach',av:`<span class="cpav coav"${hjAv(co.id)}>${co.e}</span>`,n:co.n,sub:co.lv||'',q:String(co.q||'').replace(/^[„"]|[“"]$/g,''),desc:co.d,
   tags:[[co.crit>.6?'bad':co.crit<.3?'ok':'',co.crit>.6?(de?'streng':'strict'):co.crit<.3?(de?'lobt viel':'praises a lot'):(de?'ausgewogen':'balanced')]],acts:hjLocked(co.id)?[]:[['coach',de?'Als Trainer wählen':'Choose as coach']],lock:hjLocked(co.id)?hjLockTx(co.id):''};
 const c=allOpp().find(x=>x.id==key)||CHARS.find(x=>x.id==key);if(!c)return null;
 const o=(HJ.s.opp||{})[c.id]||{},tg=[];(c.ow||[]).slice(0,1).forEach(x=>tg.push(['',(de?'Weiß: ':'White: ')+x]));(c.ob||[]).slice(0,1).forEach(x=>tg.push(['',(de?'Schwarz: ':'Black: ')+x]));(c.fav||[]).slice(0,3).forEach(x=>tg.push(['',x]));
 if(c.sf>=15)tg.push(['bad',de?'fast fehlerfrei':'nearly flawless']);else if(c.bl>=.2)tg.push(['ok',de?'patzt oft':'blunders often']);else if(c.bl>=.08)tg.push(['',de?'macht Fehler':'makes mistakes']);else if(c.bl!=null||c.sf!=null)tg.push(['',de?'solide':'solid']);
 const kind=c.bot?'imp':c.custom?'cust':'bot',lk=hjLocked(c.id),st=HCH.find(ch=>ch.steps.some(s=>s.task&&s.task.bot==c.id));
 return{kind,badge:kind=='imp'?(c.site=='lichess'?'Lichess':'Chess.com'):kind=='cust'?(de?'Eigener Gegner':'Custom'):'Bot',av:`<span class="cpav oav"${hjAv(c.id)}>${esc(c.e)}</span>`,n:c.n,sub:kind=='imp'?(c.sub||''):st?(HL(st,'act')+' · '+HL(st,'t')):'',desc:c.d,
  elo:c.elo,vs:[o.w||0,o.d||0,o.l||0],tags:tg,acts:lk||(c.bot&&c.status!='ready')?[]:[['prep',de?'Vorbereiten':'Prepare'],['play',de?'Spielen':'Play']],lock:lk?hjLockTx(c.id):'',id:c.id}}
function cpOpen(key){const D=cpData(key);if(!D)return;const de=HJ_DE();
 const blk=(t,b)=>b?`<div class="cpblk"><div class="cph">${t}</div>${b}</div>`:'';
 let h=`<div class="cphero cp-${D.kind}"><span class="cpbadge">${esc(D.badge)}</span>${D.av}<b class="cpname">${esc(D.n)}</b>${D.sub?`<small>${esc(D.sub)}</small>`:''}${D.q?`<q class="cpq">${esc(D.q)}</q>`:D.edit?`<small class="cpq0">${de?'Noch kein Spruch – tippe auf „Spruch ändern“.':'No motto yet.'}</small>`:''}${D.lock?`<small class="cplock">${icon('lock')} ${esc(D.lock)}</small>`:''}</div>`;
 if(D.desc)h+=`<p class="cpdesc">${esc(D.desc)}</p>`;
 if(D.elo!=null)h+=`<div class="cpelo"><div><b>${D.elo||'–'}</b> <span>Elo</span>${D.rank?`<small>${de?'Rang':'Rank'} ${D.rank[0]} ${de?'von':'of'} ${D.rank[1]}</small>`:D.kind!='me'&&D.kind!='nc'?`<small>${de?'Spielstärke':'Strength'}</small>`:''}</div>${D.eh&&D.eh.length>=3?cpSpark(D.eh,D.best):''}</div>`;
 let st='';
 if(D.tot&&D.tot[0]+D.tot[1]+D.tot[2])st+=`<div class="cpst"><span>${de?'Partien gegen Bots':'Games vs bots'}</span><b>${D.tot[0]+D.tot[1]+D.tot[2]}</b>${cpWdl(...D.tot)}</div>`;
 if(D.vs){const t=D.vs[0]+D.vs[1]+D.vs[2];st+=`<div class="cpst"><span>${de?'Deine Bilanz (du : '+D.n+')':'Your record (you : '+D.n+')'}</span><b>${t?D.vs[0]+' : '+D.vs[2]:'–'}</b>${t?cpWdl(D.vs[0],D.vs[1],D.vs[2]):`<small>${de?'noch keine Partie':'no game yet'}</small>`}</div>`}
 if(st)h+=`<div class="cpstats">${st}</div>`;
 if(D.priv)h+=`<p class="hint">${de?'Mehr zeigt dieser Spieler nicht – er hat seine Charakterseite nicht freigegeben.':'This player keeps their character page private.'}</p>`;
 if(D.tags&&D.tags.length)h+=blk(de?'Spielstil':'Style',`<div class="cptags">${D.tags.map(([c,t])=>`<span class="cptag ${c}">${c=='hot'?icon('flame')+' ':''}${esc(t)}</span>`).join('')}</div>`);
 if(D.ach)h+=blk(de?'Top-Errungenschaften':'Top achievements',D.ach.length?`<div class="cpach">${D.ach.map(a=>`<span><i>${icx(a.ico)}</i><small>${esc(a.t)}${a.lv>1?' ×'+a.lv:''}</small></span>`).join('')}</div>`:`<small class="hint">${de?'Noch keine.':'None yet.'}</small>`);
 if(D.edit)h+=`<div class="cpedit hide" id="cpedit"><input id="cpq" maxlength="80" placeholder="${de?'Dein Spruch, z. B. „Ich opfere gern.“':'Your motto'}" value="${esc(D.q||'')}"><button class="btn pri" id="cpqs">${de?'Speichern':'Save'}</button></div>`;
 const A=[...(D.edit?[['quote',de?'Spruch ändern':'Edit motto']]:[]),...D.acts];
 if(A.length)h+=`<div class="cpacts">${A.map(([k,t],i)=>`<button class="btn${i==A.length-1&&k!='quote'?' pri':''}" data-cpa="${k}">${esc(t)}</button>`).join('')}</div>`;
 const w=hjModal('cpw',esc(de?'Charakter':'Character'),h);
 const close=()=>{w.classList.add('hide');document.body.classList.remove('modal-on')};
 w.querySelectorAll('[data-cpa]').forEach(b=>b.onclick=()=>{const k=b.dataset.cpa;
  if(k=='quote'){$('cpedit').classList.toggle('hide');const i=$('cpq');i&&i.focus();return}
  if(k=='ach'){close();hjAchOpen();return}
  if(k=='coach'){close();CO.id=key;CO.on=true;ls.set('ot-coach',key);ls.set('ot-coach-on','1');try{if(window.__SERVER&&typeof api=='function')api('/api/ui',{method:'PUT',body:JSON.stringify({coach:key,coachOn:'1'})}).catch(()=>{})}catch(e){stErr(e)}try{tvCoSel()}catch(e){stErr(e)}hjToast((de?'Dein Trainer: ':'Your coach: ')+D.n);return}
  if(k=='play'){close();try{closePicker()}catch(e){stErr(e)}spGuard(()=>{goTab('spielen');SP.c=D.id;ls.set('ot-char',D.id);renderChars();setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})});return}
  if(k=='prep'){close();try{closePicker()}catch(e){stErr(e)}goTab('ueben');openPrep(D.id);window.scrollTo({top:0,behavior:'smooth'});return}});
 const sv=$('cpqs');if(sv)sv.onclick=()=>{HJ.s.q=String($('cpq').value||'').trim().slice(0,80);hjSave();cpOpen('held')}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-cp]');if(!t||t.closest('#cpw,.fxsc,#hjtoast'))return;e.preventDefault();e.stopPropagation();cpOpen(t.dataset.cp)},true);
{const st=document.createElement('style');st.textContent=`[data-cp]{cursor:pointer}
.cprav{flex:0 0 32px;width:32px;height:32px;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:var(--line);font-weight:var(--fw-x);font-size:var(--fs-s);margin-right:var(--sp-2);background-size:cover;background-position:center}.cprav img{width:100%;height:100%;object-fit:cover}.cprav.hjav[data-av]{font-size:0}
#cpw .ced{max-width:440px}.cphero{position:relative;text-align:center;padding:calc(var(--sp-1) * 4.5) var(--sp-3) calc(var(--sp-1) * 3.5);margin:0 0 calc(var(--sp-1) * 2.5);border-radius:var(--r-l);background:color-mix(in srgb,var(--art-amber52) 14%,var(--card))}.cphero.cp-nc,.cphero.cp-imp{background:color-mix(in srgb,var(--art-sky55) 14%,var(--card))}.cphero.cp-coach{background:color-mix(in srgb,var(--art-indigo63) 16%,var(--card))}.cphero.cp-me{background:color-mix(in srgb,var(--art-pine40) 14%,var(--card))}
.cpbadge{position:absolute;top:10px;right:10px;font-size:var(--fs-xs);padding:calc(var(--sp-1) * 0.75) calc(var(--sp-1) * 2.25);border-radius:var(--r-s);background:var(--card);color:var(--mute)}
.cphero .cpav{width:92px;height:92px;margin:0 auto;border-radius:50%;display:grid;place-items:center;font-size:var(--fs-3xl);border:3px solid var(--art-amber52);background-color:var(--card);background-size:cover;background-position:center;overflow:hidden;flex:none}.cpav img{width:100%;height:100%;object-fit:cover}.cphero .cpav[data-av]{font-size:0}.cphero .cpav.hjav{font-size:var(--fs-3xl);color:var(--art-white)}
.cpname{display:block;font-size:var(--fs-xl);margin-top:var(--sp-2)}.cphero>small{display:block;color:var(--mute);font-size:var(--fs-s)}.cpq{display:block;margin-top:var(--sp-2);font-style:italic;font-size:var(--fs-s)}.cpq0{display:block;margin-top:var(--sp-2);color:var(--mute);font-size:var(--fs-xs)}.cplock{display:block;margin-top:calc(var(--sp-1) * 1.5);color:var(--mute);font-size:var(--fs-xs)}
.cpdesc{margin:0 0 calc(var(--sp-1) * 2.5);line-height:1.5;font-size:var(--fs-s)}.cpelo{display:flex;align-items:flex-end;gap:calc(var(--sp-1) * 3.5);margin:var(--sp-1) 0 calc(var(--sp-1) * 5)}.cpelo>div:first-child{flex:none}.cpelo b{font-size:var(--fs-2xl);line-height:1}.cpelo span{font-size:var(--fs-xs);color:var(--mute)}.cpelo small{display:block;font-size:var(--fs-xs);color:var(--mute);margin-top:calc(var(--sp-1) * 0.75)}.cpch{height:60px;margin-bottom:0}
.cpstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--sp-2);margin-bottom:calc(var(--sp-1) * 2.5)}.cpst{background:color-mix(in srgb,var(--mute) 10%,transparent);border-radius:var(--r-m);padding:var(--sp-2) calc(var(--sp-1) * 2.5);display:flex;flex-direction:column;gap:calc(var(--sp-1) * 0.75)}.cpst span{font-size:var(--fs-xs);color:var(--mute)}.cpst b{font-size:var(--fs-l)}.cpst small{font-size:var(--fs-xs);color:var(--mute)}
.cpwdl{display:flex;height:6px;border-radius:var(--r-xs);overflow:hidden}.cpwdl>i{display:block;height:100%}
.cpblk{margin:calc(var(--sp-1) * 2.5) 0}.cph{font-size:var(--fs-xs);color:var(--mute);margin-bottom:calc(var(--sp-1) * 1.5)}.cptags{display:flex;flex-wrap:wrap;gap:calc(var(--sp-1) * 1.5)}.cptag{font-size:var(--fs-xs);padding:var(--sp-1) calc(var(--sp-1) * 2.5);border-radius:var(--r-m);background:color-mix(in srgb,var(--art-sky55) 16%,transparent)}.cptag.ok{background:color-mix(in srgb,var(--art-pine40) 18%,transparent)}.cptag.bad{background:color-mix(in srgb,var(--art-red60b) 18%,transparent)}.cptag.hot{background:color-mix(in srgb,var(--art-amber55bbb) 20%,transparent)}
.cpach{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-2)}.cpach span{text-align:center;background:color-mix(in srgb,var(--mute) 10%,transparent);border-radius:var(--r-m);padding:var(--sp-2) var(--sp-1)}.cpach i{display:block;font-style:normal;font-size:var(--fs-xl)}.cpach small{font-size:var(--fs-xs);line-height:1.2;display:block}
.cpedit{display:flex;gap:calc(var(--sp-1) * 1.5);margin:calc(var(--sp-1) * 2.5) 0}.cpedit input{flex:1;min-width:0}.cpacts{display:flex;gap:var(--sp-2);margin-top:calc(var(--sp-1) * 3.5)}.cpacts .btn{flex:1}`;document.head.appendChild(st)}

