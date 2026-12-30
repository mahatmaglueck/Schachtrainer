const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const L=require('../js/learning.js');
const w={line:{name:'Italian',san:Array(17).fill('move')},side:'w'},b={line:{name:'Spanish',san:Array(20).fill('move')},side:'b'};
const rep=[w,b],t=new Date(2026,11,12,10).getTime();
const rec=(e,count,stage,result={},when=t)=>L.record(e,w.line,'w',count,stage,result,when).entry;
test('new repertoire has no overdue reviews and starts with three own moves',()=>{assert.equal(L.reviews(rep,{},t).length,0);assert.deepEqual(L.next(rep,{},'erna',t),{rep:0,count:3,stage:'see',review:false});assert.equal(L.limit(w.line,'w',3),5);assert.equal(L.limit(b.line,'b',3),6);assert.deepEqual(L.sections(w.line,'w'),[3,5,7,9]);});
test('Erna guides, Theo checks the same previously viewed section',()=>{const e=rec(null,3,'see');const m={Italian:e};assert.equal(L.next(rep,m,'erna',t).stage,'guide');assert.equal(L.next(rep,m,'theo',t).stage,'recall');assert.equal(L.next(rep,m,'theo',t).count,3);assert.equal(L.next(rep,{},'theo',t).stage,'see');});
test('short lessons never mark a whole line clean or other sections learned',()=>{const e=rec(null,3,'guide');assert.equal(e.clean,undefined);assert.equal(L.state(e,w.line,'w',5).seen,undefined);assert.equal(L.reviews(rep,{Italian:e},t+L.DAY*9).length,0);});
test('hints and errors cannot count as independent recall',()=>{for(const r of [{hints:1},{errors:1}]){const x=L.record(null,w.line,'w',3,'recall',r,t);assert.equal(x.passed,false);assert.equal(x.entry.learning['w:3'].days.length,0);assert.equal(x.entry.learning['w:3'].guided,true);}});
test('two repetitions on one day do not unlock an extension',()=>{let e=rec(null,3,'recall');e=rec(e,3,'recall',{},t+1000);assert.equal(e.learning['w:3'].days.length,1);assert.equal(L.next(rep,{Italian:e},'theo',t+2000),null);assert.equal(L.next(rep,{Italian:e},'theo',t+L.DAY+2000).review,true);e=rec(e,3,'recall',{},t+L.DAY+2000);assert.equal(L.next(rep,{Italian:e},'theo',t+L.DAY+3000).count,5);});
test('failed review stays available and keeps previous independent successes',()=>{let e=rec(null,3,'recall');e=rec(e,3,'recall',{hints:1},t+L.DAY+1);assert.equal(e.learning['w:3'].days.length,1);assert.equal(L.next(rep,{Italian:e},'theo',t+L.DAY+2).review,true);});
test('legacy drills are kept but are not claimed as hint-free recall',()=>{const old={n:4,clean:true,box:3,due:t+L.DAY};assert.equal(L.state(old,w.line,'w',3).guided,true);assert.equal(L.state(old,w.line,'w',3).days.length,0);const e=rec(old,3,'recall');assert.equal(e.clean,true);assert.equal(e.n,5);assert.equal(e.learning['w:3'].days.length,1);assert.equal(L.next(rep,{Italian:old},'erna',t).stage,'recall');});
test('device merge preserves viewed and learned sections even with same counters',()=>{const x=rec(null,3,'see'),y=rec(null,5,'guide',{},t+10);const e=L.merge(x,y);assert.equal(e.learning['w:3'].seen,true);assert.equal(e.learning['w:5'].guided,true);assert.equal(L.merge(e,x).learning['w:5'].guided,true);});
test('task completion requires exact section, side, stage and a new successful result',()=>{const task={name:'Italian',side:'w',count:3,stage:'recall'},base={seq:2,kind:'opening',...task,passed:true};assert.equal(L.completed(task,[base],1),true);for(const edit of [{seq:1},{name:'Spanish'},{side:'b'},{count:5},{stage:'guide'},{passed:false}])assert.equal(L.completed(task,[{...base,...edit}],1),false);});
// Die Quelle, nicht die ausgelieferte Datei: Dort fehlen Einrückungen (src/knapp.py)
const QUELLE=fs.readdirSync(__dirname+'/../src/app').filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(__dirname+'/../src/app/'+f,'utf8')).join('')
function daily(){const source=QUELLE,store=new Map();const context={MEHR:{da:false},ST_LEARNING:L,Date,JSON,Math,Set,console,ls:{get:(k,d)=>store.has(k)?store.get(k):d,set:(k,v)=>store.set(k,v)},HJ:{s:{done:{},cnt:{},eloN:0,nar:{}}},stgCur:()=>2,coach:()=>({id:'erna'}),spLoad:()=>null,spRaw:()=>null,spOpp:()=>null,spOk:c=>!!c,spFit:()=>null,spElo:()=>'',allOpp:()=>[],olSpec:()=>({rep:0,name:'Italian',side:'w',count:3,stage:'see'}),olTitle:()=> 'Discover Italian',olDetail:()=> '3 moves',stT:a=>a[0],olT:(de,en)=>de,T:(key,args)=>key+JSON.stringify(args),trRaw:s=>s,tdWeak:()=>null,TV:{data:{tac:{n:1,rating:1400}}},tvTheme:t=>t,hjActive:()=>null,hjStep:()=>null,HL:(x,k)=>x[k],HNAR:[],hjToday:()=> '2026-12-12',hjSideOpen:()=>[],ENDG:[{id:'kpk',t:'Pawn'}],egRes:()=>({}),lmGet:()=>({}),tdCnt:()=>({games:context.HJ.s.eloN}),stErr:e=>{throw e},HJ_DE:()=>true,dzEvent(){}};vm.createContext(context);vm.runInContext(source.slice(source.indexOf('function tvPuzzleRating('),source.indexOf('function tvTheme(')),context);const start=source.indexOf('/* Daily tasks are concrete snapshots.');const end=source.indexOf('function tdMood(',start);vm.runInContext(source.slice(start,end),context);return{context,store};}
test('daily opening task survives changing candidates and unrelated full-line counts',()=>{const{context:c}=daily();let p=c.tdPlan();assert.equal(p.tasks[0].done,false);c.olSpec=()=>null;c.HJ.s.cnt.line=3;p=c.tdPlan();assert.equal(p.tasks[0].done,false);assert.equal(p.tasks[0].t,'Discover Italian');c.tdEvent('opening',{name:'Italian',side:'w',count:3,stage:'see',passed:true});assert.equal(c.tdPlan().tasks[0].done,true);});
test('daily tactics count only actual results of the promised theme',()=>{const{context:c}=daily();c.tdPlan();for(let i=0;i<8;i++)c.tdEvent('tac',{themes:['pin'],own:false});assert.equal(c.tdPlan().tasks.find(t=>t.id==='tac').done,false);for(let i=0;i<3;i++)c.tdEvent('tac',{themes:['fork'],own:false});assert.equal(c.tdPlan().tasks.find(t=>t.id==='tac').done,true);});
test('starting the daily tactics task forwards exact theme and clears journey overrides',()=>{const{context:c}=daily();c.TC={own:{},inject:{},mt:'pin'};vm.runInContext(/^function tacLeer\(\) \{[\s\S]*?^\}/m.exec(QUELLE)[0],c);c.HJ.train='story';c.hjBackHide=()=>{};let route;c.tvGo=k=>route=k;c.tdGo({action:'tac',theme:'fork'});assert.equal(route,'tac:fork');assert.equal(c.TC.own,null);assert.equal(c.TC.p,null);assert.equal(c.HJ.train,null);});
test('changing mentors uses the same progress and adjusts puzzle workload',()=>{const{context:c}=daily();assert.equal(c.tdPlan().tasks.find(t=>t.id==='tac').target,3);c.coach=()=>({id:'theo'});assert.equal(c.tdPlan().tasks.find(t=>t.id==='tac').target,5);});
test('endgame task does not complete by solving a different endgame',()=>{const{context:c}=daily();c.stgCur=()=>4;c.olSpec=()=>null;c.tdPlan();c.tdEvent('end',{id:'krrk'});assert.equal(c.tdPlan().tasks.find(t=>t.id==='end').done,false);c.tdEvent('end',{id:'kpk'});assert.equal(c.tdPlan().tasks.find(t=>t.id==='end').done,true);});
test('legacy full-line knowledge is retained across all sections on migration',()=>{const e=rec({n:4,clean:true},3,'recall');assert.equal(L.state(e,w.line,'w',7).guided,true);assert.equal(L.state(e,w.line,'w',7).days.length,0);});
test('synced attempts can complete a pending task but old attempts cannot',()=>{const task={name:'Italian',side:'w',count:3,stage:'recall'},e=rec(null,3,'recall');assert.equal(L.completed(task,[],0,e,t-1),true);assert.equal(L.completed(task,[],0,e,t+1),false);assert.equal(L.completed({...task,stage:'guide'},[],0,e,t-1),false);});
test('a late lesson is available when the next local training day starts',()=>{
 const late=new Date(2026,11,12,22).getTime(),early=new Date(2026,11,13,7).getTime();
 let e=rec(null,3,'recall',{},late);
 assert.equal(L.next(rep,{Italian:e},'erna',early).review,true);
 e=rec(e,3,'recall',{},early);
 assert.equal(L.next(rep,{Italian:e},'theo',early).count,5);
 assert.equal(L.next(rep,{Italian:e},'theo',early).stage,'see');
});
test('legacy due dates never force an unverified full opening review',()=>{
 const lm={Italian:{n:2,due:t-1000,clean:true}};
 assert.deepEqual(L.reviews(rep,lm,t),[]);
 assert.deepEqual(L.next(rep,lm,'theo',t),{rep:0,count:3,stage:'recall',review:false});
});
test('selecting an opening keeps the right side and the next step on that opening',()=>{
 const e=L.record(null,b.line,b.side,3,'see',{},t).entry;
 assert.deepEqual(L.next(rep,{Spanish:e},'erna',t,1),{rep:1,count:3,stage:'guide',review:false});
 assert.equal(L.next(rep,{Spanish:e},'theo',t,1).stage,'recall');
});
test('repeating the very same puzzle cannot satisfy several daily tasks',()=>{
 const {context:c}=daily();c.tdPlan();
 for(const puzzle of ['a','b','a'])c.tdEvent('tac',{puzzle,themes:['fork']});
 const task=()=>c.tdPlan().tasks.find(t=>t.id==='tac');
 assert.equal(task().solved,2);assert.equal(task().done,false);
 c.tdEvent('tac',{puzzle:'c',themes:['fork']});assert.equal(task().done,true);
});

