/* Offene Aufgaben (1.69.0): „Du bist am Zug. Was würdest du spielen?“ Vor dem ersten Zug verrät nichts das Motiv.
   Bewertung nur, wo sie sich an der Stellung prüfen lässt (Matt, Material, Sicherheit). Sonst eine Erklärung ohne Fehlwertung.
   Erste eigene Entscheidung, Hilfe und späterer Erfolg werden getrennt gespeichert (HJ.s.study.mixed). */
const OPEN_VAL={p:1,n:3,b:3,r:5,q:9,k:0}
// Weiß am Zug. Die schwarze Fassung entsteht durch Spiegeln (gleiche Stellung, vertauschte Farben).
const OPEN_SRC=[
 {id:'o-mate',theme:'mate',fen:'6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1'},
 {id:'o-defend',theme:'defend',fen:'3r2k1/5ppp/n7/8/8/8/5PPP/R5K1 w - - 0 1'},
 {id:'o-save',theme:'save',fen:'6k1/3p1ppp/8/8/4N3/8/5PPP/6K1 b - - 0 1',moves:['d7d5']},
 {id:'o-win',theme:'win',fen:'6k1/3b1ppp/p7/1n6/8/8/1Q3PPP/3R2K1 w - - 0 1'},
 {id:'o-trade',theme:'exchange',fen:'3q1rk1/5ppp/8/8/8/8/5PPP/3Q1RK1 w - - 0 1'},
 // Strategische Aufgaben: nur geprüfte, gleichwertige Züge gelten als gut, andere sichere Züge bleiben ohne Wertung.
 {id:'o-develop',theme:'develop',moves:['e2e4','e7e5','g1f3','b8c6'],good:['f1c4','f1b5','b1c3','d2d4']},
 {id:'o-castle',theme:'castle',moves:['e2e4','e7e5','g1f3','b8c6','f1c4','f8c5','d2d3','g8f6'],good:['e1g1']}
]
const OPEN_THEMES=OPEN_SRC.map(x=>x.theme)
function openMirrorFen(fen){
 const [b,t,c,e,h,n]=fen.split(' ')
 const sw=x=>x===x.toUpperCase()?x.toLowerCase():x.toUpperCase()
 const board=b.split('/').reverse().map(r=>[...r].map(x=>/[a-z]/i.test(x)?sw(x):x).join('')).join('/')
 const cas=c==='-'?'-':[...c].map(sw).sort((x,y)=>'KQkq'.indexOf(x)-'KQkq'.indexOf(y)).join('')
 return [board,t==='w'?'b':'w',cas,e==='-'?'-':e[0]+(9-+e[1]),h||0,n||1].join(' ')
}
const openMirrorUci=u=>u.slice(0,1)+(9-+u[1])+u.slice(2,3)+(9-+u[3])+u.slice(4)
const OPEN={}
for(const x of OPEN_SRC){
 const g=new Chess(x.fen||START_FEN),moves=x.moves||[]
 for(const u of moves.slice(0,-1))mvUci(g,u)
 const pre=g.fen(),last=moves[moves.length-1]||null
 OPEN[x.id+'-w']={id:x.id+'-w',theme:x.theme,pre,last,good:x.good||null}
 OPEN[x.id+'-b']={id:x.id+'-b',theme:x.theme,pre:openMirrorFen(pre),last:last&&openMirrorUci(last),good:x.good?x.good.map(openMirrorUci):null}
}
function openBoard(id){const o=OPEN[id],g=new Chess(o.pre);if(o.last)mvUci(g,o.last);return g}
function openMate(g){return g.moves({verbose:true}).find(x=>{const c=new Chess(g.fen());c.move(x.san);return c.in_checkmate()})}
// Größter Materialverlust durch einen legalen gegnerischen Schlag, mit eigenem Rückschlag verrechnet.
function openWorst(a){
 let loss=0,line=null
 for(const x of a.moves({verbose:true}).filter(x=>x.captured)){
  const b=new Chess(a.fen());b.move(x.san)
  const back=b.moves({verbose:true}).some(y=>y.to===x.to),gain=OPEN_VAL[x.captured]-(back?OPEN_VAL[x.piece]:0)
  if(gain>loss){loss=gain;line=x.from+x.to}
 }
 return{loss,line}
}
// good | bad | unclear, mit Grund und einer legalen Gegenantwort.
function openJudge(g,o,u){
 const a=new Chess(g.fen()),m=mvUci(a,u)
 if(!m)return null
 if(a.in_checkmate())return{r:'good',why:'mate'}
 const mt=openMate(a)
 if(mt)return{r:'bad',why:'mate',reply:mt.from+mt.to}
 const w=openWorst(a),net=(m.captured?OPEN_VAL[m.captured]:0)-w.loss
 const any=a.moves({verbose:true}).sort((x,y)=>(y.captured?1:0)-(x.captured?1:0))[0],reply=w.line||(any?any.from+any.to:null)
 if(o.theme==='mate')return{r:'bad',why:'miss',reply}
 if(w.loss>0&&net<0)return{r:'bad',why:'loss',reply:w.line}
 if(o.good)return o.good.includes(u)?{r:'good',why:o.theme,reply}:{r:'unclear',reply}
 if(o.theme==='defend'||o.theme==='save')return{r:'good',why:o.theme,reply}
 if(o.theme==='win')return net>0?{r:'good',why:'win',reply}:{r:'unclear',reply}
 if(o.theme==='exchange')return m.captured&&net>=0?{r:'good',why:'exchange',reply}:{r:'unclear',reply}
 return{r:'unclear',reply}
}
function openMoves(g){return g.moves({verbose:true}).map(x=>x.from+x.to+(x.promotion||''))}
function openSplit(g,o){
 const out={good:[],bad:[],unclear:[]}
 for(const u of openMoves(g))out[openJudge(g,o,u).r].push(u)
 // Verlockende Fehler zuerst: Schläge und Schachgebote.
 const lure=u=>{const c=new Chess(g.fen()),m=mvUci(c,u);return m&&(m.captured||c.in_check())?0:1}
 out.bad.sort((x,y)=>lure(x)-lure(y))
 return out
}
// Drei Aufgaben mit gemischten Themen, Farben im Wechsel. Kein Thema im Titel.
function openRound(){
 const log=HJ.s.study||={},n=log.mixedN||0
 log.mixedN=n+1
 return[0,1,2].map(k=>OPEN_SRC[(n*3+k)%OPEN_SRC.length].id+'-'+((n+k)%2?'b':'w'))
}
function openAnswer(u){
 const s=STUDY,o=OPEN[s.id]
 if(s.done||s.follow)return
 sel=null
 const j=o.chain?chainJudge(s.g,o,u):openJudge(s.g,o,u)
 if(!j)return
 // Erste eigene Entscheidung, unabhängig von späteren Versuchen. Partieketten speichern getrennt (HJ.s.chain).
 if(s.kind==='chain')s.chainFirst||=j.r
 else{
  const log=HJ.s.study||={},r=(log.mixed||={})[s.id]||={}
  if(!r.first){r.first=j.r;r.day=hjToday();r.help=!!s.help;hjSave()}
 }
 s.tried=true
 if(j.r==='good'){mvUci(s.g,u);s.actual=u;s.why=j.why;s.err=j.reply?[j.reply]:null;studyFinish();return}
 if(j.r==='bad'){s.wrong=true;s.misses++;s.note=T('open.bad.'+j.why,{m:j.reply?studyMove(j.reply):''});s.err=j.reply&&j.why!=='miss'?[u,j.reply]:null}
 else{s.note=T('open.unclear');s.err=null}
 hintSq=null;draw()
}
// Methodische Hilfe nur auf Wunsch. Jeder Mentor auf seine Art, die Bewertung bleibt dieselbe.
function openHelp(){
 const s=STUDY,o=OPEN[s.id]
 if(s.done||s.follow||s.helped)return
 s.help=s.helped=true
 const id=studyCoach().id,sp=openSplit(s.g,o),good=sp.good[0],m=studyMove
 if(id==='erna'){s.note=T('help.erna',{m:m(good)});hintSq=good.slice(0,2)}
 else if(id==='theo'){const pair=[good,sp.bad[0]||sp.good[1]||sp.unclear[0]].filter(Boolean).sort();s.note=T('help.theo',{a:m(pair[0]),b:m(pair[1]||pair[0])})}
 else if(id==='fridolin')s.note=T('help.fridolin',{a:m(sp.bad[0]||good)})
 else if(id==='gustav'&&s.g.history().length){const h=s.g.history({verbose:true}).pop();s.note=T('help.gustav',{m:m(h.from+h.to)})}
 else if(id==='irina')s.note=T('help.irina')
 else s.note=thinkText(s.g,'')
 s.err=null;draw()
}
function openCard(s){
 const ot=$('otext'),last=s.i+1===s.ids.length,solo=!s.help&&!s.wrong
 $('otitle').textContent=T('open.title')
 $('olabel').textContent=s.done?(solo?T('learn.clean'):trRaw('Gelöst – mit Hilfe.')):T('open.ask')
 const btn=(t,f)=>{const b=document.createElement('button');b.type='button';b.className='btn studyFollow';b.textContent=t;b.onclick=f;const p=document.createElement('p');p.append(b);ot.append(p)}
 if(s.follow){ot.textContent=s.err.map(studyMove).join(' · ');extRow('',T('err.back'),'b');$('prepa').classList.add('hide');$('prepa').disabled=$('prepb').disabled=false;return}
 if(s.done){
  ot.textContent=T('open.good.'+s.why,{m:studyMove(s.actual)})
  if(s.err)btn(T('open.reply'),studyFollow)
  extRow('',last?T(s.kind==='chain'?'chain.back':'train.back'):T('train.next'),'b');$('prepa').classList.add('hide')
 }else{
  ot.textContent=s.note||''
  if(s.note&&s.err)btn(T('err.follow'),studyFollow)
  extRow(T('open.help'),'','none');$('prepb').classList.add('hide');$('prepa').classList.toggle('hide',!!s.helped)
 }
 $('prepa').disabled=$('prepb').disabled=false
}
