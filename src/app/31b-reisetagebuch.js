/* Die Karte und die Kapitelliste teilen Freischaltung, Fortschritt und Einstieg.
   Das Buch ist eine reine Rückschau, kein weiterer Weg zum Erwerb von XP. */
function hjOverview(el){
 const a=hjActive(),index=a?HCH.findIndex(c=>c.id===a.ch):HCH.length-1
 const progress=HCH.filter(hjChDone).length/HCH.length
 const tab=HJ.diary?'diary':ls.get('ot-journey-view','map')==='classic'?'chapters':'map'
 const title=esc(HJ.s.title||HJT('appr'))+(HJ.s.ngp?' · '+esc(HJT('ngptag',{n:HJ.s.ngp+1})):'')
 const label=esc(HL(HCH[index],'act'))+' · '+esc(HJT('chapter'))+' '+(index+1)+' / '+HCH.length
 const tabs=[['map','map'],['chapters','castle'],['diary','book']]
 let html=`<header class="jrHero"><span class="hjav"${hjAv('held')}>${esc(hjName().trim().slice(0,1))}</span>
 <div><b>${esc(hjName())}</b><small>${title}</small></div>
 <span class="jrProgress">${label}<i class="hhbar"><i data-ui="width" style="--ui-width:${progress*100}%"></i></i></span></header>
 <div class="jrTabs" role="group" aria-label="${esc(trRaw('Deine Reise'))}">
 ${tabs.map(([k,img])=>`<button type="button" aria-pressed="${k===tab}" data-journey="${k}">${icon(img)}<span>${esc(T('journey.'+k))}</span></button>`).join('')}</div>`
 if(tab==='diary')html+=hjDiary()
 else{
  if(!a)html+=`<section class="jrFinal"><p>${esc(HJT('fin'))}</p><div id="hjngp"><button class="btn pri" id="hjngpb">${esc(HJT('ngp',{n:(HJ.s.ngp||0)+2}))}</button></div></section>`
  if(tab==='map')html+='<section id="hjAtlas" class="hjAtlas"></section>'
  else html+=`<div id="hjJournal" class="hjmap">${HCH.filter(hjChOpen).reverse().map(c=>hjChapterTile(c,a)).join('')}</div>`
  const sk=HCH.find(hjCanSkip)
  if(sk)html+=`<p class="hint">${esc(HJT('canskip',{t:HL(sk,'t')}))} <button class="btn" data-hjskip="${sk.id}">${esc(HJT('skip'))}</button></p>`
  const rev=hjRevs()[0]
  const extras=tab==='chapters'?hjSideOpen():[]
  if(extras.length||rev){
   html+=`<h3 class="gl-h">${icon('sparkle')} ${esc(T('journey.side'))}</h3><div class="jrExtra">${extras.map(c=>hjChapterTile(c,hjSideActive(c))).join('')}`
   if(rev){
    const b=CHARS.find(c=>c.id===rev.task.bot)
    html+=`<button class="hjch" data-hjrev="${rev.k}">${icon('swords')} ${esc(HJT('revtx',{n:b?.n||rev.task.bot}))}</button>`
   }
   html+='</div>'
  }
 }
 el.innerHTML=html
 if(tab!=='diary')mgReiseCard(el)
 if(tab==='map')JourneyAtlas.mount()
 el.querySelectorAll('[data-journey]').forEach(b=>b.onclick=()=>{
  const selected=b.dataset.journey
  if(tab===selected)return
  HJ.diary=selected==='diary'
  if(!HJ.diary)ls.set('ot-journey-view',selected==='map'?'map':'classic')
  hjRender()
  el.querySelector('[aria-pressed="true"][data-journey]').focus({preventScroll:true})
 })
 hjImgs(el)
 hjBind(el)
 if(HJ.diary)hjDiaryBind(el)
 const skip=el.querySelector('[data-hjskip]'),rev=el.querySelector('[data-hjrev]')
 if(skip)skip.onclick=()=>hjSkip(HCH.find(c=>c.id===skip.dataset.hjskip))
 if(rev)rev.onclick=()=>hjDuel(hjStep(rev.dataset.hjrev),true)
 if($('hjngpb'))$('hjngpb').onclick=hjNgp
}