test('Trainingstage zählen Erfolge und Partien, ohne Doppelzählung beim Synchronisieren',()=>{
 const ctx={Date,HJ:{s:{eloH:[{t}]}},tdEvents:()=>({items:[
  {t,kind:'opening',passed:false},{t,kind:'tac'},{t,kind:'end'},{t,kind:'opening',passed:true}
 ]})}
 vm.runInNewContext(fs.readFileSync(require.resolve('../src/app/49-training.js'),'utf8'),ctx)
 const d=ctx.trainingDay(t)
 assert.equal(ctx.trainingHistory(d)[d],4)
 ctx.HJ.s.trainDays={[d]:3}
 ctx.HJ.s.eloH=[]
 assert.equal(ctx.trainingHistory(d)[d],3)
 ctx.HJ.s.rst=t+1
 delete ctx.HJ.s.trainDays
 assert.equal(ctx.trainingHistory(d)[d],undefined)
 const days=ctx.trainingCounts(d,{[d-365]:1,[d-1]:1,[d+1]:1},{[d-1]:2,[d-2]:1})
 assert.equal(Object.keys(days).length,2)
 assert.equal(days[d-1],2)
 assert.equal(ctx.trainingStreak(days,d),2)
 assert.equal(ctx.trainingStreak(days,d+1),0)
 assert.equal(ctx.trainingStreak({...days,[d]:4},d),3)
})

