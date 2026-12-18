/* Kurze Entscheidungen am Hauptbrett. Keine Taktikwertung oder künstlichen Partiedaten. */
const STUDY_BANK={
 take:['6k1/8/n7/8/8/8/8/R5K1 w','a1a6','take'],
 hold:['6k1/1p6/n7/8/8/8/8/R5K1 w','a1a6','hold','b7a6'],
 mate:['7k/8/5KQ1/8/8/8/8/8 w','g6g7','mate'],
 takeB:['6kr/8/8/8/8/7B/8/6K1 b','h8h3','take'],
 holdB:['6kr/8/8/8/8/7B/6P1/6K1 b','h8h3','hold','g2h3'],
 mateB:['8/8/8/8/8/1qk5/8/K7 b','b3b2','mate'],
 save:['6k1/1p6/R7/8/8/8/8/6K1 w','a6a5','save'],
 promote:['k7/4P3/4K3/8/8/8/8/8 w','e7e8q','promote'],
 defend:['r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b','g7g6','defend'],
 finish:['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w','h5f7','mate']
}
const STUDY_SET={intro:['take','hold','mate'],later:['holdB','mateB','takeB'],hoe1:['hold','finish'],erna:['save'],theo:['promote'],fridolin:['holdB','takeB'],irina:['defend','finish']}
// Vergleichsstellung in der anderen Farbe. Nur als freiwillige Zusatzaufgabe nach der Grundrunde.
const STUDY_MIRROR={take:'takeB',hold:'holdB',mate:'mateB',takeB:'take',holdB:'hold',mateB:'mate'}
let STUDY
function studyStart(kind,entry){
 HJ.train=null;hjBackHide()
 const base=entry?[kind]:[...STUDY_SET[kind]]
 STUDY={kind,entry,base,ids:base,extra:[],res:[],phase:'base',i:0,retry:false}
 setView('study');window.scrollTo(0,0)
}
function studyLoad(){
 const s=STUDY,id=s.ids[s.i], [fen,move,goal,reply]=s.entry?[s.entry.fen,s.entry.line[0],id]:STUDY_BANK[id]
 // help, tried und shown gelten nur für diese Stellung. Die Prüfungsrunde steht getrennt in s.res.
 Object.assign(s,{id,move,goal,reply,step:0,g:new Chess(s.entry?fen:fen+' - - 0 1'),help:false,tried:false,shown:false,tip:0,note:'',show:false,done:false,actual:null})
 s.plan=studyPlan()
 flip=s.g.turn()==='b';sel=null;hintSq=null;draw()
}
const studyMove=u=>u.slice(0,2)+' → '+u.slice(2,4)
const STUDY_SQ=[...'abcdefgh'].flatMap(f=>[1,2,3,4,5,6,7,8].map(r=>f+r))
// Greift die Figur auf sq das Feld to an? skip gilt als leer (die ziehende Figur).
function studyHits(g,sq,to,skip){
 const p=g.get(sq);if(!p||sq===to)return false
 const f=c=>c.charCodeAt(0)-97,dx=f(to)-f(sq),dy=+to[1]-+sq[1],ax=Math.abs(dx),ay=Math.abs(dy)
 if(p.type==='k')return Math.max(ax,ay)===1
 if(p.type==='n')return ax*ay===2
 if(p.type==='p')return ax===1&&dy===(p.color==='w'?1:-1)
 const line=!dx||!dy,diag=ax===ay
 if(!(p.type==='q'&&(line||diag)||p.type==='r'&&line||p.type==='b'&&diag))return false
 for(let i=1;i<Math.max(ax,ay);i++){const q=String.fromCharCode(97+f(sq)+Math.sign(dx)*i)+(+sq[1]+Math.sign(dy)*i);if(q!==skip&&g.get(q))return false}
 return true
}
function studyBetween(a,b){
 const f=c=>c.charCodeAt(0)-97,dx=f(b)-f(a),dy=+b[1]-+a[1],n=Math.max(Math.abs(dx),Math.abs(dy))
 if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return[]
 return Array.from({length:Math.max(0,n-1)},(_,i)=>String.fromCharCode(97+f(a)+Math.sign(dx)*(i+1))+(+a[1]+Math.sign(dy)*(i+1)))
}
function studyFind(g,test){return STUDY_SQ.filter(sq=>{const p=g.get(sq);return p&&test(p,sq)})}
// Gestufte Hinweise. Jede Aussage wird aus der aktuellen Stellung abgeleitet.
function studyPlan(){
 const s=STUDY,g=s.g,from=s.move.slice(0,2),to=s.move.slice(2,4),p=g.get(from)
 if(!p||['take','hold'].includes(s.goal))return{tips:[],sol:''}
 const me=p.color,foe=me==='w'?'b':'w',m=studyMove(s.move)
 const tryTip=T({q:'learn.tip.try.q',r:'learn.tip.try.r',p:'learn.tip.try.p'}[p.type]||'learn.tip.try',{sq:from})
 if(s.entry)return{tips:[tryTip],sol:T('learn.sol.next',{m})}
 if(s.goal==='mate'){
  const prot=studyFind(g,(q,sq)=>q.color===me&&sq!==from&&studyHits(g,sq,to,from))[0],pt=prot&&g.get(prot).type
  const cover=pt==='k'||pt==='b'?T('learn.tip.cover.'+pt,{sq:prot}):T('learn.tip.cover',{sq:to})
  return{tips:[T('learn.tip.flight.'+foe),cover,tryTip],sol:p.type==='q'&&(pt==='k'||pt==='b')?T('learn.sol.mate.'+pt+'.'+foe,{to}):T('learn.sol.mate',{m})}
 }
 if(s.goal==='save'){
  const att=studyFind(g,(q,sq)=>q.color===foe&&studyHits(g,sq,from))[0]
  return{tips:[T('learn.tip.attacker',{sq:from}),...(att?[T('learn.tip.reach',{sq:att})]:[]),tryTip],sol:att?T('learn.sol.save',{m,sq:att}):T('learn.sol.next',{m})}
 }
 if(s.goal==='promote')return{tips:[T('learn.tip.promo'),T('learn.tip.king',{sq:to}),tryTip],sol:T('learn.sol.promote',{m})}
 if(s.goal==='defend'){
  // Die Drohung ist ein Schlag der gegnerischen Dame, den der Zug verstellt.
  const t=new Chess(g.fen()),u=t.fen().split(' ');u[1]=foe;u[3]='-';t.load(u.join(' '))
  const after=new Chess(g.fen());mvUci(after,s.move)
  const hit=t.moves({verbose:true}).find(x=>x.piece==='q'&&x.captured&&!after.moves({verbose:true,square:x.from}).some(y=>y.to===x.to))
  if(hit&&studyBetween(hit.from,hit.to).join()===to)
   return{tips:[T('learn.tip.threat',{sq:hit.from}),T('learn.tip.between',{a:hit.from,b:hit.to}),tryTip],sol:T('learn.sol.defend',{m,sq:hit.to})}
  return{tips:[tryTip],sol:T('learn.sol.next',{m})}
 }
 return{tips:[tryTip],sol:T('learn.sol.next',{m})}
}
function studyCard(){
 const s=STUDY,choice=['take','hold'].includes(s.goal),extra=s.phase==='extra',plan=s.plan
 $('otitle').textContent=exDef(s.kind)?T('learn.test'):s.entry?T('learn.'+s.kind):s.kind==='hoe1'?T('learn.examples'):T('learn.title')
 $('oprogtx').textContent=(extra?T('learn.extra')+' · ':'')+(s.i+1)+' / '+s.ids.length
 $('otrack').replaceChildren();$('onum').textContent=''
 $('olabel').textContent=s.done?(s.shown?T('learn.shown'):s.help?trRaw('Gelöst – mit Hilfe.'):T('learn.clean')):T('learn.'+(choice?'ask':s.goal))
 $('oside').textContent=trRaw(flip?'Schwarz':'Weiß')
 const reason=s.reply?studyMove(s.move)+' · '+studyMove(s.reply):studyMove(s.actual||s.move)
 $('otext').textContent=s.shown?plan.sol:s.done||s.show?reason+' · '+(s.done&&(s.goal==='mate'||s.goal==='game')?trRaw('Matt!'):s.done&&s.goal==='promote'?T('learn.promoted'):T('learn.'+s.goal)):s.note||T('learn.unrated')
 const offer=studyOffer()
 if(offer){const q=document.createElement('p');q.className='studyOffer';q.textContent=T('learn.extra.'+offer);$('otext').append(q)}
 const last=s.i+1===s.ids.length
 if(!s.done){
  if(choice){extRow(T('learn.pass'),studyMove(s.move),'none')}
  else{extRow(trRaw('Tipp'),T('learn.showsol'),'none');$('prepa').classList.toggle('hide',s.tip>=plan.tips.length);$('prepb').classList.toggle('hide',!s.tip)}
 }else if(offer){extRow(T('learn.extra.go'),T('train.back'),'a')}
 else{extRow('',last?(exDef(s.kind)?(s.retry?T('learn.test'):exCo(s.kind).n):s.kind==='hoe1'?trRaw('Reise'):T('train.back')):T('train.next'),'b');$('prepa').classList.add('hide')}
 $('prepa').disabled=$('prepb').disabled=false
}
// Nach der Grundrunde: Farbe der angebotenen Vergleichsstellung, sonst ''.
function studyOffer(){
 const s=STUDY
 if(!s.done||s.phase!=='base'||s.i+1!==s.base.length||!s.extra.length)return''
 return STUDY_BANK[s.extra[0]][0].split(' ')[1]
}
function studyTap(n){
 if(STUDY.done)return
 const pick=extSel(n)
 if(pick)studyAnswer(pick.u)
}
function studyTip(){
 const s=STUDY,plan=s.plan
 if(s.done||s.tip>=plan.tips.length)return
 // Der erste Tipp beendet den selbstständigen Versuch. Kein Brettzug, keine Wertung.
 s.help=s.tried=true;s.note=plan.tips[s.tip++]
 hintSq=s.tip===plan.tips.length?s.move.slice(0,2):null
 draw()
}
function studyShow(){
 const s=STUDY
 if(s.done)return
 s.help=s.shown=true;s.actual=s.move;hintSq=null;sel=null
 const line=s.entry?s.entry.line.slice(s.step):[s.move]
 for(const u of line)mvUci(s.g,u)
 studyFinish()
}
function studyAnswer(u){
 const s=STUDY
 if(s.done)return
 sel=null
 const choice=['take','hold'].includes(s.goal)
 // Bei der Ja-Nein-Frage zählen nur der angebotene Schlag und „Nicht schlagen“.
 if(choice&&u!=='pass'&&u!==s.move){
  const t=s.g.get(s.move.slice(2,4))?.type
  s.note=T(t==='b'?'learn.decide.b':'learn.decide.n');draw();return
 }
 s.tried=true
 const ok=s.goal==='hold'?u==='pass':s.goal==='save'?u.startsWith('a6')&&u!=='a6c6':u===s.move
 if(!ok){
  s.help=true
  if(choice){s.show=true;hintSq=s.move.slice(0,2)}else{s.note=T('learn.wrong');hintSq=null}
  draw();return
 }
 hintSq=null;s.actual=u
 if(u!=='pass')mvUci(s.g,u)
 if(s.entry){
  const line=s.entry.line
  if(s.step+1<line.length){
   mvUci(s.g,line[s.step+1]);s.step+=2;s.move=line[s.step];s.show=false;s.actual=null;s.tip=0;s.note='';s.plan=studyPlan();draw();return
  }
 }
 studyFinish()
}
function studyFinish(){
 const s=STUDY
 s.done=true;hintSq=null
 if(s.entry){
  if(!s.help&&s.kind==='retry'&&HJ.s.study?.retry?.id===s.entry.id){delete HJ.s.study.retry;hjSave()}
  draw();return
 }
 const log=HJ.s.study||={},today=hjToday()
 if(s.phase==='extra'){(log.extra||={})[s.id]||=today;hjSave();draw();return}
 s.res[s.i]={id:s.id,help:s.help,shown:s.shown,tried:s.tried}
 if(!s.help){
  const first=(log.clean||={})
  if(Object.keys(first).some(k=>k!==s.id&&STUDY_BANK[k]?.[2]===s.goal&&first[k]<today))
   (log.repeated||={})[s.goal]=today
  first[s.id]||=today
 }else if(['intro','later'].includes(s.kind)){
  const other=STUDY_MIRROR[s.id]
  if(other&&!s.base.includes(other)&&!s.extra.includes(other))s.extra.push(other)
 }
 if(s.i+1===s.base.length)studyRound(log,today)
 hjSave();draw()
}
// Abschluss der Grundrunde: Prüfungsregel, Reiseschritt und genau eine Übung pro Runde und Tag.
function studyRound(log,today){
 const s=STUDY,solo=s.res.every(r=>r&&!r.help)
 if(exDef(s.kind)){
  s.retry=!solo
  if(solo&&exReady(s.kind)){exState()[s.kind]='ok';hjToast(exCo(s.kind).n+' · '+T('learn.clean'))}
 }else if(s.kind==='hoe1'){
  const a=hjActive()
  if(a?.k==='hoe1'){log.examples=today;hjDone(a,20)}
 }else log[s.kind]||=today
 if(!s.res.every(r=>r&&r.tried))return
 const unit=log.unit||={}
 if(unit[s.kind]===today)return
 unit[s.kind]=today
 trainingRecord();hjTick();tdEvent('study',{set:s.kind})
}
function studyA(){
 const s=STUDY
 if(!s.done)return['take','hold'].includes(s.goal)?studyAnswer('pass'):studyTip()
 if(studyOffer()){s.phase='extra';s.ids=s.extra;s.i=0;return studyLoad()}
}
function studyNext(){
 const s=STUDY
 if(!s.done)return['take','hold'].includes(s.goal)?studyAnswer(s.move):studyShow()
 if(studyOffer())return goTab('train')
 if(s.i+1<s.ids.length){s.i++;return studyLoad()}
 if(exDef(s.kind)){
  if(s.retry)return studyStart(s.kind)
  goTab('train');return openCoaches()
 }
 goTab(s.kind==='hoe1'?'held':'train')
}
function studySet(){
 const log=HJ.s.study
 return log?.intro&&log.intro<hjToday()&&(!log.later||Number(hjToday().slice(-2))%2===0)?'later':'intro'
}
function studySummary(){
 const log=HJ.s.study
 if(!log?.intro)return T('learn.unrated')
 const names=['take','hold','mate']
 const n=names.filter(goal=>Object.keys(log.clean||{}).some(k=>STUDY_BANK[k]?.[2]===goal)).length
 return T('learn.clean')+' '+n+'/3 · '+T('learn.later')+' '+names.filter(k=>log.repeated?.[k]).length+'/3'
}

