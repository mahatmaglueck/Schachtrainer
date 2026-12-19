/* Vom Partiefehler zur nächsten Anwendung (1.70.0).
   Eine belegte eigene Fehlentscheidung wird mit vier Schritten verbunden:
   Originalstellung, passende Vergleichsstellung, spätere Wiederholung und eine nachweisbare Gelegenheit in einer weiteren Partie.
   Quelle sind dieselben Partien wie beim Tagesplan (ST_LEARNING.gameSample/tacticFocus, gleicher Rücksetzpunkt).
   Gespeichert wird nur in HJ.s.chain; bestehende Felder werden nicht umgedeutet.
   Ohne Analyse (kein summary.mot/summary.occ) gibt es keine Fortschrittsaussage. */
const CHAIN_THEME={hang:'save',mate:'mate',mated:'defend'}
const CHAIN_CMP={hang:'o-save',mate:'o-mate',mated:'o-defend'}
const CHAIN={busy:false}
// Gleiche Stellung, gleicher gegnerischer Zug, gleicher eigener Zug: dieselbe Fehlentscheidung, auch nach erneutem Import.
function chainSig(x){return x.fen.split(' ').slice(0,4).join(' ')+'|'+x.pre+'|'+x.mine}
// Originalzug und Alternative müssen sich legal nachspielen lassen, und die eigene Farbe muss am Zug sein.
function chainCheck(x,color){
 if(!x||!CHAIN_THEME[x.t]||!['w','b'].includes(color)||typeof x.fen!=='string')return null
 const g=new Chess()
 if(!g.validate_fen(x.fen).valid||!g.load(x.fen))return null
 if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(x.pre||'')||!mvUci(g,x.pre)||g.turn()!==color)return null
 if(!x.best||!x.mine||x.best===x.mine)return null
 const a=new Chess(g.fen()),b=new Chess(g.fen())
 if(!mvUci(a,x.best)||!mvUci(b,x.mine))return null
 return g
}
// Stellung mit dem Gegner am Zug („was droht?“). Im Schach gibt es keine Drohung zu prüfen.
function chainNull(g){
 if(g.in_check())return null
 const f=g.fen().split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-'
 const n=new Chess()
 return n.load(f.join(' '))?n:null
}
/* Regelprüfung je eigenem Zug, ohne Engine-Tiefe. Ergebnis je Fehlerart: true = genutzt, false = verpasst.
   mate: Matt in einem Zug war möglich. mated: Gegner drohte Matt in einem Zug. hang: eine Figur stand mit Materialverlust ungeschützt. */