const sample=(results,theme='fork')=>results.map((result,i)=>({kind:result==='shown'?'tacShown':'tac',result,themes:[theme],puzzle:theme+i,t:t-100+i}))
test('Taktik benötigt verschiedene belegte Aufgaben und ein eindeutiges Motiv',()=>{
 const small=sample(['help','shown']),more=sample(['clean','help','help'])[2]
 for(const extra of [{own:true},{puzzle:'fork0'},{result:undefined},{t:t-29*L.DAY},{t:t+1},{themes:['fork','pin']},{themes:['opening']},{themes:['unknown']}])
  assert.equal(L.tacticFocus([...small,{...more,...extra}],t),null)
 const selected={...more,themes:['pin','fork'],focus:'fork'}
 assert.equal(L.tacticFocus([...small,selected],t).theme,'fork')
})
test('Taktik priorisiert die niedrigste Erstlösungsquote und reagiert auf Fortschritt',()=>{
 const a=sample(['shown','clean','help']),b=sample(['help','shown','help'],'pin')
 assert.equal(L.tacticFocus([...a,...b],t).theme,'pin')
 assert.equal(L.tacticFocus(sample(['shown','help','clean','clean']),t),null)
 assert.equal(L.tacticFocus(sample(['help','help','help','clean','clean','help','clean']),t),null)
 assert.equal(L.tacticFocus([...a,...sample(['clean','clean','clean'])],t).clean,1)
})