// Ein konkreter Spielzug, keine Aussage über die allgemeine Spielstärke.
function studyGame(g,my){
 const log=HJ.s.study
 if(!log||!['mate','mateB','finish'].some(k=>log.clean?.[k])||!g.in_checkmate())return
 const moves=g.history({verbose:true}),last=moves.pop()
 if(last?.color!==my||last.piece!=='q')return
 const copy=new Chess(g.header().FEN||START_FEN)
 for(const m of moves)if(!copy.move(m))return
 const fen=copy.fen()
 if(copy.move(last)&&copy.fen()===g.fen())log.game={fen,line:[last.from+last.to],day:hjToday()}
}
function studyRemember(p){
 if(!p.id||!p.moves||!p.fen||p.moves.length>1024)return
 const g=new Chess(p.fen),line=p.moves.trim().split(/\s+/)
 if(!mvUci(g,line.shift())||!line.length||line.length%2!==1)return
 const fen=g.fen()
 if(line.every(u=>mvUci(g,u)))(HJ.s.study||={}).retry={fen,line,id:p.id}
}
function studyExtras(extras){
 for(const kind of ['retry','game']){
  const entry=HJ.s.study?.[kind]
  if(!entry)continue
  extras.push({ic:'tac',t:T('learn.'+kind),s:[entry.day,T('learn.unrated')].filter(Boolean).join(' · '),
   go:()=>studyStart(kind,entry)})
 }
}
