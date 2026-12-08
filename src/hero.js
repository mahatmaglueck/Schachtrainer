/* ================= Heldenreise ================= */
const HJ_IMG=(window.__NC&&window.__NC.img)||'img/hero/';
const HJ={s:null,me:null,open:null,board:null,read:null};
const HJ_XP={tac:5,own:8,end:10,line:5};
const HJ_LVL=400;
function hjDef(){return{v:1,xp:0,title:'',done:{},stars:{},cnt:{tac:0,own:0,end:0,line:0},base:{},res:{},duel:null,pub:true,skip:{}}}
try{HJ.s=Object.assign(hjDef(),JSON.parse(ls.get('ot-hero','null'))||{})}catch(e){HJ.s=hjDef()}
HJ.s.cnt=Object.assign({tac:0,own:0,end:0,line:0},HJ.s.cnt||{});
let hjSaveT=0;
function hjSave(){try{HJ.s.ch=HCH.filter(hjChDone).length;HJ.s.st=Object.values(HJ.s.stars).reduce((a,b)=>a+b,0)}catch(e){}ls.set('ot-hero',JSON.stringify(HJ.s));if(window.__SERVER&&typeof api=='function'){clearTimeout(hjSaveT);hjSaveT=setTimeout(()=>api('/api/hero',{method:'PUT',body:JSON.stringify(HJ.s)}).catch(()=>{}),700)}}
async function hjSync(){
 if(!window.__SERVER||typeof api!='function')return;
 try{const j=await api('/api/hero');HJ.me=j.me||null;if(HJ.me&&HJ.me.name)ls.set('ot-hjname',HJ.me.name);const h=j.hero;
  if(h&&typeof h=='object'&&(h.xp||0)>(HJ.s.xp||0)){HJ.s=Object.assign(hjDef(),h);HJ.s.cnt=Object.assign({tac:0,own:0,end:0,line:0},h.cnt||{});ls.set('ot-hero',JSON.stringify(HJ.s))}
  else if((HJ.s.xp||0)>((h&&h.xp)||0))hjSave()}catch(e){}
}
const hjName=()=>(HJ.me&&HJ.me.name)||(window.__NC&&window.__NC.name)||ls.get('ot-hjname','')||'Held';
const hjNm=t=>String(t).replace(/\{n\}/g,esc(hjName()));
const hjLvl=()=>1+Math.floor((HJ.s.xp||0)/HJ_LVL);
const hjMentor=id=>COACHES.find(c=>c.id==id)||COACHES[0];