function chainOcc(fen,u){
 const out={},g=new Chess()
 if(!g.load(fen))return out
 const a=new Chess(fen),m=mvUci(a,u)
 if(!m)return out
 const mate=a.in_checkmate()
 if(openMate(g))out.mate=mate
 const n=chainNull(g)
 if(n){
  if(openMate(n))out.mated=mate||!openMate(a)
  if(openWorst(n).loss>=2)out.hang=mate||(m.captured?OPEN_VAL[m.captured]:0)-openWorst(a).loss>=0
 }
 return out
}
// Für srvMotifs: zählt Gelegenheiten und genutzte Gelegenheiten je Fehlerart über die eigenen, sicher bewerteten Züge.
function chainCount(moves){
 const occ={hang:[0,0],mate:[0,0],mated:[0,0]}
 for(const [fen,u] of moves){
  const o=chainOcc(fen,u)
  for(const k of Object.keys(o)){occ[k][0]++;if(o[k])occ[k][1]++}
 }
 return occ
}
// Dieselbe Auswahl wie der Tagesplan: letzte analysierte Partien seit dem Rücksetzpunkt, Fehlerart aus tacticFocus.
function chainPick(now=Date.now()){
 const games=TV.data?.games||[],reset=HJ.s.rst||0
 const sample=ST_LEARNING.gameSample(games,now,reset)
 if(!sample.length)return null
 let motif=null
 try{const r=ST_LEARNING.tacticFocus(tdEvents().items,now,games,tvPuzzleRating(),reset);if(CHAIN_THEME[r?.motif])motif=r.motif}catch(e){stErr(e)}
 if(!motif){
  const sum=k=>sample.reduce((n,g)=>n+(g.summary.mot[k]>0?1:0),0)
  motif=Object.keys(CHAIN_THEME).filter(k=>sum(k)>0).sort((a,b)=>sum(b)-sum(a))[0]||null
 }
 if(!motif)return null
 return{motif,games:sample.filter(g=>g.summary.mot[motif]>0)}
}
function chainLog(){return HJ.s.chain||={items:{}}}
function chainCur(){const log=HJ.s.chain;return log?.cur&&log.items?.[log.cur]||null}
function chainMake(x,g){
 return{t:x.t,fen:x.fen,pre:x.pre,best:x.best,mine:x.mine,color:g.my_color,game:g.id,at:g.played_at,day:hjToday()}
}
// Höchstens eine offene Kette. Eine neue entsteht erst, wenn alle Schritte abgeschlossen sind (chainNext = 'done').
async function chainSync(){
 if(!window.__SERVER||!TV.data||CHAIN.busy||!HJ.s)return false
 const log=chainLog(),before=JSON.stringify(log)
 chainApply(log)
 const moved=JSON.stringify(log)!==before
 if(moved)hjSave()
 const cur=chainCur()
 if(cur&&chainNext(cur)!=='done')return moved
 const pick=chainPick()
 if(!pick?.games.length)return moved
 CHAIN.busy=true
 let list=null
 try{list=await api('/api/mistakes?type='+pick.motif+'&limit=60')}catch(e){list=null}finally{CHAIN.busy=false}
 if(!Array.isArray(list))return moved
 const games=new Map(pick.games.map(g=>[g.id,g])),used=new Set(Object.values(log.items).map(i=>i.game))
 const cand=list.filter(x=>x&&games.has(x.game)&&x.t===pick.motif&&!used.has(x.game))
  .sort((a,b)=>(games.get(b.game).played_at-games.get(a.game).played_at)||((b.loss||0)-(a.loss||0)))
 for(const x of cand){
  const g=games.get(x.game),sig=chainSig(x)
  if(log.items[sig]||!chainCheck(x,g.my_color))continue
  log.items[sig]=chainMake(x,g);log.cur=sig
  hjSave()
  return true
 }
 return moved
}
/* Anwendung: nur weitere Partien nach dem Lösen der Originalstellung, mit Farbe und Analyse.
   Eine erneut importierte Partie (gleicher Zeitpunkt wie die Quelle oder eine schon gezählte) zählt nicht.
   Jede Beobachtung bleibt erhalten (item.apps); item.app bleibt die erste Beobachtung wie in 1.70.0. */
