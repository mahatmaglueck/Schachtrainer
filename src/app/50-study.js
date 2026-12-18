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
let STUDY
function studyStart(kind,entry){
 HJ.train=null;hjBackHide()
 STUDY={kind,entry,ids:entry?[kind]:[...STUDY_SET[kind]],i:0}
 setView('study');window.scrollTo(0,0)
}
function studyLoad(){
 const s=STUDY,id=s.ids[s.i], [fen,move,goal,reply]=s.entry?[s.entry.fen,s.entry.line[0],id]:STUDY_BANK[id]
 Object.assign(s,{id,move,goal,reply,step:0,g:new Chess(s.entry?fen:fen+' - - 0 1'),help:false,show:false,done:false,actual:null})
 flip=s.g.turn()==='b';sel=null;hintSq=null;draw()
}
const studyMove=u=>u.slice(0,2)+' → '+u.slice(2,4)
function studyCard(){
 const s=STUDY,choice=['take','hold'].includes(s.goal)
 $('otitle').textContent=exDef(s.kind)?T('learn.test'):s.entry?T('learn.'+s.kind):s.kind==='hoe1'?T('learn.examples'):T('learn.title')
 $('oprogtx').textContent=(s.i+1)+' / '+s.ids.length
 $('otrack').replaceChildren();$('onum').textContent=''
 $('olabel').textContent=s.done?(s.help||s.retry?trRaw('Gelöst – mit Hilfe.'):T('learn.clean')):T('learn.'+(choice?'ask':s.goal))
 $('oside').textContent=trRaw(flip?'Schwarz':'Weiß')
 const reason=s.reply?studyMove(s.move)+' · '+studyMove(s.reply):studyMove(s.actual||s.move)
 $('otext').textContent=s.done||s.show?reason+' · '+(s.done&&(s.goal==='mate'||s.goal==='game')?trRaw('Matt!'):s.done&&s.goal==='promote'?T('learn.promoted'):T('learn.'+s.goal)):T('learn.unrated')
 const last=s.i+1===s.ids.length
 extRow(choice?T('learn.pass'):trRaw('Tipp'),s.done?(last?(exDef(s.kind)?(s.retry?T('learn.test'):exCo(s.kind).n):s.kind==='hoe1'?trRaw('Reise'):T('train.back')):T('train.next')):studyMove(s.move),s.done?'b':'none')
 $('prepa').classList.toggle('hide',s.done)
 $('prepb').classList.toggle('hide',!choice&&!s.done)
 $('prepa').disabled=$('prepb').disabled=false
}
function studyTap(n){
 if(STUDY.done)return
 const pick=extSel(n)
 if(pick)studyAnswer(pick.u)
}
function studyAnswer(u){
 const s=STUDY
 if(s.done)return
 sel=null
 const ok=s.goal==='hold'?u==='pass':s.goal==='save'?u.startsWith('a6')&&u!=='a6c6':u===s.move
 if(!ok){
  s.help=s.show=true;hintSq=s.move.slice(0,2)
  draw();return
 }
 hintSq=null;s.actual=u
 if(u!=='pass')mvUci(s.g,u)
 if(s.entry){
  const line=s.entry.line
  if(s.step+1<line.length){
   mvUci(s.g,line[s.step+1]);s.step+=2;s.move=line[s.step];s.show=false;s.actual=null;draw();return
  }
  if(!s.help&&s.kind==='retry'&&HJ.s.study?.retry?.id===s.entry.id){delete HJ.s.study.retry;hjSave()}
  s.done=true;draw();return
 }
 s.done=true
 const log=HJ.s.study||={},today=hjToday()
 if(!s.help){
  const first=(log.clean||={})
  if(Object.keys(first).some(k=>k!==s.id&&STUDY_BANK[k]?.[2]===s.goal&&first[k]<today))
   (log.repeated||={})[s.goal]=today
  first[s.id]||=today
 }else if(!exDef(s.kind)){
  const other={take:'takeB',hold:'holdB',mate:'mateB',takeB:'take',holdB:'hold',mateB:'mate'}[s.id]
  if(other&&!s.ids.includes(other))s.ids.push(other)
 }
 if(s.i+1===s.ids.length){
  if(exDef(s.kind)){
   if(s.retry||s.help){s.retry=true}
   else if(exReady(s.kind)){exState()[s.kind]='ok';hjToast(exCo(s.kind).n+' · '+T('learn.clean'))}
  }else if(s.kind==='hoe1'){
   const a=hjActive()
   if(a?.k==='hoe1'){log.examples=today;hjDone(a,20)}
  }else{
   log[s.kind]||=today;trainingRecord();tdEvent('study',{set:s.kind})
  }
 }else if(s.help)s.retry=true
 hjSave();draw()
}
function studyNext(){
 const s=STUDY
 if(!s.done)return studyAnswer(s.move)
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
