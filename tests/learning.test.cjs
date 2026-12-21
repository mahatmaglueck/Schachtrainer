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
function daily(){const source=fs.readFileSync(require.resolve('../js/st-app.js'),'utf8'),store=new Map();const context={ST_LEARNING:L,Date,JSON,Math,Set,console,ls:{get:(k,d)=>store.has(k)?store.get(k):d,set:(k,v)=>store.set(k,v)},HJ:{s:{done:{},cnt:{},eloN:0,nar:{}}},stgCur:()=>2,coach:()=>({id:'erna'}),spLoad:()=>null,allOpp:()=>[],olSpec:()=>({rep:0,name:'Italian',side:'w',count:3,stage:'see'}),olTitle:()=> 'Discover Italian',olDetail:()=> '3 moves',stT:a=>a[0],olT:(de,en)=>de,T:(key,args)=>key+JSON.stringify(args),trRaw:s=>s,tdWeak:()=>null,TV:{data:{tac:{n:1,rating:1400}}},tvTheme:t=>t,hjActive:()=>null,hjStep:()=>null,HL:(x,k)=>x[k],HNAR:[],hjToday:()=> '2026-12-12',hjSideOpen:()=>[],ENDG:[{id:'kpk',t:'Pawn'}],egRes:()=>({}),lmGet:()=>({}),tdCnt:()=>({games:context.HJ.s.eloN}),stErr:e=>{throw e},HJ_DE:()=>true};vm.createContext(context);vm.runInContext(source.slice(source.indexOf('function tvPuzzleRating('),source.indexOf('function tvTacPlan(')),context);const start=source.indexOf('/* Daily tasks are concrete snapshots.');const end=source.indexOf('function tdMood(',start);vm.runInContext(source.slice(start,end),context);return{context,store};}
test('daily opening task survives changing candidates and unrelated full-line counts',()=>{const{context:c}=daily();let p=c.tdPlan();assert.equal(p.tasks[0].done,false);c.olSpec=()=>null;c.HJ.s.cnt.line=3;p=c.tdPlan();assert.equal(p.tasks[0].done,false);assert.equal(p.tasks[0].t,'Discover Italian');c.tdEvent('opening',{name:'Italian',side:'w',count:3,stage:'see',passed:true});assert.equal(c.tdPlan().tasks[0].done,true);});
test('daily tactics count only actual results of the promised theme',()=>{const{context:c}=daily();c.tdPlan();for(let i=0;i<8;i++)c.tdEvent('tac',{themes:['pin'],own:false});assert.equal(c.tdPlan().tasks.find(t=>t.id==='tac').done,false);for(let i=0;i<3;i++)c.tdEvent('tac',{themes:['fork'],own:false});assert.equal(c.tdPlan().tasks.find(t=>t.id==='tac').done,true);});
test('starting the daily tactics task forwards exact theme and clears journey overrides',()=>{const{context:c}=daily();c.TC={own:{},inject:{},mt:'pin'};c.HJ.train='story';c.hjBackHide=()=>{};let route;c.tvGo=k=>route=k;c.tdGo({action:'tac',theme:'fork'});assert.equal(route,'tac:fork');assert.equal(c.TC.own,null);assert.equal(c.HJ.train,null);});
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
test('Vera – Nebenabenteuer ab 150 Elo Abstand, Abbruch und Start für beide Farben',()=>{
 const {Chess}=require('../src/vendor/chess.js')
 const c={id:'vera',n:'Vera',elo:1900}
 const button={dataset:{vg:'n'},querySelector:()=>({textContent:'ohne Springer'})}
 const el={isConnected:true,insertAdjacentHTML(_,html){this.html=html},querySelectorAll:()=>[button]}
 const ctx={Chess,game:new Chess(),SP:{},HJ:{s:{elo:1751}},coEnd(){},chosen:()=>true,curChar:()=>c,
  stT:a=>a[0],T:k=>k,esc:String,icon:()=>'',ART:{},hjImg:()=>'',view:'held',ngOpen:o=>ctx.dialog=o,
  HAS_CHESS:true,CK:{tc:'off'},setView:v=>ctx.view=v,spGuard:fn=>ctx.confirm=fn,
  spStart:(op,col,tc,rv,k)=>{ctx.side=col;ctx.vgApply(k,op)}}
 vm.createContext(ctx)
 vm.runInContext(fs.readFileSync(require.resolve('../src/app/46-vorgabe.js'),'utf8'),ctx)
 ctx.vgTraining(el);assert.equal(el.html,undefined)
 ctx.HJ.s.elo=1750
 ctx.vgTraining(el)
 assert.match(el.html,/journey\.bot/);assert.match(el.html,/Vera gibt dir/)
 assert.equal(el.html.match(/data-vg=/g).length,4)
 button.onclick()
 assert.equal(ctx.game.fen(),new Chess().fen())
 ctx.dialog.go('w')
 assert.equal(ctx.game.__odds,undefined)
 ctx.view='spiel';ctx.confirm()
 assert.equal(ctx.game.__odds,undefined,'verspätete Zusage nach Tabwechsel')
 for(const side of ['w','b']){
  ctx.game=new Chess();ctx.view='held'
  button.onclick();ctx.dialog.go(side);ctx.confirm()
  assert.equal(ctx.game.__elo,1)
  assert.equal(ctx.game.get(side==='w'?'b8':'b1'),null)
  assert.equal(ctx.game.get(side==='w'?'b1':'b8').type,'n')
 }
})