function chainApply(log=HJ.s.chain){
 for(const item of Object.values(log?.items||{})){
  if(!item.orig?.t)continue
  const apps=item.apps||=(item.app?[{...item.app}]:[])
  const games=(TV.data?.games||[]).filter(g=>g&&g.id!==item.game&&!g.bad&&['w','b'].includes(g.my_color)&&
   g.played_at>item.at&&g.played_at*1000>item.orig.t).sort((a,b)=>a.played_at-b.played_at||a.id-b.id)
  // Frühere Einstufungen bleiben, solange die Partie nicht neu geliefert wird (die Liste ist begrenzt).
  const ids=new Set(games.map(g=>g.id)),keep=x=>(item[x]||[]).filter(id=>!ids.has(id))
  const seen=new Set(apps.map(x=>x.at)),none=keep('none'),raw=keep('raw'),when={...item.when}
  for(const id of [...none,...raw])if(when[id])seen.add(when[id])
  for(const g of games){
   if(seen.has(g.played_at))continue
   seen.add(g.played_at)
   const occ=g.summary?.mot&&g.summary.occ?.[item.t]
   if(!Array.isArray(occ)||occ.length!==2){raw.push(g.id);when[g.id]=g.played_at;continue}
   if(occ[0]>0){apps.push({game:g.id,at:g.played_at,n:occ[0],ok:Math.min(occ[0],occ[1])});continue}
   none.push(g.id);when[g.id]=g.played_at
  }
  apps.sort((a,b)=>a.at-b.at)
  item.app||=apps[0]
  if(!item.app)delete item.app
  Object.assign(item,{none,raw,when})
 }
}
// Ab wann eine Anwendung zählt: nach der selbstständigen Wiederholung bzw. nach dem letzten erneuten Üben.
function chainFrom(item){
 if(!item.rep?.solo)return null
 const [y,m,d]=(item.rep.day||'1970-01-01').split('-').map(Number)
 return Math.max(item.rep.t||new Date(y,m-1,d).getTime(),item.again?.t||0)
}
function chainAppAfter(item){const t=chainFrom(item);return t==null?null:(item.apps||[]).find(x=>x.at*1000>t)||null}
function chainEarly(item){const t=chainFrom(item);return(item.apps||[]).filter(x=>t==null||x.at*1000<=t)}
function chainNext(item,today=hjToday()){
 if(!item.orig)return'orig'
 if(!item.cmp)return'cmp'
 if(!item.rep?.solo)return item.rep&&today>=item.rep.due?'rep':'wait'
 const r=chainAppAfter(item)
 if(!r)return'game'
 // Eine verpasste Gelegenheit ist kein Erfolg: erneut üben, dann auf die nächste Partie warten.
 return r.ok>0?'done':'again'
}
// Originalstellung als offene Aufgabe: nur der Analysezug gilt sicher als gut, der eigene Partiezug als Fehler.
function chainOpen(item){
 const g=chainCheck(item,item.color)
 if(!g)return null
 OPEN['c-orig']={id:'c-orig',theme:CHAIN_THEME[item.t],pre:item.fen,last:item.pre,good:null,
  chain:{best:item.best,mine:item.mine,mate1:!!openMate(g)}}
 return'c-orig'
}
// Zusätzlicher Transfer nach der Wiederholung. Eine bekannte Stellung liefert keinen neuen Nachweis.
function chainFresh(item,now=Date.now()){
 if(!item?.rep?.solo||item.transfer||!item.cmp?.t||now-item.cmp.t<48*3600000)return null
 const log=HJ.s.study||{},original=chainCheck(item,item.color)
 if(!original)return null
 const before=thinkFen(original.fen())
 return OPEN_MORE.filter(x=>x.theme===CHAIN_THEME[item.t]&&OPEN[x.id]&&x.fen.split(' ')[1]===item.color)
  .sort((a,b)=>a.lvl-b.lvl).find(x=>{
   const pos=thinkFen(x.fen)
   return pos!==before&&!studySeen(log,pos)&&!log.mixed?.[x.id]
  })?.id||null
}
function chainProgress(item){
 if(item.transfer?.solo)return T('proof.fresh')
 if(item.transfer)return T('proof.assisted')
 if(item.rep?.solo)return T('proof.repeat')
 if(item.cmp?.solo)return T('proof.compare')
 if(item.orig)return T(item.orig.solo?'proof.original':'proof.assisted')
 return ''
}
function chainRun(step){
 const item=chainCur()
 if(!item)return
 const id=step==='transfer'?chainFresh(item):step==='cmp'?CHAIN_CMP[item.t]+'-'+item.color:['orig','rep','again'].includes(step)?chainOpen(item):null
 if(!id||!OPEN[id])return
 studyStart('chain',null,id)
 STUDY.chain={sig:HJ.s.chain.cur,step}
}
/* Bewertung der Originalstellung. Der belegte Analysezug gilt immer, der eigene Partiezug nie.
   Andere Züge gelten nur, wenn sie das Ziel nachweislich erreichen: Matt; oder bei „Figur retten“/„Matt verhindern“
   kein zugelassenes Matt und kein Materialverlust nach vollständigem Schlagabtausch. Sonst neutral (unclear). */