/* ---------- Die Geschichte ---------- */
const HCH=[
 {id:'dorf',act:'Akt I',t:'Aufbruch',ico:'🏡',boss:'lotte',g:['#e9c98f','#9c6b3f'],steps:[
  {k:'dorf1',t:'Die gewohnte Welt',m:'gustav',story:[
   'In Bauernhain gehen die Uhren langsamer. Abends, wenn die Laternen angehen, klappern im Wirtshaus „Zum Schwarzen Springer“ die Figuren auf den Holztischen. Man spielt hier, wie man Suppe isst: schnell, laut und ohne viel nachzudenken.',
   'Auch {n} sitzt fast jeden Abend hier. Heute wartet Lotte am Fenstertisch – das schnellste Mädchen im Dorf, berühmt dafür, ihre Dame schon im dritten Zug auf Reisen zu schicken.',
   '„Na, {n}? Eine Runde?“ Sie stellt die Figuren auf, noch bevor du geantwortet hast. „Ich bin heute unschlagbar!“'],
   task:{type:'duel',bot:'lotte',need:'play',tc:'off',say:'Spiel einfach drauflos. Ich hör zu – das Ergebnis ist heute egal.'},
   out:'Die Figuren fallen um, die Partie ist vorbei. Aber in der Ecke des Wirtshauses hat jemand ganz genau zugehört …'},
  {k:'dorf2',t:'Der Ruf',m:'gustav',story:[
   'Der blinde Gustav sitzt seit vierzig Jahren am selben Tisch, die runde dunkle Brille auf der Nase. Er sieht kein Brett – und hört trotzdem jeden Zug.',
   '„Dieser eine Zug vorhin“, sagt er leise. „Der war kein Zufall. Du hast etwas gesehen, das die anderen hier nicht sehen.“',
   'Dann erzählt er von Turmalin. Hinter den Nebelbergen steht ein Turm aus schwarzem Stein, und ganz oben sitzt ein Meister, den noch niemand besiegt hat. Wer es bis zu ihm schafft, sagt man, versteht das Spiel wie kein anderer.',
   '{n} lacht. Der Turm? Gegen einen Meister? Man hat ja nicht einmal Lotte sicher im Griff.',
   'Gustav lächelt nur. „Jeder Meister hat einmal verloren. Die meisten sogar sehr oft. Geh zu meiner Schwester am Dorfrand. Sie bringt dir bei, was ich nicht mehr kann.“'],
   task:{type:'read',btn:'Ich mache mich auf den Weg',say:'Ich war zu alt, als ich vom Turm hörte. Du nicht.'}},
  {k:'dorf3',t:'Die Mentorin',m:'erna',story:[
   'Das letzte Haus von Bauernhain riecht nach Apfelkuchen. Oma Erna öffnet die Tür, bevor du klopfen kannst. „Gustav hat dich angekündigt, Kind. Setz dich.“',
   'Auf dem Küchentisch steht ein Brett mit abgegriffenen Holzfiguren. Erna tippt dreimal darauf: „Drei Regeln. Erstens: Hol deine Figuren raus, bevor du angreifst. Zweitens: Bring deinen König in Sicherheit. Drittens –“ sie hebt den Zeigefinger – „lass nie, niemals eine Figur hängen.“',
   '„Das klingt einfach“, sagst du. „Ist es auch“, sagt Erna. „Darum vergessen es alle.“'],
   task:{type:'count',m:'line',n:3,go:'open',goT:'Zu den Eröffnungen',say:'Spiel drei Eröffnungen unter „Lernen“ bis zum Ende durch, mein Schatz. Dann sitzen die Regeln.'},
   out:'Erna nickt zufrieden und schiebt dir ein Stück Kuchen hin. „Jetzt bist du bereit für eine Revanche.“'},
  {k:'dorf4',t:'Die Schwelle',m:'erna',story:[
   'Als du ins Wirtshaus zurückkommst, ist es still. Lotte sitzt wieder am Fenstertisch, die Arme verschränkt. Es hat sich herumgesprochen, dass du beim alten Gustav warst.',
   '„Du willst also zum Turm?“ Sie stellt die Figuren auf, diesmal langsamer. „Dann zeig mal, was Oma Erna dir beigebracht hat.“',
   'Das halbe Dorf drängt sich um den Tisch. Erste Regel, denkst du. Figuren raus.'],
   task:{type:'duel',bot:'lotte',need:'win',tc:'off',say:'Denk an die drei Regeln, Kind. Und wenn sie früh die Dame rausholt: Freu dich.'},
   reward:'Wanderer',
   out:'Lotte starrt aufs Brett. Dann grinst sie und reicht dir die Hand. „Okay. Du darfst gehen.“ Am nächsten Morgen schnürst du deinen Beutel. Hinter dir winken Gustav und Erna, vor dir liegen die Berge.'}
 ]},
 {id:'gewitter',act:'Akt II',t:'Das Gewitter',ico:'⚡',boss:'kai',g:['#7d8fb3','#2c3550'],steps:[
  {k:'gew1',t:'Die Hütte am Pass',m:'theo',story:[
   'Drei Tage wanderst du bergauf. Am Donnerpass steht eine Holzhütte, über der Tür hängt ein verwittertes Schild: „Schachverein Gipfelsturm“. Drinnen riecht es nach Kaffee und Kreide.',
   'Trainer Theo steht vor einer Tafel voller Pfeile und Diagramme. Er mustert dich kurz. „Du willst über den Pass? Dann musst du an Kai vorbei.“',
   'Kai, erzählt Theo, ist der Blitz vom Donnerpass. Er gewinnt nicht durch Geduld. Er gewinnt in einem einzigen Moment – mit einer Gabel, einer Fesselung, einem Schlag, den du nicht kommen siehst.',
   '„Wir trainieren genau diesen Moment“, sagt Theo und dreht die Tafel um. „Bis du ihn siehst, bevor er kommt.“'],
   task:{type:'count',m:'tac',n:5,go:'taktik',goT:'Zu den Taktik-Aufgaben',say:'Löse fünf Taktik-Aufgaben. Nicht raten – erst alle Schachs, Schläge und Drohungen prüfen.'},
   out:'Theo klappt sein Notizbuch zu. „Gut. Morgen zieht ein Gewitter auf. Kai liebt Gewitter.“'},
  {k:'gew2',t:'Der Blitz vom Donnerpass',m:'theo',story:[
   'Der Himmel ist schwarz, als du die Passhöhe erreichst. Auf einem flachen Felsen steht ein Brett, daneben eine Schachuhr. Kai lehnt dagegen, den sturmgrauen Umhang um die Schultern.',
   '„Du bist also der aus dem Dorf.“ Ein Blitz zuckt über den Grat. „Zehn Minuten. Wer zuerst blinzelt, verliert.“',
   'Der Donner rollt. Kai drückt die Uhr.'],
   task:{type:'duel',bot:'kai',need:'win',tc:'10+5',say:'Prüf bei jedem seiner Züge: Was droht er? Erst dann ziehst du.'},
   reward:'Herausforderer',
   out:'Als der Regen nachlässt, kippt Kai seinen König um. „Ich hab dich unterschätzt“, murmelt er. Dann zeigt er nach Westen. „Der Weg zum Turm führt durch die Höhle. Viel Glück. Du wirst es brauchen.“'}
 ]},
 {id:'hoehle',act:'Akt II',t:'Die tiefste Höhle',ico:'🕯️',boss:'schatten',g:['#5b5470','#1b1824'],steps:[
  {k:'hoe1',t:'Der Prüfer',m:'fridolin',story:[
   'Am Fuß der Nebelberge steht eine alte Bibliothek. Zwischen den Regalen wartet ein hagerer Herr mit Monokel und dunkelgrüner Weste: der spitzfindige Fridolin.',
   '„Bemerkenswert“, sagt er, ohne aufzusehen. „Sie haben Kai geschlagen. Und dennoch verlieren Sie Partien. Nicht wegen Ihrer Gegner, sondern wegen jemandem, den Sie sehr gut kennen.“',
   'Er nimmt eine Laterne und führt dich durch eine Tür hinter dem letzten Regal. Eine Treppe, dann eine Höhle. An den Wänden schimmern Bretter – und auf jedem steht eine Stellung aus deinen eigenen Partien. Jede einzelne ein Fehler.',
   '„Ihre Fehler“, sagt Fridolin. „Bitte sehr. Korrigieren Sie sie.“'],
   task:{type:'count',m:'own',n:5,go:'mist',goT:'Deine Fehler üben',say:'Fünf Stellungen aus Ihren eigenen Partien. Finden Sie den Zug, den Sie damals übersehen haben. Präzise, bitte.',hint:'Dafür braucht die App deine eigenen Partien: unter „Üben → Deine Partien“ importieren und analysieren.'},
   out:'Die Bretter an den Wänden werden dunkel, eins nach dem anderen. Nur im hintersten Winkel der Höhle bewegt sich noch etwas.'},
  {k:'hoe2',t:'Der Schatten',m:'fridolin',story:[
   'Aus dem Dunkel tritt eine Gestalt. Sie hat deine Größe, deinen Umhang, deinen Gang – nur ihr Gesicht ist aus Rauch, und die Augen leuchten weiß.',
   '„Dein Schatten“, sagt Fridolin leise. „Er spielt wie Sie an Ihrem schlechtesten Tag. Er kennt jede Figur, die Sie je haben hängen lassen.“',
   'Der Schatten setzt sich ans Brett. Er sagt nichts. Er wartet nur auf deinen Fehler.'],
   task:{type:'duel',bot:'schatten',need:'win',tc:'10+5',say:'Er wartet auf Ihre alten Fehler. Machen Sie keinen davon. Das ist alles.'},
   reward:'Höhlenbezwinger',
   out:'Der Schatten zerfällt zu Rauch, und durch einen Spalt in der Decke fällt Mondlicht. Fridolin putzt sein Monokel. „Nun. Das war – akzeptabel.“ Aus seinem Mund ist das ein Orden.'}
 ]},
 {id:'turm',act:'Akt III',t:'Der Turm',ico:'🏰',boss:'turm',g:['#3a4a6b','#0d1220'],steps:[
  {k:'turm1',t:'Die eiserne Irina',m:'irina',story:[
   'Der Turm ist höher, als Gustav erzählt hat. Schwarzer Stein, kein Fenster auf den ersten hundert Metern. Vor dem Tor steht eine Frau im dunkelblauen Mantel, silberne Brosche am Kragen.',
   '„Irina“, sagt sie. Mehr nicht. Sie mustert dich lange. „Turmalin verliert nicht im Mittelspiel. Er verliert, wenn überhaupt, im Endspiel. Also lernst du Endspiele.“',
   'Sie dreht sich um und geht die Treppe hinauf. Du folgst ihr. Auf jedem Absatz steht ein Brett mit nur wenigen Figuren.'],
   task:{type:'count',m:'end',n:2,go:'endspiel',goT:'Zu den Endspielen',say:'Zwei Endspiele. Sauber. Keine Ausreden.'},
   out:'Irina sieht auf das letzte Brett. Für einen Moment glaubst du, sie lächelt. „Morgen“, sagt sie. „Schlaf.“'},
  {k:'turm2',t:'Die entscheidende Prüfung',m:'irina',story:[
   'Ganz oben im Turm ist es still. Ein einziger Raum, ein einziges Brett, und dahinter eine Gestalt in nachtblauer Kapuzenrobe. Am Finger ein Ring mit dunkelrotem Stein.',
   '„Du bist weit gekommen, {n}“, sagt Turmalin. Seine Stimme ist ruhig, fast freundlich. „Von Bauernhain bis hierher. Das haben nicht viele geschafft.“',
   'Irina stellt die Uhr auf den Tisch. Fünfzehn Minuten. Alles um dich herum wird dunkel und still – nur das Brett bleibt.',
   '„Du musst nicht gewinnen“, sagt Turmalin. „Du musst nur alles zeigen, was du gelernt hast.“'],
   task:{type:'duel',bot:'turm',need:'face',tc:'15+10',say:'Spiel. Jeder Zug zählt.'},
   reward:'Meister',
   out:'Turmalin legt den König sanft aufs Brett. Lange sagt niemand etwas. Dann steht er auf, nimmt den Ring ab und legt ihn neben dein Brett. „Der Turm gehört jetzt auch dir.“',
   outLose:'Turmalin setzt matt, ruhig wie immer. Aber er steht auf und verbeugt sich. „Du hast gekämpft. Komm wieder, wann immer du willst – die Tür bleibt offen.“ Irina legt dir die Hand auf die Schulter. „Gut gespielt“, sagt sie. Es ist das erste Mal.'}
 ]},
 {id:'heim',act:'Akt III',t:'Heimkehr',ico:'🌅',boss:null,g:['#f0b87a','#a35a3a'],steps:[
  {k:'heim1',t:'Die Rückkehr',m:'gustav',story:[
   'Als du über den letzten Hügel kommst, läuten in Bauernhain die Glocken. Lotte rennt dir entgegen, Erna wischt sich die Hände an der Schürze ab, und Gustav steht vor dem Wirtshaus, als hätte er die ganze Zeit dort gewartet.',
   '„Ich hab dich schon am Schritt erkannt“, sagt er. „Du gehst jetzt anders.“',
   'Am Abend klappern im „Schwarzen Springer“ wieder die Figuren. Aber diesmal setzen sich die Kinder des Dorfes zu dir und fragen, wie man eine Gabel sieht, bevor sie kommt.',
   'Jetzt bist du der Mentor. Fordere andere aus deiner Cloud heraus – und gib weiter, was du gelernt hast.'],
   task:{type:'read',btn:'Jemanden herausfordern',go:'friends',say:'Jeder Meister war mal Schüler. Und jeder gute Meister hat einen Schüler.'},
   out:'Die Reise ist zu Ende – vorerst. Man erzählt sich, dass Ben an der Gambit-Brücke, Mira in ihrer Festung und Vera auf dem langen Weg schon auf dich warten …'}
 ]}
];
const HSTEPS=HCH.flatMap(c=>c.steps.map(s=>Object.assign(s,{ch:c.id})));
const hjStep=k=>HSTEPS.find(s=>s.k==k);
const hjChDone=c=>c.steps.every(s=>HJ.s.done[s.k]);
function hjActive(){for(const c of HCH){for(const s of c.steps)if(!HJ.s.done[s.k])return s}return null}
const hjChOpen=c=>{const i=HCH.indexOf(c);return i==0||hjChDone(HCH[i-1])};

