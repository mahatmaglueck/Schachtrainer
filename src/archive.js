/* Automatische Ablage, getrennt vom manuellen Export mit privaten Kommentaren. */
function pgnArchiveClient(base){
 const nc=window.__NC
 if(!nc?.archive)return ()=>{}
 const revisions=new Map()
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
  else throw Error('PGN')
  headers['Content-Type']='application/x-chess-pgn;charset=utf-8'
  const saved=await fetch(url,{...opt,method:'PUT',body})
  if(!saved.ok)throw Error(T('mx.conflict'))
  ls.set(key,saved.headers.get('ETag')||'')
  revisions.set(d.id,stamp)
 }
 let pending=false,running=false,includeMatches=false
 const changed=new Set()
 function problem(e){
  stErr(e,'PGN')
  if(!$('glmsg')||$('pgnArchiveStatus'))return
  const el=document.createElement('button')
  el.type='button';el.className='btn';el.id='pgnArchiveStatus'
  el.textContent='PGN · '+(e.message===T('mx.conflict')?e.message:T('rn.fail'))
  el.onclick=()=>{el.remove();queue(true)}
  $('glmsg').after(el)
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
    do{
     const page=await base('api/archive',{method:'POST',body:JSON.stringify({after,games,only})})
     for(const d of page.matches)try{await match(d)}catch(e){problem(e)}
     after=page.next;games=page.more
     if(games||after>=0)await new Promise(r=>setTimeout(r,150))
    }while(games||after>=0)
   }
  }catch(e){problem(e)}finally{running=false}
 }
 setTimeout(()=>queue(true),600)
 return queue
}