function chainJudge(g,o,u){
 const c=o.chain,j=openJudge(g,{theme:o.theme},u)
 if(!j)return null
 if(u===c.best)return{r:'good',why:'best',reply:j.reply}
 if(u===c.mine)return{r:'bad',why:'mine',reply:j.reply}
 if(j.r==='good'&&j.why==='mate')return j
 if(j.r==='bad')return j
 if(o.theme==='save'||o.theme==='defend'){
  const a=new Chess(g.fen());mvUci(a,u)
  if(!openMate(a)&&openWorst(a).loss===0)return{r:'good',why:o.theme,reply:j.reply}
 }
 return{r:'unclear',reply:j.reply}
}
// Abschluss eines Schritts. Ein Abbruch vor dem Lösen speichert nichts.
function chainDone(s){
 const item=HJ.s.chain?.items?.[s.chain?.sig]
 if(!item)return
 const today=hjToday(),rec={first:s.chainFirst||null,day:today,solo:!s.help&&!s.wrong,t:Date.now()}
 if(s.chain.step==='transfer'){
  if(!s.firstView||!item.rep?.solo||!item.cmp?.t||rec.t-item.cmp.t<48*3600000)return
  item.transfer||={...rec,id:s.id,solo:rec.solo&&rec.first==='good'}
 }
 else if(s.chain.step==='orig')item.orig||=rec
 else if(s.chain.step==='cmp')item.cmp||=rec
 else if(s.chain.step==='rep'&&item.rep&&today>=item.rep.due&&!item.rep.solo){
  if(rec.solo)Object.assign(item.rep,{day:today,solo:true,t:rec.t})
  else Object.assign(item.rep,{due:studyAddDay(today,1),tries:(item.rep.tries||0)+1})
 }
 else if(s.chain.step==='again'&&chainNext(item,today)==='again')item.again={day:today,solo:rec.solo,t:rec.t,n:(item.again?.n||0)+1}
 if(item.orig&&item.cmp&&!item.rep)item.rep={due:studyAddDay(item.orig.day>item.cmp.day?item.orig.day:item.cmp.day,STUDY_GAPS[1])}
 chainApply()
 hjSave()
}
function chainDate(at){try{return new Date(at*1000).toLocaleDateString(LANG||'de',{day:'numeric',month:'short'})}catch(e){return''}}
function chainDay(day){const [y,m,d]=day.split('-').map(Number);try{return new Date(y,m-1,d).toLocaleDateString(LANG||'de',{day:'numeric',month:'short'})}catch(e){return day}}
function chainStepText(r){return r?T(r.solo?'chain.solo':'chain.help')+' · '+chainDay(r.day):T('chain.open')}
// „Passende nächste Übung“ im Profil. Ohne Kette nichts, ohne Analyse keine Aussage zur Anwendung.
function chainAppText(r){
 return T(r.ok===r.n?'chain.app.ok':r.ok?'chain.app.part':'chain.app.miss',{d:chainDate(r.at),n:r.n,m:r.ok})
}
function chainHTML(){
 const item=chainCur()
 if(!item)return''
 const today=hjToday(),next=chainNext(item,today),from=chainFrom(item),r=chainAppAfter(item)
 const after=id=>from!=null&&(item.when?.[id]||0)*1000>from
 let app
 if(r)app=chainAppText(r)
 else if(!item.orig)app=T('chain.app.after')
 else if(!item.rep?.solo)app=T('chain.app.later')
 else if((item.none||[]).some(after))app=T('chain.app.none',{n:item.none.filter(after).length})
 else app=T('chain.app.wait')
 const rawN=(item.raw||[]).filter(id=>from==null||after(id)).length
 const extra=[...chainEarly(item).slice(-2).map(x=>T('chain.app.early',{t:chainAppText(x)})),
  ...(next==='game'&&item.again?[T('chain.again.done',{d:chainDay(item.again.day)})]:[]),
  ...(!r&&rawN?[T('chain.app.raw',{n:rawN})]:[])]
 const rep=item.rep?.solo?chainStepText({solo:true,day:item.rep.day}):item.rep?T('chain.rep.due',{d:chainDay(item.rep.due)}):T('chain.open')
 const rows=[['orig',chainStepText(item.orig)],['cmp',chainStepText(item.cmp)],['rep',rep],['app',app]]
 const cur=next==='again'?'app':next
 const fresh=next==='game'&&chainFresh(item)
 const progress=chainProgress(item)
 const go=['orig','cmp','rep','again'].includes(next)?`<button type="button" class="btn" id="chainGo" data-step="${next}">${esc(T('chain.go.'+next))} ${icon('chevron','devGo')}</button>`:''
 // 1.76.0 (07): konkrete Aufforderung mit Datum der Partie, Fehlerart darunter
 return`<div class="tvChain" data-next="${next}"><p class="tvChainGo"><b>${esc(T(next==='done'?'chain.title.'+item.t:'prof.nextFrom',{d:chainDate(item.at)}))}</b></p>${next==='done'?'':`<small>${esc(T('chain.title.'+item.t))}</small>`}
 ${next==='done'?`<small>${esc(T('chain.source',{d:chainDate(item.at)}))}</small>`:''}
 ${progress?`<p class="tvChainNote">${esc(progress)}</p>`:''}
 ${go}${fresh?`<button type="button" class="btn" id="chainGo" data-step="transfer">${esc(T('proof.go'))} ${icon('chevron','devGo')}</button>`:''}<ol class="tvChainSteps">${rows.map(([k,v])=>`<li data-step="${k}"${k===cur?' aria-current="step"':''}><span>${esc(T('chain.step.'+k))}</span><small>${esc(v)}</small></li>`).join('')}</ol>${extra.map(x=>`<small class="tvChainNote">${esc(x)}</small>`).join('')}</div>`
}