/* ---------- Spielerstärke fürs Überspringen ---------- */
function hjRating(){const R=TV.rt||{},v=[];[R.li&&R.li.rapid,R.li&&R.li.blitz,R.li&&R.li.classical,R.cc&&R.cc.rapid,R.cc&&R.cc.blitz].forEach(x=>{if(x&&x.r&&x.n>=10)v.push(x.r)});return v.length?Math.max(...v):null}
function hjCanSkip(c){if(!c.boss||hjChDone(c)||!hjChOpen(c))return false;const b=CHARS.find(x=>x.id==c.boss),r=hjRating();return!!(b&&r&&r>=b.elo+150)}

/* ---------- Fortschritt ---------- */
function hjDone(s,xp,note){if(HJ.s.done[s.k])return;HJ.s.done[s.k]=Date.now();HJ.s.xp=(HJ.s.xp||0)+(xp||0);if(s.reward&&s.task.need!='face')HJ.s.title=s.reward;hjArm();hjSave();if(note)hjToast(note,xp)}
function hjArm(){const a=hjActive();if(a&&a.task.type=='count'&&HJ.s.base[a.k]==null){HJ.s.base[a.k]=HJ.s.cnt[a.task.m]||0}}
function hjProg(s){if(s.task.type!='count')return null;const b=HJ.s.base[s.k];return Math.max(0,Math.min(s.task.n,(HJ.s.cnt[s.task.m]||0)-(b==null?(HJ.s.cnt[s.task.m]||0):b)))}
function hjCount(k){
 HJ.s.cnt[k]=(HJ.s.cnt[k]||0)+1;HJ.s.xp=(HJ.s.xp||0)+(HJ_XP[k]||0);hjArm();
 const a=hjActive();if(a&&a.task.type=='count'&&a.task.m==k&&hjProg(a)>=a.task.n)hjDone(a,20,`${a.t}: Training geschafft!`);
 hjSave();if(view=='held')hjRender();
}
function hjSkip(c){if(!hjCanSkip(c))return;c.steps.forEach(s=>{if(!HJ.s.done[s.k]){HJ.s.done[s.k]=Date.now();HJ.s.skip[s.k]=1;if(s.reward&&s.task.need!='face')HJ.s.title=s.reward}});HJ.s.xp+=50;hjArm();hjSave();hjRender()}

