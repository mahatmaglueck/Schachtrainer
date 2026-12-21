// Der Einstieg bleibt Bestandteil der Aufgabe, unabhängig von der sichtbaren Registerkarte.
const LESSON_TOPICS={
 erna:[1,4,8,9],gustav:[7,8,13,9],theo:[14,16,19,22],
 fridolin:[43,36,20,21],irina:[45,30,46,48]
}
function lessonTopics(){
 const ids=LESSON_TOPICS[tdMethod().id]||LESSON_TOPICS.erna
 return ids.filter(id=>LP_DECK[id]?.length)
}
function lessonCards(){
 const s=lpLoad(),day=hjToday()
 const ids=lessonTopics()
 const ready=key=>recallDue(s.recall?.['card-'+key])
 const own=chainCur()
 const position=own&&chainCheck(own,own.color)
 const key=position&&'own-'+own.game+'-'+position.fen().split(' ')[5]
 if(position&&ready(key)&&['orig','rep','again'].includes(chainNext(own))){
  const id=({hang:8,mate:9,mated:21})[own.t]||43
  return lessonStart({id:key,fen:own.fen,moves:own.pre+' '+own.best,
   lp:{id,privateCard:true,chain:{sig:HJ.s.chain.cur,step:chainNext(own)},source:T('chain.source',{d:new Date(own.at*1000).toLocaleDateString(LANG)})+' · #'+own.game+' · '+T('mt.card.move',{n:position.fen().split(' ')[5]}),mine:own.mine,number:1,total:1}})
 }
 const due=Object.entries(s.recall||{}).filter(([k,x])=>k.startsWith('card-')&&x.s&&ids.includes(x.id)&&recallDue(x))
  .sort((a,b)=>a[1].next.localeCompare(b[1].next))
 const personal=(s.personal||[]).find(p=>ready(p.id))
 if(personal&&!due.length)return lessonStart(personal)
 const previous=Object.values(s.cards).filter(x=>x.next<=day&&ids.includes(x.id)).sort((a,b)=>a.next.localeCompare(b.next))
 const order=new Set([...due.map(([,x])=>x.id),...previous.map(x=>x.id),...ids.filter(id=>lpRefresh(s.skills[id])),...ids.filter(id=>!lpReady(s.skills[id])),...ids])
 for(const id of order)if(lpFree(id,true))return
 if(personal)return lessonStart(personal)
 hjToast(T('srs.none'))
}
function lessonRule(){
 const s=lpLoad(),i=s.ruleIndex||0
 const start=({erna:2,gustav:1,theo:3,fridolin:12,irina:17})[tdMethod().id]||0
 const record=k=>s.recall?.['rule-'+k]||s.rules?.[k]
 const pool=Array.from({length:22},(_,n)=>(start+i+n)%22).filter(k=>recallDue(record(k)))
 return pool.sort((a,b)=>(record(a)?.next||'9999').localeCompare(record(b)?.next||'9999'))[0]
}
function lessonRuleStart(){
 const i=lessonRule()
 if(i==null)return hjToast(T('srs.none'))
 lpExample(i)
}
function lessonStart(p){
 TC.state='idle';TC.mt=null;TC.p=null
 soPlay({...p,review:1,themes_de:[lessonTitle(p)]})
}
function lessonTitle(p){
 const c=p.lp
 if(c.privateCard&&c.title)return c.title
 if(c.capture)return T('class.capture')
 if(c.free)return T('class.example')+' · '+T(LP_SKILLS[c.id-1].label)
 if(c.probe)return T('lp.probe')+' · '+c.number
 if(c.rule!=null&&!c.pace)return T('lp.rule'+c.rule)
 return (c.pace?T('lp.rush')+' · ':'')+T(LP_SKILLS[c.id-1].label)
}
function lessonTravel(id,pace=0){
 const s=lpLoad(),avoid=new Set([...(s.probe?.cards||[]),...(JSON.parse(ls.get('ot-today','null'))?.tasks||[]).flatMap(t=>t.cards||[])].map(c=>c.key))
 const pool=LP_DECK[id].filter(r=>lpActive(id,r)&&!avoid.has(r[0]))
 if(!pool.length)return
 const [key,fen,moves,rating,kind,answers]=pool.find(r=>!s.familiar?.[r[0]])||pool[0]
 lessonStart({id:key,fen,moves,rating,lp:{travel:true,id,pace,kind,answers,number:1,total:1}})
}
function lessonSide(box){
 const ids=lessonTopics(),mentor=tdMethod()
 const speed=ids.at(-1),seconds=speed===9?10:30
 const row=document.createElement('section')
 row.className='classSide'
 const tiles=ids.map((id,i)=>{
  const label=LP_SKILLS[id-1].label
  const name={'skill.calc.candidates':'journey.two','skill.intermezzo':'journey.one'}[label]||label
  const mood=['nachdenklich','begeistert','stolz','besorgt'][i]
  return adventureTile('data-trip="'+id+'"','p-'+mentor.id+'-'+mood,'puzzle',mentor.n,T(name))
 })
 tiles.push(adventureTile('data-speed="'+speed+'"','gew1','target',T('lp.rush'),T(LP_SKILLS[speed-1].label),seconds+' s'))
 row.innerHTML='<p class="hint">'+esc(T('learn.unrated'))+'</p><div class="jrExtra">'+tiles.join('')+'</div>'
 row.querySelectorAll('[data-trip]').forEach(b=>b.onclick=()=>lessonTravel(+b.dataset.trip))
 row.querySelector('[data-speed]').onclick=()=>lessonTravel(speed,seconds)
 timedOffer(row)
 vgTraining(row)
 box.querySelector('h3').after(row)
}
function lessonCapture(index=0,review=null){
 // ... b5 greift den Turm an. Nur in der zweiten Stellung deckt b7 den Springer.
 const advanced=['theo','fridolin','irina'].includes(tdMethod().id)
 const pair=[
  ['6k1/8/np6/8/R7/8/8/6K1 b - - 0 1','b6b5','a4a6','take'],
  ['6k1/1p6/np6/8/R7/8/8/6K1 b - - 0 1','b6b5','a4a3','hold','b7a6'],
  ['6k1/1p6/qp6/8/R7/8/8/6K1 b - - 0 1','b6b5','a4a6','trade','b7a6'],
  ['6k1/8/8/7r/8/6PB/6P1/6K1 w - - 0 1','g3g4','h5h4','hold','g2h3'],
  ['1k6/1p5p/n7/8/R7/8/8/1R4K1 b - - 0 1','h7h6','a4a6','pin']
 ]
 const order=review!==null?[review]:advanced?[1,2,4,3]:[0,1,3],n=order[index]
 const [fen,pre,move,capture,reply]=pair[n]
 lessonStart({id:'capture-'+n,fen,moves:pre+' '+move,lp:{id:14,pair:n,capture,reply,mixed:advanced,number:index+1,total:order.length}})
}
function lessonNextLabel(c){
 if(c.travel)return T('journey.side')
 if(c.number<c.total)return T('class.again')
 return T(c.mixed?'open.tile':'train.back')
}
function lessonTry(u,m,g,c){
 if(!m)return
 const take=u===TC.sol[1],safe=m.piece==='r'&&!m.captured&&!g.moves({verbose:true}).some(x=>x.to===m.to)
 if(c.capture==='hold'?safe:take){
  c.played=de(m.san)
  mvUci(TC.g,u)
  if(c.capture==='trade')mvUci(TC.g,c.reply)
  TC.step=TC.sol.length;hintSq=null;tacDone(true);return
 }
 TC.help=true
 const rec=g.moves({verbose:true}).find(x=>x.to===m.to&&x.captured==='r')
 if(rec){
  c.tryLine=de(m.san)+' '+de(rec.san)
  TC.msg=esc(c.tryLine+' · '+T('class.loss'))
  TC.busy=true
  mvUci(TC.g,u);mvUci(TC.g,rec.from+rec.to)
  const serial=TC.request
  setTimeout(()=>{
   if(serial!==TC.request||TC.p?.lp!==c)return
   TC.g.undo();TC.g.undo();TC.busy=false
   if(mode==='tactic')draw()
  },1800)
 }else TC.msg=esc(T('class.rook')+' · '+T('think.'+tdMethod().id))
 draw()
}
function lessonNote(){
 const key=TC.p.fen.split(' ').slice(0,4).join(' ')+' '+TC.sol[0]
 const dlg=hjModal('classNote',esc(T('mx.notes')),'<textarea rows="5" maxlength="600" aria-label="'+esc(T('mx.notes'))+'"></textarea><button type="button" class="btn pri" data-save>'+esc(T('tour.save'))+'</button>')
 const field=dlg.querySelector('textarea')
 field.value=lpLoad().notes?.[key]||''
 dlg.querySelector('[data-save]').onclick=()=>{
  const s=lpLoad()
  s.notes||={}
  if(field.value.trim())s.notes[key]=field.value.trim()
  else delete s.notes[key]
  lpStore(s);dlg.querySelector('[data-x]').click()
 }
 field.focus()
}