function hjChapterTile(c,a){
 const active=a?.ch===c.id,done=hjChDone(c)
 const stars=c.steps.reduce((n,s)=>n+(HJ.s.stars[s.k]||0),0)
 const head=esc(HL(c,'act'))+' · '+(c.side?esc(hjSideLbl(c)):esc(HJT('chapter'))+' '+(HCH.indexOf(c)+1))
 const state=done?HJT(c.steps.some(s=>HJ.s.skip[s.k])?'skipped':'done'):active&&!c.side?HJT('here'):HJT('open')
 const current=active&&!c.side
 return `<button type="button" class="hjch${current?' cur':''}${done?' done':''}" data-hjch="${c.id}">
 ${hjImg(current?a.k:c.steps[0].k,icx(c.ico),c.g,'sm')}
 <span class="hjcht"><small>${head}</small><b>${esc(HL(c,'t'))}</b>
 ${current?`<span class="jrTip"><strong>${esc(hjMentor(a.m).n)}</strong> · ${hjNm(esc(HL(a.task,'say')))}</span>
 <small>${esc(hjTaskLabel(c))}</small><strong class="jrStart">${esc(T('journey.resume'))}</strong>`:
 `<small>${esc(state)} ${stars?hjStars(stars,Math.max(3,stars)):''}</small>`}</span></button>`
}
function hjTaskLabel(c){
 return T('journey.tasks',{n:c.steps.filter(s=>HJ.s.done[s.k]).length,total:c.steps.length})
}

