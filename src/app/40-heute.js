/* ================= Heute: persönlicher Einstieg =================
   Begrüßung, der eigene Trainer mit einer Empfehlung und ein kleiner Tagesplan (höchstens drei Übungen).
   Der Plan wird einmal am Tag festgelegt (ls ot-today) und hakt sich selbst ab, sobald die Zähler steigen. */
const TD_IC={
 play:'<path d="M8 5v14l11-7z"/>',
 rep:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
 tac:'<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
 end:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 game:'<circle cx="12" cy="6" r="2.5"/><path d="M9 21h6l-1-8h-4zM7 21h10"/>',
 ok:'<path d="m5 12 5 5 9-10"/>',go:'<path d="m9 6 6 6-6 6"/>'};
const tdIc=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TD_IC[k]}</svg>`;
const TD_HI={gustav:['Schön, dass du da bist.','Good to have you here.'],erna:['Da bist du ja, Kind.','There you are, child.'],
 theo:['Gut, dass du da bist. Der Plan für heute:','Good that you’re here. Today’s plan:'],fridolin:['Sie sind da. Gut. Der Plan:','You’re here. Good. The plan:'],irina:['Training. Jetzt.','Training. Now.']};
const TD_DONE={gustav:['Alles geschafft für heute – das sah prima aus!','All done for today – that looked great!'],erna:['Alles erledigt, mein Schatz. Nimm dir einen Keks.','All done, my dear. Have a biscuit.'],
 theo:['Alles erledigt. Sauber gearbeitet.','All done. Clean work.'],fridolin:['Erledigt. Akzeptabel.','Done. Acceptable.'],irina:['Erledigt. Morgen mehr.','Done. More tomorrow.']};
function tdName(){const n=String(hjName()||'').trim().split(/\s+/)[0];return n||HJT('hero')}
function tdGreet(){const h=new Date().getHours();return h<5?stT(['Gute Nacht','Good night']):h<11?stT(['Guten Morgen','Good morning']):h<18?stT(['Guten Tag','Good afternoon']):stT(['Guten Abend','Good evening'])}
function tdCnt(){const c=(HJ.s&&HJ.s.cnt)||{};return{line:c.line||0,tac:(c.tac||0)+(c.own||0),end:c.end||0,games:(HJ.s&&HJ.s.eloN)||0}}
/* Schwächste Fähigkeit aus dem Leistungsprofil (nur mit genug Daten) */
function tdWeak(){try{if(!TV.data)return null;const sk=TV.sk||tvSkills();let w=null;TVK.forEach(k=>{const s=sk[k];if(s&&s.v!=null&&s.n>=3&&(!w||s.v<w.v))w={k,v:s.v,l:s.l}});return w&&w.v<6.5?w:null}catch(e){return null}}
/* Alle möglichen Übungen für heute, wichtigste zuerst */
function tdCands(){
 const st=stgCur(),out=[],add=o=>{if(!out.some(x=>x.id==o.id))out.push(o)};
 let R=null;try{R=spLoad()}catch(e){}
 if(R){const c=allOpp().find(x=>x.id==R.c);add({id:'resume',ic:'play',t:stT(['Partie fortsetzen','Resume your game']),s:c?stT(['gegen {n}','against {n}']).replace('{n}',c.n):'',min:5,
  f:c?stT(['Deine Partie gegen {n} wartet noch auf dich.','Your game against {n} is still waiting for you.']).replace('{n}',c.n):'',go:()=>goTab('spielen')})}
 if(st<6&&((HJ.s&&HJ.s.eloN)||0)<5)add({id:'game',ic:'game',t:stT(['Eine Partie spielen','Play a game']),s:stT(['gegen einen Gegner deiner Stärke','against an opponent at your level']),min:10,
  f:((HJ.s&&HJ.s.eloN)||0)?stT(['Spiel eine Partie – danach gibt es etwas Neues für dich.','Play a game – afterwards there’s something new for you.']):stT(['Spiel heute deine erste Partie – danach schauen wir sie uns gemeinsam an.','Play your first game today – afterwards we’ll look at it together.']),
  go:()=>goTab('spielen')});
 const due=(()=>{try{return srsCount()}catch(e){return 0}})();
 const weak=tdWeak();
 const rep=due?{id:'rep',ic:'rep',t:stT(['Eröffnungen wiederholen','Review openings']),s:(due==1?stT(['1 Variante fällig','1 line due']):stT(['{n} Varianten fällig','{n} lines due']).replace('{n}',due)),min:Math.min(8,2*due),
  f:due==1?stT(['Eine Eröffnung ist heute zur Wiederholung fällig.','One opening is due for review today.']):stT(['{n} Eröffnungen sind heute zur Wiederholung fällig.','{n} openings are due for review today.']).replace('{n}',due),
  go:()=>{ls.set('ot-lsub','open');ls.set('ot-openmode','auto');goTab('lernen')}}:null;
 const tac=st>=2?(()=>{let th='';try{const p=tvTacPlan(null,weak&&weak.k=='safe'?'safe':'tac');th=tvTheme(p.theme)}catch(e){}return{id:'tac',ic:'tac',t:stT(['Taktik trainieren','Train tactics']),s:th?stT(['Thema: {t}','Theme: {t}']).replace('{t}',th):stT(['5 Aufgaben','5 puzzles']),min:5,
  go:()=>{ls.set('ot-lsub','taktik');goTab('lernen')}}})():null;
 const end=st>=4?{id:'end',ic:'end',t:stT(['Endspiel üben','Practise an endgame']),s:stT(['eine Lektion','one lesson']),min:5,go:()=>{ls.set('ot-lsub','endspiel');goTab('lernen')}}:null;
 /* Die Schwäche bestimmt, was nach vorne rückt */
 const wf=weak?stT(['Gerade hakt es noch bei „{s}“. Daran arbeiten wir heute.','Right now “{s}” is still holding you back. That’s what we work on today.']).replace('{s}',weak.l):'';
 if(weak){const m={open:rep,end,tac,safe:tac,mid:tac}[weak.k];if(m)add(Object.assign({},m,{f:wf,weak:1}))}
 if(rep)add(rep);
 const a=(()=>{try{return hjActive()}catch(e){return null}})();
 if(a){const c=HCH.find(x=>x.id==a.ch),i=HCH.indexOf(c)+1;add({id:'reise',ic:'map',k:a.k,t:stT(['Reise: {t}','Journey: {t}']).replace('{t}',HL(a,'t')),s:`${HJT('chapter')} ${i} · ${HL(c,'t')}`,min:5,
  f:stT(['Auf deiner Reise wartet „{t}“.','“{t}” is waiting on your journey.']).replace('{t}',HL(a,'t')),go:()=>goTab('held')})}
 try{(typeof hjSideOpen=='function'?hjSideOpen():[]).filter(c=>c.nar&&!narHave(c)).slice(0,1).forEach(c=>add({id:'nar',ic:'cal',k:c.id,t:HL(c,'t'),s:stT(['Gustavs Narrenkalender','Gustav’s Fool’s Calendar']),min:5,
  f:stT(['Heute ist ein besonderer Tag: {t}.','Today is a special day: {t}.']).replace('{t}',HL(c,'t')),go:()=>goTab('held')}))}catch(e){stErr(e)}
 if(tac)add(tac);if(end)add(end);
 add({id:'game',ic:'game',t:stT(['Eine Partie spielen','Play a game']),s:stT(['gegen einen Gegner deiner Stärke','against an opponent at your level']),min:10,f:stT(['Eine gute Partie ist das beste Training.','A good game is the best training.']),go:()=>goTab('spielen')});
 return out}
/* Tagesplan: einmal am Tag festlegen, Erledigtes über die Zähler erkennen */
function tdPlan(){
 const d=hjToday();let P=null;try{P=JSON.parse(ls.get('ot-today','null'))}catch(e){}
 const C=tdCands();
 if(!P||P.d!=d||!Array.isArray(P.ids)){P={d,ids:C.slice(0,3).map(x=>x.id),base:tdCnt(),step:(()=>{try{const a=hjActive();return a?a.k:''}catch(e){return''}})(),nar:''};ls.set('ot-today',JSON.stringify(P))}
 const now=tdCnt();
 const done=id=>{switch(id){
  case'resume':return!C.some(x=>x.id=='resume');
  case'game':return now.games>P.base.games;
  case'rep':return now.line-P.base.line>=3||!C.some(x=>x.id=='rep');
  case'tac':return now.tac-P.base.tac>=5;
  case'end':return now.end>P.base.end;
  case'reise':return!!(P.step&&HJ.s.done[P.step]);
  case'nar':return!C.some(x=>x.id=='nar');
  default:return false}};
 const tasks=P.ids.map(id=>{const c=C.find(x=>x.id==id)||{id,ic:id=='resume'?'play':id,t:'',s:'',min:0,go:()=>{}};return Object.assign({},c,{done:done(id)})}).filter(t=>t.t||t.done);
 return{P,tasks,C}}
function tdMood(tasks,weak){if(tasks.length&&tasks.every(t=>t.done))return'begeistert';if(hjStreak()>=2)return'stolz';if(weak)return'besorgt';return'nachdenklich'}
function tdRender(){
 const el=$('today');if(!el||!HJ.s)return;
 const{tasks}=tdPlan(),co=coach(),weak=tdWeak(),mood=tdMood(tasks,weak),open=tasks.filter(t=>!t.done),first=open[0],all=tasks.length&&!open.length;
 const say=all?stT(TD_DONE[co.id]||TD_DONE.gustav):`${stT(TD_HI[co.id]||TD_HI.gustav)} ${(first&&first.f)||''}`.trim();
 const mins=open.reduce((x,t)=>x+(t.min||0),0);
 let date='';try{date=new Date().toLocaleDateString(LANG=='zh'?'zh-CN':LANG,{weekday:'long',day:'numeric',month:'long'})}catch(e){}
 const st=stgCur(),sn=hjStreak(),D=HJ.s.day||{},goal=D.d==hjToday()?D.n||0:0,a=(()=>{try{return hjActive()}catch(e){return null}})();
 const chI=a?HCH.findIndex(c=>c.id==a.ch)+1:HCH.length;
 const kpi=[];
 if(st>=2)kpi.push([`${Math.min(goal,HJ_GOAL)}/${HJ_GOAL}`,stT(['Tagesziel','Daily goal'])]);
 if(sn>0)kpi.push([String(sn),sn==1?stT(['Tag in Folge','day in a row']):stT(['Tage in Folge','days in a row'])]);
 if((HJ.s.eloN||0)>0)kpi.push([String(Math.round(HJ.s.elo||0)),'Elo']);
 kpi.push([`${chI}/${HCH.length}`,stT(['Kapitel','Chapter'])]);
 const av=`style="background-image:url(${HJ_IMG}p-${co.id}-${mood}.jpg),url(${HJ_IMG}p-${co.id}.jpg)"`;
 el.innerHTML=`