/* ---------- Duelle ---------- */
function hjDuel(s){
 const c=allOpp().find(x=>x.id==s.task.bot)||CHARS.find(x=>x.id==s.task.bot);if(!c)return;
 const prev=CK.tc;CK.tc=s.task.tc||'off';
 ngOpen({title:`${s.t} – ${c.n}`,noTime:true,btn:'Zum Duell',hint:s.task.tc&&s.task.tc!='off'?`Bedenkzeit ${s.task.tc.replace('+',' + ')} – vom Mentor festgelegt.`:'Ohne Uhr.',
  go:col=>guard(()=>{HJ.s.duel={k:s.k,bot:c.id,prevTc:prev};hjSave();SP.c=c.id;ls.set('ot-char',c.id);side=col;if(view!='spiel')setView('spiel');setMode('play',true);window.scrollTo({top:0,behavior:'smooth'})})});
 CK.tc=prev;
}
function hjEnd(){
 const d=HJ.s.duel;if(!d||view!='spiel'||SP.c!=d.bot||!game)return;
 let res=PG.over&&PG.over.res;if(!res){if(game.in_checkmate())res=game.turn()=='w'?'0-1':'1-0';else if(game.game_over())res='1/2-1/2';else return}
 HJ.s.duel=null;if(d.prevTc&&d.prevTc!=CK.tc){CK.tc=d.prevTc;ls.set('ot-tc',CK.tc)}
 const s=hjStep(d.k);if(!s||HJ.s.done[s.k]){hjSave();return}
 const won=res==(side=='w'?'1-0':'0-1'),draw=res=='1/2-1/2',need=s.task.need;
 const st=won?1+((CO.used||0)==0?1:0)+(coachOn()&&CO.stats&&CO.stats.blun==0?1:0):draw&&need=='face'?1:0;
 if(st>(HJ.s.stars[s.k]||0))HJ.s.stars[s.k]=st;
 const xp=won?100+20*st:draw?60:30;
 if(need=='play'||(need=='win'&&won)||need=='face'){
  if(need=='face'){HJ.s.res[s.k]=won?'win':draw?'draw':'loss';if(won||draw)HJ.s.title=s.reward}
  hjDone(s,xp,won?`Sieg gegen ${curChar().n}!`:need=='face'?'Du hast dich dem Meister gestellt.':'Partie gespielt – die Reise beginnt.');
 }else{HJ.s.xp=(HJ.s.xp||0)+xp;hjSave();hjToast(draw?'Remis – fast! Versuch es noch einmal.':'Verloren – aber jeder Meister hat mal verloren.',xp)}
}
function hjToast(t,xp){let el=$('hjtoast');if(!el){el=document.createElement('div');el.id='hjtoast';el.className='hjtoast';document.body.appendChild(el)}
 el.innerHTML=`<span>${esc(t)}${xp?` <b>+${xp} EP</b>`:''}</span>${view!='held'?'<button class="btn pri" id="hjtgo">Zur Reise</button>':''}<button class="btn" id="hjtx" aria-label="Schließen">✕</button>`;
 el.classList.add('on');const g=$('hjtgo');if(g)g.onclick=()=>{el.classList.remove('on');try{zenOff()}catch(e){}goTab('held')};$('hjtx').onclick=()=>el.classList.remove('on');
 clearTimeout(el.t);el.t=setTimeout(()=>el.classList.remove('on'),9000)}

