/* ================= Vergleich mit Großmeistern =================
   Nach einer Partie gegen einen Bot: Wie weit stimmt die Eröffnung mit Partien von Großmeistern überein, und was spielten sie,
   wo man abbog? Gezählt werden nur Züge von Großmeistern aus Turnierpartien, ohne grobe Fehler (engine/app/gm.py, line).
   Anders heißt nicht schlechter, deshalb steht hier kein Urteil. Ohne geladene Partien bleibt der Platz leer.
   Nur nach der Partie: Während des Spiels wäre es Hilfe, gegen Menschen erst recht. */
const VB_LIKE=3,VB_KNOWN=5   // So viele Partien belegen „wie Großmeister“ und eine bekannte Stellung.
function vbSay(r,side,own){
 const out={like:0,ply:-1},P=r?.plies||[];let mine=0,last=-1
 for(let i=side==='w'?0:1;i<P.length;i+=2){
  if(P[i].own>=VB_LIKE){mine++;last=i;continue}
  if(P[i].n>=VB_KNOWN&&P[i].topn>=VB_LIKE&&P[i].top!==own[i]?.uci)out.ply=i
  break
 }
 // Die ersten beiden Züge kennt fast jeder. Erst ab drei gemeinsamen lohnt sich ein Lob.
 if(mine>=3)out.like=Math.floor(last/2)+1
 const gid=out.ply>=0?P[out.ply].gid:out.like?P[last].owngid:'',d=r?.games?.[gid]
 if(!out.like&&out.ply<0)return null
 return{...out,x:out.ply>=0?P[out.ply]:null,own:own[out.ply]?.san,gid:d?gid:'',d}
}
async function vbLoad(g,side){
 if(!window.__NC||typeof api!=='function'||g.__start||!g.history().length)return
 try{
  const own=g.history({verbose:true}).slice(0,24).map(m=>({uci:m.from+m.to+(m.promotion||''),san:m.san}))
  g.__vb=vbSay(await api('/api/gm/line?moves='+own.map(m=>m.uci).join(',')),side,own)
  if(g.__vb&&game===g)draw()
 }catch(e){stErr(e)}
}
const vbName=n=>String(n||'').split(',')[0]
function vbHTML(g){
 const v=g.__vb;if(!v)return''
 const say=[v.like?T('gmv.like',{n:v.like}):'',v.x?T('gmv.here',{n:Math.floor(v.ply/2)+1,a:v.x.topn,b:v.x.n,m:de(v.x.san),own:de(v.own)}):''].filter(Boolean)
 return`<div class="geGm"><span aria-hidden="true">${icon('crown')}</span><div><p>${say.map(esc).join(' ')}</p>${v.d?`<button type="button" class="pvlink" id="vbGame">${esc(T('gmv.game',{w:vbName(v.d.white),b:vbName(v.d.black),y:String(v.d.date||'').slice(0,4)}))} ${icon('chevron','tdRight')}</button>`:''}</div></div>`
}
// Die Partie nachspielen. Zurück führt zur eigenen Ergebniskarte, unverändert.
async function vbOpen(g){
 const v=g.__vb,my=side,over=PG.over,ply=v.ply>=0?v.ply:0
 try{
  const d=await api('/api/gm/game/'+v.gid)
  if(game!==g)return
  await gmPlay(d,{gid:v.gid,side:ply%2?'b':'w',label:T('gmv.back'),back:()=>{
   SPV.sel=false;mode='play';game=g;side=my;PG.over=over;flip=my==='b';prevKey=null;VW.k=null
   $('nav').classList.remove('hide');spSync();draw();window.scrollTo(0,0);document.querySelector('#vbGame')?.focus({preventScroll:true})
  }})
 }catch(e){stErr(e);if(game===g)hjToast(T('find.err'),'')}
}