<header class="tdhead"><h2 class="tdhi">${esc(stT(['{g}, {n}.','{g}, {n}.']).replace('{g}',tdGreet()).replace('{n}',tdName()))}</h2><p class="tddate">${esc(date)}</p></header>
<section class="tdco" aria-label="${esc(co.n)}">
 <div class="tdav" ${av} role="img" aria-label="${esc(co.n)}"></div>
 <div class="tdsay"><b>${esc(co.n)}</b><p>${esc(say)}</p></div>
</section>
${tasks.length?`<section class="tdplan">
 <div class="tdph"><h3>${esc(stT(['Dein Training heute','Your training today']))}</h3><span>${all?esc(stT(['erledigt','done'])):esc(stT(['ca. {m} Minuten · {n} Übungen','about {m} minutes · {n} exercises']).replace('{m}',mins).replace('{n}',open.length))}</span></div>
 ${first?`<button type="button" class="btn pri tdgo" id="tdgo">${esc(stT(['Training beginnen','Start training']))} ${tdIc('go')}</button>`:''}
 <ol class="tdlist">${tasks.map((t,i)=>`<li><button type="button" class="tdrow${t.done?' done':''}" data-i="${i}"><span class="tdic">${tdIc(t.done?'ok':t.ic)}</span><span class="tdtx"><b>${esc(t.t)}</b>${t.s?`<small>${esc(t.s)}</small>`:''}</span>${t.done?'':`<span class="tdmin">${t.min?esc(stT(['{m} Min.','{m} min']).replace('{m}',t.min)):''}</span>`}${tdIc('go')}</button></li>`).join('')}</ol>
</section>`:''}
<section class="tdkpi">${kpi.map(([v,l])=>`<div><b>${esc(v)}</b><small>${esc(l)}</small></div>`).join('')}</section>
${a?`<button type="button" class="tdreise" id="tdreise" style="background-image:linear-gradient(180deg,#0000 35%,#000a),url(${HJ_IMG}${a.k}.jpg)"><small>${esc(stT(['Deine Reise','Your journey']))} · ${esc(HJT('chapter'))} ${chI}</small><b>${esc(HL(a,'t'))}</b><span>${esc(stT(['Weiter','Next']))} ${tdIc('go')}</span></button>`:''}`;
 el.querySelectorAll('.tdrow').forEach(b=>b.onclick=()=>{const t=tasks[+b.dataset.i];if(t&&t.go)t.go()});
 const g=$('tdgo');if(g)g.onclick=()=>first.go();
 const r=$('tdreise');if(r)r.onclick=()=>goTab('held');
}
async function tdOpen(){
 tdRender();
 try{const ins=(async()=>{try{if(!TV.data&&window.__SERVER&&typeof api=='function'){TV.data=await api('/api/insights');TV.sk=null}}catch(e){stErr(e)}})();
  await Promise.all([hjSync(),ins]);try{if(TV.data)TV.sk=tvSkills()}catch(e){stErr(e)}}catch(e){stErr(e)}
 if(view=='heute')tdRender()}