const gamesFor=(motif='hang')=>[1,2,3].map(id=>({id,my_color:id===1?'b':'w',played_at:Math.floor((t-id*L.DAY)/1000),summary:{src:'server',ph:{o:[0,0,0,8]},mot:{[motif]:id===3?0:4}}}))
test('Partiebelege pro Partie und nur mit bekannter Farbe und belastbarer Analyse',()=>{
 const rows=gamesFor(),pick=L.tacticFocus([],t,rows)
 assert.equal(pick.theme,'hangingPiece')
 assert.equal(pick.hits,2)
 assert.equal(pick.total,3)
 for(const change of [{id:1},{my_color:null},{bad:true},{played_at:(t-29*L.DAY)/1000},{played_at:t/1000+1},{summary:null},{summary:{...rows[1].summary,src:'quick'}},{summary:{...rows[1].summary,mot:{hang:0}}}])
  assert.equal(L.tacticFocus([],t,[rows[0],{...rows[1],...change},rows[2]]),null)
 assert.equal(L.tacticFocus([],t,rows,1000,t-L.DAY),null)
 assert.equal(L.tacticFocus([],t,gamesFor('other')),null)
 assert.equal(L.tacticFocus([],t,gamesFor('mated')).theme,'defensiveMove')
 assert.equal(L.tacticFocus([],t,gamesFor('mate')).theme,'mateIn1')
 assert.equal(L.tacticFocus([],t,gamesFor('mate'),1200).theme,'mateIn2')
 const newer=[4,5,6,7,8].map(id=>({...rows[2],id,played_at:t/1000-id}))
 assert.equal(L.tacticFocus([],t,[...rows,...newer]),null)
})
test('Partien und Training gemeinsam auswerten, nach zwei Erfolgen neu gewichten',()=>{
 const rows=gamesFor(),focus=events=>L.tacticFocus(events,t,rows)
 assert.equal(focus(sample(['help','clean','help'])).theme,'fork')
 assert.equal(focus(sample(['help','clean','help'],'hangingPiece')).hits,2)
 const wins=sample(['clean','clean'],'hangingPiece')
 assert.equal(focus(wins),null)
 assert.equal(focus([wins[0],wins[0]]).hits,2)
 assert.equal(focus(wins.map(e=>({...e,t:t-4*L.DAY}))).hits,2)
 assert.equal(focus(sample(['help','clean'],'hangingPiece')).hits,2)
})

