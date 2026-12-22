function mentorCue(id){
 return T(id==='fridolin'?'think.fridolin':'lesson.'+id)
}
async function bellGo(g){
 if(!/^(?:event[a-z]+|rival[a-z]+|coach[a-z]+|goal(?:take|hold|mate)?|pause)$/.test(g))return
 const before=view
 await hjSync()
 if(view!==before||mode==='match'||mode==='discuss'||mode==='gm')return
 if(g.startsWith('event')){
  const id=g.slice(5)
  HJ.open=nbItems().some(e=>['short','season'].includes(e.kind)&&e.c.id===id)?id:null
  HJ.diary=false;HJ.read=null;goTab('held')
 }else if(g.startsWith('rival')&&RV_IDS.includes(g.slice(5))){
  SPV.tab='list';goTab('spielen')
  const row=document.querySelector('[data-sprv="'+g.slice(5)+'"]')
  // Neben der Startkarte stehen nur zwei Rückkehrer. Sonst die Auswahl öffnen, ohne ungefragte Herausforderung.
  if(row)row.focus();else spSetup(g.slice(5))
 }else if(g.startsWith('coach')&&exDef(g.slice(5))){
  goTab('trainer');openCoaches()
  $('colist').children[COACHES.findIndex(c=>c.id===g.slice(5))]?.scrollIntoView?.({block:'nearest'})
 }else if(g.startsWith('goal')||g==='pause'){
  bellPractice=g==='pause'&&lpLoad().minutes?null:bellPracticeItem(g==='pause'?g:g.slice(4))
  goTab('train')
  if(view==='training')tdRender()
  if(view!=='training'){bellPractice=null;return}
  const b=$('bellPractice')||$('trainingStart')
  b?.focus()
 }
}
