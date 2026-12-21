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
 const s=lpLoad(),task=tdPlan().tasks.find(t=>t.action==='lp'&&!t.done)
 if(task)return trainingLaunch(task)
 const ids=lessonTopics(),due=Object.values(s.cards).filter(c=>c.next<=hjToday()&&ids.includes(c.id)).sort((a,b)=>a.next.localeCompare(b.next))[0]
 const own=chainCur()
 if(!due&&own&&chainNext(own)==='orig'&&chainCheck(own,own.color)){
  const id=({hang:8,mate:9,mated:21})[own.t]||43
  return lessonStart({id:'own-'+own.game,fen:own.fen,moves:own.pre+' '+own.best,
   lp:{id,privateCard:true,source:T('chain.source',{d:new Date(own.at*1000).toLocaleDateString(LANG)}),mine:own.mine,number:1,total:1}})
 }
 lpFree(due?.id||ids.find(id=>lpRefresh(s.skills[id]))||ids.find(id=>!lpReady(s.skills[id]))||ids[0])
}
function lessonRule(){
 const s=lpLoad(),i=s.ruleIndex||0
 const due=Object.keys(s.rules||{}).filter(k=>+k>=0&&+k<22&&s.rules[k].next<=hjToday()).sort((a,b)=>s.rules[a].next.localeCompare(s.rules[b].next))
 if(due.length)return +due[0]
 const start=({erna:2,gustav:1,theo:3,fridolin:12,irina:17})[tdMethod().id]||0
 return (start+i)%22
}
function lessonStart(p){
 TC.state='idle';TC.mt=null;TC.p=null
 soPlay({...p,review:1,themes_de:[lessonTitle(p)]})
}
function lessonTitle(p){
 const c=p.lp
 if(c.privateCard&&c.title)return c.title
 if(c.capture)return T('learn.title')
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
 row.innerHTML='<h4>'+esc(mentor.n)+' · '+esc(T('learn.unrated'))+'</h4><div class="classLinks">'+
 ids.map(id=>'<button class="btn" type="button" data-trip="'+id+'">'+esc(T(LP_SKILLS[id-1].label))+'</button>').join('')+
 '<button class="btn" type="button" data-speed="'+speed+'">'+esc(T('lp.rush')+' · '+T(LP_SKILLS[speed-1].label))+' · '+seconds+' s</button></div>'
 row.querySelectorAll('[data-trip]').forEach(b=>b.onclick=()=>lessonTravel(+b.dataset.trip))
 row.querySelector('[data-speed]').onclick=()=>lessonTravel(speed,seconds)
 timedOffer(row)
 box.querySelector('h3').after(row)
}
function lessonCapture(index=0){
 // ... b5 greift den Turm an. Nur in der zweiten Stellung deckt b7 den Springer.
 const advanced=['theo','fridolin','irina'].includes(tdMethod().id)
 const pair=[
  ['6k1/8/np6/8/R7/8/8/6K1 b - - 0 1','b6b5','a4a6','take'],
  ['6k1/1p6/np6/8/R7/8/8/6K1 b - - 0 1','b6b5','a4a3','hold','b7a6'],
  ['6k1/1p6/qp6/8/R7/8/8/6K1 b - - 0 1','b6b5','a4a6','trade','b7a6'],
  ['6k1/8/8/7r/8/6PB/6P1/6K1 w - - 0 1','g3g4','h5h4','hold','g2h3'],
  ['1k6/1p5p/n7/8/R7/8/8/1R4K1 b - - 0 1','h7h6','a4a6','pin']
 ]
 const order=advanced?[1,2,4,3]:[0,1,3],n=order[index]
 const [fen,pre,move,capture,reply]=pair[n]
 lessonStart({id:'capture-'+n,fen,moves:pre+' '+move,lp:{id:14,capture,reply,mixed:advanced,number:index+1,total:order.length}})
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
  mvUci(TC.g,u)
  if(c.capture==='trade')mvUci(TC.g,c.reply)
  TC.step=TC.sol.length;hintSq=null;tacDone(true);return
 }
 TC.help=true
 const rec=g.moves({verbose:true}).find(x=>x.to===m.to&&x.captured==='r')
 if(rec){
  TC.msg=esc(de(m.san)+' '+de(rec.san)+' · '+T('class.loss'))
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
function lessonImports(el){
 const file=el.querySelector('#classFile'),message=el.querySelector('#classStatus')
 el.querySelector('#classImport').onclick=()=>file.click()
 const deck=()=>lpLoad().personal||[]
 const open=p=>{if(p)lessonStart(p)}
 file.onchange=async()=>{
  try{
   const f=file.files[0]
   if(!f)return
   if(f.size>8192)throw Error()
   const p=lessonParse(await f.text())
   if(!p||!el.contains(file)||view!=='training')throw Error()
   const s=lpLoad(),items=s.personal||=[]
   if(items.some(x=>x.id===p.id)){
    message.textContent=trRaw('· {0} schon vorhanden').replace('{0}','1');return
   }
   items.push(p)
   if(new Blob([JSON.stringify(s)]).size>370000)throw Error()
   lpStore(s);open(p)
  }catch(e){message.textContent=T('sp.failed')+' · '+T('tour.invalid')+' (JSON, FEN, UCI)'}
  finally{file.value=''}
 }
 const next=el.querySelector('#classOwn')
 if(next)next.onclick=()=>{
  const s=lpLoad(),items=deck()
  if(!items.length)return
  const i=(s.cursor||0)%items.length
  s.cursor=i+1;lpStore(s);open(items[i])
 }
}

// Richtzeit. Auch nach Ablauf darf der Schüler weiterrechnen.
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
