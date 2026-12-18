/* Nextcloud-Glocke. Nur nach dem Aufklappen laden, keine Daten im lokalen Profil. */
function bellInit(){
 const box=$('bellSettings')
 if(!box||!window.__NC||!window.__SERVER)return
 box.classList.remove('hide')
 box.ontoggle=()=>{if(box.open&&!box.dataset.loaded)bellLoad(box)}
}
async function bellLoad(box){
 const panel=$('bellPanel')
 box.dataset.loaded='1'
 panel.textContent='…'
 try{
  const {settings}=await api('/api/alerts')
  const s=settings||{types:[],from:22,until:8,zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}
  const labels={rival:'bell.rival',event:'bell.event',end:'bell.end',coach:'tab.trainer',review:'rn.title',pause:'bell.pause',goal:'bell.goal'}
  const hours=k=>'<label class="row"><span>'+esc(T('bell.'+k))+'</span><select id="bell-'+k+'">'+Array.from({length:24},(_,i)=>'<option value="'+i+'"'+(s[k]===i?' selected':'')+'>'+String(i).padStart(2,'0')+':00</option>').join('')+'</select></label>'
  const groups=[['tab.hero','map',['event','end']],['tab.play','swords',['rival','review']],['tab.train','target',['coach','goal','pause']]]
  const group=([title,ic,keys])=>'<fieldset><legend>'+icon(ic)+' '+esc(T(title))+'</legend>'+keys.map(k=>'<label class="trow"><input type="checkbox" value="'+k+'"'+(s.types.includes(k)?' checked':'')+'><span>'+esc(T(labels[k]))+'</span></label>').join('')+'</fieldset>'
  panel.innerHTML='<div class="bellGroups">'+groups.map(group).join('')+'</div>'+
   '<div class="row">'+hours('from')+hours('until')+'<small>'+esc(s.zone)+'</small></div><div class="row"><button id="bellSave" type="button" class="btn pri">'+esc(T('tour.save'))+'</button><span role="status" id="bellStatus"></span></div>'
  panel.onchange=()=>$('bellStatus').textContent=''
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
 if(!/^(event|rival|coach|goal$|pause$)/.test(g))return
 const before=view
 if(/^(rival|coach)/.test(g))await hjSync()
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
 }else if(g==='goal'||g==='pause'){
  goTab('train')
  document.querySelector('#trainingStart')?.focus()
 }
}
bellInit()
