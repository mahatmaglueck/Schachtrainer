/* Kommentare ausschließlich aus der PGN-Hauptvariante lesen. Keine Rollen aus Importen. */
function lpTags(txt){
 const rows=[],tokens=String(txt).replace(/^\s*\[\w+\s+"[^\n]*"\]\s*$/gm,'').replace(/;[^\n]*/g,'').match(/\{[^}]*\}|[()]|[^\s{}()]+/g)||[]
 let depth=0,ply=-1
 for(const t of tokens){
  if(t==='('){depth++;continue}
  if(t===')'){depth=Math.max(0,depth-1);continue}
  if(depth)continue
  if(t.startsWith('{')){if(ply>=0)rows.push([ply,t.slice(1,-1)]);continue}
  if(/^(?:[KQRBN]?[a-h1-8]?x?[a-h][1-8]|[O0]-[O0])/.test(t.replace(/^\d+\.+/,'')))ply++
 }
 return rows
}
function lpReadClocks(txt){
 const clocks={}
 for(const [i,t] of lpTags(txt)){
  const m=t.match(/\[%clk (\d{1,3}):([0-5]\d):([0-5]\d(?:\.\d+)?)\]/)
  if(m)clocks[i]=3600*Number(m[1])+60*Number(m[2])+Number(m[3])
 }
 return clocks
}
function lpReadNotes(txt){
 const notes={}
 for(const [i,t] of lpTags(txt))if(/^\s*\[%trainer [^\]]{1,160}\]/.test(t))(notes[i]||=[]).push(t.trim().slice(0,2048))
 return notes
}
function lpWriteNotes(pgn,notes){
 if(!notes||!Object.keys(notes).length)return pgn
 let i=0
 return pgn.replace(/^\[.*\]$|\{[^}]*\}|(?:^|\s)(?:[KQRBN]?[a-h1-8]?x?[a-h][1-8](?:=[QRBN])?|O-O(?:-O)?)[+#]?(?=\s|$)/gm,m=>{
  if(m.startsWith('[')||m.startsWith('{'))return m
  const lines=notes[i++]||[]
  return m+lines.map(v=>' {'+v.replace(/[{}\r\n]/g,' ')+'}').join('')
 })
}
function lpShowNotes(el,lines){
 for(const s of lines||[]){
  const p=document.createElement('p');p.className='hint';p.textContent=s;el.append(p)
 }
}
function lpReport(el,fen,move){
 if(!window.__NC||!fen||!move||!el||el.querySelector('[data-lp-report]'))return
 const text=el.textContent.slice(0,480),b=document.createElement('button')
 b.type='button';b.className='btn sm';b.dataset.lpReport='';b.textContent=T('lp.report')
 b.onclick=()=>lpInbox(fen,move,text)
 el.append(b)
}
async function lpInbox(fen,move,text){
 const key=fen.split(' ').slice(0,4).join(' ')+' '+move
 const w=hjModal('lpInbox',esc(T('lp.report')),'<p role="status">…</p>')
 const body=w.querySelector('.ced-b')
 const error=()=>{const p=document.createElement('p');p.textContent=T('rn.unavailable');body.append(p)}
 const post=async(method,data)=>{
  try{
   const r=await api('/api/content',{method,body:JSON.stringify(data)})
   if(!r.ok)throw Error()
   body.textContent=T('lp.submit')
  }catch(e){error()}
 }
 try{
  const path='/api/content?key='+encodeURIComponent(key),data=await api(path)
  if(!w.__done||!body.isConnected)return
  body.innerHTML='<p>'+esc(text)+'</p><p>'+esc(fen+' · '+move)+'</p>'
  const field=(tag,label)=>{const a=document.createElement(tag);a.setAttribute('aria-label',label);a.maxLength=460;body.append(a);return a}
  const action=(label,fn)=>{const b=field('button',label);b.type='button';b.className='btn';b.textContent=label;b.onclick=fn}
  const group=field('select',T('lp.group'))
  for(const id of data.groups||[])group.add(new Option(id==='@'?T('lp.admin'):id.slice(2),id))
  const note=field('textarea',T('lp.note'));note.placeholder=T('lp.note')
  action(T('lp.send'),()=>post('POST',{scope:group.value,fen,move,version:'1.84.0',text:text+'\n'+note.value}))
  const draft=fen+'\n'+move+'\n1.84.0'
  action(T('lp.github'),()=>window.open('https://github.com/mahatmaglueck/Schachtrainer/issues/new?body='+encodeURIComponent(draft),'_blank','noopener,noreferrer'))
  const render=items=>{
   for(const row of items){
    const p=document.createElement('p');p.textContent=(row.scope_id==='@'?T('lp.admin'):row.scope_id.slice(2))+' · '+row.content_key;body.append(p)
    if(row.annotation)lpShowNotes(body,[T('lp.club')+' · '+row.annotation])
    if(!row.edit)continue
    lpShowNotes(body,[row.report])
    const a=field('textarea',T('lp.note'));a.value=row.annotation
    const save=value=>post('PUT',{scope:row.scope_id,id:Number(row.id),revision:row.revision,text:value})
    action(T('lp.publish'),()=>{if(a.value.trim())save(a.value)})
    if(row.annotation)action(T('lp.revoke'),()=>save(''))
   }
  }
  render(data.items||[])
  if(data.manage)action(T('lp.group'),async()=>{try{const all=await api('/api/content');body.replaceChildren();render(all.items||[])}catch(e){error()}})
 }catch(e){error()}
}
