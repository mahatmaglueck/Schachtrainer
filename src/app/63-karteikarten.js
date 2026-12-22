// Merken und Anwenden bleiben getrennt. Nur ein Zug am Hauptbrett kann
// einen Planpunkt abschließen. Für die Textseiten gilt ein eigener FSRS-Verlauf.
function recallSchedule(old,grade,day=hjToday(),now=Date.now()){
 const next=lpSchedule(old,grade,day)
 if(grade===1)next.again=now+600000
 return next
}
function recallLine(p){
 const g=new Chess(p.fen),[before,...moves]=p.moves.trim().split(/\s+/)
 if(!mvUci(g,before)||!moves.length)return null
 const fen=g.fen(),black=g.turn()==='b',line=[]
 for(const u of moves){
  const n=g.fen().split(' ')[5],side=g.turn(),m=mvUci(g,u)
  if(!m)return null
  line.push({u,fen:g.fen(),san:de(m.san),label:n+(side==='b'?'… ':'. ')+de(m.san),mate:g.in_checkmate(),check:g.in_check()})
 }
 return {fen,black,line}
}
function recallQuestion(c){
 if(c.question)return c.question
 if(c.rule!=null){
  const cue=({1:'think.q1',2:'think.q3',3:'flip.centre',4:'flip.develop',5:'flip.develop',7:'flip.king',8:'flip.develop',10:'think.q6',11:'think.q6',12:'think.q5',13:'flip.develop',14:'flip.develop',15:'flip.king',17:'flip.file',20:'flip.pawn'})[c.rule]
  return T(cue||'flip.rule')
 }
 if(c.kind==='take')return T('flip.take')
 if(c.kind==='plan'||c.kind==='develop')return T('lp.central')
 if(c.kind==='hold'||c.kind==='isolated')return T('lp.'+c.kind)
 if(c.id===9)return T('think.q6')
 return T('open.ask')+(tdMethod().id==='fridolin'?' '+T('think.fridolin'):'')
}
function recallExplanation(c,line){
 if(c.explanation)return c.explanation
 if(c.rule!=null)return (c.rule===2?T('flip.check')+' ':'')+T('lp.limit'+c.rule)
 if(c.kind==='take')return T('flip.safe',{sq:line[0].u.slice(2,4)})
 if(c.kind==='plan'||c.kind==='develop'){
  const sq=line[0].u.slice(2,4)
  return T('lp.rule3')+' · '+sq+' → '+(['c3','f6'].includes(sq)?'e4, d5':'d4, e5')
 }
 if(line.at(-1).mate)return mateExplanation(line.at(-1).fen)
 return lpIntroduction(c.id)||T('lp.rule12')
}
function recallDiagram(fen,black,last){
 const g=new Chess(fen),roles={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}
 const labels=[]
 for(const f of 'abcdefgh')for(const r of '12345678'){
  const p=g.get(f+r)
  if(p)labels.push(f+r+' '+cgPieceTx({role:roles[p.type],color:p.color==='w'?'white':'black'}))
 }
 const coords=s=>[...s].map(x=>'<span>'+x+'</span>').join('')
 return `<div class="flipDiagram" role="img" aria-label="${esc(labels.join(', '))}">
 <div class="flipRanks">${coords(black?'12345678':'87654321')}</div>${miniBoard(fen,black,last)}
 <div class="flipFiles">${coords(black?'hgfedcba':'abcdefgh')}</div></div>`
}
function recallOpen(p){
 const c=p.lp,data=recallLine(p)
 if(!data)return hjToast(T('own.unavailable'))
 const {fen,black,line}=data,rule=c.rule!=null,planned=!rule&&!c.free&&!c.privateCard
 const key=rule?'rule-'+c.rule:'card-'+p.id
 const side=black?stT(['Schwarz am Zug','Black to move']):stT(['Weiß am Zug','White to move'])
 const title=rule?T('lp.rules'):lessonTitle(p)
 const w=hjModal('recallPage',esc(title),`<article class="flipSheet">
  <div class="flipHero">${recallDiagram(fen,black)}<button type="button" id="flipTry" title="${esc(T('flip.practice'))}" aria-label="${esc(T('flip.practice'))}"></button></div>
  <div class="flipText"><p class="flipMeta">${esc([c.source,side].filter(Boolean).join(' · '))}</p>
  <h3>${esc(recallQuestion(c))}</h3>
  <button type="button" class="btn pri" id="flipCard">${esc(T('flip.turn'))}</button></div></article>`)
 const body=w.querySelector('.ced-b'),hero=w.querySelector('.flipHero'),copy=w.querySelector('.flipText')
 const practise=()=>{
  const previewed=lpLoad().recall?.[key]?.seen===hjToday()
  w.__close()
  const task={...p,lp:{...c,fromPage:true,previewed}}
  trainingLaunch({action:'lp',go:()=>soPlay(task)})
 }
 w.querySelector('#flipTry').onclick=practise
 const flip=w.querySelector('#flipCard')
 flip.focus({preventScroll:true})
 flip.onclick=()=>{
  const state=lpLoad(),day=hjToday(),now=Date.now(),history=state.recall||={}
  const old=history[key]||(rule?state.rules?.[c.rule]:null)
  // Auch Schließen ohne Selbsteinschätzung darf keinen selbstständigen Nachweis erzeugen.
  history[key]={...old,seen:day}
  lpStore(state)
  const options=[1,2,3,4].map(grade=>{
   const due=recallSchedule(old?.s?old:null,grade,day,now)
   const days=Math.round((Date.parse(due.next)-Date.parse(day))/86400000)
   const interval=due.again?'10 min':days===1?T('srs.tom'):T('srs.in',{n:days})
   return `<button class="btn" type="button" data-grade="${grade}"><b>${esc(T('flip.g'+grade))}</b><small>${esc(interval)}</small></button>`
  }).join('')
  copy.innerHTML=`<h3 tabindex="-1">${esc(rule?T('lp.rule'+c.rule):T('flip.answer'))}</h3>
   <div class="flipLine">${line.map((m,i)=>line.length===1?'<strong>'+esc(m.label)+'</strong>':'<button type="button" class="btn" data-ply="'+i+'">'+esc(m.label)+'</button>').join('')}</div>
   <p>${esc(recallExplanation(c,line))}</p>
   <p class="flipMeta">${esc(T(planned?'flip.plan':'flip.rate'))}</p>
   <div class="flipGrades">${options}</div>
   <button type="button" class="pvlink" id="flipPractice">${esc(T('flip.practice'))}</button>`
  const show=i=>{
   const m=line[i]
   hero.innerHTML=recallDiagram(m.fen,black,m.u)
   copy.querySelectorAll('[data-ply]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ply===i)))
  }
  show(0)
  copy.querySelectorAll('[data-ply]').forEach(b=>b.onclick=()=>show(+b.dataset.ply))
  body.scrollTop=0;copy.querySelector('h3').focus({preventScroll:true})
  copy.querySelector('#flipPractice').onclick=practise
  copy.querySelectorAll('[data-grade]').forEach(b=>b.onclick=()=>{
   if(!w.__done)return
   const grade=+b.dataset.grade,s=lpLoad()
   s.recall||={}
   s.recall[key]={...recallSchedule(old?.s?old:null,grade),seen:hjToday(),id:c.id,grade}
   if(rule)s.ruleIndex=((s.ruleIndex||0)+1)%22
   lpStore(s)
   if(planned)return practise()
   w.__close()
   if(rule)lessonRuleStart()
   else lessonCards()
  })
 }
}