test('Reise prüft Motiv, unterschiedliche Aufgaben und Endspiel-ID',()=>{
 const task={m:'tac',th:['fork','pin'],n:2},a={id:'a',themes:['fork','pin'],focus:'fork'}
 const hits=L.missionHits(task,[],a)
 assert.deepEqual(hits,[{id:'a',theme:'fork'}])
 for(const b of [{...a,focus:'pin'},{...a,id:'b'},{id:'b',themes:['mateIn1']},{id:'b',themes:a.themes}])
  assert.deepEqual(L.missionHits(task,hits,b),hits)
 assert.equal(L.missionHits(task,hits,{id:'b',themes:['pin']}).length,2)
 const end={m:'end',n:1,eg:'kpk'}
 assert.equal(L.missionHits(end,[],{id:'kqk'}).length,0)
 assert.equal(L.missionHits(end,[],{id:'kpk'}).length,1)
})
test('Tagesplan bietet Schwarz nach dem ersten selbständigen Abruf an',()=>{
 const e=rec(null,3,'recall')
 assert.equal(L.dailyOpening(rep,{Italian:e},'erna',t).count,3)
 assert.equal(L.dailyOpening(rep,{Italian:e},'erna',t).rep,1)
 assert.equal(L.dailyOpening(rep,{Italian:e},'erna',t+2*L.DAY).review,true)
})

test('daily evidence separates practice, shown solutions and independent attempts',()=>{
 const {context:c}=daily()
 const t={theme:'fork',target:3}
 const e=(puzzle,result)=>({kind:result==='shown'?'tacShown':'tac',puzzle,result,themes:['fork']})
 const events=[e('a','shown'),{...e('own','clean'),own:true},{...e('pin','clean'),themes:['pin']}]
 c.tdTacticEvidence(t,events)
 assert.equal(t.solved,0)
 events.push(e('a','clean'),e('a','clean'),e('b','help'),e('c','clean'))
 for(let i=0;i<2;i++)c.tdTacticEvidence(t,events)
 assert.equal(t.done,true)
 assert.equal(t.solved,3)
 assert.deepEqual(Array.from(t.evidence,r=>r.result),['help','help','clean'])
 assert.equal(c.tdEvidenceText(t),'path.split{"n":1,"h":2}')
 assert.equal(c.tdEvidenceText({solved:1}),'')
})
test('Vera – Vorgaben unter „Frei üben“ ab 150 Elo Abstand, Abbruch und Start für beide Farben',()=>{
 const {Chess}=require('../src/vendor/chess.js')
 const c={id:'vera',n:'Vera',elo:1900}
 const ctx={Chess,game:new Chess(),SP:{},HJ:{s:{elo:1751}},coEnd(){},chosen:()=>true,curChar:()=>c,
  stT:a=>a[0],T:k=>k,esc:String,icon:()=>'',spArt:x=>({face:x.id}),view:'training',ngFarbe:()=>ctx.farbe,farbe:'w',hjToast:t=>ctx.hinweis=t,
  HAS_CHESS:true,CK:{tc:'off'},setView:v=>ctx.view=v,spGuard:fn=>ctx.confirm=fn,
  spStart:(op,col,tc,k)=>{ctx.side=col;ctx.vgApply(k,op)}}
 vm.createContext(ctx)
 vm.runInContext(fs.readFileSync(require.resolve('../src/app/46-vorgabe.js'),'utf8'),ctx)
 assert.equal(ctx.vgCards().length,0)
 ctx.HJ.s.elo=1750
 const cards=ctx.vgCards()
 assert.deepEqual(Array.from(cards,x=>x.id),['vg-n','vg-pp','vg-p','vg-learn'])
 // Das Bild zeigt genau die Vorgabe: Dem Gegner fehlt ein Springer, dir nicht.
 assert.equal((cards[0].art.fen.split(' ')[0].match(/n/g)||[]).length,1);assert.equal((cards[0].art.fen.split(' ')[0].match(/N/g)||[]).length,2)
 cards[0].go()
 // Vor der Zusage (läuft noch eine Partie, fragt das Programm) ändert sich nichts
 assert.equal(ctx.game.fen(),new Chess().fen());assert.equal(ctx.hinweis,undefined)
 ctx.view='spiel';ctx.confirm()
 assert.equal(ctx.game.__odds,undefined,'verspätete Zusage nach Tabwechsel')
 for(const side of ['w','b']){
  ctx.game=new Chess();ctx.view='training'
  ctx.farbe=side;cards[0].go();ctx.confirm()
  assert.match(ctx.hinweis,/ohne Springer · Vera gibt dir/)
  assert.equal(ctx.game.__elo,1)
  assert.equal(ctx.game.get(side==='w'?'b8':'b1'),null)
  assert.equal(ctx.game.get(side==='w'?'b1':'b8').type,'n')
 }
})

