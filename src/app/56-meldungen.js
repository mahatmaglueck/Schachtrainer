/* Nextcloud-Glocke. Nur nach dem Aufklappen laden, keine Daten im lokalen Profil. */
function bellInit(){
 const box=$('bellSettings')
 if(!box||!window.__NC||!window.__SERVER)return
 box.classList.remove('hide')
 box.ontoggle=()=>{if(box.open&&!box.dataset.loaded)bellLoad(box)}
}
function mentorCue(id){
 return T(id==='fridolin'?'think.fridolin':'lesson.'+id)
}
function bellExample(key,mentor){
 const name=exCo(mentor).n+' · '
 switch(key){
  case 'rival':return T('mentor.rival',{n:'Ben'})+' '+mentorCue(mentor)
  case 'coach':return exCo('theo').n+' · '+T('mentor.coach')+'. '+mentorCue('theo')
  case 'event':return T('mentor.event')
  case 'goal':return name+T('skill.hold')+' · '+T('mentor.transfer')
  case 'pause':return name+T('mentor.warm')+'. '+mentorCue(mentor)
  default:return T('bell.msg.'+key)
 }
}
async function bellLoad(box){
 const panel=$('bellPanel')
 box.dataset.loaded='1'
 panel.textContent='…'
 try{
  const {settings}=await api('/api/alerts')
  const s=settings||{types:[],from:22,until:8,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}
  const labels={rival:'bell.rival',event:'bell.event',end:'bell.end',coach:'mentor.coach',review:'rn.title',pause:'bell.pause',goal:'mentor.progress'}
  const hours=k=>'<label class="row"><span>'+esc(T(k==='from'?'bell.quiet':'bell.until'))+'</span><select id="bell-'+k+'">'+Array.from({length:24},(_,i)=>'<option value="'+i+'"'+(s[k]===i?' selected':'')+'>'+String(i).padStart(2,'0')+':00</option>').join('')+'</select></label>'
  const groups=[['tab.hero','map',['event','end']],['tab.play','swords',['rival','review']],['tab.train','target',['coach','goal','pause']]]
  const option=k=>'<div class="bellOption"><label class="trow"><input type="checkbox" value="'+k+'"'+(s.types.includes(k)?' checked':'')+'><span>'+esc(T(labels[k]))+'</span></label>'+
   '<details class="bellExample"><summary>'+esc(T('mentor.preview'))+'</summary><p class="hint">'+esc(bellExample(k,coach().id))+'</p></details></div>'
  const group=([title,ic,keys])=>'<details class="bellGroup"><summary>'+icon(ic)+' '+esc(T(title))+' <small></small></summary><fieldset aria-label="'+esc(T(title))+'">'+keys.map(option).join('')+'</fieldset></details>'
  panel.innerHTML='<p class="hint">'+esc(T('mentor.rules'))+'</p><div class="bellGroups">'+groups.map(group).join('')+'</div>'+
   '<div class="row">'+hours('from')+hours('until')+'<small>'+esc(s.zone)+'</small></div><p class="hint">'+esc(T('mentor.hours'))+'</p>'+
   '<div class="row"><button id="bellSave" type="button" class="btn pri">'+esc(T('tour.save'))+'</button><span role="status" id="bellStatus"></span></div>'
  const counts=()=>panel.querySelectorAll('.bellGroup').forEach(el=>{
   el.querySelector('summary small').textContent=el.querySelectorAll('input:checked').length+' / '+el.querySelectorAll('input').length
  })
  counts()
  panel.onchange=()=>{counts();$('bellStatus').textContent=T('rn.draft')}
  $('bellSave').onclick=async()=>{
   const inputs=Array.from(panel.querySelectorAll('input,select,button'))
   const types=inputs.filter(x=>x.checked).map(x=>x.value)
   const data={types,zone:s.zone,from:Number($('bell-from').value),until:Number($('bell-until').value)}
   inputs.forEach(x=>x.disabled=true)
   try{
    const reply=await api('/api/alerts',{method:'PUT',body:JSON.stringify(data)})
    $('bellStatus').textContent=T(reply.ok?'bell.saved':'rn.fail')
   }catch(e){$('bellStatus').textContent=T('rn.fail')}
   finally{inputs.forEach(x=>x.disabled=false)}
  }
 }catch(e){
  panel.innerHTML='<button class="btn" type="button">'+esc(T('skill.retry'))+'</button>'
  panel.firstChild.onclick=()=>bellLoad(box)
 }
}
async function bellGo(g){
 if(!/^(?:event[a-z]+|rival[a-z]+|coach[a-z]+|goal(?:take|hold|mate)?|pause)$/.test(g))return
 const before=view
 await hjSync()
 if(view!==before||mode==='match'||mode==='discuss')return
 if(g.startsWith('event')){
  const id=g.slice(5)
  HJ.open=nbItems().some(e=>['short','season'].includes(e.kind)&&e.c.id===id)?id:null
  HJ.diary=false;HJ.read=null;goTab('held')
 }else if(g.startsWith('rival')&&RV_IDS.includes(g.slice(5))){
  SPV.tab='list';goTab('spielen')
  document.querySelector('[data-sprv="'+g.slice(5)+'"]')?.focus()
 }else if(g.startsWith('coach')&&exDef(g.slice(5))){
  goTab('trainer');openCoaches()
  $('colist').children[COACHES.findIndex(c=>c.id===g.slice(5))]?.scrollIntoView?.({block:'nearest'})
 }else if(g.startsWith('goal')||g==='pause'){
  bellPractice=bellPracticeItem(g==='pause'?g:g.slice(4))
  goTab('train')
  if(view==='training')tdRender()
  if(view!=='training'){bellPractice=null;return}
  const b=$('bellPractice')||$('trainingStart')
  b?.focus()
 }
}
bellInit()