// Eine Zeile je gelesener Szene bleibt beim Start einer neuen Reise erhalten.
function hjEntries(){
 const entries={...HJ.s.journal}
 for(const s of HSTEPS){
  if(!HJ.s.done[s.k]||HJ.s.skip[s.k])continue
  const result=HJ.s.res[s.k]
  const won=s.task.type==='duel'&&(s.task.need==='win'||result==='win'||(s.task.need==='play'&&HJ.s.stars[s.k]>0))
  entries[s.k]={won:!!(entries[s.k]?.won||won),result}
 }
 return entries
}
function hjKnownOpenings(){
 const lm=lmGet()
 return REP.filter(r=>ST_LEARNING.sections(r.line,r.side).every(n=>
  ST_LEARNING.state(lm[r.line.name],r.line,r.side,n).days?.length>=2))
}
function hjKnowledge(){
 const end=egRes()
 const skills=[
  ...hjKnownOpenings().map(r=>['book',trRaw(r.line.name)]),
  ...ENDG.filter(e=>end[e.id]?.help===false).map(e=>['rook',trRaw(e.t)]),
  ...HJ_MOT.filter(([id])=>hjThN(id)>0).map(([id])=>['puzzle',tvTheme(id)])
 ]
 if(!skills.length)return ''
 return `<h3 class="gl-h">${esc(T('journey.learned'))}</h3><div class="jrKnowledge">${skills.map(([i,t])=>`<span>${icon(i)} ${esc(t)}</span>`).join('')}</div>`
}
function hjDiary(){
 const entries=hjEntries(),seen=HSTEPS.filter(s=>entries[s.k])
 const people=new Set(['gustav']),wins=new Set()
 for(const s of seen){
  people.add(s.m)
  if(s.task.bot)people.add(s.task.bot)
  if(entries[s.k].won)wins.add(s.task.bot)
 }
 const active=hjActive()
 if(active)people.add(active.m)
 const stamp=id=>{
  const p=COACHES.find(c=>c.id===id)||CHARS.find(c=>c.id===id)
  const name=esc(p?.n||id)
  return `<span class="jrPerson"><span class="hjav"${hjAv(id)}>${HJ_PORT.includes(id)?'':esc(p?.e||'♟')}</span>${name}${wins.has(id)?`<span class="jrWon">${icon('trophy')} ${esc(T('journey.won'))}</span>`:''}</span>`
 }
 const crests=tvLearningGoals().filter(g=>g.best)
 tvRecordCrests(crests)
 const badges=HJ.s.badges||[]
 const chapters=[...HCH,...HSIDE].map(c=>{
  const parts=c.steps.filter(s=>entries[s.k])
  if(!parts.length)return ''
  return `<section class="jrPage"><h3>${esc(HL(c,'t'))}</h3>${parts.map(s=>`<button data-memory="${s.k}"><img loading="lazy" alt="" src="${esc(HJ_IMG+s.k)}.jpg"><span>${esc(HL(s,'t'))}</span>${icon('book')}</button>`).join('')}</section>`
 }).join('')
 return `<article class="jrBook">
 <div class="jrFront"><h2>${esc(T('journey.diary'))}</h2><button class="btn sm" id="hjprolb">${icon('book')} ${esc(hjProT('Prolog nochmal ansehen','Watch the prologue again'))}</button></div>
 <h3 class="gl-h">${esc(T('journey.people'))}</h3>
 <div class="jrPeople">${[...people].filter(Boolean).map(stamp).join('')}<button class="btn sm" id="hjfigb">${esc(HJT('figs'))}</button></div>
 ${hjKnowledge()}
 ${crests.length||badges.length?`<h3 class="gl-h">${esc(stT(['Wappen','Crests']))}</h3><div class="jrSeals">
 ${crests.map(g=>`<button data-crest="${g.cat}">${tvLearningCrest(g)}<span>${esc(T('tv.net.'+g.cat))} · ${esc(tvMetal(g.best))}<b>${esc(g.title)}</b></span></button>`).join('')}
 ${badges.map(b=>{
  const t=WM_T[b.type]||WM_T.play
  return `<button data-badge>${hjCrest({ico:t.ico,col:t.col,ok:true},true)}<span>${esc(b.lbl||b.wk)}<b>${esc(trRaw(wmL(b.type,0)))}</b></span></button>`
 }).join('')}</div>`:''}
 <h3 class="gl-h">${esc(T('journey.chapters'))}</h3>
 ${chapters?`<div class="jrPages">${chapters}</div>`:`<p class="hint">${esc(T('journey.empty'))}</p>`}</article>`
}
function hjDiaryBind(el){
 $('hjprolb').onclick=()=>hjProlog(0)
 $('hjfigb').onclick=()=>hjImgs(hjModal('figw',esc(HJT('figs')),`<div class="hjscn"><img alt="" data-src="${HJ_IMG}figuren.jpg"></div>`))
 el.querySelectorAll('[data-crest]').forEach(b=>b.onclick=()=>tvCrestCollection(b.dataset.crest))
 el.querySelectorAll('[data-badge]').forEach(b=>b.onclick=hjAchOpen)
 el.querySelectorAll('[data-memory]').forEach(b=>b.onclick=()=>{
  const s=hjStep(b.dataset.memory),entry=hjEntries()[s.k]
  if(!entry)return
  const outcome=s.outOther&&['loss','draw'].includes(entry.result)?'outOther':s.task.need==='face'&&entry.result==='loss'?'outLose':'out'
  const pages=[...HL(s,'story'),HL(s,outcome)].filter(Boolean)
  const w=hjModal('jrScene',esc(HL(s,'t')),`<div class="hjscn"><img alt="" data-src="${HJ_IMG}${s.k}.jpg"></div>`+pages.map(p=>`<p class="hjp">${hjNm(esc(p))}</p>`).join(''))
  hjImgs(w)
 })
}
function hjSettings(){
 const visible=window.__SERVER?`<label class="hjpub"><input type="checkbox" id="hjpub"${HJ.s.pub!==false?' checked':''}> ${esc(HJT('pub'))}</label>
 <label class="hjpub"><input type="checkbox" id="hjprof"${HJ.s.prof?' checked':''}> ${esc(stT(['Meine Charakterseite für andere zeigen','Show my character page to others']))}</label>`:''
 const zen=window.__NC?`<label class="hjpub"><input type="checkbox" id="jrZen"${zenAllowed()?' checked':''}> ${esc(T('menu.zen'))}</label>`:''
 hjModal('jrPrefs',esc(stT(['Einstellungen','Settings'])),`${zen}<label class="hjpub"><input type="checkbox" id="jrMotion"${ls.get('ot-journey-motion','1')==='1'?' checked':''}> ${esc(T('journey.motion'))}</label>${visible}`)
 if($('jrZen'))$('jrZen').onchange=e=>setZenAllowed(e.target.checked)
 $('jrMotion').onchange=e=>{
  ls.set('ot-journey-motion',e.target.checked?'1':'0')
  if($('hjAtlas'))$('hjAtlas').classList.toggle('still',!hjMapMotion())
 }
 for(const key of ['pub','prof']){
  const b=$('hj'+key)
  if(b)b.onchange=()=>{
   HJ.s[key]=b.checked
   hjSave()
   const board=$('hjboard')
   if(board&&!board.hidden){
    board.hidden=true
    $('tvc-cloud').setAttribute('aria-expanded','false')
   }
  }
 }
}
function hjMapMotion(){return ls.get('ot-journey-motion','1')==='1'&&fxLevel()!=='aus'}
