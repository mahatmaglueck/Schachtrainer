/* ================= Ein Profil für alle =================
   Du, Reisefiguren, nachgebaute Spieler, eigene Gegner, Trainer und Nextcloud-Spieler nutzen denselben Kopf und dieselben Abschnitte:
   Bild, Elo und Quelle · Knöpfe · Das fällt auf · Spielstärke · Eröffnungen · Taktik · Endspiele · Partien.
   Dein Profil ist der Reiter „Profil“, alle anderen öffnen als Dialog (#cpw). Abschnitte ohne Daten entfallen. */
const PR_GAMES=new Map(),PR_MAX=20
let prKey=null,prSeq=0
const prBot=c=>c.bot?SP.bots.find(b=>b.id===c.bot)?.profile||null:null
const prNum=(x,n=0)=>Number(x).toLocaleString(LANG||'de',{maximumFractionDigits:n,minimumFractionDigits:n})
const prPct=x=>prNum(x*100,x<.1?1:0)+' %'
function prRow(label,value,share){
 return `<div class="prRow"><span>${esc(label)}</span><b>${esc(value)}</b>${Number.isFinite(share)?`<span class="bar" aria-hidden="true"><i data-ui="width" style="--ui-width:${Math.max(0,Math.min(100,Math.round(share)))}%"></i></span>`:''}</div>`
}
function prSec(id,title,body){return body?`<section class="prSec" data-pr="${id}" aria-labelledby="pr-${id}"><h3 class="gl-h" id="pr-${id}" tabindex="-1">${esc(title)}</h3>${body}</section>`:''}
const prList=rows=>rows.length?`<ul class="prList">${rows.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''

/* Deine gespeicherten Partien gegen eine Figur, neueste zuerst */
function prVersus(c){
 const name=c.n.toLowerCase()
 return(TV.data?.games||[]).filter(g=>g.my_color&&String((g.my_color==='w'?g.black:g.white)||'').split(' (≈')[0].replace(/-Bot$/,'').toLowerCase()===name)
}
function prOpenings(games,color){
 const n={}
 for(const g of games)if(g.opening&&(!color||g.my_color===color)){const k=g.opening.split(':')[0].trim();n[k]=(n[k]||0)+1}
 return Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,3)
}
function prMotifs(games){
 const m={hang:0,mated:0,mate:0}
 for(const g of games)for(const k in m)m[k]+=g.summary?.mot?.[k]||0
 return m
}
const prScore=g=>g.result==='1/2-1/2'?'½':!g.result||g.result==='*'?'–':g.result===(g.my_color==='w'?'1-0':'0-1')?'1':'0'

/* ---------- Kopf ---------- */
function prHead(D){
 const src=D.source,tag=src?.url?'a':src?.act?'button':'span',attr=src?.url?` href="${esc(src.url)}" target="_blank" rel="noopener noreferrer"`:src?.act?` type="button" data-prsrc="${src.act}"`:''
 return `<header class="prHead cp-${D.kind}"><span class="prPic"${D.pic}>${D.face||''}</span>
 <div class="prWho"><b class="cpname">${esc(D.n)}</b>${D.sub?`<small>${esc(D.sub)}</small>`:''}
 <span class="prElo"><b>${D.elo?prNum(D.elo).replace(/\D/g,''):'–'}</b> Elo</span>
 ${src?`<${tag} class="prSource"${attr}>${icon(src.act?'search':src.url?'link':'user')} <span>${esc(T('pr.source',{n:src.n}))}</span></${tag}>`:''}
 ${D.lock?`<small class="cplock">${icon('lock')} ${esc(D.lock)}</small>`:''}</div>
 ${D.q?`<q class="cpq">${esc(D.q)}</q>`:''}</header>
 ${D.acts.length?`<nav class="prActs" aria-label="${esc(D.n)}">${D.acts.map(([k,t,pri])=>`<button type="button" class="btn${pri?' pri':''}" data-pract="${k}">${esc(t)}</button>`).join('')}${prCanFav(D)?mkStar(D.key,D.n):''}</nav>`:prCanFav(D)?`<nav class="prActs" aria-label="${esc(D.n)}">${mkStar(D.key,D.n)}</nav>`:''}`
}
const prCanFav=D=>D.kind==='gm'||!!D.c&&!D.lock

/* ---------- Daten je Art ---------- */
const PR_GM=new Map()
function prGm(key){
 const id=+key.slice(3),X=PR_GM.get(id)||{},p=X.d?.player||GM_SEEN.get(id)
 if(!p)return null
 const games=X.d?X.d.record.reduce((a,b)=>a+b):p.games,acc=pfAccount(p.name)
 return{key,id,kind:'gm',n:gmName(p.name),sub:[T('gm.title1'),gmLand(p.fed),p.inactive?T('gm.inactive'):''].filter(Boolean).join(' · '),elo:p.elo,p,x:X,games,acc,tags:[],pic:'',face:icon('user'),
  source:{n:'FIDE',url:'https://ratings.fide.com/profile/'+id},acts:[...(games?[['analyse',T('gm.games'),true]]:[]),...(acc&&!pfBot({site:'chesscom',name:acc})?[['build',T('find.build')]]:[])]}
}
function prGmBody(D){
 const {p,x}=D,d=x.d,r=d?.record||[0,0,0],n=r[0]+r[1]+r[2],open=k=>(d?.open?.[k]||[]).map(([o,c])=>o+' · '+c).join(', '),per=k=>prNum(d[k]/d.moves*100,1)
 return(x.err?`<p class="hint" role="alert">${esc(T('find.err'))}</p>`:!d?`<p class="hint" role="status">${esc(T('find.busy'))}</p>`:'')+'<div class="prGrid">'+
  prSec('strength',T('pr.strength'),(p.rapid?prRow(T('gm.rapid'),String(p.rapid)):'')+(p.blitz?prRow('Blitz',String(p.blitz)):'')+(n?prRow(T('gm.record'),r.join(' · '),(r[0]+r[1]/2)/n*100):'')+(p.born?prRow(T('gm.born'),String(p.born)):''))+
  prSec('open',T('sub.openings'),(open('w')?prRow(T('pick.white'),open('w')):'')+(open('b')?prRow(T('pick.black'),open('b')):''))+
  prSec('tac',T('pr.tactics'),d?.moves?prRow(T('pr.blunders'),per('blunders'))+prRow(T('pr.errors'),per('mistakes'))+`<p class="hint">${esc(T('gm.sample',{n:d.rated}))}</p>`:'')+
  prSec('end',T('sub.endgames'),Object.entries(d?.ends||{}).map(([k,c])=>prRow(T('pr.end.'+k),gmCount(c))).join(''))+'</div>'+
  prSec('games',T('pr.games'),D.games?`<div id="gmList" data-id="${D.id}"></div>`:`<p class="hint">${esc(T('gm.nogames'))}</p>`)
}
async function prGmLoad(id){
 if(PR_GM.get(id)?.d)return
 PR_GM.set(id,{})
 try{PR_GM.set(id,{d:await api('/api/gm/'+id+'/profile')})}catch(e){PR_GM.set(id,{err:true})}
 prPaint('gm:'+id)
}
function prOther(key){
 if(key.startsWith('gm:'))return prGm(key)
 const D=cpData(key)
 if(!D||D.kind==='me')return null
 const base={key,kind:D.kind,n:D.n,sub:D.sub,q:D.q,desc:D.desc,elo:D.elo,lock:D.lock,tags:D.tags||[],pic:hjAv(key),face:'',acts:[]}
 if(D.kind==='nc'){
  const row=HJ.board.list[+key.slice(3)]
  return{...base,pic:'',face:row.uid?`<img alt="" src="${cpBase()}/index.php/avatar/${encodeURIComponent(row.uid)}/256">`:esc(String(row.name).slice(0,1)),source:{n:'Nextcloud'},tot:D.tot,eh:D.eh,best:D.best,priv:D.priv,tags:[...base.tags,...(D.ach||[]).map(a=>['ok',a.t+(a.lv>1?' ×'+a.lv:'')])]}
 }
 if(D.kind==='coach')return{...base,face:HJ_PORT.includes(key)?'':esc(D.n.slice(0,1)),elo:0,source:{n:T('pr.story')},acts:D.acts.map(([k,t])=>[k,t,true])}
 const c=allOpp().find(x=>x.id===key)||CHARS.find(x=>x.id===key)
 const source=c.bot?{n:c.site==='lichess'?'Lichess':'Chess.com',act:'find'}:c.custom?{n:T('pr.custom'),act:'edit'}:{n:T('pr.story')}
 // Eröffnungen stehen im eigenen Abschnitt, nicht noch einmal als Merkmal.
 const openings=[...(c.ow||[]),...(c.ob||[]),...(c.fav||[])]
 return{...base,tags:base.tags.filter(([,t])=>!openings.some(o=>t===o||t.endsWith(': '+o))),c,face:HJ_PORT.includes(key==='schatten'?'held':key)?'':c.bot?icon('user'):esc(c.e||'♟'),source,
  acts:D.acts.length?[['prep',T('pr.prep')],['play',T('pr.play'),true],['analyse',T('pr.analyse')]]:[]}
}
function prOtherBody(D){
 if(D.kind==='gm')return prGmBody(D)
 const c=D.c
 if(!c){
  const t=D.tot,rows=t&&t[0]+t[1]+t[2]?prRow(T('pr.record'),t[0]+' : '+t[2],t[0]/(t[0]+t[1]+t[2])*100):''
  return(D.desc?`<p>${esc(D.desc)}</p>`:'')+(D.priv?`<p class="hint">${esc(stT(['Mehr zeigt dieser Spieler nicht – er hat seine Charakterseite nicht freigegeben.','This player doesn’t show more – they haven’t shared their character page.']))}</p>`:'')+
   prSec('find',T('pr.find'),prTags(D.tags))+prSec('strength',T('pr.strength'),rows+(D.eh?.length>2?cpSpark(D.eh,D.best):''))
 }
 const P=prBot(c),A=P?.analysis||{},big=A.analysed>=20&&A.moves>=400,games=prVersus(c),mot=prMotifs(games),mine=(HJ.s.opp||{})[c.id]||{}
 // Botpartien stehen in der Bilanz der Reise und oft auch auf dem Server. Die vollständigere Zählung gilt, andere Quellen kommen hinzu.
 const count=trainer=>['1','½','0'].map(s=>games.filter(g=>(g.source==='trainer')===trainer&&prScore(g)===s).length),sum=a=>a[0]+a[1]+a[2]
 const saved=count(true),journey=[mine.w||0,mine.d||0,mine.l||0],other=count(false)
 const [w,d,l]=(sum(journey)>=sum(saved)?journey:saved).map((n,i)=>n+other[i])
 const n=w+d+l,acc=games.map(g=>g.summary?.acc).filter(Number.isFinite),labels=T('lp.metrics').split(' · ')
 const at=k=>labels[['captures','checks','early_queen','castle_long','castle_ply','eroeffnung','mittelspiel','endspiel'].indexOf(k)]
 const traits=(P?.traits||[]).filter(t=>at(t.key))
 const find=[...traits.map(t=>t.key==='castle_ply'?T(t.z>0?'pr.castle.late':'pr.castle.soon'):T(t.z>0?'pr.more':'pr.less',{x:at(t.key)})),...['hang','mated','mate'].filter(k=>mot[k]).map(k=>T('pr.mot.'+k,{n:c.n,k:mot[k]}))]
 const names=x=>(x||[]).slice(0,3).map(o=>Array.isArray(o)?o[0]:o).join(', ')
 const white=names(P?P.fav_w:c.ow),black=names(P?P.fav_b:c.ob),vs=prOpenings(games)
 const phase=k=>big&&A.phases?.[k]?.n>=200?A.phases[k]:null,end=phase('endspiel')
 const kinds=prEndKinds(PR_GAMES.get(D.key)?.games||[])
 return(D.desc&&!P?`<p>${esc(D.desc)}</p>`:'')+
  prSec('find',T('pr.find'),prList(find)+(P?'':prTags(D.tags)))+
  '<div class="prGrid">'+
  prSec('strength',T('pr.strength'),(n?prRow(T('pr.record'),w+' : '+l,(w+d/2)/n*100):'')+(acc.length?prRow(T('pr.acc'),Math.round(acc.reduce((a,b)=>a+b)/acc.length)+' %',acc.reduce((a,b)=>a+b)/acc.length):'')+
   (big?prRow(T('pr.blunders'),prNum(A.rates.blun*100,1))+prRow(T('pr.errors'),prNum(A.rates.mist*100,1)):'')+(P?`<p class="hint">${esc(T('lp.sample',{g:A.analysed||0,n:A.moves||0}))}</p>`:''))+
  prSec('open',T('sub.openings'),(white?prRow(T('pick.white'),white):'')+(black?prRow(T('pick.black'),black):'')+(vs.length?prRow(T('pr.against'),vs.map(([k,x])=>k+' · '+x).join(', ')):''))+
  prSec('tac',T('pr.tactics'),traits.filter(t=>!['castle_ply','eroeffnung','mittelspiel','endspiel'].includes(t.key)).map(t=>prRow(at(t.key),T('pr.usual',{a:prPct(t.value),b:prPct(t.mean)}))).join('')+
   [['eroeffnung','tv.net.open'],['mittelspiel','tv.net.mid']].filter(([k])=>phase(k)).map(([k,t])=>prRow(T(t)+' · '+T('pr.blunders'),prNum(phase(k).blun*100,1))).join(''))+
  prSec('end',T('sub.endgames'),(end?prRow(T('pr.blunders'),prNum(end.blun*100,1)):'')+kinds.map(([k,x])=>prRow(T('pr.end.'+k),gmCount(x))).join(''))+
  '</div>'+prSec('games',T('pr.games'),prGamesHTML(D,games))+(mkOwn(c)?prSec('manage',T('mk.manage'),'<div class="rnActions">'+mkManage(c)+'</div>'):'')
}
function prTags(tags){return tags.length?`<div class="cptags">${tags.map(([c,t])=>`<span class="cptag ${c}">${c==='hot'?icon('flame')+' ':''}${esc(t)}</span>`).join('')}</div>`:''}

/* Endspielart nach den Figuren beim Eintritt: höchstens je eine Schwer- oder zwei Leichtfiguren */
function prEndKind(fen){
 const p=fen.split(' ')[0].replace(/[^a-z]/gi,'').toLowerCase(),n=k=>p.split(k).length-1,q=n('q'),r=n('r'),m=n('b')+n('n')
 if(q*9+r*5+m*3>20)return''
 return !q&&!r&&!m?'pawn':q&&!r&&!m?'queen':r&&!q&&!m?'rook':m&&!q&&!r?'minor':'mixed'
}
function prEndKinds(games){
 const n={}
 for(const g of games)if(g.end)n[g.end]=(n[g.end]||0)+1
 return Object.entries(n).sort((a,b)=>b[1]-a[1])
}

/* ---------- Partien ---------- */
function prGameRow(title,info,attr,label){
 return `<div class="trow pfrow"><span class="tgh"><b>${esc(title)}</b><small>${esc(info.filter(Boolean).join(' · '))}</small></span><button type="button" class="btn" ${attr} aria-label="${esc(label+': '+title)}">${esc(label)}</button></div>`
}
const prDay=t=>t?new Date(t*1000).toLocaleDateString(LANG||'de',{day:'numeric',month:'short',year:'numeric'}):''
function prMineRows(games,name){
 return games.slice(0,5).map(g=>prGameRow(name||String((g.my_color==='w'?g.black:g.white)||'?').split(' (≈')[0],[prScore(g),prDay(g.played_at),(g.opening||'').split(':')[0],g.summary?T('pr.done')+(g.summary.acc!=null?' '+g.summary.acc+' %':''):''],`data-prgame="${g.id}"`,T('pr.analyse'))).join('')
}
function prGamesHTML(D,mine){
 const X=PR_GAMES.get(D.key),sub=t=>`<h4 class="ngl">${esc(t)}</h4>`
 const own=mine.length?(D.c.bot?sub(T('pr.yours')):'')+`<div class="tbox">${prMineRows(mine,D.c.n)}</div>`:''
 if(!D.c.bot)return own||`<p class="hint">${esc(T('pr.none'))}</p>`
 const theirs=X?.busy?`<p class="hint" role="status">${esc(T('pr.loading'))}</p>`:X?.games?X.games.length?`<div class="tbox">${X.games.map((g,i)=>prGameRow(g.opp,[g.score,prDay(g.at),g.d.opening.split(':')[0]],`data-prplay="${i}"`,T('gm.play'))).join('')}</div>`:`<p class="hint">${esc(T('pr.none'))}</p>`:
  (X?.err?`<p class="hint" role="alert">${esc(T(X.err))}</p>`:'')+`<button type="button" class="btn" data-prload>${esc(T('pr.load',{n:D.c.n}))}</button>`
 return own+sub(T('pr.theirs',{n:D.c.n}))+theirs
}
/* Öffentliche Partien nur auf Knopfdruck und direkt im Browser. Sie zählen nicht zu deinen Partien. */
async function prFetch(c){
 const name=c.n.toLowerCase(),out=[]
 const add=(san,x)=>{
  if(san.length<24)return
  const g=new Chess()
  let end=''
  for(const s of san){if(!g.move(s,{sloppy:true}))return;if(!end)end=prEndKind(g.fen())}
  const white=x.white.toLowerCase()===name,win=white?'1-0':'0-1'
  out.push({opp:white?x.black:x.white,at:x.at,end,side:white?'w':'b',score:x.result==='1/2-1/2'?'½':x.result===win?'1':'0',
   d:{san,eval:x.eval,white:x.white,black:x.black,result:x.result,date:new Date(x.at*1000).toISOString().slice(0,10).replaceAll('-','.'),event:x.event,opening:x.opening||'',url:x.url,pgn:x.pgn||'',plain:c.site==='lichess'?'Lichess':'Chess.com'}})
 }
 if(c.site==='lichess'){
  if((PF.pause.lichess||0)>Date.now())throw Object.assign(Error('pause'),{pause:true})
  const r=await fetch('https://lichess.org/api/games/user/'+encodeURIComponent(c.n)+'?'+new URLSearchParams({max:PR_MAX,opening:'true',evals:'true',pgnInJson:'true',clocks:'false',perfType:'blitz,rapid,classical'}),{headers:{Accept:'application/x-ndjson'}})
  if(r.status===429){PF.pause.lichess=Date.now()+60000;throw Object.assign(Error('pause'),{pause:true})}
  if(!r.ok)throw Error(String(r.status))
  for(const line of (await r.text()).split('\n')){
   if(!line.trim())continue
   const g=JSON.parse(line),who=k=>g.players?.[k]?.user?.name||'Stockfish'
   if(g.variant!=='standard'||!g.moves)continue
   add(g.moves.split(' '),{white:who('white'),black:who('black'),at:Math.floor(g.createdAt/1000),result:g.winner==='white'?'1-0':g.winner==='black'?'0-1':'1/2-1/2',
    eval:g.analysis?.map(a=>a.mate!==undefined?'#'+a.mate:a.eval),event:'Lichess · '+g.speed,opening:g.opening?.name,url:'https://lichess.org/'+g.id,pgn:g.pgn})
  }
  return out
 }
 const base='https://api.chess.com/pub/player/'+encodeURIComponent(name)+'/games/archives',months=((await pfGet('chesscom',base))?.archives||[]).slice(-3).reverse()
 for(const url of months){
  if(!/^https:\/\/api\.chess\.com\/pub\/player\/[^/]+\/games\/\d{4}\/\d{2}$/.test(url))continue
  for(const x of ((await pfGet('chesscom',url))?.games||[]).reverse()){
   if(out.length>=PR_MAX)break
   if(x.rules!=='chess'||x.time_class==='bullet'||!x.pgn)continue
   const g=new Chess()
   if(!g.load_pgn(x.pgn,{sloppy:true}))continue
   const h=g.header(),op=/openings\/([^"?]+)/.exec(x.pgn)
   if(h.SetUp==='1'||h.FEN)continue
   add(g.history(),{white:x.white.username,black:x.black.username,at:x.end_time,result:h.Result,event:'Chess.com · '+x.time_class,opening:op?op[1].split(/-\d/)[0].replaceAll('-',' '):'',url:x.url,pgn:x.pgn})
  }
  if(out.length>=PR_MAX)break
 }
 return out
}
async function prLoad(D){
 if(PR_GAMES.get(D.key)?.busy)return
 PR_GAMES.set(D.key,{busy:true});prPaint(D.key,'games')
 try{PR_GAMES.set(D.key,{games:await prFetch(D.c)})}
 catch(e){PR_GAMES.set(D.key,{err:e.pause?'find.pause':'pr.fail'})}
 prPaint(D.key,'games')
}

/* ---------- Dialog für alle anderen ---------- */
function prPaint(key,focus){
 const w=$('cpw'),D=prOther(key)
 if(prKey!==key||!w||w.classList.contains('hide')||!D)return
 const box=w.querySelector('.ced-b'),y=box.scrollTop,typing=document.activeElement?.id==='gmQ'?$('gmQ').selectionStart:null
 box.innerHTML=prHead(D)+prOtherBody(D);box.scrollTop=y
 prBind(w,D)
 if(D.kind==='gm'&&D.games){if(GM_LISTS.has(D.id))gmListPaint(D.id);else gmListLoad(D.id)}
 if(typing!==null&&$('gmQ')){$('gmQ').focus({preventScroll:true});$('gmQ').setSelectionRange(typing,typing)}
 if(focus)$('pr-'+focus)?.focus({preventScroll:true})
}
function cpOpen(key){
 if(key==='held'||key.startsWith('nc:')&&HJ.board?.list?.[+key.slice(3)]?.me){
  document.querySelectorAll('.cedw:not(.hide)').forEach(w=>w.__close?.())
  PV.on=false;goTab('trainer');pvApply();window.scrollTo(0,0);$('prName')?.focus({preventScroll:true})
  return
 }
 if(!prOther(key))return
 const seq=++prSeq
 // Auch über der Spielersuche obenauf
 if($('cpw'))document.body.append($('cpw'))
 hjModal('cpw',esc(T('pr.title')),'',()=>{if(prSeq===seq)prKey=null})
 prKey=key;prPaint(key)
 if(key.startsWith('gm:')){prGmLoad(+key.slice(3));return}
 if(!TV.data&&window.__SERVER&&typeof api==='function')api('/api/insights').then(d=>{if(!TV.data){TV.data=d;TV.sk=null}prPaint(key)}).catch(stErr)
}
function prBind(w,D){
 const close=()=>w.__close(),on=(sel,f)=>w.querySelectorAll(sel).forEach(b=>b.onclick=()=>f(b))
 on('[data-prload]',()=>prLoad(D))
 on('[data-prgame]',b=>{close();openSrvGame(+b.dataset.prgame)})
 on('[data-prplay]',b=>{
  const i=+b.dataset.prplay,g=PR_GAMES.get(D.key).games[i],from=view
  close();gmPlay(g.d,{side:g.side,from,label:T('pr.back'),back:()=>{setView(from);cpOpen(D.key);document.querySelector('#cpw [data-prplay="'+i+'"]')?.focus()}})
 })
 on('[data-prsrc]',b=>{
  close()
  if(b.dataset.prsrc==='edit'){openEditor(D.c.id);return}
  goTab('spielen');spSelEnter('list');spSetup(null);SPV.grp='spezial';spRender()
  const open=document.querySelector('[data-spbuild=import]')
  if(!open)return
  spBuildOpen(open);$('bname').value=D.c.n;playerFind()
 })
 on('[data-pract]',b=>{
  const k=b.dataset.pract
  if(k==='analyse'){
   $('pr-games')?.scrollIntoView({block:'start',behavior:REDUCED?'auto':'smooth'});$('pr-games')?.focus({preventScroll:true})
   if(D.c?.bot&&!PR_GAMES.has(D.key))prLoad(D)
   return
  }
  close();try{closePicker()}catch(e){stErr(e)}
  if(k==='build'){makeBot('chesscom',D.acc);return}
  if(k==='coach'){
   CO.id=D.key;CO.on=true;ls.set('ot-coach',D.key);ls.set('ot-coach-on','1')
   if(window.__SERVER&&typeof api==='function')api('/api/ui',{method:'PUT',body:JSON.stringify({coach:D.key,coachOn:'1'})}).catch(()=>{})
   try{tvCoSel()}catch(e){stErr(e)}
   hjToast(stT(['Dein Trainer: ','Your coach: '])+D.n);return
  }
  if(k==='play'){goTab('spielen');spSetup(D.c.id);return}
  if(k==='prep')guard(()=>{ls.set('ot-gegner',D.c.id);ls.set('ot-usub','gegner');setView('gegner');openPrep(D.c.id);window.scrollTo(0,0)})
 })
}

/* ---------- Dein Profil: derselbe Kopf und dieselben Abschnitte im Reiter „Profil“ ---------- */
function prMineHead(){
 const names=L.names||{},src=[names.lichess?'Lichess':'',names.chesscom?'Chess.com':''].filter(Boolean).join(' · ')
 return prHead({kind:'me',n:hjName(),sub:(HJ.s.title||HJT('appr'))+(HJ.s.ngp?' · '+HJT('ngptag',{n:HJ.s.ngp+1}):''),q:HJ.s.q||'',elo:hjEloShown(),pic:hjAv('held'),
  source:{n:src||T('pr.accounts'),act:'accounts'},acts:[['train',T('pr.train'),true],['fetch',T('pr.fetch')],['analyse',T('pr.analyse')]]}).replace('class="cpname"','class="cpname" id="prName" tabindex="-1"')
}
function prMineBody(){
 const all=TV.data?.games||[],sk=TV.sk||{},mot=prMotifs(all.slice(0,30)),obs=(()=>{try{return devObs()}catch(e){return{state:'loading'}}})()
 const share=k=>sk[k]?.v!=null?prRow(T('tv.net.'+k),Math.round(sk[k].v*10)+' %',sk[k].v*10):''
 const find=obs.state==='obs'?[T('dev.'+obs.r.motif,{n:obs.r.hits,m:obs.r.total})]:obs.state==='few'?[devMissing(obs.n)]:[]
 const best=TVK.filter(k=>sk[k]?.v!=null&&sk[k].n>=3).sort((a,b)=>sk[b].v-sk[a].v)
 if(best.length>1)find.unshift(T('pr.best',{a:T('tv.net.'+best[0]),b:T('tv.net.'+best.at(-1))}))
 const rt=TV.rt||{},ext=[['Lichess',rt.li?.rapid||rt.li?.blitz||rt.li?.classical],['Chess.com',rt.cc?.rapid||rt.cc?.blitz]].filter(x=>x[1])
 const ends=egRes(),done=ENDG.filter(e=>ends[e.id]?.help===false).length,op=c=>prOpenings(all,c).map(([k,n])=>k+' · '+n).join(', ')
 return prSec('find',T('pr.find'),prList(find.slice(0,3)))+'<div class="prGrid">'+
  prSec('strength',T('pr.strength'),ext.map(([n,r])=>prRow(n,String(r.r||r))).join('')+(sk.kpi&&sk.kpi.a!=='–'?prRow(T('pr.acc'),sk.kpi.a+' %',+sk.kpi.a):''))+
  prSec('open',T('sub.openings'),(op('w')?prRow(T('pick.white'),op('w')):'')+(op('b')?prRow(T('pick.black'),op('b')):'')+share('open'))+
  prSec('tac',T('pr.tactics'),share('tac')+share('safe')+share('mid')+['hang','mate','mated'].filter(k=>mot[k]).map(k=>prRow(T('tv.l.mot.'+k),String(mot[k]))).join(''))+
  prSec('end',T('sub.endgames'),share('end')+(done?prRow(T('pr.practised'),done+' / '+ENDG.length,done/ENDG.length*100):''))+'</div>'
}
function prMine(){
 const g=$('tvgrid')
 if(!g)return
 let el=$('prMine')
 if(!el){el=document.createElement('div');el.id='prMine'}
 if(g.nextElementSibling!==el)g.after(el)
 el.innerHTML=prMineBody()
 let list=$('prRecent')
 if(!list){list=document.createElement('div');list.id='prRecent'}
 if($('tvgames').nextElementSibling!==list)$('tvgames').after(list)
 const rows=prMineRows(TV.data?.games||[])
 list.innerHTML=rows?`<div class="tbox">${rows}</div>`:''
 list.querySelectorAll('[data-prgame]').forEach(b=>b.onclick=()=>openSrvGame(+b.dataset.prgame))
 g.querySelectorAll('[data-prsrc]').forEach(b=>b.onclick=()=>{goPartien();gTab('acc')})
 g.querySelectorAll('[data-pract]').forEach(b=>b.onclick=()=>{
  if(b.dataset.pract==='train'){goTab('train');return}
  const open=(TV.data?.games||[]).find(x=>x.my_color&&!x.summary)||TV.data?.games?.[0]
  if(b.dataset.pract==='analyse'&&open){openSrvGame(open.id);return}
  goPartien();if(b.dataset.pract==='fetch')$('pvgo')?.focus({preventScroll:true})
 })
 const edit=$('prMotto')
 if(edit)edit.onclick=()=>{
  const w=hjModal('prQuote',esc(stT(['Spruch ändern','Edit motto'])),`<div class="cpedit"><input id="cpq" maxlength="80" aria-label="${esc(stT(['Spruch ändern','Edit motto']))}" value="${esc(HJ.s.q||'')}"><button type="button" class="btn pri" id="cpqs">${esc(stT(['Speichern','Save']))}</button></div>`)
  $('cpq').focus()
  $('cpqs').onclick=()=>{HJ.s.q=$('cpq').value.trim().slice(0,80);hjSave();w.__close();tvCompact();$('prMotto')?.focus()}
 }
}
