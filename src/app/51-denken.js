/* Denkroutine (1.63.0): eine passende Leitfrage je Stellung, Mentoren mit eigenem Schwerpunkt, Fehler zuerst erklären.
   Nur für Übungen und Partien gegen Bots. Keine Zugberatung in Live- oder Freundespartien. */
const THINK_FADE=5,THINK_VAL={p:1,n:3,b:3,r:5,q:9,k:99}
function thinkState(){const S=HJ.s;if(!S)return{n:0,off:false};return S.think||(S.think={n:0,off:false})}
// Nach wiederholt selbstständigen Lösungen tritt die Frage zurück. Ein Klick holt sie wieder.
function thinkCount(solo){if(!HJ.s)return;const t=thinkState();if(solo){t.n=(t.n||0)+1;if(t.n>=THINK_FADE)t.off=true}else t.n=0}
function thinkOn(){const t=thinkState();t.off=false;t.n=0;hjSave()}
function thinkTurn(g,c){const f=g.fen().split(' ');f[1]=c;f[3]='-';const t=new Chess();return t.load(f.join(' '))?t:null}
function thinkDefended(g,sq){const p=g.get(sq);return!!p&&STUDY_SQ.some(x=>x!==sq&&g.get(x)?.color===p.color&&studyHits(g,x,sq))}
// Situation: Schach und Drohungen zuerst, dann ungedeckte Ziele, gedeckte Schläge, letzter Zug, Kandidaten.
function thinkPick(g){
 const me=g.turn(),foe=me==='w'?'b':'w'
 if(g.in_check())return 2
 const opp=thinkTurn(g,foe)
 if(opp&&opp.moves({verbose:true}).some(m=>m.captured&&m.captured!=='k'&&(!thinkDefended(g,m.to)||THINK_VAL[m.piece]<THINK_VAL[m.captured])))return 2
 const caps=g.moves({verbose:true}).filter(m=>m.captured)
 if(caps.some(m=>!thinkDefended(g,m.to)))return 3
 if(caps.length)return 5
 if(g.history().length)return 1
 return 4
}
function thinkText(g,mentor){
 const k=thinkPick(g)
 // Abwehr hat Vorrang, auch vor dem Schwerpunkt des Mentors.
 if(k===2||!mentor)return T('think.q'+k)
 const all=g.moves({verbose:true}),caps=all.filter(m=>m.captured)
 if(mentor==='gustav'&&g.history().length)return T('think.gustav')
 if(mentor==='erna'&&caps.length){const t=caps[0].piece;return T(t==='r'?'think.erna.r':t==='q'?'think.erna.q':'think.erna')}
 if(mentor==='theo')return T(all.filter(m=>m.captured||/[+#]/.test(m.san)).length>=2?'think.theo2':'think.theo')
 if(mentor==='fridolin')return T('think.fridolin')
 if(mentor==='irina')return T(caps.length?'think.irina.x':'think.irina')
 return T('think.q'+k)
}
function thinkHTML(g,mentor){
 if(thinkState().off)return`<span class="thinkQ"><button type="button" class="btn thinkShow" data-think>${esc(T('think.show'))}</button></span>`
 return`<span class="thinkQ">${esc(thinkText(g,mentor))}</span>`
}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-think]');if(!b)return;e.preventDefault();thinkOn();draw()})
// Übersehene Wirkung eines Zugs, nur mit legalen Antworten aus der Bibliothek.
function errExplain(g,u){
 const a=new Chess(g.fen()),m=mvUci(a,u)
 if(!m||a.in_checkmate())return null
 const rep=a.moves({verbose:true}).filter(x=>x.to===m.to).sort((x,y)=>THINK_VAL[x.piece]-THINK_VAL[y.piece])[0]
 if(!rep)return null
 return{text:T((m.captured?'err.cover.':'err.att.')+rep.piece,{d:rep.from,t:m.to}),line:[m.from+m.to+(m.promotion||''),rep.from+rep.to+(rep.promotion||'')]}
}
