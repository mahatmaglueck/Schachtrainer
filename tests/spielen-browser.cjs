/* „Spielen“ im echten Browser: Startkarte, Kartenreihen, Einrichtung und Rückweg in vier Breiten und zwei Farbschemata. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const DAY=86400
module.exports=async function play(browser,out){
 const runs=[];for(const s of [[320,568],[390,844],[768,1024],[1280,800]])for(const theme of ['light','dark'])runs.push([...s,theme,'de'])
 // Lange Wörter: Russisch auf dem schmalsten Handy
 runs.push([320,568,'light','ru'])
 for(const [width,height,theme,lang] of runs){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const card=id=>p.locator(`#spside [data-td="${id}"]`),ids=g=>p.locator(`#${g} [data-td]`).evaluateAll(b=>b.map(x=>x.dataset.td)),shelf=g=>p.locator(`#${g} .tdShelf`),left=g=>shelf(g).evaluate(e=>e.scrollLeft)
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
   await p.evaluate(DAY=>{
    const now=Math.floor(Date.now()/1000),G=(source,opp,result,my_color,d)=>({id:d,source,white:my_color==='w'?'tester':opp,black:my_color==='w'?opp:'tester',result,my_color,played_at:now-d*DAY,summary:{}}),a0=api
    const games={trainer:[G('trainer','Lotte (≈600)','1-0','w',1),G('trainer','Lotte (≈600)','0-1','w',2),G('trainer','Vera','1-0','b',3),G('trainer','MeisterMuster-Bot','1/2-1/2','w',5),G('trainer','Unbekannt','1-0','w',21)],
     lichess:[G('lichess','schachfuchs','1-0','w',2),G('lichess','SchachFuchs','0-1','w',9),G('lichess','ohne_farbe','1-0',null,1)],chesscom:[G('chesscom','KnightRider88','1/2-1/2','b',4)],pgn:[G('pgn','<b>Karl</b>','0-1','b',30)]}
    const M=[{id:13,status:'active',myTurn:false,opp:'carla',oppName:'Carla',my:'w',uci:['e2e4'],updated:now-60},{id:11,status:'active',myTurn:true,opp:'anna',oppName:'Anna',my:'w',uci:['e2e4','e7e5'],updated:now-3*DAY},{id:12,status:'done',result:'1-0',reason:'mate',opp:'bernd',oppName:'Bernd',my:'w',uci:[],updated:now-5*DAY}]
    window.__SERVER=true;window.__NC=Object.assign(window.__NC||{},{tournament:'/turnier'});loadBots=()=>{};window.__open=[];window.open=(...a)=>{__open.push(a)}
    api=async(u,o)=>{const m=u.match(/^\/api\/games\?source=(\w+)/);return m?{games:games[m[1]]}:u==='/api/matches'?M:a0(u,o)}
    SP.bots=[{id:7,site:'lichess',name:'MeisterMuster',status:'ready',profile:{elo:2105,speed:'rapid',games:180,span:'2025'}}]
    HJ.s.riv={kai:{lv:0,next:1},ben:{lv:0,next:2}};SPV.peopleAt=0;goTab('spielen')
   },DAY)
   await card('match-11').waitFor();await p.waitForFunction(()=>document.querySelector('[data-td="bot-lotte"] small')?.textContent===T('mt.won'))
   // 1 · Fünf Reihen, keine Reiter, eine Hauptaktion, ohne Scrollen erreichbar
   assert.deepEqual(await p.locator('#spside .tdGroup').evaluateAll(g=>g.map(x=>x.id)),width>850?['spOpen','spBots','spFriends','spPlat','spMini']:['spOpen','spBots','spFriends','spMini','spPlat']);assert.equal(await p.locator('#spielbox .seg.tabs:visible').count(),0)
   const bots=await ids('spBots');assert.deepEqual(bots.slice(0,5),['bot-kai','bot-ben','bot-lotte','bot-vera','bot-b7'],'Erst wer zurück ist, dann zuletzt gespielte');assert.equal(bots.at(-1),'more');assert.equal(new Set(bots).size,bots.length)
   assert.deepEqual(await ids('spOpen'),['match-11','match-13'],'Erst wo du am Zug bist, dann wo du wartest');assert.equal(await card('match-13').locator('.mb b').count(),32,'Die Karte zeigt die Stellung')
   assert.deepEqual(await ids('spFriends'),['friend-lichess:schachfuchs','friend-chesscom:knightrider88','friend-nc:bernd','friend-pgn:<b>karl</b>','invite'],'Die zuletzt gespielten zuerst. Wer nur eine laufende Partie hat, steht oben')
   assert.deepEqual(await ids('spPlat'),['plat-tournament','plat-lichess','plat-chesscom','plat-nextcloud','brett','plus'],'Reihenfolge von René')
   if(lang==='de')assert.deepEqual((await p.locator('#spside small').allInnerTexts()).filter(t=>/Zug|Revanche|Gewonnen|Verloren|Remis/.test(t)).slice(0,8).map(t=>t.replace(/\s+/g,' ')),['Du bist am Zug','Carla ist am Zug','Revanche','Revanche','Gewonnen','Verloren','Remis','Gewonnen'])
   assert.equal(await p.locator('#spielbox .btn.pri:visible').count(),1)
   assert.ok(await p.locator('#scur [data-sp=next]').evaluate(b=>{const r=b.getBoundingClientRect(),n=document.querySelector('#sw').getBoundingClientRect();return r.top>=0&&r.bottom<=(n.top>innerHeight/2?n.top:innerHeight)}),'Start ohne Scrollen bei '+at)
   const bad=()=>p.evaluate(()=>{
    const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('Seite zu breit')
    for(const c of document.querySelectorAll('#spside .tdCard')){const a=c.getBoundingClientRect();for(const e of c.querySelectorAll('b,small')){if(e.closest('.tdArt'))continue;if(e.matches('small')&&e.getBoundingClientRect().top>=e.parentElement.getBoundingClientRect().bottom-1)continue/* Zwei-Zeilen-Regel: Der Titel braucht beide, die Angabe entfällt ganz */;const g=document.createRange();g.selectNodeContents(e);for(const r of g.getClientRects())if(r.right>a.right+1||r.bottom>a.bottom+1)out.push(e.textContent)}}
    for(const b of document.querySelectorAll('#spielbox .btn,.pg:not(.hide) :is(.btn,input)')){const r=b.getBoundingClientRect();if(r.width&&(r.height<40||r.right>innerWidth+1))out.push('niedrig: '+(b.textContent||b.getAttribute('aria-label')))}
    for(const h of document.querySelectorAll('#spside h3')){const r=h.getBoundingClientRect(),n=h.nextElementSibling.getBoundingClientRect();if(r.right>innerWidth||n.width&&r.right>n.left+1)out.push('Überschrift: '+h.textContent)}
    return out})
   assert.deepEqual(await bad(),[],'Alles passt bei '+at)
   if(out)await p.screenshot({path:path.join(out,`spielen-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
   // Das große Bild nennt den nächsten Gegner der Geschichte und führt genau dorthin
   // Fehlt vor dem Duell noch ein Stück Geschichte, führt das Bild dorthin.
   const kept=await p.evaluate(()=>{const old=JSON.stringify(HJ.s),all=HCH.flatMap(c=>c.steps),i=all.findIndex((s,i)=>i&&s.task.type==='duel'&&all[i-1].task.type!=='duel');HJ.s.done={};for(const s of all.slice(0,i-1))HJ.s.done[s.k]=1;spRender();return old})
   const hero=p.locator('#scur .spHero:has([data-sp=next])'),foe=await p.evaluate(()=>{const n=spNext();return{n:n.c.n,k:n.duel.k,ch:n.ch.id,now:hjActive().k}})
   assert.equal(await hero.locator('.tdhi').innerText(),foe.n);assert.ok((await hero.evaluate(b=>getComputedStyle(b,'::before').backgroundImage)).includes('/'+foe.k+'.jpg'));assert.ok(await hero.evaluate(b=>b.getBoundingClientRect().height>=150&&[...b.children].every(e=>{const r=e.getBoundingClientRect(),a=b.getBoundingClientRect();return r.left>=a.left&&r.right<=a.right+1&&r.bottom<=a.bottom+1})),'Bild und Text passen bei '+at)
   await hero.click();assert.deepEqual(await p.evaluate(()=>[view,HJ.open,document.querySelector('#hview .hjsc.cur [data-hjread]').dataset.hjread]),['held',foe.ch,foe.now],'Heldenbild führt in die Geschichte');await p.evaluate(()=>{HJ.open=null;goTab('spielen')})
   assert.equal(await hero.locator('.btn').innerText(),await p.evaluate(()=>spS('Zur Reise','To the journey')))
   // Ist das Duell selbst dran, nennt Gold den Gegner und startet die Partie ohne Zwischenfenster.
   const held=await p.evaluate(()=>{const n=spNext(),all=HCH.flatMap(c=>c.steps);for(const s of all.slice(0,all.indexOf(n.duel)))HJ.s.done[s.k]=1;ls.set('ot-ngcol','b');spRender();return{k:spNext().duel.k,n:spNext().c.n,now:spNext().now}})
   assert.equal(held.now,true);assert.equal(await hero.locator('.btn').innerText(),await p.evaluate(n=>T('sp.duel',{n}),held.n));assert.deepEqual(await bad(),[],'Duellknopf bei '+at);await hero.click();await p.waitForFunction(()=>mode==='play'&&!SPV.sel&&HJ.s.duel);assert.deepEqual(await p.evaluate(()=>[HJ.s.duel.k,side,CK.tc,document.querySelectorAll('.cedw:not(.hide)').length]),[held.k,'b','off',0])
   await p.evaluate(o=>{ls.set('ot-spsave','');HJ.s=JSON.parse(o);hjSave();ls.set('ot-ngcol','w');setView('coach');goTab('spielen')},kept);await p.locator('#spside').waitFor()
   // Eine laufende Partie ist die erste Karte bei den Bots, nicht mehr das große Bild
   const free=await p.evaluate(()=>{const old=ls.get('ot-spsave','');ls.set('ot-spsave',JSON.stringify({c:'lotte',side:'w',m:['e2e4','e7e5'],ck:null,tc:'off',ts:Date.now()}));spRender();return old})
   assert.deepEqual(await ids('spOpen'),['match-11','resume','match-13'],'Die angefangene Botpartie gehört dazu');assert.equal((await ids('spBots')).includes('resume'),false);assert.equal(await card('resume').locator('.mb b').count(),32);assert.equal(await p.locator('#scur [data-sp=quick]').count(),0);assert.ok(await hero.isVisible());assert.deepEqual(await bad(),[],'Mit laufender Partie bei '+at)
   await card('resume').click();await p.waitForFunction(()=>mode==='play'&&game?.history().length>=2);await p.evaluate(old=>{setView('coach');setView('spiel');ls.set('ot-spsave',old);spRender()},free);await p.locator('#spside').waitFor()
   // Nach dem Ende der Geschichte bleibt der direkte Start
   assert.deepEqual(await p.evaluate(()=>{const done={...HJ.s.done};HCH.forEach(c=>c.steps.forEach(s=>HJ.s.done[s.k]=1));spRender();const r=[!!document.querySelector('#scur [data-sp=next]'),document.querySelector('#scur .btn.pri')?.dataset.sp];HJ.s.done=done;spRender();return r}),[false,'quick'])
   // 2 · Ziehen mit der Maus bewegt Bots und Freunde
   if(width<=390){
    await shelf('spBots').scrollIntoViewIfNeeded()
    const r=await shelf('spBots').boundingBox(),x=r.x+r.width-40,y=r.y+50
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-100,y,{steps:6});await p.mouse.up();await p.waitForTimeout(60)
    assert.ok(await left('spBots')>40,'Ziehen bewegt die Reihe');assert.equal(await p.evaluate(()=>SPV.d),null,'Ziehen wählt niemanden')
   }
   // 3 · Nachladen: Unverändertes bleibt dasselbe Element, sonst bleiben Fokus und Stand
   await card('bot-vera').focus();const y0=await left('spBots')
   assert.ok(await p.evaluate(()=>{const a=document.querySelector('[data-td=bot-vera]');renderChars();return a===document.querySelector('[data-td=bot-vera]')}),'Unveränderte Karten bleiben beim Nachladen dieselben')
   await p.evaluate(()=>{window.__g=SP.games;SP.games=SP.games.slice(0,1);renderChars()})
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'bot-vera');assert.equal(await left('spBots'),y0)
   // 4 · Karte öffnet die Charakterkarte mit „Spielen“, „Analyse“ und Farbe und Zeit zum Aufklappen. Kein Fenster, keine Partie. Zurück genau zur Karte.
   const mark=()=>p.evaluate(()=>document.addEventListener('pointerdown',()=>{window.__y=scrollY},{capture:true,once:true})),same=async id=>{assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),id,'Rückweg zu '+id+' bei '+at);assert.ok(Math.abs(await p.evaluate(()=>scrollY-window.__y))<=1,'Scrollstand nach '+id+' bei '+at)}
   const acts=()=>p.locator('#cpw [data-pract]').evaluateAll(b=>b.map(x=>x.dataset.pract).join())
   await mark();await card('bot-vera').locator('.tdArt').click();await p.locator('#cpw .prHead').waitFor()
   assert.equal(await acts(),'play,look');assert.deepEqual(await p.evaluate(()=>[SPV.d,view,SPV.sel,document.querySelectorAll('.cedw:not(.hide)').length]),[null,'spiel',true,0])
   await p.locator('#cpw .pgBack').first().click();await same('bot-vera')
   await card('bot-vera').click();await p.locator('#prUhr').click();await p.locator('#prUhr').click();assert.deepEqual(await p.evaluate(()=>[SPV.w.tc,document.activeElement.id,$('prUhr').textContent]),['10+5','prUhr','10+5']);await p.locator('#cpw .pgBack').first().click();await same('bot-vera');await p.evaluate(()=>{SPV.w=null})
   // Kreise unter dem Bild: nur Rand und Zeichen. Die Lupe zeigt alle Partien gegen genau diese Person, ein Kreis öffnet eine Partie. Zurück steht „Spielen“ wieder da.
   const foe2=await p.evaluate(()=>{window.__lo=loadOppResults;loadOppResults=async()=>{renderChars()};const c=spNext().c,k=spKey(c),g=(id,r,m)=>({id,source:'trainer',white:m==='w'?'tester':k,black:m==='w'?k:'tester',result:r,my_color:m,played_at:1750000000-id,summary:null});SP.gegen={...SP.gegen,[k]:Array.from({length:14},(_,i)=>g(900+i,i%3?'0-1':'1-0','w'))};window.__tv=TV.data;TV.data={...(TV.data||{}),games:SP.gegen[k].concat((TV.data?.games||[]).filter(x=>x.white!==k&&x.black!==k))};renderChars();return{id:c.id,n:c.n}})
   const KR=p.locator('#scur .spKr button');assert.equal(await KR.count(),13,'Lupe und höchstens zwölf Partien');assert.equal(await KR.first().getAttribute('aria-label'),await p.evaluate(n=>T('kr.alle',{n}),foe2.n));assert.deepEqual(await p.evaluate(()=>[...document.querySelector('#scur').children].filter(e=>e.getClientRects().length).map(e=>e.classList[0])),['tdhero'],'Die Kreise stehen im Bild, darunter nichts');assert.ok(await p.evaluate(()=>{const h=document.querySelector('#scur .spHero').getBoundingClientRect(),k=document.querySelector('.spKr').getBoundingClientRect(),b=document.querySelector('#scur .spHero .btn').getBoundingClientRect();return k.left>=h.left&&k.bottom<=h.bottom&&k.right<=b.left&&k.width>=90}),'Kreise neben dem Knopf'+' '+at);await p.evaluate(()=>{window.__h=document.querySelector('#scur .spHero').offsetHeight});{const h=await p.evaluate(()=>{const g=SP.gegen;SP.gegen={};renderChars();const x=[document.querySelector('#scur .spHero').offsetHeight,__h];SP.gegen=g;renderChars();return x});assert.ok(Math.abs(h[0]-h[1])<=8,'Mit und ohne Partien gleich hoch '+h+' '+at)}
   assert.ok(await KR.evaluateAll(L=>L.every(b=>{const r=b.getBoundingClientRect(),c=getComputedStyle(b);return Math.round(r.width)===44&&Math.round(r.height)===44&&c.backgroundColor==='rgba(0, 0, 0, 0)'&&c.boxShadow.includes('inset')&&!!b.ariaLabel})),'Dezent, rund und benannt');assert.deepEqual(await bad(),[],'Kreise bei '+at);if(out)await p.screenshot({path:path.join(out,`spielen-kreise-${lang}-${width}-${theme}.jpg`),quality:84})
   await KR.first().click();await p.locator('#cpw #pr-games').waitFor();assert.equal(await p.locator('#cpw .cpname').innerText(),foe2.n);assert.equal(await p.locator('#cpw [data-prgame]').count(),14,'Alle Partien, nur gegen diese Person');await p.locator('#cpw .pgBack').first().click();if(await p.locator('#cpw').isVisible())await p.keyboard.press('Escape');await p.locator('#scur .spKr').waitFor();assert.equal(await p.evaluate(()=>view+SPV.sel),'spieltrue')
   await p.evaluate(()=>{window.__pv=[pvAnalyse,pvBackTo];window.__an=[];pvAnalyse=id=>{__an.push(id);goTab('train')};pvBackTo=f=>{window.__zur=f}});await KR.nth(2).click();assert.deepEqual(await p.evaluate(()=>__an),[901]);await p.evaluate(()=>{__zur();[pvAnalyse,pvBackTo]=__pv});assert.equal(await p.evaluate(()=>document.activeElement.dataset.kr),'901');assert.equal(await p.evaluate(()=>mode==='play'&&!SPV.sel),false,'Kein Kreis startet eine Partie');await p.evaluate(()=>{TV.data=__tv;loadOppResults=__lo})
   // Der Stern rechts im Titel zeigt je Reihe nur Favoriten: Umriss aus, gefüllt an
   const stern=g=>p.locator(`#${g} [data-spnur]`),gefuellt=g=>stern(g).locator('.ic').evaluate(e=>getComputedStyle(e).fill!=='none');assert.equal(await p.locator('#spPlat [data-spnur]').count(),0)
   for(const g of ['spBots','spFriends']){assert.ok(await stern(g).evaluate(b=>{const r=b.getBoundingClientRect(),h=b.closest('.tdGroupH').getBoundingClientRect();return r.width>=43.5&&r.height>=43.5&&Math.abs(r.right-h.right)<=1}),'Stern ganz rechts '+g+' '+at);assert.deepEqual([await stern(g).getAttribute('aria-pressed'),await gefuellt(g)],['false',false])}
   await stern('spFriends').click();assert.deepEqual([await stern('spFriends').getAttribute('aria-pressed'),await gefuellt('spFriends'),await p.evaluate(()=>document.activeElement.dataset.spnur)],['true',true,'spFriends']);assert.deepEqual(await ids('spFriends'),['invite']);assert.equal(await p.locator('#spFriends .hint').innerText(),await p.evaluate(()=>T('mk.leer')));assert.ok((await ids('spBots')).length>2,'Bots filtern für sich');assert.deepEqual(await bad(),[],'Ohne Favoriten bei '+at)
   await p.evaluate(()=>{SP.games=__g;for(const k of ['pp:lichess:schachfuchs','pp:nc:bernd','vera','b7'])mkFav(k,true);renderChars()});assert.deepEqual(await ids('spFriends'),['friend-lichess:schachfuchs','friend-nc:bernd','invite']);await stern('spBots').click();assert.deepEqual(await ids('spBots'),['bot-vera','bot-b7','more']);if(out)await p.screenshot({path:path.join(out,`spielen-favoriten-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
   await stern('spBots').click();await stern('spFriends').click();assert.equal((await ids('spFriends')).length,5);await card('friend-chesscom:knightrider88').click();await p.locator('#cpw [data-mkfav="pp:chesscom:knightrider88"]').click();assert.equal(await p.evaluate(()=>FAVS.has('pp:chesscom:knightrider88')),true,'Auch Gegner von Chess.com lassen sich merken');await p.keyboard.press('Escape');await p.evaluate(()=>{for(const k of [...FAVS])mkFav(k,false);renderChars()})
   await mark();await card('more').click();assert.ok(await p.locator('#splisth').isVisible());await p.locator('#spsetx').click();await same('more')
   // 5 · Rivale fragt zuerst, „Zurück“ heißt heute nicht und nimmt ihm den Vorrang
   await card('bot-ben').click();await p.locator('#cpw [data-rvyes]').waitFor();await p.locator('#cpw .pgBack').first().click();assert.equal(await card('bot-ben').locator('.hot').count(),0);assert.equal(await card('bot-kai').locator('.hot').count(),1)
   // 6 · Freunde: dieselbe Karte für echte Gegner jeder Plattform. Namen bleiben Text.
   await p.evaluate(()=>{SP.games=__g;renderChars()})
   const person=async(id,want,src)=>{await mark();await card(id).click();await p.locator('#cpw .prHead').waitFor();assert.equal(await acts(),want,id);assert.match(await p.locator('#cpw .prSource').innerText(),src);assert.equal(await p.locator('#cpw .btn.pri').count(),1);assert.deepEqual(await bad(),[],id+' bei '+at)}
   await person('friend-lichess:schachfuchs','live,look',/Lichess/);assert.equal(await p.locator('#cpw [data-prload]').count(),1,'Auswertung der letzten Partien');await p.keyboard.press('Escape');await same('friend-lichess:schachfuchs')
   await card('friend-lichess:schachfuchs').click();await p.locator('#cpw [data-pract=live]').click();await p.locator('#lgBody').waitFor();assert.equal(await p.evaluate(()=>LG.o.name),'schachfuchs','Herausfordern mit Namen');await p.keyboard.press('Escape')
   await person('friend-chesscom:knightrider88','site,look',/Chess\.com/);await p.locator('#cpw [data-pract=site]').click();assert.match(await p.evaluate(()=>__open.pop()[0]),/^https:\/\/www\.chess\.com\/member\/knightrider88$/i);await p.keyboard.press('Escape');await same('friend-chesscom:knightrider88')
   await person('friend-pgn:<b>karl</b>','look',/PGN/);assert.equal(await p.locator('#cpw .cpname').innerText(),'<b>Karl</b>');assert.equal(await p.locator('#cpw [data-prload]').count(),0,'Ohne Plattform kein Abruf');await p.keyboard.press('Escape')
   await person('friend-nc:bernd','match,look',/Nextcloud/);assert.match(await p.locator('#prStand').innerText(),/^(Weiß|Белые) · /);await p.locator('#prFarbe').click();assert.match(await p.locator('#prStand').innerText(),/^(Schwarz|Чёрные|Черные) · /);await p.evaluate(()=>{window.__a2=api;api=async(u,o)=>{if(u==='/api/matches'&&o?.method==='POST'){window.__her=JSON.parse(o.body);throw Error('Test')}return __a2(u,o)}});await p.locator('#cpw [data-pract=match]').click();await p.waitForFunction(()=>window.__her);assert.deepEqual(await p.evaluate(()=>[__her.color,typeof __her.opponent]),['b','string'],'Herausfordern verschickt sofort, mit der Farbe von der Karte');await p.waitForFunction(()=>document.querySelector('#hjtoast.on')?.innerText.includes('Test'));await p.evaluate(()=>{api=__a2;MT.msg='';ls.set('ot-ngcol','w');SPV.w=null});if(await p.locator('#cpw:not(.hide)').count())await p.keyboard.press('Escape')
   await mark();await card('invite').click();await p.locator('#mtq').waitFor();assert.equal(await p.locator('#so-friends [data-m]').count(),3);await p.locator('#spsetx').click();await same('invite')
   // 6a · Offene Partien: jede einzeln, auch zwei gegen dieselbe Person, dazu Einladungen. Der eigene Zug zählt sofort, ohne neues Laden
   assert.deepEqual(await p.evaluate(()=>{const a=[MT.list,MT.d],M=(id,o)=>({id,status:'active',my:'w',opp:'anna',oppName:'Anna',uci:[],updated:id,...o});MT.d=null;MT.list=[M(1,{myTurn:false}),M(2,{myTurn:true}),M(3,{myTurn:true}),M(4,{status:'open',my:null,canJoin:true,oppName:'Bernd'}),M(5,{status:'open',my:'w',oppName:''}),M(6,{status:'open',my:null}),M(7,{status:'done',result:'1-0'})];const ids=()=>spOpen().map(x=>x.id.slice(6)+(x.hot?'!':'')).join(),r=[ids()];MT.d={...MT.list[2],myTurn:false,uci:['e2e4']};r.push(ids());MT.d=null;MT.list=[];r.push(ids(),tdGroup('spOpen','x',spOpen(),true));[MT.list,MT.d]=a;return r}),['4!,3!,2!,5,1','4!,2!,5,3,1','',''])
   await p.evaluate(()=>{window.__a1=api;api=async(u,o)=>u==='/api/matches/11'?MT.list.find(d=>d.id===11):__a1(u,o)});await mark();await card('match-11').click();await p.waitForFunction(()=>mode==='match'&&MT.id===11);await p.locator('#spback').click();await same('match-11');await p.evaluate(()=>{api=__a1})
   // 6b · Die Kachel Nextcloud führt zur selben Suche. Zurück geht es zur Kachel
   await mark();await card('plat-nextcloud').click();await p.locator('#mtq').waitFor();await p.waitForFunction(()=>document.activeElement.id==='mtq');assert.equal(await p.evaluate(()=>__open.length),0,'Kein fremdes Fenster');await p.locator('#spsetx').click();await same('plat-nextcloud')
   // 6c · Minispiele: dieselben wie in der Reise, direkt ans Brett und zurück zur selben Karte
   const minis=await ids('spMini');assert.deepEqual(minis,await p.evaluate(()=>jrMinis().map(x=>x.id)));assert.ok(minis.length>5&&minis.every(x=>x.startsWith('mini-')))
   for(const m of [minis[0],minis.at(-1)]){await card(m).scrollIntoViewIfNeeded();await mark();await card(m).click();await p.waitForFunction(m=>mode==='mini'&&'mini-'+MGS.id===m,m);assert.equal(await p.evaluate(()=>MGS.from.t),await p.evaluate(()=>T('tab.play')));await p.locator('#trainingBack,#bdBack').filter({visible:true}).first().click();await p.waitForFunction(()=>Math.abs(scrollY-__y)<=1,null,{timeout:1500}).catch(()=>{});await same(m)}
   // 6d · Gegner fehlt nie, auch nicht am Anfang der Reise und ohne eine einzige Partie
   assert.deepEqual(await p.evaluate(()=>{const a=[SP.games,MT.list,HJ.s.stg,ls.get('ot-stgall','')];SP.games=[];MT.list=[];HJ.s.stg=0;ls.set('ot-stgall','0');const r=[stgCur(),spFriends().map(x=>x.id)];[SP.games,MT.list,HJ.s.stg]=a;ls.set('ot-stgall',a[3]);return r}),[0,['invite']])
   // 6e · Nur wer selbst geordnet hat, behält seine Reihenfolge
   assert.deepEqual(await p.evaluate(()=>{const alt=HJ.s.plat,o=x=>{HJ.s.plat={o:x,own:[{id:'own1',t:'V',u:'https://v.de'}]};return spPlats().map(p=>p.id).join()},r=[o(['lichess','chesscom','tournament','own1']),o(['own1','lichess','chesscom','tournament']),o(['chesscom','lichess','tournament'])];HJ.s.plat=alt;return r}),['tournament,lichess,chesscom,nextcloud,own1','own1,lichess,chesscom,tournament,nextcloud','chesscom,lichess,tournament,nextcloud,own1'])
   // 7 · Plattformen: eigene hinzufügen, unsichere Adressen ablehnen, ohne Ziehen ordnen, entfernen
   await mark();await card('plus').click();await p.locator('#spPn').fill('Schachverein');for(const x of ['javascript:alert(1)','http://unsicher.de','https://name:geheim@x.de']){await p.locator('#spPu').fill(x);await p.locator('.spAdd .btn').click();assert.ok(await p.locator('#spPe').innerText());assert.equal(await p.evaluate(()=>spPlats().length),4,'Abgelehnt: '+x)}
   await p.locator('#spPu').fill('mein-verein.de/schach');await p.locator('.spAdd .btn').click();assert.equal(await p.locator('.spOrder li').count(),5);assert.deepEqual(await bad(),[],'Plattformen bei '+at)
   await p.locator('[data-up=chesscom]').click();await p.locator('[data-down=tournament]').click();await p.locator('[data-down=tournament]').click();await p.locator('#spPlatw .pgBack').click()
   const order=async()=>(await ids('spPlat')).map(x=>x.replace(/own.*/,'own'));assert.deepEqual(await order(),['plat-chesscom','plat-lichess','plat-tournament','plat-nextcloud','plat-own','brett','plus'])
   // Ziehen mit der Maus ordnet, öffnet nichts und bleibt gespeichert. Alt und Pfeil geht auch.
   await shelf('spPlat').evaluate(e=>{e.scrollLeft=0;e.scrollIntoView({block:'center'})});const A=await card('plat-chesscom').boundingBox(),B=await card('plat-lichess').boundingBox()
   await p.mouse.move(A.x+30,A.y+40);await p.mouse.down();await p.mouse.move(A.x+60,A.y+40,{steps:3});await p.mouse.move(B.x+B.width-10,B.y+40,{steps:8});await p.mouse.up();await p.waitForTimeout(60)
   assert.deepEqual((await order()).slice(0,2),['plat-lichess','plat-chesscom'],'Ziehen ordnet bei '+at);assert.equal(await p.evaluate(()=>__open.length),0);assert.equal(await p.evaluate(()=>JSON.parse(ls.get('ot-hero')).plat.o[0]),'lichess')
   await card('plat-lichess').focus();await p.keyboard.press('Alt+ArrowRight');assert.deepEqual((await order()).slice(0,2),['plat-chesscom','plat-lichess']);assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'plat-lichess')
   // Finger: kurzes Wischen ordnet nicht, erst Halten hebt die Karte an
   const finger=hold=>p.evaluate(async hold=>{const el=document.querySelector('#spPlat .tdShelf'),a=el.querySelector('[data-td=plat-chesscom]').getBoundingClientRect(),b=el.querySelector('[data-td=plat-lichess]').getBoundingClientRect(),t=el.querySelector('[data-td=plat-chesscom]'),f=(n,x)=>t.dispatchEvent(new PointerEvent(n,{bubbles:true,pointerId:7,pointerType:'touch',button:n==='pointerdown'?0:-1,clientX:x,clientY:a.top+30}));f('pointerdown',a.left+30);if(hold)await new Promise(r=>setTimeout(r,420));f('pointermove',a.left+60);f('pointermove',b.right-10);f('pointerup',b.right-10);await new Promise(r=>setTimeout(r,60))},hold)
   await finger(false);assert.deepEqual((await order()).slice(0,2),['plat-chesscom','plat-lichess'],'Wischen ordnet nicht');await finger(true);assert.deepEqual((await order()).slice(0,2),['plat-lichess','plat-chesscom'],'Halten und Ziehen ordnet')
   await card('plat-lichess').click();await p.locator('#lgBody').waitFor();assert.equal(await p.evaluate(()=>__open.length),0,'Lichess öffnet die eigene Seite');await p.keyboard.press('Escape')
   await card('plat-chesscom').click();assert.deepEqual(await p.evaluate(()=>__open.map(a=>[a[0],a[1],/noopener/.test(a[2])])),[['https://www.chess.com/play/online','_blank',true]])
   await card('plus').click();await p.locator('[data-del]').click();await p.keyboard.press('Escape');assert.equal((await order()).includes('plat-own'),false)
   if(out)await p.screenshot({path:path.join(out,`spielen-${lang}-${width}-${theme}.jpg`),quality:84,fullPage:true})
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Spielen mit Kartenreihen, vier Breiten, zwei Farbschemata und Russisch')
}