// Importformat: eine Aufgabe mit gegnerischem Vorzug und einer legalen Antwortfolge.
// Freitext wird ausschließlich als Text ausgegeben. Kein fremder Auswertungsstatus.
function lessonParse(raw){
 const {fen,moves,title,question,explanation,source,skill}=JSON.parse(raw)
 const g=new Chess()
 if(typeof fen!=='string'||fen.length>100||!g.validate_fen(fen).valid||!g.load(fen))return null
 const board=fen.split(' ')[0],ranks=board.split('/')
 if((board.match(/k/g)||[]).length!==1||(board.match(/K/g)||[]).length!==1||/[pP]/.test(ranks[0]+ranks[7]))return null
 if(thinkTurn(g,g.turn()==='w'?'b':'w').in_check())return null
 if(![title,question,explanation,source].every(x=>typeof x==='string'&&x.trim()&&x.length<=300))return null
 const id=LP_SKILLS.findIndex(s=>s.id===skill)+1
 if(!id||typeof moves!=='string'||moves.length>90)return null
 const line=moves.split(' ')
 if(!line.length||line.length%2||!line.every(u=>/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)&&!g.game_over()&&mvUci(g,u)))return null
 const start=new Chess(fen)
 mvUci(start,line[0])
 return {id:'private-'+thinkFen(start.fen()),fen,moves,lp:{id,privateCard:true,source,title,question,explanation,number:1,total:1}}
}
function lessonTimer(c){
 clearTimeout(TC.lessonTick)
 const label=$('olabel'),base=label.textContent,serial=TC.request
 function tick(){
  if(mode!=='tactic'||TC.request!==serial||TC.p?.lp!==c||TC.state!=='try')return
  const left=Math.max(0,c.pace-Math.floor((Date.now()-TC.t0)/1000))
  label.textContent=base+' · '+left+' s'
  if(left)TC.lessonTick=setTimeout(tick,1000)
 }
 tick()
}
