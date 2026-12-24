// Dieselben Figuren wie im Trainer auf diesem Gerät
try{document.documentElement.dataset.pieces=localStorage.getItem('ot-pieces')||'geschnitzt'}catch{}
const find=s=>document.querySelector(s),board=find('#board'),title=find('h1'),msg=find('p')
const comment=find('#comment'),select=find('#games'),save=find('#save'),editor=find('#editor')
const headers={requesttoken:cfg.token,'X-Requested-With':'XMLHttpRequest'}
const options={headers,redirect:'error',cache:'no-store',mode:'same-origin'}
let ground,games,source,url,index=0,k=0,edit=-1,etag,busy=false,writable=false
const current=()=>games[index].steps[k]
const dirty=()=>!find('article').hidden&&!editor.hidden&&comment.value!==(current().notes[edit]?.text||'')
const allow=()=>!busy&&(!dirty()||confirm(t('rn.draft')+' · '+t('pick.cancel')+'?'))
window.addEventListener('beforeunload',event=>{if(busy||dirty()){event.preventDefault();event.returnValue=''}})
function button(parent,text,fn){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.append(b);return b
}
function editNote(n){
 edit=n;comment.value=current().notes[n]?.text||''
 for(const [i,b] of [...find('#notes').children].entries())b.hidden=i===n
 save.disabled=!comment.value.trim()&&n===-1
 save.textContent=n>=0&&!comment.value.trim()?t('rn.delete'):t('tour.save')
 find('#cancel').hidden=n===-1&&!dirty()
}
function draw(){
 const step=current(),g=new Chess(step.fen),last=step.last||''
 if(!ground)ground=Chessground(board.firstElementChild,{viewOnly:true,coordinates:true,drawable:{enabled:false,visible:false},animation:{enabled:!matchMedia('(prefers-reduced-motion: reduce)').matches,duration:200}})
 ground.set({fen:step.fen,turnColor:g.turn()==='w'?'white':'black',check:g.in_check(),lastMove:last?[last.slice(0,2),last.slice(2,4)]:undefined})
 board.setAttribute('aria-label',(step.label||t('mx.start'))+' · '+step.fen)
 find('output').textContent=step.label||t('mx.start')
 find('#prev').disabled=k===0
 find('#next').disabled=k===games[index].steps.length-1
 const list=find('#moves')
 list.querySelector('[aria-current]')?.removeAttribute('aria-current')
 const active=list.children[k];active.setAttribute('aria-current','true')
 list.scrollTop+=active.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight/2+active.offsetHeight/2
 find('#notes').replaceChildren()
 step.notes.forEach((note,i)=>{
  const b=button(find('#notes'),note.text,()=>{if(allow()){editNote(i);comment.focus()}})
  b.disabled=editor.hidden
 })
 find('label').textContent=t('mx.notes')+' · '+(step.label||t('mx.start'))
 editNote(-1);msg.textContent=''
}
function jump(i){if(i>=0&&i<games[index].steps.length&&allow()){k=i;draw()}}
function gameName(g){
 const h=g.tags
 return [h.White||'?',h.Black||'?'].join(' – ')+' · '+(h.Result||g.end||'*')
}
function openGame(i,ply=0){
 index=i;select.value=String(i)
 const game=games[i]
 title.hidden=games.length>1
 title.textContent=gameName(game)
 find('article').hidden=true
 try{
  pgnReplay(game)
  k=Math.min(ply,game.steps.length-1)
  find('#moves').replaceChildren()
  game.steps.forEach((step,j)=>button(find('#moves'),(step.label||t('mx.start'))+(step.notes.length?' •':''),()=>jump(j)))
  find('pre').textContent=source;find('article').hidden=false;draw()
 }catch(e){msg.textContent=t('rn.unavailable')}
}
select.onchange=()=>{if(allow())openGame(+select.value);else select.value=String(index)}
find('#prev').onclick=()=>jump(k-1);find('#next').onclick=()=>jump(k+1)
find('#prev').ariaLabel=t('mx.prev');find('#next').ariaLabel=t('mx.next')
find('#back').textContent=t('tour.back')
find('#back').onclick=()=>{if(history.length>1)history.back();else location.assign(cfg.files)}
find('#cancel').textContent=t('pick.cancel')
find('#cancel').onclick=()=>{if(allow()){editNote(-1);msg.textContent=''}}
comment.oninput=()=>{
 msg.textContent=dirty()?t('rn.draft'):''
 save.disabled=!dirty()||/[{}]/.test(comment.value)
 if(/[{}]/.test(comment.value))msg.textContent=t('rn.draft')+' · { }'
 save.textContent=edit>=0&&!comment.value.trim()?t('rn.delete'):t('tour.save')
 find('#cancel').hidden=false
}
save.onclick=async()=>{
 if(!writable||!etag||busy||!dirty()||(!comment.value.trim()&&!confirm(t('rn.delete')+'?')))return
 busy=save.disabled=comment.readOnly=true
 try{
  const next=pgnChange(source,current(),edit,comment.value)
  const parsed=pgnParts(next)
  pgnReplay(parsed[index])
  const r=await fetch(url,{...options,method:'PUT',headers:{...headers,'If-Match':etag,'Content-Type':'application/x-chess-pgn;charset=utf-8'},body:next})
  if(r.status===412){msg.textContent=t('mx.conflict');return}
  if(!r.ok)throw Error('PGN')
  source=next;games=parsed;etag=r.headers.get('ETag');editor.hidden=!etag
  openGame(index,k);msg.textContent=t('rn.saved')
 }catch(e){msg.textContent=t('rn.fail')}
 finally{busy=comment.readOnly=false;save.disabled=!dirty()}
}
async function start(){
 const [path,write]=JSON.parse(decodeURIComponent(location.hash.slice(1)))
 if(typeof path!=='string'||!/^\/.+\.pgn$/i.test(path)||path.split('/').some(s=>s==='.'||s==='..')||path.includes('\\'))throw Error('PGN')
 url=cfg.dav+path.split('/').map(encodeURIComponent).join('/')
 find('small').textContent='Schachtrainer · '+path.split('/').pop()
 const r=await fetch(url,options)
 if(!r.ok||Number(r.headers.get('Content-Length'))>2097152)throw Error('PGN')
 const bytes=await r.arrayBuffer()
 if(bytes.byteLength>2097152)throw Error('PGN')
 source=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
 games=pgnParts(source);etag=r.headers.get('ETag')
 writable=write===true&&!!etag;editor.hidden=!writable
 select.hidden=games.length<2
 games.forEach((g,i)=>select.add(new Option((i+1)+'. '+gameName(g),String(i))))
 openGame(0)
}
start().catch(()=>{msg.textContent=t('rn.unavailable')})