test('Strategiekarten: Elo-Grenzen, andere Stellung je Prinzip und Abstände ohne Anrechnung von Hilfe',()=>{
 const card=(card_id,archetype_id,extra={})=>({card_id,archetype_id,karteikartenversion:'v2_polgar_quick',min_elo:750,max_elo:1800,st_learning_stage:'0',is_counterexample:false,...extra})
 const base=card('v1','regel',{karteikartenversion:'v1_basis',min_elo:0,max_elo:750})
 const list=[card('a2','a',{is_counterexample:true}),card('a1','a'),card('b1','b'),base]
 const ids=(elo,store={})=>{const skip=[],out=[];for(let x;(x=L.strategyNext(list,store,'2026-12-22',elo,skip));skip.push(x.card.archetype_id))out.push(x.card.card_id);return out}
 assert.deepEqual(ids(799),['a1','b1','v1'],'Grundlagen bis 799, Muster vor Gegenbeispiel')
 assert.deepEqual(ids(800),['a1','b1'],'Grundlagen ab 800 ausgeblendet')
 assert.deepEqual(ids(700),['v1']);assert.deepEqual(ids(1801),[])
 assert.deepEqual(ids(null),['a1','b1','v1'],'ohne Wertung bleiben Grundlagen sichtbar')
 const [a2,a1]=list
 let r=null,day='2026-12-22'
 for(const next of ['2026-12-23','2026-12-26','2027-01-02','2027-01-16','2027-02-15']){
  r=L.strategyRecord(r,r?.last==='a1'?a2:a1,3,day);assert.equal(r.next,next);day=next
 }
 assert.equal(r.stage,5)
 const due=L.strategyNext(list,{a:r},day,1000)
 assert.equal(due.review,true);assert.notEqual(due.card.card_id,r.last,'eine andere Stellung desselben Prinzips')
 assert.notEqual(L.strategyNext(list,{a:r},'2027-02-14',1000)?.card.archetype_id,'a','vor dem Termin nicht wiederholen')
 const tip=L.strategyRecord(r,a1,2,day);assert.deepEqual([tip.stage,tip.next],[5,'2027-03-17'],'Tipp rückt nicht vor')
 const miss=L.strategyRecord(r,a1,1,day);assert.deepEqual([miss.stage,miss.next],[0,day])
 assert.equal(L.strategyRecord(miss,a1,3,day).stage,0,'dieselbe Stellung nach der Lösung ist kein Nachweis')
 assert.equal(L.strategyRecord(miss,a2,3,day).stage,1,'eine andere Stellung schon')
})
test('Notation: Feld und Zug auf Deutsch und Englisch, Unsinn wird abgelehnt',()=>{
 const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../src/app/63-strategie.js','utf8'),ctx)
 for(const s of ['d5','D5',' d5 ','Sd5','Nd5','sd5','Sxd5','cxd5','c4d5','Sc3-d5','Txd5+','bd5','Lb5xd5#','d5!?'])assert.equal(ctx.notationSquare(s),'d5',s)
 assert.equal(ctx.notationSquare('b5'),'b5');assert.equal(ctx.notationSquare('e8D'),'e8')
 for(const s of ['','d9','i5','d','Springer','0-0','d55'])assert.equal(ctx.notationSquare(s),null,s)
})

