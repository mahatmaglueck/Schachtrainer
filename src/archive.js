/* Automatische Ablage, getrennt vom manuellen Export mit privaten Kommentaren. */
function pgnArchiveClient(base){
 const nc=window.__NC
 if(!nc?.archive)return ()=>{}
 const revisions=new Map()
 const httpError=status=>Object.assign(Error('PGN'),{status})
 async function match(d){
  const stamp=JSON.stringify([d.rev,d.uci.length,d.result])
  if(revisions.get(d.id)===stamp)return
  const path='/Schachtrainer/Partien/'+new Date(d.created*1000).toISOString().slice(0,7).replace('-','/')+'/Match-'+d.id+'.pgn'
  const url=nc.webroot+'/remote.php/dav/files/'+encodeURIComponent(nc.uid)+path
  const headers={'X-Requested-With':'XMLHttpRequest'},opt={headers,redirect:'error',cache:'no-store'}
  const body=mtPGN(d),key='ot-match-pgn-etag-'+JSON.stringify([nc.uid,d.id])
  const file=await fetch(url,opt)
  if(file.ok){
   if(Number(file.headers.get('Content-Length'))>100000)throw Error('PGN')
   const text=await file.text(),tag=file.headers.get('ETag')
   if(text===body){revisions.set(d.id,stamp);if(tag)ls.set(key,tag);return}
   // Nur eine unveränderte, noch laufende Vorversion aus dieser Partie ersetzen.
   const old=new Chess()
   if(!tag||!old.load_pgn(text,{sloppy:true}))throw Error(T('mx.conflict'))
   const n=old.history().length
   if(n>d.uci.length||text!==mtPGN({...d,result:'*',uci:d.uci.slice(0,n)}))throw Error(T('mx.conflict'))
   headers['If-Match']=tag
  }else if(file.status===404)headers['If-None-Match']='*'
  else throw httpError(file.status)
  headers['Content-Type']='application/x-chess-pgn;charset=utf-8'
  const saved=await fetch(url,{...opt,method:'PUT',body})
  if(!saved.ok)throw saved.status===412?Error(T('mx.conflict')):httpError(saved.status)
  ls.set(key,saved.headers.get('ETag')||'')
  revisions.set(d.id,stamp)
 }
 let pending=false,running=false,includeMatches=false
 const changed=new Set()
 function problem(e){
  stErr(e,'PGN')
  if(!$('glmsg')||$('pgnArchiveStatus'))return
  const el=document.createElement('div'),retry=document.createElement('button')
  el.id='pgnArchiveStatus';el.setAttribute('role','status')
  const code=e.status||0
  const reason=e.message===T('mx.conflict')?'mx.conflict':
   ['archive.private','archive.write','archive.space'].includes(e.message)?e.message:
   code===507?'archive.space':code===403?'archive.write':e instanceof TypeError?'archive.network':'archive.pending'
  el.textContent=T('archive.label')+' · '+T(reason)+(code?' ('+code+')':'')
  retry.type='button';retry.className='btn';retry.textContent=T('game.retry')
  retry.onclick=()=>{el.remove();queue(true)}
  el.append(retry);$('glmsg').after(el)
 }
 async function request(args){
  for(let n=0;;n++){
   try{
    const page=await base('api/archive',{method:'POST',body:JSON.stringify(args)})
    if(!Array.isArray(page.matches)||!Number.isInteger(page.next)||page.next>=0&&page.next<=args.after)throw Error('PGN')
    return page
   }catch(e){
    if(n>=2||!(e instanceof TypeError||[423,502,503,504].includes(e.status)))throw e
    await new Promise(resolve=>setTimeout(resolve,500*(n+1)))
   }
  }
 }
 async function queue(matches=false){
  pending=true
  if(matches===true)includeMatches=true
  else if(Number.isSafeInteger(matches)&&matches>0)changed.add(matches)
  if(running)return
  running=true
  try{
   while(pending||changed.size){
    const only=includeMatches?0:changed.values().next().value||0
    if(includeMatches)changed.clear()
    else changed.delete(only)
    let after=includeMatches||only?0:-1,games=true
    pending=includeMatches=false
    // Ein Fehler der Freundespartien darf die nächsten Importseiten nicht verhindern.
    while(games){
     try{games=(await request({after:-1,games:true,only:0})).more}
     catch(e){problem(e);break}
     if(games)await new Promise(r=>setTimeout(r,150))
    }
    while(after>=0){
     const page=await request({after,games:false,only})
     for(const d of page.matches)try{await match(d)}catch(e){problem(e)}
     after=page.next
     if(after>=0)await new Promise(r=>setTimeout(r,150))
    }
   }
  }catch(e){problem(e)}finally{running=false}
 }
 if(typeof document!=='undefined'){
  const resume=()=>{if(!document.hidden&&navigator.onLine!==false&&$('pgnArchiveStatus')){$('pgnArchiveStatus').remove();queue(true)}}
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('online',resume)
 }
 setTimeout(()=>queue(true),600)
 return queue
}