/* ---------- Ansicht ---------- */
function hjImg(id,ico,g,cls){return`<div class="hjimg ${cls||''}" style="background:linear-gradient(160deg,${g[0]},${g[1]})"><svg class="hjmt" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 L0 80 L60 40 L110 75 L170 20 L240 85 L300 45 L360 80 L400 60 L400 120Z" fill="#00000026"/><path d="M0 120 L0 100 L80 70 L150 95 L230 65 L320 100 L400 85 L400 120Z" fill="#00000033"/></svg><span class="hjico">${ico}</span>${id?`<img alt="" data-src="${HJ_IMG}${id}.jpg">`:''}</div>`}
function hjImgs(root){root.querySelectorAll('img[data-src]').forEach(i=>{i.onerror=()=>{const p=i.parentNode;if(p.classList.contains('hjscn'))p.remove();else i.remove()};i.onload=()=>i.parentNode.classList.add('pic');i.src=i.dataset.src;i.removeAttribute('data-src')})}
function hjStars(n,max){return'<span class="hjst">'+'★'.repeat(n||0)+'<i>'+'★'.repeat(Math.max(0,(max||3)-(n||0)))+'</i></span>'}
async function hjOpen(){hjArm();hjRender();await Promise.all([hjSync(),tvRatings().catch(()=>{})]);hjArm();if(view=='held')hjRender();hjBoard()}
function hjRender(){
 const el=$('hview');if(!el)return;
 if(HJ.open){hjRenderCh(el,HCH.find(c=>c.id==HJ.open));return}
 const xp=HJ.s.xp||0,lv=hjLvl(),pr=Math.round((xp%HJ_LVL)/HJ_LVL*100),a=hjActive(),ini=hjName().trim().slice(0,1).toUpperCase();
 let h=`<div class="hjhead"><span class="hjav"${hjAv('held')}>${esc(ini)}</span><div><b>${esc(hjName())}</b><small>${esc(HJ.s.title||'Lehrling aus Bauernhain')} · Stufe ${lv}</small><div class="hjxp"><i style="width:${pr}%"></i></div><small>${xp} EP · noch ${HJ_LVL-xp%HJ_LVL} bis Stufe ${lv+1}</small></div></div>`;
 if(a){const m=hjMentor(a.m);h+=`<div class="cobub mini"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p>${hjNm(a.task.say)}</p><div class="cobtns"><button class="btn pri" data-hjch="${a.ch}">Weiter: ${esc(a.t)}</button></div></div></div>`}
 h+=`<details class="hjfig"><summary>Die Figuren deiner Reise</summary><div class="hjscn"><img alt="Figurenblatt" data-src="${HJ_IMG}figuren.jpg"></div></details>`;
 h+='<div class="hjmap">';
 HCH.forEach((c,i)=>{const done=hjChDone(c),open=hjChOpen(c),cur=a&&a.ch==c.id,st=c.steps.reduce((x,s)=>x+(HJ.s.stars[s.k]||0),0),duels=c.steps.filter(s=>s.task.type=='duel'&&s.task.need!='play').length;
  h+=`<button class="hjch${done?' done':''}${cur?' cur':''}${open?'':' lock'}" data-hjch="${c.id}"${open?'':' disabled'}>${hjImg(open?c.steps[0].k:null,open?c.ico:'🔒',open?c.g:['#9a948a','#4a4640'],'sm')}<span class="hjcht"><small>${c.act} · Kapitel ${i+1}</small><b>${esc(c.t)}</b><small>${done?(HJ.s.skip[c.steps[0].k]?'übersprungen':'geschafft '+(duels?hjStars(st,3*duels):'✓')):cur?'du bist hier':open?'offen':'noch verschlossen'}</small></span></button>`});
 h+='</div>';
 const sk=HCH.find(hjCanSkip);if(sk)h+=`<p class="hint">Dein Rating ist hoch genug: Du kannst „${esc(sk.t)}“ überspringen. <button class="btn" data-hjskip="${sk.id}">Kapitel überspringen</button></p>`;
 h+=`<h3 class="hjh3">Die Helden der Cloud</h3><div id="hjboard">${hjBoardHTML()}</div>`;
 if(window.__SERVER)h+=`<label class="hjpub"><input type="checkbox" id="hjpub"${HJ.s.pub!==false?' checked':''}> Meine Reise in der Rangliste zeigen</label>`;
 el.innerHTML=h;hjImgs(el);
 el.querySelectorAll('[data-hjch]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.hjch;HJ.read=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})});
 el.querySelectorAll('[data-hjskip]').forEach(b=>b.onclick=()=>hjSkip(HCH.find(c=>c.id==b.dataset.hjskip)));
 const p=$('hjpub');if(p)p.onchange=()=>{HJ.s.pub=p.checked;hjSave();setTimeout(hjBoard,900)};
}
function hjRenderCh(el,c){
 if(!c){HJ.open=null;hjRender();return}
 const a=hjActive();let h=`<button class="btn hjback" id="hjback">← Zur Karte</button>${hjImg(c.steps[0].k,c.ico,c.g,'big')}<p class="hjact">${c.act} · Kapitel ${HCH.indexOf(c)+1}</p><h2 class="hjtitle">${esc(c.t)}</h2>`;
 c.steps.forEach(s=>{const done=HJ.s.done[s.k],cur=a&&a.k==s.k,show=cur||HJ.read==s.k,m=hjMentor(s.m);
  if(!done&&!cur){h+=`<div class="hjsc lock"><b>🔒 ${esc(s.t)}</b></div>`;return}
  h+=`<div class="hjsc${cur?' cur':''}"><button class="hjsct" data-hjread="${s.k}"><b>${done?'✓ ':''}${esc(s.t)}</b>${s.task.type=='duel'&&done?hjStars(HJ.s.stars[s.k]):''}<span>${show?'▴':'▾'}</span></button>`;
  if(show){if(s!==c.steps[0])h+=`<div class="hjscn"><img alt="" data-src="${HJ_IMG}${s.k}.jpg"></div>`;h+=s.story.map(p=>`<p class="hjp">${hjNm(esc(p))}</p>`).join('');
   if(done){const o=s.task.need=='face'&&HJ.s.res[s.k]=='loss'?s.outLose:s.out;if(o)h+=`<p class="hjp hjout">${hjNm(esc(o))}</p>`}
   if(cur){const t=s.task,pr=hjProg(s);let btn='';
    if(t.type=='duel'){const b=allOpp().find(x=>x.id==t.bot)||{};btn=`<button class="btn pri" data-hjduel="${s.k}">⚔️ Duell gegen ${esc(b.n||t.bot)}</button>`}
    else if(t.type=='count')btn=`<div class="hjpr"><i style="width:${Math.round(pr/t.n*100)}%"></i></div><small>${pr} / ${t.n}</small><button class="btn pri" data-hjgo="${t.go}">${esc(t.goT)}</button>`;
    else btn=`<button class="btn pri" data-hjrd="${s.k}">${esc(t.btn)}</button>`;
    h+=`<div class="cobub mini"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p>${hjNm(esc(t.say))}</p>${t.hint?`<p class="hint">${esc(t.hint)}</p>`:''}<div class="cobtns hjbtns">${btn}</div></div></div>`}}
  h+='</div>'});
 if(hjChDone(c)){const i=HCH.indexOf(c),n=HCH[i+1];h+=n?`<button class="btn pri hjnext" data-hjch="${n.id}">Weiter: ${esc(n.t)} →</button>`:`<p class="hint">Fortsetzung folgt: Ben, Mira und Vera warten schon.</p>`}
 el.innerHTML=h;hjImgs(el);
 $('hjback').onclick=()=>{HJ.open=null;hjRender()};
 el.querySelectorAll('[data-hjch]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.hjch;HJ.read=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})});
 el.querySelectorAll('[data-hjread]').forEach(b=>b.onclick=()=>{const k=b.dataset.hjread;HJ.read=HJ.read==k?null:k;hjRender()});
 el.querySelectorAll('[data-hjduel]').forEach(b=>b.onclick=()=>hjDuel(hjStep(b.dataset.hjduel)));
 el.querySelectorAll('[data-hjrd]').forEach(b=>b.onclick=()=>{const s=hjStep(b.dataset.hjrd);hjDone(s,10);if(s.task.go=='friends'){goTab('spielen');setTimeout(()=>{try{oTab('spiel','friends')}catch(e){}},200)}else hjRender()});
 el.querySelectorAll('[data-hjgo]').forEach(b=>b.onclick=()=>hjGo(b.dataset.hjgo));
}
function hjGo(g){
 if(g=='open'){ls.set('ot-lsub','open');goTab('lernen');return}
 if(g=='mist'){tvGo('mist:hang');return}
 tvGo(g=='taktik'?'tac':g=='endspiel'?'end':g);
}
async function hjBoard(){if(!window.__SERVER||typeof api!='function')return;try{HJ.board=await api('/api/hero/board')}catch(e){HJ.board=null}const b=$('hjboard');if(b&&view=='held'&&!HJ.open)b.innerHTML=hjBoardHTML()}
function hjBoardHTML(){
 const L=(HJ.board&&HJ.board.list)||null;
 if(!window.__SERVER)return'<p class="hint">Die Rangliste gibt es in der Nextcloud-App.</p>';
 if(!L)return'<p class="hint">Lade …</p>';
 if(L.length<2)return'<p class="hint">Noch bist du allein unterwegs. Sobald jemand aus deiner Cloud die Heldenreise startet, erscheint er hier.</p>';
 return'<ol class="hjrank">'+L.map((r,i)=>`<li class="${r.me?'me':''}"><span class="hjrk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="hjrn"><b>${esc(r.name)}</b><small>${esc(r.title||'Lehrling')} · Stufe ${1+Math.floor((r.xp||0)/HJ_LVL)} · ${HCH[Math.min(r.ch,HCH.length-1)]?esc(r.ch>=HCH.length?'Reise beendet':HCH[r.ch].t):''}</small></span><span class="hjrx">${r.xp} EP${r.stars?`<small>★ ${r.stars}</small>`:''}</span></li>`).join('')+'</ol>';
}

/* ---------- Porträts und Freischaltung über die Reise ---------- */
const HJ_PORT=['held','gustav','erna','theo','fridolin','irina','lotte','ben','mira','kai','vera','turm'];
const HJ_GATE={erna:'dorf2',theo:'dorf4',ben:'dorf4',kai:'dorf4',fridolin:'gew2',mira:'gew2',irina:'hoe2',vera:'hoe2',turm:'hoe2'};
const HJ_WHERE={dorf2:'Kapitel 1 · Aufbruch',dorf4:'nach Kapitel 1 · Aufbruch',gew2:'nach Kapitel 2 · Das Gewitter',hoe2:'nach Kapitel 3 · Die tiefste Höhle'};
function hjGateOn(){return ls.get('ot-hjlock','1')!='0'}
function hjLocked(id){try{if(!hjGateOn())return false;const k=HJ_GATE[id];return!!k&&!HJ.s.done[k]}catch(e){return false}}
function hjLockTx(id){return'🔒 Begegnest du in der Heldenreise – '+(HJ_WHERE[HJ_GATE[id]]||'später')}
function hjAv(id){if(id=='schatten')return` data-av style="background-image:url(${HJ_IMG}p-held.jpg);filter:grayscale(1) brightness(.4) contrast(1.2)"`;return HJ_PORT.includes(id)?` data-av style="background-image:url(${HJ_IMG}p-${id}.jpg)"`:''}
{const c=$('zhjlock');if(c){c.checked=hjGateOn();c.onchange=()=>{ls.set('ot-hjlock',c.checked?'1':'0');try{renderChars();coMenu();coUi()}catch(e){}}}}
[['lotte','Eine Runde am Fenstertisch? Ich bin heute unschlagbar!'],['ben','Willkommen an der Gambit-Brücke. Hier wird angegriffen!'],['mira','Meine Festung ist noch nie gefallen. Versuch es ruhig.'],['kai','Zehn Minuten. Wer zuerst blinzelt, verliert.'],['vera','Der lange Weg belohnt die Geduldigen.'],['turm','Du musst nicht gewinnen. Zeig mir nur, was du gelernt hast.']].forEach(([k,t])=>{try{const o=SAY_CHAR[k];if(o){(o.start=o.start||[]).unshift(t)}}catch(e){}});