test('Nachprüfen: Endspiel exakt, sonst länger rechnen, kurzes Matt bleibt, Ausfall pausiert',async()=>{
 const {Chess}=require('../src/vendor/chess.js'),G=require('./tb-fixture.json')
 const code=fs.readFileSync(require.resolve('../src/app/20-partie-import-engine.js'),'utf8')
 const at=x=>{const i=code.indexOf(x);assert.ok(i>=0,'nicht gefunden: '+x);return i},part=(a,b)=>code.slice(at(a),at(b))
 const g=new Chess(),fens=[g.fen()];G.uci.forEach(u=>{g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});fens.push(g.fen())})
 const OTHER='a1a2',move=G.uci[G.i]
 const run=async({answer,before={cp:600,mate:null},calm=false,tb=true})=>{
  const urls=[],ctx={Map,AbortSignal,Date,encodeURIComponent,window:{__NC:{tb}},long:0,
   evalPos:async f=>{ctx.long++;return calm?{cp:0,mate:null,best:'h1h2',pv:[],depth:20,src:'S'}:ev0[fens.indexOf(f)]},
   fetch:async u=>{urls.push(u);if(!answer)throw Error('503');return{ok:true,json:async()=>answer}}}
  vm.createContext(ctx);vm.runInContext(part('const WC =','const fmtEval =')+part('const isMateFor =','/* ---- Nachprüfen')+part('const TB =','/* ---- Klassifizierung')+';this.WC=WC;this.TB=TB;this.anRecheck=anRecheck',ctx)
  const ev0=fens.map((_,i)=>({cp:0,mate:null,pv:[],depth:9,src:'S',best:'h1h2',...(i===G.i?{...before,best:OTHER}:i===G.i+1?{cp:-100}:{})})),ev=[...ev0]
  await ctx.anRecheck({fens,uci:G.uci,ev,own:i=>i%2===0,ms:900})
  return{a:ev[G.i],b:ev[G.i+1],drop:ctx.WC(ev[G.i])-ctx.WC(ev[G.i+1]),urls,ctx}
 }
 const says=(root,m,o='loss')=>({category:root,moves:[{uci:OTHER,category:o},{uci:move,category:m}]})
 let r=await run({answer:says('win','loss')})
 assert.ok(Math.abs(r.drop)<.01&&r.a.tb===1&&r.b.tb===1,'Beide Züge gewinnen');assert.equal(r.urls.length,1);assert.equal(r.ctx.long,0)
 r=await run({answer:says('win','draw')});assert.ok(r.drop>.9&&r.b.tb===0&&r.a.best===OTHER)
 r=await run({answer:says('cursed-win','draw','blessed-loss')});assert.equal(r.drop,0)
 r=await run({answer:says('win','loss'),before:{cp:null,mate:2}});assert.equal(r.a.mate,2)
 r=await run({answer:says('win','loss'),before:{cp:null,mate:12}});assert.equal(r.a.mate,null)
 r=await run({calm:true});assert.equal(r.drop,0);assert.equal(r.ctx.long,2);assert.ok(r.ctx.TB.pause>Date.now())
 r=await run({calm:true,answer:says('win','draw'),tb:false});assert.equal(r.urls.length,0);assert.equal(r.drop,0)
 r=await run({});assert.ok(r.drop>.3,'echter Patzer bleibt')
})
const at=n=>new Date(2026,11,12-n,18).getTime(),noon=new Date(2026,11,12,12).getTime();
test('a game is due every other day and at most three days a week',()=>{
 assert.equal(L.gameDue([],noon),true);
 assert.equal(L.gameDue([new Date(2026,11,12,8).getTime()],noon),false,'heute gespielt');
 assert.equal(L.gameDue([at(1)],noon),false,'gestern gespielt');
 assert.equal(L.gameDue([at(2)],noon),true);
 assert.equal(L.gameDue([at(2),at(4)],noon),true);
 assert.equal(L.gameDue([at(2),at(4),at(6)],noon),false,'drei Spieltage in der Woche');
 assert.equal(L.gameDue([at(3),at(3),at(3),at(3)],noon),true,'viele Partien an einem Tag sind ein Spieltag');
 assert.equal(L.gameDue([NaN,undefined,at(-1)],noon),true,'ungültige und künftige Zeiten zählen nicht');
 // Stand die Partie im Plan und niemand spielte, ist erst wieder Übung dran: einen, zwei, höchstens drei Tage. Wer spielt, beendet die Pause.
 const back=n=>L.day(at(n));assert.equal(L.gameDue([],noon,{d:back(0),n:1}),true,'am selben Tag bleibt sie stehen');
 assert.deepEqual([1,2,3,4,5].map(n=>L.gameDue([],noon,{d:back(n),n:1})),[false,true,true,true,true]);assert.deepEqual([1,2,3,4].map(n=>L.gameDue([],noon,{d:back(n),n:2})),[false,false,true,true]);assert.deepEqual([1,2,3,4].map(n=>L.gameDue([],noon,{d:back(n),n:9})),[false,false,false,true]);
 assert.equal(L.gameDue([at(3)],noon,{d:back(3),n:3}),true,'am Angebotstag gespielt');
 let played=[],n=0;for(let d=0;d<28;d++){const now=new Date(2027,0,1+d,12).getTime();if(L.gameDue(played,now)){played.push(now);n++}}
 assert.equal(n,12,'zwölf Partien in vier Wochen');
});
test('endgames fit the playing strength and come back after 7, 21 and 60 days',()=>{
 const list=[{id:'dame',max:1200},{id:'bauer',min:700,max:1900},{id:'lucena',min:1300}],pick=(r,elo,day='2026-12-12',want)=>L.endgamePick(list,r,elo,day,want)?.id??null;
 assert.equal(pick({},null),'dame');assert.equal(pick({},1600),'bauer');assert.equal(pick({},2100),'lucena');assert.equal(pick({},600),'dame');
 assert.equal(pick({dame:{help:false,day:'2026-12-10',n:1},bauer:{help:true,day:'2026-12-11',n:1}},1000),'bauer','mit Hilfe gelöst kommt zuerst');
 const done=(day,n)=>({bauer:{help:false,day,n},lucena:{help:false,day:'2026-12-11',n:1}});
 assert.equal(pick(done('2026-12-06',1),1600),null,'nichts fällig');assert.equal(pick(done('2026-12-05',1),1600),'bauer');
 assert.equal(pick(done('2026-11-22',2),1600),null);assert.equal(pick(done('2026-11-21',2),1600),'bauer');assert.equal(pick(done('2026-10-14',5),1600),null);
 assert.equal(pick({dame:{help:false},bauer:{help:false,day:'2026-12-12',n:1}},1000),'dame','alter Stand ohne Tag wird einmal aufgefrischt');
 assert.equal(pick(done('2026-12-11',1),1600,'2026-12-12','dame'),'dame','das Kapitel der Reise geht vor');
});
test('endgame results keep solo success, count one repetition per day and merge across devices',()=>{
 let r=L.endgameRecord(null,true,'2026-12-01');assert.deepEqual(r,{help:true,day:'2026-12-01',n:1});
 r=L.endgameRecord(r,false,'2026-12-02');assert.equal(r.help,false);assert.equal(r.n,1);
 r=L.endgameRecord(r,false,'2026-12-02');assert.equal(r.n,1);r=L.endgameRecord(r,false,'2026-12-09');assert.deepEqual(r,{help:false,day:'2026-12-09',n:2});
 r=L.endgameRecord(r,true,'2026-12-30');assert.deepEqual(r,{help:false,day:'2026-12-30',n:1},'mit Hilfe beginnt der Abstand von vorn, der Erfolg bleibt');
 assert.deepEqual(L.endgameMerge({help:false},{help:true,day:'2026-12-03',n:1}),{help:false,day:'2026-12-03',n:1});assert.deepEqual(L.endgameMerge(undefined,{help:true}),{help:true});
});
test('known skills are skipped by proven strength, unknown strength skips nothing',()=>{
 const skills=require('../data/skills.json'),known=elo=>skills.filter(k=>L.skillKnown(k,elo)).map(k=>k.stage+':'+k.id);
 assert.deepEqual(known(null),[]);assert.deepEqual(known(undefined),[]);assert.deepEqual(known(850),[]);
 const k=known(1000);assert.equal(k.filter(x=>x[0]==='1').length,8);assert.deepEqual(k.filter(x=>x[0]==='2'),['2:special.castle','2:special.enpassant','2:pawn.promote']);
 assert.deepEqual([...new Set(known(1600).map(x=>x[0]))],['1','2','3']);assert.ok(!known(2600).some(x=>x[0]==='6'),'die oberste Stufe bleibt immer offen');
});
