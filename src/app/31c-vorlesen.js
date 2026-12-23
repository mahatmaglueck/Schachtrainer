/* ================= Vorlesen =================
   Spielt die fertigen Aufnahmen einer Szene Absatz für Absatz (audio/de/, erzeugt von tools/stimmen/).
   VL_FILES ist audio/de/aufnahmen.json, geliefert vom PageController: Absatz → Prüfsumme. Nicht Teil des gebauten
   Codes, damit neue Aufnahmen keinen anderen Pull-Request stören. src/build.py streicht veraltete Einträge.
   Der Knopf erscheint nur auf Deutsch und nur, wenn die ganze Szene aufgenommen ist. Startet nie von selbst.
   Abschnitte tragen data-vl, der Knopf data-vlplay. Wird die Karte neu gezeichnet, läuft der Ton weiter. */
const VL_FILES=window.__NC?.voices||{}
const VL_END={out:'out',outLose:'lose',outOther:'other'}
const VL={au:null,k:null,id:null}
function vlOutcome(s,result){return s.outOther&&['loss','draw'].includes(result)?'outOther':s.task.need==='face'&&result==='loss'?'outLose':'out'}
// Prolog: Seite → erzählte Absätze. Der Rundgang durch die App ist nicht aufgenommen.
const VL_PRO={pro1:2,pro2:1,pro5:1,pro6:2}
function vlButton(k){
 const s=hjStep(k),ids=VL_PRO[k]?Array.from({length:VL_PRO[k]},(_,i)=>k+'-'+(i+1)):s?[...s.story.map((_,i)=>i+1),...Object.keys(VL_END).filter(e=>s[e]).map(e=>VL_END[e]),'say'].map(x=>k+'-'+x):[]
 return HJ_DE()&&window.__NC?.audio&&ids.length&&ids.every(id=>VL_FILES[id])?`<button type="button" class="btn vlBtn" data-vlplay="${k}"></button>`:''
}
const vlSeen=k=>[...document.querySelectorAll(`[data-vlplay="${k}"]`)].find(b=>b.getClientRects().length)
function vlPaint(){
 document.querySelectorAll('[data-vlplay]').forEach(b=>{
  const mine=VL.k===b.dataset.vlplay,on=mine&&!VL.au.paused,html=(on?icon('pause'):icon('sound'))+`<span>${esc(T(on?'voice.pause':mine?'voice.go':'voice.play'))}</span>`
  if(b.__vl!==html)b.innerHTML=b.__vl=html
 })
 document.querySelectorAll('[data-vl]').forEach(p=>p.classList.toggle('vlOn',p.dataset.vl===VL.id))
}
function vlStop(){
 const au=VL.au
 VL.k=VL.id=null
 if(au){au.pause();au.removeAttribute('src')}
 vlPaint()
}
function vlTo(p){
 VL.id=p.dataset.vl
 VL.au.src=window.__NC.audio+VL.id+'.mp3?v='+VL_FILES[VL.id]
 VL.au.play().catch(e=>{if(VL.k&&e.name!=='AbortError')vlFail()})
 vlPaint()
 p.scrollIntoView({block:'nearest'})
}
function vlFail(){if(!VL.k)return;vlStop();hjToast(T('voice.fail'))}
// Absätze der sichtbaren Szene, in der Reihenfolge auf dem Bildschirm
const vlList=b=>[...b.parentElement.querySelectorAll('[data-vl]')].filter(p=>VL_FILES[p.dataset.vl])
function vlNext(){
 const b=vlSeen(VL.k),list=b?vlList(b):[],p=list[list.findIndex(x=>x.dataset.vl===VL.id)+1]
 if(p)vlTo(p);else vlStop()
}
function vlTap(b){
 const k=b.dataset.vlplay
 if(!VL.au){
  // Ein einziges Audio-Element: iOS lässt nur das angetippte Element weiterspielen.
  VL.au=new Audio()
  VL.au.onended=vlNext
  VL.au.onerror=vlFail
  VL.au.onplay=VL.au.onpause=vlPaint
  // Szene verlassen oder zugeklappt: Ton aus
  VL.au.ontimeupdate=()=>{if(VL.k&&!vlSeen(VL.k))vlStop()}
 }
 if(VL.k===k){
  if(VL.au.paused)VL.au.play().catch(vlFail);else VL.au.pause()
  vlPaint()
  return
 }
 const p=vlList(b)[0]
 if(p){VL.k=k;vlTo(p)}
}
function vlBind(el){
 el.querySelectorAll('[data-vlplay]').forEach(b=>b.onclick=()=>vlTap(b))
 vlPaint()
}
