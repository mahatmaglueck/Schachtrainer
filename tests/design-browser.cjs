// Snapshot-Matrix mit ausschließlich synthetischen Daten. Keine echte Nextcloud nötig.
const {chromium}=require('playwright')
const {alleUebungen,tippe,server,seed}=require('./browser-fixture.cjs')
const fs=require('node:fs'),path=require('node:path')
const {pick}=require('./gruppen.cjs'),zugang=require('./zugang.cjs')
// node tests/design-browser.cjs [Ordner] [--teil 2/4]
const args=process.argv.slice(2),at=args.indexOf('--teil'),part=at<0?null:args.splice(at,2)[1]??'fehlt'
const out=path.resolve(args[0]||'design-report')
const views={heute:'#tdLos',training:'#trPick',taktikplan:'#tdnext',partieplan:'#tdnext',denkanstoss:'#otext .cotx',figurhilfe:'#otext .cotx',board:'#board',spielen:'#scur .btn.pri',spielseite:'#spside',spieleinrichtung:'#splisth',spielspezial:'[data-spbuild=create]',spimport:'[data-spbot="9003"] [data-spretry]',spleer:'#spsetup .spempty',spielpartie:'#spback',held:'#hjAtlas .stop.hero',stationen:'#epGo',kapitel:'#hview .jrSkills',erststart:'#mgIntro .nbGo .btn',minibrett:'#otext .obub',wiedereinstieg:'#bellPractice',trainer:'#prMine [data-prcard=end]',meldungen:'#bellSave',entwicklung:'#tvStats .tvSeries',kette:'#tvDevelopment .tvChain',profleer:'#tvDevelopment .tvNeedWhy',partien:'#pview #pvacc',analyse:'#zen.reviewSummary',analyseuebung:'#zen:not(.reviewSummary) #zshow',analyseloesung:'#zen #zlabel',restzeit:'#tddur',beobachtung:'#devPlan',lernprobe:'#prepa',lernfehler:'#prepa',lernfolge:'#prepb',lerntipp:'#prepa',lernloesung:'#prepb',lernabschluss:'#prepa',fehlerfolge:'#prepb',tausch:'#prepa',offen:'#prepa',offenzug:'#prepb',tabu:'#prepb',vergleich:'#prepa',pruefungshilfe:'#prepa',lernfrage:'#prepa',lernantwort:'#prepa',freundchat:'#mtchatt',herausforderung:'#prepa.pri',notizen:'#rnText',freigabe:'#rnGrant'}
const failures=[], gallery=[]
async function capture(browser,width,height,theme){
 const now=new Date('2026-03-10T12:00:00Z'),today=Math.floor(now.getTime()/86400000)
 const trainDays={}
 for(let i=0;i<365;i++)if(i<8||i%11<5)trainDays[today-i]=1+(i%4)
 seed({state:{lm:{},endg:{}},hero:{trainDays,mg:{bauern:{w:1,st:2}},xp:100,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:6}})
 const page=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE',timezoneId:'Europe/Berlin'})
 page.setDefaultTimeout(7000)
 page.on('pageerror',e=>failures.push([width,theme,e.stack||e.message]))
 await page.clock.setFixedTime(now)
 await page.addInitScript(()=>{
  for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute','journey-motion':'0'}))
   localStorage.setItem('ot-'+k,v)
 })
 await page.goto('http://127.0.0.1:'+server.address().port+'/frame')
 await page.locator('#tdLos').waitFor()
 const heads=[];let restzeit=''
 for(const [tab,ready] of Object.entries(views)){if(process.env.ONLY&&!process.env.ONLY.split(',').includes(tab))continue
  const file=tab+'-'+width+'-'+theme+'.jpg'
  try{
   if(tab==='freundchat')await page.evaluate(async()=>{
    // 1.77.0: Freundespartie mit Talk-Chat daneben (Talk-Antworten im Test nachgebildet)
    window.__SERVER=true;localStorage.setItem('ot-konto','rene');window.__NC=Object.assign({},window.__NC,{talk:true,uid:'rene',webroot:''})
    const d={id:41,my:'w',opp:'anna',oppName:'Anna Bergmann',white:'René',black:'Anna Bergmann',uci:['e2e4','e7e5','g1f3'],status:'active',myTurn:false,link:'https://cloud.example/apps/schachtrainer/match/41'}
    window.api=async u=>u==='/api/matches'?[d]:u.startsWith('/api/matches/')?d:{}
    const ok=data=>Promise.resolve({ok:true,status:200,json:async()=>({ocs:{data}})}),f0=window.fetch
    window.fetch=(u,o)=>{u=String(u);if(u.includes('/spreed/api/v4/room'))return ok({token:'tk41'})
     if(u.includes('lookIntoFuture=0'))return ok([{id:1,actorType:'users',actorId:'anna',actorDisplayName:'Anna Bergmann',message:'Viel Glück! Ich spiele heute mal Italienisch.'},{id:2,actorType:'users',actorId:'rene',actorDisplayName:'René',message:'Danke, bin gespannt 🙂'},{id:3,actorType:'users',actorId:'anna',actorDisplayName:'Anna Bergmann',message:'Sag Bescheid, wenn du über den nächsten Zug nachdenken willst – ich habe Zeit.'}])
     if(u.includes('lookIntoFuture=1'))return new Promise(()=>{})
     return f0(u,o)}
    setView('spiel');mtOpen(41,d);if(!TCH.open)document.getElementById('mtchatt').click();await new Promise(r=>setTimeout(r,50));document.getElementById('mtchat').scrollIntoView({block:'center'})})
   else if(tab==='notizen'){
    await page.evaluate(()=>{
     const d={id:43,my:'w',opp:'anna',oppName:'Anna',uci:['e2e4','c7c5','g1f3','d7d6'],status:'done',result:'1-0'}
     window.api=async u=>u.startsWith('/api/review/')?{moves:d.uci,notes:{1:'Ich wollte das Zentrum besetzen.'},shares:[],side:'w'}:u.startsWith('/api/players')?[{id:'anna',name:'Anna'}]:u==='/api/matches'?[d]:d
     mtOpen(43,d)
    })
    await page.locator('#prepa').click()
    await page.locator('#rnText').waitFor()
    await page.locator('#bn').click()
    await page.locator('#bn').click()
    await page.locator('#rnText').fill('Ich hatte mit e5 gerechnet. Was ändert sich durch c5?')
    await page.locator('#rnSave').click()
    await tippe(page.locator('#krSeite [data-kr=zuege]'))
   }
   else if(tab==='freigabe'){
    await tippe(page.locator('#rnShare'))
    await page.locator('#rnFind').fill('Anna')
    await page.locator('#rnPeople button').click()
    if(await page.locator('#rnAsk').inputValue())throw Error('Privater Text im Freigabedialog')
    await page.locator('#rnAsk').fill('Wie würdest du hier das Zentrum sichern?')
   }
   else if(tab==='herausforderung')await page.evaluate(async()=>{
    // 1.77.0: offene Herausforderung aus Sicht einer anderen Person
    setMode('learn');const d={id:42,status:'open',creator:'Anna Bergmann',seat:'b',uci:[],link:'https://cloud.example/apps/schachtrainer/match/42',canJoin:true}
    window.api=async u=>u==='/api/matches'?[]:u.startsWith('/api/matches/')?d:{}
    setView('spiel');mtOpen(42,d);await new Promise(r=>setTimeout(r,50));scrollTo(0,0)})
   else if(tab==='lernprobe')await page.evaluate(()=>studyStart('intro'))
   else if(tab==='lernfehler')await page.evaluate(()=>{studyStart('intro');studyAnswer('pass')})
   else if(tab==='lernfrage'||tab==='lernantwort')await page.evaluate(last=>{studyStart('intro');studyAnswer('pass');studyAnswer('pass');if(last)studyAnswer('pass')},tab==='lernantwort')
   else if(tab==='lernfolge')await page.evaluate(()=>{studyStart('intro');studyA();tap('a1');tap('a6');studyNext();tap('a1');tap('a3')})
   else if(tab==='lerntipp')await page.evaluate(()=>{studyStart('intro');STUDY.i=2;studyLoad();studyA();studyA()})
   else if(tab==='lernloesung')await page.evaluate(()=>{studyA();studyNext()})
   else if(tab==='offen')await page.evaluate(()=>{HJ.s.study=HJ.s.study||{};HJ.s.study.mixedN=0;studyStart('open')})
   else if(tab==='offenzug')await page.evaluate(()=>{STUDY={kind:'open',base:['o-defend-w'],ids:['o-defend-w'],extra:[],res:[],phase:'base',i:0};setView('study');tap('a1');tap('a6');document.querySelector('#otext .studyFollow').click()})
   else if(tab==='tausch')await page.evaluate(()=>{studyStart('review',null,'tradeW');studyAnswer('pass');studyAnswer('pass')})
   else if(tab==='tabu')await page.evaluate(()=>{studyStart('review',null,'tabooB');studyAnswer('a8a6');studyAnswer('a8a6');document.querySelector('#otext .studyFollow').click()})
   else if(tab==='fehlerfolge')await page.evaluate(()=>{studyStart('intro');STUDY.i=1;studyLoad();tap('a1');tap('a6');document.querySelector('#otext .studyFollow').click()})
   else if(tab==='pruefungshilfe')await page.evaluate(()=>{HJ.s.exVar={};studyStart('irina');studyTip()})
   else if(tab==='vergleich')await page.evaluate(()=>{ls.set('ot-hjlock','1');HSTEPS.forEach(s=>HJ.s.done[s.k]=1);HJ.s.exam={__init:1,ann:{erna:1,theo:1,fridolin:1,irina:1}};HJ.s.exVar={};document.querySelectorAll('.hjtoast,.toast').forEach(e=>e.remove());studyStart('irina');for(const m of ['c8b7','b7e4'])studyAnswer(m);studyNext()})
   else if(tab==='lernabschluss')await page.evaluate(()=>{studyStart('intro');tap('a1');tap('a6');studyNext();tap('a1');tap('a3');studyNext();tap('g6');tap('h6');tap('g6');tap('g7')})
   else if(tab==='training')await page.locator('#sw [data-v="train"]').click()
   else if(tab==='taktikplan')await page.evaluate(require('./tactic-fixture.cjs'))
   else if(tab==='partieplan')await page.evaluate(require('./game-plan-fixture.cjs'))
   else if(tab==='denkanstoss'){
    await page.evaluate(()=>tvGo('tac'))
    await page.waitForFunction(()=>TC.state==='try')
    await page.evaluate(()=>{
     CO.on=true
     trainingCoach=COACHES.find(c=>c.id==='fridolin')
     draw()
    })
    await page.locator('#prepa').click()
    await page.waitForFunction(()=>TC.hintStage===1&&!hintSq)
   }
   else if(tab==='figurhilfe'){
    // Die vierte Hilfe zeigt die Figur
    for(let i=0;i<3;i++)await page.locator('#prepa').click()
    await page.waitForFunction(()=>TC.hintStage===2&&hintSq==='e7')
   }
   else if(tab==='board'){
    await page.locator('#trainingBack').click()
    await alleUebungen(page);await page.locator('[data-td=lernpfad]').click();await page.locator('#lwW summary').first().click();await page.locator('#lwW [data-lws="0"]').first().click()
   }
   else if(tab==='stationen')await page.locator('#jrSpecial [data-td=ep-episode]').click()
   // Die Ansicht davor zeigt ein geöffnetes Kapitel. Hier geht es um die Übersicht.
   else if(tab==='erststart'){await page.evaluate(()=>{HJ.open=null;hjRender()});await page.locator('#jrSide [data-td=mini-wuerfel]').click()}
   else if(tab==='minibrett')await page.locator('#jrSide [data-td=mini-bauern]').click()
   else if(tab==='entwicklung')await page.evaluate(()=>{
    // Profilwert und Verlauf aus derselben Quelle und demselben Stichtag (1.70.0).
    HJ.s.eloH=[800,816,805,834].map((r,i)=>({r,t:Date.now()-(3-i)*86400000}));HJ.s.elo=834
    TV.data={...TV.data,games:[69,76,73,78].map((acc,i)=>({played_at:Date.now()/1000-(3-i)*604800,summary:{acc}})),tac:{...TV.data?.tac,hist:{'2026-03-03':1010,'2026-03-06':990,'2026-03-09':1030}}}
    tvProg();tvCompact();prTab('over');document.querySelector('#growWeek').click()
   })
   else if(tab==='kette')await page.evaluate(()=>{
    const d=s=>new Date(Date.now()-s*864e5),day=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')
    HJ.s.chain={cur:'k',items:{k:{t:'hang',fen:'7k/5p1p/6p1/1n6/8/8/5PPP/3R2K1 b - - 0 1',pre:'b5c3',best:'d1d4',mine:'h2h3',color:'w',game:1,at:Math.floor(d(4)/1000),day:day(d(3)),
     orig:{first:'bad',day:day(d(3)),solo:false,t:+d(3)},cmp:{first:'good',day:day(d(2)),solo:true,t:+d(2)},rep:{due:day(d(0))},none:[2],raw:[3]}}}
    tvDevelopment();prTab('over');document.querySelector('#growWeek').click();document.querySelector('#tvDevelopment .tvChain').scrollIntoView({block:'center'})
   })
   else if(tab==='profleer')await page.evaluate(()=>{
    // 1.76.0 (07/08): leeres Profil – keine Aufforderung, Datenlage hinter „Wie wird das ermittelt?“
    window.__pk={chain:HJ.s.chain,study:HJ.s.study,data:TV.data};HJ.s.chain=undefined;HJ.s.study=undefined;TV.data={games:[],tac:null};CHAIN.data=TV.data;tvDevelopment();prTab('over');document.querySelector('#growWeek').click()
    document.querySelector('#tvDevelopment').scrollIntoView({block:'start'})})
   else if(tab==='kapitel')await page.evaluate(()=>{
    // Nur Nachweise eines bereits abgeschlossenen Kapitels ergänzen, der Reisefortschritt bleibt unverändert.
    HJ.s.proofs=HJ.s.proofs||{};HJ.s.proofs.bru1=[{id:'p1',theme:'hangingPiece',help:false},{id:'p2',theme:'defensiveMove',help:false}];HJ.s.stepHelp={...HJ.s.stepHelp,bru2:true}
    HJ.diary=false;HJ.open='bruecke';hjRender()
   })
   else if(tab==='analyse')await page.evaluate(require('./review-fixture.cjs'))
   else if(tab==='analyseuebung')await page.locator('#zshow').click()
   else if(tab==='analyseloesung'){await page.evaluate(async()=>{await pTap('d8');await pTap('h4')})
    for(const ms of [0,250,350,600]){if(ms)await page.waitForTimeout(ms)
     const hit=await page.evaluate(()=>{const b=document.querySelector('#zboard').getBoundingClientRect();return[...document.querySelectorAll('.cofly .cofav,.cofly .cofbub')].some(f=>{const r=f.getBoundingClientRect();return r.width&&r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top})})
     if(hit)failures.push([file,'Trainerbild über der Lösung nach '+ms+' ms'])}}
   else if(tab==='wiedereinstieg'){
    await page.evaluate(async()=>{await bellGo('pause')})
    await page.locator('#bellPractice').waitFor()
    if(await page.evaluate(()=>view!=='training'||!bellPractice||!studyValid(bellPractice.position)))throw Error('Wiedereinstieg ohne passende Stellung')
   }
   else if(tab==='meldungen'){
    await page.evaluate(()=>goTab('trainer'))
    const fixture=require('./personal-fixture.cjs')
    const prefs=await browser.newPage({viewport:{width,height},colorScheme:theme,locale:'de-DE',timezoneId:'Europe/Berlin'})
    try{
     prefs.setDefaultTimeout(5000)
     await prefs.route('**/personal',route=>route.fulfill({contentType:'text/html',body:fixture.html}))
     await prefs.goto('http://127.0.0.1:'+server.address().port+'/personal')
     await prefs.addStyleTag({content:'html{color-scheme:light dark;font:16px sans-serif}'+fixture.css})
     await prefs.evaluate(()=>{
      window.OC={generateUrl:p=>p,requestToken:'test'}
      window.fetch=async()=>({ok:true,json:async()=>({settings:null})})
     })
     for(const content of fixture.scripts)await prefs.addScriptTag({content})
     await prefs.locator('#bellSettings > summary').click()
     await prefs.locator('#bellSave').waitFor()
     await prefs.locator('.bellGroup').nth(1).locator('summary').first().click()
     await prefs.locator('#bellPanel input[value=rival]').check()
     await prefs.locator('.bellGroup').nth(1).locator('.bellExample summary').first().click()
     await prefs.locator('.bellGroup').nth(1).getByText(/Ben möchte/).waitFor()
     if(await prefs.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1||[...document.querySelectorAll('#bellSettings summary,#bellPanel label,#bellPanel select,#bellSave')].some(e=>e.getClientRects().length&&Math.min(e.offsetHeight,e.offsetWidth)<40)))throw Error('Meldungen zu breit oder Bedienelement zu klein')
     await prefs.screenshot({path:path.join(out,file),fullPage:true,animations:'disabled',quality:82})
     gallery.push(file)
    }finally{await prefs.close()}
    continue
   }
   // Die Ansicht davor zeigt den „Verlauf“ als Seite. Der Reiter „Profil“ schließt sie.
   else if(tab==='partien'){await page.locator('#sw [data-v="trainer"]').click();await page.locator('#prMine [data-prtab=games]').click()}
   else if(tab==='restzeit')await page.evaluate(()=>{ls.set('ot-today',JSON.stringify({v:2,d:hjToday(),coach:tdMentor().id,tasks:[{id:'tac',ic:'tac',action:'tac',theme:'fork',target:5,solved:3,min:5},{id:'end',ic:'end',action:'end',eg:ENDG[0].id,min:5}],base:tdCnt(),seq:tdEvents().seq,started:Date.now()}));goTab('train');goTab('heute')})
   // Bekannte Daten bleiben beim Öffnen stehen. Hier zählt nur der frische Stand, sonst überschriebe er die Beispielpartien.
   else if(tab==='beobachtung')await page.evaluate(async()=>{TV.data=null;goTab('trainer');if(typeof PV!=='undefined'&&PV.on)pvBack();for(let i=0;i<60&&!TV.data;i++)await new Promise(r=>setTimeout(r,50));const g=(id,d,mot)=>({id,my_color:'w',played_at:Math.floor((Date.now()-d*864e5)/1000),summary:{src:'app',acc:70,mot:Object.assign({mate:0,hang:0,mated:0,other:0},mot),ph:{o:[0,0,0,1],m:[0,0,0,1],e:[0,0,0,0]}}})
     const games=[g(901,1,{mate:1}),g(902,2,{mate:1}),g(903,3,{})];ls.set('ot-training-events',JSON.stringify({seq:0,items:[]}));HJ.s.rst=0
     const r=ST_LEARNING.tacticFocus([],Date.now(),games,tvPuzzleRating(),0)
     ls.set('ot-today',JSON.stringify({v:2,d:hjToday(),coach:tdMentor().id,tasks:[{id:'tac',ic:'tac',action:'tac',theme:r.theme,practice:r,target:5,solved:0,min:5}],base:tdCnt(),seq:0,started:Date.now()}))
     TV.data=Object.assign({},TV.data||{},{games});tvProg();tvDevelopment();prTab('over');document.querySelector('#growWeek').click()})
   else if(tab==='spielseite')await page.evaluate(()=>{const id=RV_IDS.find(x=>!hjLocked(x)&&spOk(spOpp(x)));if(id)HJ.s.riv[id]={lv:1,next:0};SP.recent=allOpp().filter(c=>spOk(c)).map(c=>c.bot?c.n+'-Bot':c.n);renderChars()})
   else if(tab==='spieleinrichtung')await page.locator('#spside [data-td=more]').click()
   else if(tab==='spielspezial'){
    await page.evaluate(()=>{SP.bots.push({id:9001,site:'lichess',name:'Brettfuchs',status:'ready',profile:{elo:1250,speed:'rapid',games:42,span:'2026'}});spRender()})
    await page.locator('[data-spg=spezial]').click()
    await page.locator('[data-spbuild=create]').scrollIntoViewIfNeeded()
   }
   else if(tab==='spimport')await page.evaluate(()=>{
    // 1.76.0 (02/03): wartender, laufender und fehlgeschlagener Import neben einem fertigen Gegner
    SP.bots.push({id:9002,site:'chesscom',name:'Turmwächterin_Langername',status:'running',progress:65},{id:9003,site:'lichess',name:'Max',status:'error',msg:'Zeitüberschreitung beim Laden der Partien'},{id:9004,site:'lichess',name:'Kasparow',status:'queued',progress:0})
    SPV.eng='ok';spBotsUpdate();spRender();document.querySelector('[data-spbot="9002"]').scrollIntoView({block:'center'})})
   else if(tab==='spleer')await page.evaluate(()=>{
    // 1.76.0 (01/04): leere Kategorie, Engine bestätigt nicht eingerichtet
    window.__bk=SP.bots;SP.bots=[];SPV.eng='off';spRender();document.querySelector('[data-spg=spezial]').click();scrollTo(0,0)})
   else if(tab==='spielpartie'){
    await page.evaluate(()=>{SP.bots=(window.__bk||SP.bots).filter(b=>b.id<9001);SPV.eng='ok';spRender()})
    await page.locator('[data-spg=reise]').click()
    await page.locator('#spsetup [data-spc=lotte]').click();await page.locator('#cpw .prActs .btn.pri').click()
    // Fragt Lotte nach einer Revanche, steht zuerst „Annehmen“ da.
    if(await page.locator('#cpw [data-pract=play]').isVisible())await page.locator('#cpw [data-pract=play]').click()
   }
   else if(tab!=='heute')await page.locator('#sw [data-v="'+tab+'"]').click()
   if(tab==='beobachtung'){
    if(!await page.locator('#tvDevelopment [data-part=need]').evaluate(d=>d.open))await page.locator('#tvDevelopment [data-part=need]>summary').click()
   }
   if(tab==='entwicklung'){
    // Die Teile klappen einzeln auf und bleiben beim Neuzeichnen, wie sie sind.
    for(const part of await page.locator('#tvDevelopment .tvPart').all()){if(!await part.evaluate(d=>d.open))await part.locator('summary').first().click();if(!await part.evaluate(d=>d.open))throw Error('Teil klappt nicht auf')}
    await page.evaluate(()=>tvDevelopment());if(await page.locator('#tvDevelopment .tvPart:not([open])').count())throw Error('Teil klappt von selbst zu')
    await page.keyboard.press('Escape');if(await page.locator('#tvDevelopment').isVisible())throw Error('Entwicklung neben den Reihen sichtbar')
    await page.locator('#growWeek').click()
   }
   await page.locator(ready).waitFor()
   await page.mouse.move(0,0)
   await page.evaluate(async()=>{
    window.scrollTo(0,0)
    await document.fonts.ready
    await Promise.all([...document.images].filter(el=>el.offsetWidth).map(el=>el.decode().catch(()=>{})))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   })
   await page.evaluate(t=>{window.__TAB=t},tab)
   const issues=await page.evaluate(()=>{
    const problems=[]
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('Seite breiter als Bildschirm')
    const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'
    if(view==='study'&&(![$('prepa'),$('prepb')].some(visible)||!visible($('board'))||$('spKreise').getBoundingClientRect().bottom>(innerWidth===390?$('sw').getBoundingClientRect().top:innerHeight)))problems.push('Lernprobe oder Aktionen verdeckt')
    if(view==='study'){const lb=$('olabel').textContent,tx=$('otext').textContent,want={pruefungshilfe:()=>STUDY.help&&$('otitle').textContent===T('exam.practice')&&tx.includes(T('exam.again')),lernfehler:()=>STUDY.help&&!STUDY.done&&tx===T('why.reply',{t:'a6'}),lernfrage:()=>!STUDY.done&&tx===T('err.free',{t:'a6'})&&!tx.includes(T('why.pawn',{t:'a6'})),lernantwort:()=>STUDY.help&&!STUDY.done&&tx===T('err.free',{t:'a6'}),offen:()=>!STUDY.done&&lb===T('open.ask')&&tx===''&&!hintSq&&STUDY.goal==='open',offenzug:()=>STUDY.follow&&STUDY.g.in_checkmate(),tausch:()=>!STUDY.done&&tx.startsWith(T('why.trade',{d:'b7'}))&&lb===T('learn.ask.trade')&&$('prepa').textContent===trRaw('Tipp')&&$('prepb').classList.contains('hide'),tabu:()=>STUDY.follow&&STUDY.g.in_checkmate()&&tx==='a8 → a6 · d1 → d8'&&flip,fehlerfolge:()=>STUDY.follow&&tx==='a1 → a6 · b7 → a6'&&$('prepb').textContent===T('err.back'),vergleich:()=>STUDY.id==='openB'&&lb===T('learn.win2')&&tx.includes(T('exam.rule'))&&flip,lernfolge:()=>STUDY.done&&lb===T('learn.clean'),lerntipp:()=>!STUDY.done&&tx===T('learn.tip.cover.k',{sq:'f6'})&&STUDY.g.fen().startsWith('7k/8/5KQ1'),lernloesung:()=>STUDY.shown&&lb===T('learn.shown'),lernabschluss:()=>STUDY.done&&tx.startsWith(T('learn.sol.mate.k.b',{to:'g7'}))&&!!document.querySelector('#otext .studyOffer')&&lb===trRaw('Gelöst – mit Hilfe.')}[window.__TAB]
     if(want&&!want())problems.push('Lernprobe-Zustand falsch: '+lb+' / '+tx)}
    if(mode==='tactic'&&TC.state==='try'&&visible(document.querySelector('#prepa'))){
     const bar=document.querySelector('#sw').getBoundingClientRect()
     const row=document.querySelector('#spKreise').getBoundingClientRect()
     const actions=[...document.querySelectorAll('#preprow button')].filter(visible)
     if(actions.map(b=>b.id).join()!=='prepa,prepb'||['tacChat','prepshare'].some(id=>!kmListe($('spKreise')).includes($(id)))||new Set(actions.map(b=>b.offsetTop)).size!==1||actions.some(b=>!b.querySelector('svg')))problems.push('Taktik-Werkzeugleiste')
     if(innerWidth===390&&row.bottom>bar.top)problems.push('Taktikhilfe durch Navigation verdeckt')
     if(document.querySelector('#otext .comore'))problems.push('Kurzer Hinweis mit Klappknopf')
     if(document.querySelector('#tacrate').textContent.includes('{n}'))problems.push('Taktikwertung ohne Zahl')
    }
    const size=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tap'))
    if(document.querySelector('#zmenub,#bellSettings,#jrPrefs'))problems.push('Doppelte Nextcloud-Einstellungen')
    const actions=[...document.querySelectorAll('#playrow button')].filter(visible)
    if(new Set(actions.map(b=>Math.round(b.getBoundingClientRect().top))).size>1)problems.push('Mehrzeilige Partieaktionen')
    for(const b of actions)if(!b.querySelector('svg.ic')||!b.title||!b.getAttribute('aria-label'))problems.push('Fehlendes Symbol oder Name '+b.id)
    if(window.__TAB==='spielpartie'){
     if(actions.map(b=>b.id).join()!=='cohint,undo'||['botShare','botNotes','pdraw','presign'].some(id=>!kmListe($('spKreise')).includes($(id))))problems.push('Werkzeugleiste der Botpartie')
     if(actions.some(b=>!b.dataset.kurz))problems.push('Fehlende Beschriftung der Botaktion')
    }
    if(window.__TAB==='freundchat'){
     const tools=[...document.querySelectorAll('#preprow>button')].filter(visible)
     if(tools.map(b=>b.id).join()!=='mtchatt'||['prepa','prepb','mtNotes'].some(id=>!kmListe($('spKreise')).includes($(id)))||new Set(tools.map(b=>b.offsetTop)).size!==1)problems.push('Werkzeugleiste der Freundespartie')
     if(!visible(document.querySelector('#mtRef')))problems.push('Zugbezug fehlt')
     const talk=document.querySelector('a.mtchatx');if(talk){const r=talk.getBoundingClientRect();if(talk.textContent.trim()||!talk.querySelector('.ic')||!talk.ariaLabel||!talk.title||r.width<43.5||r.height<43.5)problems.push('Weg zu Talk ist kein benanntes Zeichen')}
     const li=[...document.querySelectorAll('#mtmsgs>li:not(.mtnone)')],lage=e=>{const a=e.querySelector('.tchAv').getBoundingClientRect(),t=e.querySelector('.cotx,.obtx').getBoundingClientRect();return a.width<30?'':a.right<=t.left?'links':a.left>=t.right?'rechts':''}
     if(!li.length||li.some(e=>lage(e)!==(e.classList.contains('me')?'rechts':'links'))||document.querySelector('#mtchatf').getBoundingClientRect().top<document.querySelector('#mtmsgs').getBoundingClientRect().bottom)problems.push('Chat mit Freunden: Gegner links, du rechts, Eingabe darunter')
     {const plus=document.querySelector('#krSpiele [data-kr=neu]'),box=$('so-friends');if(!plus?.title||visible(box))problems.push('„Neue Partie“ gehört hinter das Pluszeichen');plus?.click();if(!visible(box)||!visible($('mtq'))||visible(document.querySelector('#mtmsgs')))problems.push('Pluszeichen öffnet „Neue Partie“ nicht');document.querySelector('#krSuche .krZu').click();if(visible(box)||visible($('krSuche')))problems.push('✕ schließt die Suche nicht');document.querySelector('#mtchatt').click()}
     const chat=document.querySelector('#mtchat');document.querySelector('#mtchatzu').click();if(!chat.classList.contains('mtClosed')||visible(document.querySelector('#mtmsgs')))problems.push('✕ schließt den Chat nicht');document.querySelector('#mtchatt').click();if(chat.classList.contains('mtClosed'))problems.push('Chat öffnet nicht wieder');window.scrollTo(0,0)
    }
    const controls='.mtBar>button,#tvDevelopment .tvPart>summary,#playrow button,#spback,#spsetx,.spbtns .btn,.sprow,.prActs .btn,.splist .seg button,#sw button,.comore,#hjAtlas .stop,.ztopb,.tdCard,#tdgo,#trainingBack,#lpProbe,#bellPractice,.jrTabs button,#mgIntro .btn,#tvgames,#pvacc .btn,#pvback,#glrows .btn,#mgOpponent .chip,#hjAtlas .pan,#hjAtlas .zoom button,.oswap,.btn.sm,.tgb button'
    for(const el of document.querySelectorAll(controls)){
     if(!visible(el))continue
     const {width:w,height:h}=el.getBoundingClientRect()
     if(w<size-0.1||h<size-0.1)problems.push([el.id||el.className,el.textContent.slice(0,24),w,h])
    }
    // Jeder Chat und jede Sprechblase am Brett hat oben rechts ein ✕, groß genug und mit Namen.
    // Höchstens drei Zeilen Rede je Blase, der Rest hinter dem Aufklappzeichen
    coClamp();for(const b of [...document.querySelectorAll('.cotx,.obtx')].filter(e=>visible(e)&&!e.closest('#mtmsgs')&&(!e.querySelector('.cotx,.obtx')||e.closest('.an'))&&!e.parentElement.matches('#zcob:not(.an),#ocob:not(.an)'))){
     const n=blTeile(b).filter(visible).reduce((a,p)=>{const s=getComputedStyle(p);return a+Math.round(p.getBoundingClientRect().height/(parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.4))},0),k=b.querySelector('.comore'),r=k?.getBoundingClientRect()
     if(n>3||(k&&(r.width<43.5||r.height<43.5||!k.title||r.right>b.getBoundingClientRect().right+1))||(!k&&b.querySelector('.blWeg')))problems.push('Sprechblase zeigt '+n+' Zeilen: '+b.textContent.slice(0,40))}
    for(const [flaeche,kreuz] of [['#otext .cobub>.cotx','.sayx'],['#otext .obub>.obtx:has(p)','.sayx'],['#cobub:not(.hide)>.cotx','.sayx'],['#zcob.an>.cotx','.sayx'],['#ocob.an>.cotx','.sayx'],['#mtchat:not(.mtClosed)','#mtchatzu'],['#zsheet','.zclose'],['#bdTool .bdIn','[data-x]']])for(const c of [...document.querySelectorAll(flaeche)].filter(visible)){
     const x=c.querySelector(kreuz),r=x?.getBoundingClientRect(),R=c.getBoundingClientRect();if(!x||!visible(x)||!x.ariaLabel)problems.push('Chat ohne ✕: '+flaeche);else if(R.right-r.right>20||r.top-R.top>28||r.width<43.5||r.height<43.5)problems.push('✕ nicht oben rechts oder zu klein: '+flaeche+' '+[R.right-r.right,r.top-R.top,r.width,r.height].map(Math.round))}
    // Jedes Brett sieht gleich aus: Brett, Zugleiste mit fünf Tasten und Regler, darunter eine Reihe Kreise. Höchstens ein goldener Knopf.
    for(const [brett,nav,reihe] of [['.bwrap .bbox','#nav','#spKreise'],['#zen .zbbox','#znav','#zkreise']]){
     const b=document.querySelector(brett),n=document.querySelector(nav),k=document.querySelector(reihe);if(!b||!visible(b)||document.body.classList.contains('spsel')||document.body.classList.contains('gameEnd'))continue
     if(!visible(n)||[...n.querySelectorAll('.zarr')].filter(visible).length<4||innerWidth>=700&&!visible(n.querySelector('.ztrack'))||!n.querySelector('.zcur')||nav==='#nav'&&!visible(document.querySelector('#bflip'))){problems.push('Zugleiste fehlt oder ist unvollständig: '+nav);continue}
     const knoepfe=[...k.querySelectorAll('button')].filter(visible),B=b.getBoundingClientRect(),N=n.getBoundingClientRect()
     if(N.top<B.bottom-1)problems.push('Zugleiste nicht unter dem Brett')
     if(knoepfe.length&&innerWidth<700&&(k.getBoundingClientRect().top<N.bottom-1||k.getBoundingClientRect().top-N.bottom>16))problems.push('Kreise nicht direkt unter der Zugleiste')
     for(const e of knoepfe){const r=e.getBoundingClientRect(),name=e.id||e.className;if(e.classList.contains('krText')){if(!e.textContent.trim()||r.height<43.5)problems.push('Knopf ohne Text: '+name)}else if(e.matches('.krSeg')){if(!e.textContent.trim()||r.height<43.5)problems.push('Umschalter zu klein')}else if(e.matches('#ztools>.pri')){if(r.height<43.5)problems.push('Goldener Knopf zu flach')}else if(Math.abs(r.width-44)>1||Math.abs(r.height-44)>1||!e.ariaLabel||!e.querySelector('.ic,.krBild,[aria-hidden]'))problems.push('Kein Kreis: '+name+' '+Math.round(r.width)+'×'+Math.round(r.height)+' '+(e.ariaLabel||'ohne Namen'))}
     if(knoepfe.filter(e=>e.matches('.pri')).length>1)problems.push('Mehr als ein goldener Knopf in den Kreisen')
     // Höchstens drei Knöpfe, dazu der goldene. Der Umschalter zählt als einer. „Mehr“ steht immer ganz rechts und zeigt den Rest.
     {const einzeln=knoepfe.filter(e=>!e.matches('.pri,[data-kr=erklaert]')),m=k.querySelector('[data-krmehr]'),im=kmListe(k);if(einzeln.length>3)problems.push('Mehr als drei Knöpfe unter dem Brett: '+einzeln.map(e=>e.id||e.className))
      if(!!visible(m)!==im.length>0)problems.push('„Mehr“ passt nicht zum Inhalt')
      if(visible(m)){if(knoepfe.some(e=>e!==m&&e.getBoundingClientRect().right>m.getBoundingClientRect().left+1))problems.push('„Mehr“ steht nicht rechts');m.click();const z=[...document.querySelectorAll('#krMenue [data-km]')],M=document.querySelector('#krMenue').getBoundingClientRect()
       if(z.length!==im.length||z.some(e=>!(e.ariaLabel||e.innerText).trim()||e.getBoundingClientRect().height<43.5)||M.left<0||M.right>innerWidth||M.top<0||M.bottom>innerHeight)problems.push('Menü „Mehr“ unvollständig oder außerhalb: '+z.length+' von '+im.length);m.click();if(KM.row)problems.push('„Mehr“ schließt nicht')}}
     if([...document.querySelectorAll('#preprow,#playrow,#drillrow')].some(e=>visible(e)&&!e.closest('#spKreise')))problems.push('Eigene Leiste neben den Kreisen')
    }
    if(document.querySelector('#spielbox [data-t=mini],#spielbox [data-mg],#so-mini'))problems.push('Minispiele unter Spielen')
    if(document.querySelector('#zimp'))problems.push('Import im Zahnrad')
    {const rgb=c=>{const m=c.match(/[\d.]+/g)||[0,0,0,0];return m.map(Number)},lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)},
      bgOf=el=>{for(let e=el;e;e=e.parentElement){const c=rgb(getComputedStyle(e).backgroundColor);if(c.length<4||c[3]>0.9)return c}return rgb(getComputedStyle(document.body).backgroundColor)}
     for(const el of document.querySelectorAll('.obst.me')){if(!visible(el))continue;const a=lum(rgb(getComputedStyle(el).color)),b=lum(bgOf(el)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(r<4.5)problems.push('Zughinweis zu kontrastarm '+r.toFixed(2))}}
    for(const role of document.querySelectorAll('.trScene .trRole')){if(!visible(role))continue
     const rgb=c=>(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number),lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)}
     const m=role.closest('.trMentor'),bg=getComputedStyle(m,'::before'),br=m.getBoundingClientRect(),rr=role.getBoundingClientRect()
     const col=(bg.backgroundImage.match(/rgba?\([^)]*\)/)||['rgb(255,255,255)'])[0],a=lum(rgb(getComputedStyle(role).color)),b=lum(rgb(col)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
     if(r<4.5)problems.push('Mentor-Rolle zu kontrastarm '+r.toFixed(2))
     if(bg.content==='none'||rr.top<br.top+parseFloat(bg.top))problems.push('Mentor-Rolle nicht auf dem dunklen Verlauf')}
    {const solved=(typeof P!=='undefined'&&P&&P.state==='solved')||(typeof TC!=='undefined'&&TC&&TC.state==='solved')
     if(solved)for(const f of document.querySelectorAll('.cofly .cofav,.cofly .cofbub')){if(!visible(f))continue;const r=f.getBoundingClientRect();for(const bd of document.querySelectorAll('#board,#zboard')){if(!visible(bd))continue;const q=bd.getBoundingClientRect();if(r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top)problems.push('Trainerbild verdeckt die gelöste Stellung')}}}
    for(const bub of document.querySelectorAll('.cofbub')){if(!visible(bub))continue;const r=bub.getBoundingClientRect();for(const bd of document.querySelectorAll('#board,#zboard')){if(!visible(bd))continue;const q=bd.getBoundingClientRect();if(r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top&&/Gelöst|Auf Anhieb|Stark|Gefunden/.test(bub.textContent))problems.push('Lob verdeckt die Lösung')}}
    for(const id of ['zcob','ocob']){const b=document.getElementById(id);if(!b||!visible(b)||!b.classList.contains('an'))continue
     const av=b.querySelector('.krBild');if(!visible(av)||av.getBoundingClientRect().width<30||!getComputedStyle(av).backgroundSize.split(',').every(x=>x.trim()==='cover')||!b.querySelector('.cotx>b').textContent.trim())problems.push('Trainer ohne Gesicht oder Namen: '+id)}
    {const gr=[...document.querySelectorAll('.cotx>b,.obtx>b')].filter(visible).map(e=>getComputedStyle(e).fontSize),xs=getComputedStyle(document.documentElement).getPropertyValue('--fs-xs').trim(),t=document.createElement('i');t.style.fontSize=xs;document.body.append(t);const soll=getComputedStyle(t).fontSize;t.remove();if(gr.some(g=>g!==soll))problems.push('Name in der Sprechblase nicht überall gleich groß: '+gr)}
    if((mode==='study'&&$('otext').textContent.trim()&&!document.querySelector('#ocob.an'))||(Z.open&&['analysis','puzzle'].includes(Z.mode)&&visible(document.querySelector('#zen .zcard'))&&!document.querySelector('#zcob.an')))problems.push('Trainer spricht nicht in seiner Sprechblase')
    const zenOn=document.body.classList.contains('zen1')||document.body.classList.contains('zen2'),zv=document.querySelector('#zen .zbbox')
    if(innerWidth>=700&&zv&&visible(zv)){if(!zenOn)problems.push('Analyse ab 700 px ohne Brettlayout')
     const bx=document.querySelector('#zen .zbbox').getBoundingClientRect(),k=bx.width
     if(k<383||k>641)problems.push('Analysebrett außerhalb 384–640: '+Math.round(k))
     if(window.scrollY===0){if(bx.bottom>innerHeight+1)problems.push('Analysebrett nicht vollständig im ersten Ausschnitt')
      const card=document.querySelector('.zcard');if(card&&visible(card)&&card.getBoundingClientRect().top>innerHeight)problems.push('Aufgabe der Analyse nicht im ersten Ausschnitt')
      const bt=[...document.querySelectorAll('.zbtns button')].filter(visible);if(bt.length&&Math.min(...bt.map(b=>b.getBoundingClientRect().bottom))>innerHeight+1)problems.push('Aktionen der Analyse nicht im ersten Ausschnitt')}
     if(document.body.classList.contains('zen2')){const c=document.querySelector('#zen .zcard');if(!c||c.getBoundingClientRect().left<bx.right)problems.push('Erklärung der Analyse nicht rechts')}
     if([...document.querySelectorAll('.board')].filter(b=>visible(b)&&b.closest('#zen,.bwrap')).length>1)problems.push('Zwei Bretter sichtbar')
    }else if(innerWidth<700&&(document.body.classList.contains('zen1')||document.body.classList.contains('zen2')))problems.push('Analyse-Layout unter 700 px')
    {const zh=document.querySelector('#ocard .zhead'),bb=document.querySelector('.bwrap .bbox'),tr=document.querySelector('#tacrate'),pr=document.querySelector('#preprow')
     if(document.body.classList.contains('brett1')&&zh&&visible(zh)&&bb&&zh.getBoundingClientRect().bottom>bb.getBoundingClientRect().top+1)problems.push('Zugrecht nicht über dem Brett')
     if(tr&&visible(tr)&&pr&&visible(pr)&&(document.body.classList.contains('brett1')||document.body.classList.contains('brett2'))&&tr.getBoundingClientRect().top<pr.getBoundingClientRect().bottom-1)problems.push('Wertung vor den Aktionen')
     if(innerWidth<700&&tr&&!tr.closest('#ocard'))problems.push('Wertung unter 700 px verschoben')}
    {const tx=document.querySelector('#ocard .ztext'),bb=document.querySelector('.bwrap .bbox');if(document.body.classList.contains('brett1')&&tx&&visible(tx)&&tx.textContent.trim()&&bb&&tx.getBoundingClientRect().top<bb.getBoundingClientRect().bottom-1)problems.push('Erklärung über dem Brett')}
    {const rgb=c=>(c.match(/[\d.]+/g)||[0,0,0,0]).map(Number),lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)}
     const bgOf=el=>{for(let e=el;e;e=e.parentElement){const c=rgb(getComputedStyle(e).backgroundColor);if(c.length<4||c[3]>0.9)return c}return rgb(getComputedStyle(document.body).backgroundColor)}
     for(const b of document.querySelectorAll('.seg button')){if(!visible(b)||b.disabled||b.closest('#sw'))continue;const a=lum(rgb(getComputedStyle(b).color)),c=lum(bgOf(b)),r=(Math.max(a,c)+.05)/(Math.min(a,c)+.05);if(r<4.5){problems.push('Segment zu kontrastarm '+r.toFixed(2)+': '+b.textContent.trim());break}}
     const cur=document.querySelectorAll('#sw [aria-current="page"]');if(cur.length!==1||!cur[0].classList.contains('on'))problems.push('Hauptbereich ohne eindeutiges aria-current')}
    if(document.body.classList.contains('brett1')||document.body.classList.contains('brett2')){
     const bx=document.querySelector('.bwrap .bbox').getBoundingClientRect(),k=bx.width
     if(k<383||k>641)problems.push('Brettkante außerhalb 384–640: '+Math.round(k))
     if(innerWidth<700)problems.push('Brett-Layout unter 700 px aktiv')
     if(document.body.classList.contains('brett2')){const pr=document.querySelector('#preprow');if(pr&&visible(pr)&&pr.getBoundingClientRect().bottom>innerHeight+1)problems.push('Aktionen rechts nicht im ersten Ausschnitt')
      if(document.querySelector('#bside .ocard')===null)problems.push('Aufgabe nicht im Seitenbereich')}
     if(bx.bottom>innerHeight+1&&window.scrollY===0)problems.push('Brett nicht vollständig im ersten Ausschnitt')
    }else if(innerWidth<700&&document.querySelector('#bside'))problems.push('Seitenbereich unter 700 px')
    if(visible(document.querySelector('#glempty'))&&!visible(document.querySelector('#pvlead')))problems.push('Leere Partienliste ohne Einstieg')
    if(document.body.classList.contains('spsel')){
     if(visible(document.querySelector('#board'))||visible(document.querySelector('#playrow'))||visible(document.querySelector('#spcrumb')))problems.push('Brett in der Spielauswahl')
     if(!document.querySelector('#sw [data-v="spielen"].on'))problems.push('Spielauswahl außerhalb von Spielen')
     const host=visible(document.querySelector('#spsetup'))?document.querySelector('#spsetup'):document.querySelector('#scur')
     // „Alle Bots“ ist nur eine Liste, der Start steht auf der Karte des Gegners.
     if([...host.querySelectorAll('.btn.pri')].filter(visible).length!==(host.id==='spsetup'?0:1))problems.push('Spielauswahl mit falscher Zahl an Hauptaktionen')
     for(const el of document.querySelectorAll('#spielbox .sprow,#scur .ocur'))if(visible(el)&&el.scrollWidth>el.clientWidth+1)problems.push('Spielzeile überläuft')
     const pri=[...host.querySelectorAll('.btn.pri')].find(visible)
     if(pri&&innerWidth<=400&&!visible(document.querySelector('#spsetup'))&&pri.getBoundingClientRect().bottom>innerHeight)problems.push('Hauptaktion nicht ohne Scrollen erreichbar')
    }
    if(visible(document.querySelector('#spcrumb'))&&!visible(document.querySelector('#board')))problems.push('Rückweg ohne Brett')
    if(visible(document.querySelector('#tview'))&&[...document.querySelectorAll('#tview .prRows>.tdGroup')].map(e=>e.id).join()!=='meOver,meWay,meGames')problems.push('Profil ohne Können, Weg und Partien')
    const pv=document.querySelector('#pview')
    if(visible(pv)){
     if(!document.querySelector('#sw [data-v="trainer"].on'))problems.push('Meine Partien außerhalb des Profils')
     if(pv.querySelectorAll('#pvacc .btn.pri').length!==1)problems.push('Spielkonten ohne genau eine Hauptaktion')
     if(!pv.querySelector('#gld')||document.querySelector('#gmain #gld'))problems.push('Partienliste nicht in Meine Partien')
     if(visible(document.querySelector('#prMine')))problems.push('Überblick neben Partien sichtbar')
     for(const el of pv.querySelectorAll('#glrows .trow'))if(el.scrollWidth>el.clientWidth+1)problems.push('Partiezeile überläuft')
    }
    const journey=document.querySelector('#hview')
    if(visible(journey)){
     if(journey.querySelector('.mgreise,.mgtoggle,.mgcard'))problems.push('Alte Minispiel-Leiste')
     if(journey.querySelector('#hjAtlas')){
      const ids=g=>[...journey.querySelectorAll('#'+g+' [data-td]')].map(b=>b.dataset.td)
      if([...journey.querySelectorAll('.tdGroup')].map(g=>g.id).join()!=='jrChapters,jrSpecial,jrSide')problems.push('Reihen der Reise fehlen, sind doppelt oder falsch sortiert')
      if(ids('jrSpecial').filter(x=>x==='ep-episode').length!==1||ids('jrSide').some(x=>!x.startsWith('mini-'))||ids('jrChapters').at(-1)!=='diary')problems.push('Sonderaufgaben falsch einsortiert')
      const minis=ids('jrSide').filter(x=>x.startsWith('mini-')).map(x=>x.slice(5))
      if(minis.join()!=='bauern,kuchen,baeren,koenig,lauf,kaefig,mauer,suche,wuerfel,meins,turm,herde,schafe,platz,reise,huegel,dame,zwei,jagd,tausch,frieden,wache,ueberleben,vorteil')problems.push('Minispiele fehlen oder falsche Kapitelfolge: '+minis.join())
      if(!journey.querySelector('[data-td=mini-bauern] small')?.textContent.startsWith('2 von 3'))problems.push('Sterne falsch')
      const order=['ep','ev','soon','calendar'],kinds=ids('jrSpecial').map(x=>order.indexOf(x.split('-')[0]))
      if(kinds.at(-1)!==3||kinds.some((k,i)=>k<0||k<kinds[i-1]))problems.push('Falsche Reihenfolge der Arten')
      for(const c of journey.querySelectorAll('.tdCard')){
       if(!c.querySelector('.tdtx b')?.textContent.trim()||!c.querySelector('.tdArt'))problems.push('Karte ohne Bild oder Titel: '+c.dataset.td)
       if(c.scrollWidth>c.clientWidth+1)problems.push('Karte überläuft: '+c.dataset.td)
       if(c.dataset.td.startsWith('soon-')!==c.disabled&&!c.dataset.td.startsWith('ch-'))problems.push('Sperre falsch: '+c.dataset.td)
      }
     }
     const intro=journey.querySelector('#mgIntro')
     if(intro){
      if(intro.querySelector('.pri'))problems.push('Erststart mit hervorgehobener Aktion')
      if(intro.querySelectorAll('.nbGo .btn').length!==1||intro.querySelectorAll('.hjp').length<2)problems.push('Erststart unvollständig')
      if(journey.querySelector('.tdGroup'))problems.push('Reihe im Erststart')
     }
    }
    if(document.querySelector('#sw [data-v=held].on')&&visible(document.querySelector('#board'))&&visible(document.querySelector('#spielbox')))problems.push('Minispiel außerhalb der Reise')
    const chart=document.querySelector('.trainingScroll')
    if(chart&&visible(chart)){
     if(visible(document.querySelector('#board')))problems.push('Brett vor der Übung sichtbar')
     if(!document.querySelector('#sw [data-v="'+(chart.closest('#prCard')?'trainer':'train')+'"].on'))problems.push('Falscher aktiver Reiter')
     if(document.querySelector('.trainingFire strong').textContent!=='8')problems.push('Serie muss acht Tage anzeigen')
     const cells=chart.querySelectorAll('[data-heat]')
     const last=chart.querySelector('[aria-current="date"]')
     if(cells.length!==365||!last||last.getBoundingClientRect().right>chart.getBoundingClientRect().right+1)
      problems.push('Jahreskalender unvollständig oder heutiger Tag nicht sichtbar')
     if(getComputedStyle(cells[1]).backgroundColor===getComputedStyle(last).backgroundColor&&cells[1].dataset.heat!==last.dataset.heat)
      problems.push('Aktivitätsstufen ohne Farbunterschied')
    }
    if(document.querySelector('#tvtiles,#tvm-goal,#tvm-mis,#tvm-day,#tvm-in'))problems.push('Tagesaufgaben gehören auf Heute, nicht ins Profil')
    const focusActions=selector=>[...document.querySelectorAll(selector)].filter(visible)
    // Erlaubt ist nur der Weg zu dem, was im Training schon vorgesehen ist.
    if(focusActions('#tvDevelopment .btn:not(#devPlan)').length)problems.push('Übung im Profil')
    if(focusActions('#today .btn.pri').length>1)problems.push('Zwei Trainingsstarts')
    if(focusActions('#scur .spInvitation,#scur .spAim').length>1)problems.push('Mehrere Ansprachen vor dem Spiel')
    if(focusActions('#hjngpb.pri,#hjAtlas .stop.hero').length>1)problems.push('Zwei Hauptaktionen auf der Karte')
    // Oben auf „Trainieren“ steht nur, was Vorrang hat. Dann vollständig im ersten Bildschirm und mit Trainerbild.
    const start=document.querySelector('.trStart .btn.pri')
    if(start&&visible(start)){
     const portrait=document.querySelector('.trStart .trFace')
     if(!visible(portrait)||getComputedStyle(portrait).backgroundImage==='none')problems.push('Trainerporträt fehlt')
     const nav=document.querySelector('#sw').getBoundingClientRect()
     const r=start.getBoundingClientRect()
     if(r.top<0||r.bottom>(nav.top>innerHeight/2?nav.top:innerHeight))problems.push('Trainingsstart außerhalb des ersten Bildschirms')
    }
    for(const text of document.querySelectorAll('#tview .tvmtx small,#tview .tvmtx b')){
     if(visible(text)&&text.scrollWidth>text.clientWidth+1)problems.push('Profiltext abgeschnitten')
    }
    if(document.querySelector('.fxsc,.fxsh'))problems.push('Die Begrüßung verdeckt das Brett')
    const groups=new Map()
    for(const el of document.querySelectorAll('button.pri')){
     if(!visible(el))continue
     const group=el.parentElement
     if(groups.has(group))problems.push('Mehrere Hauptaktionen in '+(group.id||group.className))
     groups.set(group,el)
     if(el.classList.contains('tl'))problems.push('Listenaktion hervorgehoben')
    }
    const probeToken=(prop,value)=>{
     const probe=document.createElement('span')
     probe.style[prop]=value
     document.body.append(probe)
     const actual=getComputedStyle(probe)[prop]
     probe.remove()
     return actual
    }
    const gold=probeToken('backgroundColor','var(--action)')
    const ink=probeToken('color','var(--action-ink)')
    // „Heute“ kommt ohne Knöpfe aus (Entscheidung vom 26.12.2026)
    if([...document.querySelectorAll('#today .tdHome .btn')].some(visible))problems.push('Knopf auf „Heute“')
    for(const action of document.querySelectorAll('.trStart .btn.pri,#scur .btn.pri,#pvacc .btn.pri')){
     if(visible(action)&&(getComputedStyle(action).backgroundColor!==gold||getComputedStyle(action).color!==ink))problems.push('Falsche Aktionsfarbe '+action.outerHTML.slice(0,65))
    }
    for(const title of document.querySelectorAll('#tvDevTitle,.tdhero .tdhi,.sphead h2,#pview h2')){
     if(visible(title)&&getComputedStyle(title).fontFamily!==probeToken('fontFamily','var(--font-story)'))problems.push('Abweichende Titelschrift')
    }
    const dev=document.querySelector('#tvDevelopment')
    if(document.querySelector('.prGrow')&&visible(document.querySelector('.prGrow'))&&document.querySelectorAll('#growWeek .trWeek>span').length!==7)problems.push('Trainingswoche unvollständig')
    if(visible(document.querySelector('#tvStats'))&&document.querySelectorAll('#prCard .trainingHero').length!==1)problems.push('Der Kalender steht nicht genau einmal im Verlauf')
    if(visible(pv)&&visible(dev))problems.push('Entwicklung neben Partienliste sichtbar')
    const pan=document.querySelector('#hjAtlas .pan.down'),zoom=document.querySelector('#hjAtlas .zoom')
    if(pan&&zoom&&visible(pan)&&visible(zoom)){
     {
      const edge=document.querySelector('#hjAtlas .mapScroll').getBoundingClientRect().bottom
      const buttons=[...document.querySelectorAll('#hjAtlas .mapTools button')]
      if(buttons.length!==8||buttons.some(el=>el.getBoundingClientRect().top<edge))problems.push('Steuerung verdeckt die Reisekarte')
     }
     const a=pan.getBoundingClientRect(),b=zoom.getBoundingClientRect()
     if(a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom)problems.push('Kartensteuerung überlappt')
    }
    return problems
   })
   if(tab==='entwicklung'){
    const values=await page.locator('#tvStats [data-tvc] .tvValues').allTextContents()
    const rows=await page.locator('#tvStats [data-tvc]').evaluateAll(cards=>new Set(cards.map(el=>Math.round(el.getBoundingClientRect().top))).size)
    if(width<600){
     if(await page.locator('#prMine [data-prcard=tac] .tdBig b').textContent()!=='1030')issues.push('Letzte Taktikwertung fehlt')
     for(const key of ['acc','tac','elo']){
      await page.locator('[data-series="'+key+'"]').click()
      const current=page.locator('#tvStats [data-tvc]:visible')
      if(await current.count()!==1||await current.getAttribute('data-curve')!==key||await page.locator('[data-series][aria-pressed=true]').count()!==1)issues.push('Kurvenwechsel '+key)
     }
     await page.locator('#prCard .trChosen').waitFor()
     if(await page.locator('#prCard [data-day]').count()!==365)issues.push('Mobiler Jahreskalender')
     await page.locator('#prCard [data-dd="-1"]').click()
     if(await page.locator('#prCard .trChosen[aria-current]').count())issues.push('Kalender bleibt auf heute')
     await page.evaluate(()=>scrollTo(0,0))
    }else if(rows!==1||await page.locator('#tvStats [data-tvc]:visible').count()!==3)issues.push('Entwicklung nicht nebeneinander: '+rows)
    if(values.length!==3||values.join('|')!=='800 → 834|69 % → 78 %|1010 → 1030')issues.push('Entwicklung unvollständig oder falscher Vergleich: '+values.join(', '))
    await page.keyboard.press('Escape')
    if(await page.locator('#tvHistory').isVisible()||!await page.locator('#prMine').isVisible())issues.push('Zurück führt nicht zum Überblick')
    // Das Profil ist länger als der Bildschirm. Die Kopfzeile wie in allen Ansichten von oben messen.
    await page.evaluate(()=>scrollTo(0,0))
    const head=await page.evaluate(()=>{const b=document.querySelector('#tvgrid .prElo b');return b?b.textContent.trim():''})
    if(head!=='834')issues.push('Profilwert weicht vom letzten Verlaufswert ab: '+head)
    const parts=await page.locator('#tvDevelopment .tvPart').evaluateAll(e=>e.map(x=>x.dataset.part).join())
    if(!/^(skills,)?(gains,)?need$/.test(parts))issues.push('Reihenfolge im Profil: '+parts)
   }
   if(tab==='spimport'){const r=await page.evaluate(()=>{const rows=[...document.querySelectorAll('#spsetup .tbox > *')].map(e=>e.dataset.spbuild||e.dataset.spbot||e.dataset.spc)
     if(rows.slice(0,2).join()!=='import,create')return'Aktionen oben';if(!['9002','9003','9004'].every(id=>rows.indexOf(id)>=2&&rows.indexOf(id)<5))return'Aufträge direkt unter den Aktionen'
     if(document.querySelectorAll('[data-spc="b9001"]').length!==1)return'fertiger Gegner genau einmal';const b=document.querySelector('[data-spretry]').getBoundingClientRect();if(b.height<40||b.right>innerWidth+1)return'Wiederholen-Schaltfläche'
     if(document.querySelectorAll('#spsetup .btn.pri').length)return'Hauptaktion in der Liste';return''});if(r)issues.push('Spezial: '+r)}
   if(tab==='spleer'){const r=await page.evaluate(()=>document.querySelector('#spsetup .btn.pri')?'Start ohne Gegner':document.querySelector('[data-spbuild=import] small').textContent!==T('sp.engOff')?'Engine-Hinweis fehlt':'');if(r)issues.push('Spezial leer: '+r)}
   if(tab==='kette'){const r=await page.evaluate(()=>{const parts=[...document.querySelectorAll('#tvDevelopment .tvPart')].map(x=>x.dataset.part).join()
     if(!/gains,need$/.test(parts))return'Reihenfolge: '+parts
     return''});if(r)issues.push('Profil: '+r)}
   if(tab==='profleer'){const r=await page.evaluate(()=>{const n=document.querySelectorAll('#tvDevelopment .btn').length;const r=n?'Aufforderung im Profil: '+n:''
     const p=window.__pk;HJ.s.chain=p.chain;HJ.s.study=p.study;TV.data=p.data;return r});if(r)issues.push('Profil leer: '+r)}
   if(tab==='kette'){const r=await page.evaluate(()=>{const c=document.querySelector('.tvChain');if(c.dataset.next!=='rep')return'nächster Schritt falsch';if(c.querySelectorAll('li').length!==4)return'vier Schritte erwartet'
     const steps=c.querySelectorAll('.tvChainSteps li')
     if(innerWidth<=600&&(steps[0].offsetTop!==steps[1].offsetTop||steps[2].offsetTop<=steps[0].offsetTop))return'Fortschritt braucht zwei Spalten'
     return document.querySelector('#tvDevelopment .tvChain button')?'Übung im Profil':''});if(r)issues.push('Kette: '+r)}
   if(tab==='kapitel'){const r=await page.evaluate(()=>{const t=document.querySelector('#hview');const solo=t.querySelector('[data-skill=solo]'),help=t.querySelector('[data-skill=practised]')
     if(!solo||!solo.textContent.includes(T('recap.hangingPiece'))||!solo.textContent.includes(T('recap.defensiveMove')))return'selbst gelöst fehlt';if(!help||!help.textContent.includes('Ben'))return'geübt fehlt'
     if([...t.querySelectorAll('#jrSide [data-td]')].map(b=>b.dataset.td).join()!=='mini-wuerfel,mini-meins,mini-turm,mini-herde,mini-schafe,mini-platz,mini-reise')return'Nur die Minispiele dieses Kapitels';if(t.querySelectorAll('.tdGroup').length!==1)return'Reihe doppelt'
     return''});if(r)issues.push('Kapitel: '+r)}
   if(tab==='heute'&&await page.evaluate(()=>{const first=tdPlan().tasks.find(t=>!t.done),f=tdFocusInfo(first)
    return first&&(document.querySelectorAll('#tdnext').length!==1||$('tdnext').textContent!==first.t||(!document.querySelector('.tdMorgen #tdcoachname')||tdProbe(first)?!!document.querySelector('#tdRow-train')||!document.querySelector('.tdMorgen #tdcoachname'):!document.querySelector('.tdsay p').textContent.includes(f.text)))}))issues.push('Nächste Aufgabe fehlt oder ist doppelt')
   if(tab==='training'&&await page.evaluate(()=>!!document.querySelector('#today :is(.trScene,.tdNow,#tdcount,#tdStreak)')))issues.push('Trainieren: zweite Begrüßung oder zweiter Tagesplan')
   if(['lernprobe','analyseuebung'].includes(tab)){
    const bad=await page.evaluate(()=>{
     const el=document.querySelector(window.__TAB==='lernprobe'?'#board':'#zboard'),b=el.querySelector('cg-board').getBoundingClientRect()
     const axes=el.querySelectorAll('coords coord')
     return axes.length!==16||[...axes].some(c=>{const r=c.getBoundingClientRect();return r.right>b.left+1&&r.top<b.bottom-1})
    })
    if(bad)issues.push('Koordinaten in der Spielfläche')
   }
   if(['analyse','analyseuebung','analyseloesung'].includes(tab)&&width<600){
    const clipped=await page.evaluate(()=>[...document.querySelectorAll('#ztools button span')].some(s=>s.clientWidth&&s.scrollWidth>s.clientWidth+1))
    if(clipped)issues.push('Beschriftung am Brett abgeschnitten')
   }
   if(tab==='analyseuebung'){
    if(await page.evaluate(()=>{
     const tools=[...document.querySelectorAll('#ztools button')].filter(el=>el.getClientRects().length)
     return tools.map(el=>el.id).join()!=='zshow,zgo'||['zchatb','zshare'].some(id=>!kmListe($('zkreise')).includes($(id)))||tools.some(el=>!el.querySelector('svg')||!el.ariaLabel)||new Set(tools.map(el=>el.offsetTop)).size!==1
      ||Math.abs(document.querySelector('#zact').getBoundingClientRect().top-document.querySelector('#znav').getBoundingClientRect().bottom)>16&&innerWidth<700
    }))issues.push('Puzzle-Werkzeuge nicht unter der Zugleiste')
    const b=page.locator('#zshare')
    await tippe(b);await page.locator('#sow #soq').waitFor({state:'visible'})
    if((await page.locator('#sow').innerText()).includes('h4'))issues.push('Lösung beim Teilen verraten')
    await page.keyboard.press('Escape')
    if(!await page.evaluate(()=>document.activeElement===document.querySelector('#zkreise [data-krmehr]')))issues.push('Fokus nach Teilen')
   }
   if(tab==='analyse'&&await page.evaluate(()=>zFen()!==GV.fens[3]||$('ztext').textContent.includes('h4')||$('zgo').textContent!==T('review.explain')))issues.push('Überblick passt nicht zum Fehler')
   if(tab==='analyse'&&await page.locator('#zen .zbtns .pri').getAttribute('id')!=='zshow')issues.push('Übung nicht hervorgehoben')
   if(tab==='analyseuebung'&&await page.evaluate(()=>P.state!=='try'||P.k!==3||$('ztext').textContent.includes('h4')||getComputedStyle($('zeval')).visibility!=='hidden'))issues.push('Falsche Stellung oder Lösung sichtbar')
   if(tab==='analyseloesung'&&await page.evaluate(()=>P.state!=='solved'||P.res[3]!=='ok'))issues.push('Matt nicht gewertet')
   // 1.64.0: Gruppen, Mentor neben der Lernprobe, Kartensteuerung, Figurenzeilen
   if(tab==='training'){
    if(await page.locator('#trPick .tdCard').count()!==3)issues.push('Nicht genau drei Karten zur Wahl')
    await alleUebungen(page)
    for(const w of width<600?[320,390,430]:[width]){
     await page.setViewportSize({width:w,height})
     const bad=await page.evaluate(()=>{
      const tiles=[...document.querySelectorAll('#trRules :is([data-td=lpStart],[data-td=classRule],[data-td=free-study]),#trPhases [data-td^=free-],#trGames [data-td]')]
      const defects=[]
      if(tiles.length!==7)defects.push('Kacheln '+tiles.length)
      for(const e of tiles)if(e.scrollWidth>e.clientWidth+1||e.offsetHeight<44)defects.push([e.id,e.offsetHeight,e.scrollWidth,e.clientWidth])
      if(document.documentElement.scrollWidth>innerWidth+1)defects.push('Breite '+document.documentElement.scrollWidth)
      // Alle sieben stehen fest da, keine ist nur durch Wischen erreichbar
      for(const e of tiles)if(e.getBoundingClientRect().right>innerWidth+1)defects.push('Nur durch Wischen: '+e.dataset.td)
      if(document.querySelector(':is(#today,#trAllW) :is(details,select,[role=menu])'))defects.push('Auswahl')
      return defects
     })
     if(bad.length)issues.push('Unterricht '+w+' '+JSON.stringify(bad))
    }
    await page.setViewportSize({width,height});if(width<=850)await page.locator('#trAll').click()
   }
   if(['offen','offenzug','tausch','tabu','lernprobe','lerntipp','lernloesung','lernfolge','lernfehler','fehlerfolge','vergleich','pruefungshilfe','lernabschluss','lernfrage','lernantwort'].includes(tab)){const r=await page.evaluate(()=>{const co=$('studyco'),vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).display!=='none';const two=document.body.classList.contains('brett2');
     if(STUDY.kind==='irina'&&co.textContent!==exCo('fridolin').n)return'Falscher Prüfer'
     if(STUDY.id==='take'&&!STUDY.done&&$('prepa').textContent!==trRaw('Tipp'))return'Tipp fehlt'
     if(!!$('otext').textContent.trim()!==!!vis(co))return'Name des Mentors gehört genau dann ans Brett, wenn er etwas sagt';if(document.querySelectorAll('#board').length!==1)return'zweites Brett';
     if(two){const bd=$('board').getBoundingClientRect(),c=(vis(co)?co:$('olabel')).getBoundingClientRect(),pr=$('spKreise').getBoundingClientRect(),lb=$('olabel').getBoundingClientRect();if(c.left<bd.right-1)return'Mentorzeile überlappt das Brett';if(pr.bottom>innerHeight||lb.bottom>innerHeight||bd.bottom>innerHeight+1)return'Frage oder Aktion nicht im ersten Bildschirm'}return''});if(r)issues.push(r)}
   if(tab==='held'){const r=await page.evaluate(()=>{scrollTo(0,0);const g=[...document.querySelectorAll('#hjAtlas .mapTools [role=group]')];if(g.length!==2)return'Kartengruppen fehlen';
     if([...document.querySelectorAll('#hjAtlas .directions button')].map(b=>b.dataset.a).join()!=='pan-left,pan-up,pan-down,pan-right')return'Richtungstasten nicht in Tastaturreihenfolge';
     const a=document.querySelector('#hjAtlas .stop.hero');if(!a)return'Held fehlt';{const b=a.getBoundingClientRect(),lim=innerWidth<700?$('sw').getBoundingClientRect().top:innerHeight;if(innerHeight>=800&&b.bottom>lim)return'Nächste Reiseaktion nicht sichtbar'}
return''});if(r)issues.push(r)}
   issues.push(...await zugang(page))
   if(issues.length)failures.push([file,issues])
   // Kopfzeile: Navigation und Platz für den Fokus-Knopf stehen in jeder Ansicht an derselben Stelle
   heads.push([tab,await page.evaluate(()=>{const r=s=>{const e=[...document.querySelectorAll(s)].find(x=>x.getClientRects().length);if(!e)return'-';const b=e.getBoundingClientRect();return Math.round(b.x)+','+Math.round(b.y)+','+Math.round(b.width)};return r('#sw')+' '+r('#boardAction')})])
  }catch(e){failures.push([file,e.message])}
  await page.screenshot({path:path.join(out,file),fullPage:true,animations:'disabled',quality:82})
  gallery.push(file)
  if(tab==='stationen'){
   try{
    if(await page.evaluate(()=>$('epBook').querySelector('.ced-b').scrollWidth>$('epBook').querySelector('.ced-b').clientWidth+1||document.querySelector('.cedw:not(.hide)')))failures.push([file,'Episode zu breit oder im Fenster'])
    await page.keyboard.press('Escape')
    await page.locator('#hjAtlas').waitFor()
    if(await page.evaluate(()=>document.activeElement.dataset.td)!=='ep-episode')failures.push([file,'Rückweg der Episode'])
   }catch(e){failures.push([file,e.message])}
  }
  if(tab==='held'){
   try{
    const center=()=>page.locator('#hjAtlas .mapScroll').evaluate(el=>(el.scrollLeft+el.clientWidth/2)/el.scrollWidth)
    // Zoom gibt es in der ausgeklappten Karte, die Vergrößerung bleibt danach erhalten.
    await page.locator('#hjAtlas [data-a=expand]').click();await page.locator('#hjAtlas [data-a=plus]').click();await page.locator('#hjAtlas [data-a=reduce]').click()
    await page.locator('#hjAtlas .mapScroll').evaluate(el=>{el.scrollLeft=el.scrollWidth*.44-el.clientWidth/2})
    const before=await center()
    await page.locator('#hjAtlas [data-a=expand]').click()
    if(Math.abs(await center()-before)>.01)failures.push([file,'Ausschnitt beim Aufklappen verschoben'])
    await page.keyboard.press('Escape')
    if(await page.evaluate(()=>document.activeElement?.dataset.a)!=='expand'||Math.abs(await center()-before)>.01)failures.push([file,'Rückkehr zur Karte fehlerhaft'])
    // Tastatur, Maus und Geste verschieben dieselbe Karte
    const sl=()=>page.locator('#hjAtlas .mapScroll').evaluate(el=>el.scrollLeft)
    await page.locator('#hjAtlas .mapScroll').focus();let x0=await sl();await page.keyboard.press('ArrowLeft');await page.waitForTimeout(150);if(!(await sl()<x0))failures.push([file,'Pfeiltaste verschiebt die Karte nicht'])
    await page.locator('#hjAtlas [data-a=expand]').click();x0=await sl();await page.locator('#hjAtlas [data-a=pan-right]').click();await page.waitForTimeout(700);if(!(await sl()>x0))failures.push([file,'Richtungstaste verschiebt die Karte nicht']);await page.locator('#hjAtlas [data-a=reduce]').click()
    {const b=await page.locator('#hjAtlas .mapScroll').boundingBox();x0=await sl();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+80,b.y+b.height/2,{steps:6});await page.mouse.up();await page.waitForTimeout(150);if(!(await sl()<x0))failures.push([file,'Ziehen verschiebt die Karte nicht'])}
   }catch(e){failures.push([file,e.message])}
  }
  if(tab==='erststart'){
   try{
    await page.locator('#hjback').click()
    await page.locator('#jrSide [data-td=mini-bauern]').waitFor()
    if(await page.evaluate(()=>!!(HJ.s.mg&&HJ.s.mg.wuerfel)))failures.push([file,'Zurück hat die Geschichte verbraucht'])
   }catch(e){failures.push([file,e.message])}
  }
  if(tab==='restzeit')restzeit=await page.locator('#tddur').textContent()
  if(tab==='spleer'){
   // Echte Browseraktionen prüfen die geerbte inert-Sperre, auch bei verschachtelten Dialogen.
   const create=page.locator('[data-spbuild=create]'),name=page.locator('#cedn')
   const white=page.locator('#cedow .pch').first(),black=page.locator('#cedob .pch').first()
   for(const close of ['#cedno','#cedx','Escape']){
    await create.click()
    if(close==='Escape')await page.keyboard.press('Escape')
    else await page.locator(close).click()
    await page.locator('#ced').waitFor({state:'hidden'})
    if(!await create.evaluate(b=>document.activeElement===b))throw Error('Fokus nach '+close)
   }
   await create.click()
   await page.locator('#cedok').click()
   await page.locator('#cedmsg').waitFor()
   await name.fill('Probefigur')
   await white.click()
   if(await white.getAttribute('aria-pressed')!=='true')throw Error('Eröffnung nicht gewählt')
   await white.click()
   if(await white.getAttribute('aria-pressed')!=='false')throw Error('Abwahl fehlgeschlagen')
   await white.press('Space')
   await black.click()
   await page.locator('#cedok').click()
   await page.locator('#spsetup [data-spc]:focus').filter({hasText:'Probefigur'}).waitFor()
   await page.evaluate(()=>{
    const id=document.activeElement.dataset.spc,c=JSON.parse(ls.get('ot-chars','{}'))[id]
    if(c?.ow?.[0]!==PREFS.w[0][0]||c?.ob?.[0]!==PREFS.b[0][0])throw Error('Eröffnungen fehlen')
    delete CUST[id];saveCust();spRender()
   })
  }
  if(tab==='spielpartie'){
   try{
    await page.locator('#board').focus()
    await page.keyboard.press('Enter');await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter')
    await page.waitForTimeout(150)
    const mv=await page.evaluate(()=>game&&game.history()[0])
    if(mv!=='e4'&&mv!=='e5')failures.push([file,'Brett per Tastatur: kein Zug ('+mv+')'])
    if(!(await page.evaluate(()=>{const c=document.querySelector('#board .cgkbc');return c&&c.getClientRects().length>0})))failures.push([file,'Brett per Tastatur: kein sichtbarer Cursor'])
    await page.locator('#spback').click()
    await page.locator('#spside [data-td=resume]').waitFor()
    // Zurück geht es zur Karte „Alle Bots“, über die die Partie eingerichtet wurde
    if(!await page.evaluate(()=>{const a=document.activeElement;return a?.id==='sph'||a?.dataset?.td==='more'}))failures.push([file,'Fokus nicht auf der Spielauswahl'])
    if(await page.evaluate(()=>!!document.querySelector('#board').getClientRects().length))failures.push([file,'Brett nach Rückweg sichtbar'])
   }catch(e){failures.push([file,e.message])}
  }
  if(tab==='wiedereinstieg'){
   try{
    const before=await page.evaluate(()=>ls.get('ot-spsave',''))
    if(!await page.locator('#bellPractice').isVisible()||await page.locator('.trAlternative').count())throw Error('Einzelstellung fehlt')
    await page.locator('#bellPractice').click()
    await page.locator('#trainingBack').waitFor()
    if(!await page.evaluate(()=>view==='study'&&STUDY.ids.length===1))failures.push([file,'Keine Einzelstellung'])
    await page.locator('#trainingBack').click()
    await page.locator('#trPick').waitFor()
    if(!await page.evaluate(saved=>!$('bellPractice')&&ls.get('ot-spsave','')===saved,before))failures.push([file,'Rückweg oder Spielstand'])
   }catch(e){failures.push([file,e.message])}
  }
  if(tab==='minibrett'){
   try{
    await page.locator('#trainingBack').click()
    await page.locator('#jrSide [data-td=mini-bauern]').waitFor()
    if(await page.evaluate(()=>document.activeElement?.dataset.td)!=='mini-bauern')failures.push([file,'Fokus nicht auf der Ausgangskachel'])
   }catch(e){failures.push([file,e.message])}
  }
 }
 if(new Set(heads.map(h=>h[1])).size>1)failures.push(['kopfzeile-'+width+'-'+theme,'Menü springt: '+heads.map(h=>h.join('=')).join(' | ')])
 if(!process.env.ONLY)try{
  // Der letzte Test zeigt den Freigabedialog. Wie beim normalen Wechsel zuerst schließen.
  const close=page.locator('#sow [data-x]').first()
  if(await close.isVisible())await close.click()
  await page.evaluate(()=>{
   ls.set('ot-hjlock','0');ls.set('ot-spsave','');HJ.s.elo=800;SP.c='vera'
   setView('spiel');renderChars();renderChars()
   if(!chosen()||!oddsShow(curChar())||curChar().id!=='vera')throw Error('Vera fehlt')
   if(document.querySelector('#scur [data-vg],#spside [data-td^=vg-]'))throw Error('Übung in der Spielauswahl')
   goTab('train');trAll()
   HJ.open=null;HJ.diary=false
  })
  if(await page.locator('#trOdds [data-td^=vg-]').count()!==4)throw Error('Vorgaben fehlen unter Trainieren')
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw Error('Trainieren zu breit')
  await page.locator('#trOdds [data-td=vg-n]').click()
  if(await page.evaluate(()=>view!=='spiel'||game?.__odds!=='n'))throw Error('Vorgabe beginnt nicht sofort')
  await page.evaluate(()=>{ls.set('ot-spsave','');spSelEnter()})
  await page.evaluate(()=>{goTab('spielen');renderChars()})
  if(await page.locator('#scur [data-vg],#spside [data-td^=vg-]').count())throw Error('Übung nach Rückkehr in Spielen')
  await page.evaluate(async()=>{
   ls.set('ot-fx','voll')
   setView('spiel')
   spStart(spOpp('vera'),'w','10+5')
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
   game.move('e4');draw()
   for(const orientation of [false,true]){
    flip=orientation;draw()
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const board=$('board'),fen=game.fen()
    botLook(game,900)
    const touch=board.querySelector('.botTouch'),dot=board.querySelector('.botReach')
    if(!touch||!dot||getComputedStyle(touch).pointerEvents!=='none'||board.querySelector('.botLift'))throw Error('Denkzeichen bei reduzierter Bewegung')
    const box=touch.getBoundingClientRect()
    if(!box.width||![...board.querySelectorAll('cg-board piece.black')].some(piece=>{
     const r=piece.getBoundingClientRect()
     return Math.abs(r.left-box.left)<2&&Math.abs(r.top-box.top)<2
    }))throw Error('Denkzeichen liegt neben der Figur '+JSON.stringify([orientation,view,mode,box,board.getBoundingClientRect(),touch.parentElement.className,touch.parentElement.getBoundingClientRect()]))
    SP.look()
    if(board.querySelector('.botLook,.botTouch')||game.fen()!==fen)throw Error('Denkzeichen blieb stehen oder änderte das Brett')
   }
  })
 }catch(e){failures.push(['Vera-'+width+'-'+theme,e.message])}
 await page.close()
}
// Echter Prolog mit frischem Stand: kein abgeschlossener Prolog, keine Kapitel, keine erzwungene Freischaltung.
async function prologue(browser,width,height,theme){
 // Alle Szenen mit Rundgang sieht, wer schon trainiert hat und die Reise zum ersten Mal öffnet. Den Anfang für Neue prüft start-browser.cjs.
 seed({state:{lm:{},endg:{}},hero:{trainDays:{[Math.floor(Date.now()/864e5)-2]:1},xp:0,done:{},stgV:1,stg:0}})
 const page=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE',timezoneId:'Europe/Berlin'})
 page.setDefaultTimeout(7000)
 const tag='prolog-'+width+'x'+height+'-'+theme
 page.on('pageerror',e=>failures.push([tag,e.stack||e.message]))
 await page.addInitScript(()=>{for(const [k,v] of Object.entries({lang:'de',view:'held','journey-motion':'0'}))localStorage.setItem('ot-'+k,v)})
 await page.goto('http://127.0.0.1:'+server.address().port+'/frame')
 const check=async(where)=>{
  const r=await page.evaluate(()=>{const vh=(window.visualViewport&&visualViewport.height)||innerHeight,vw=innerWidth,out=[]
   for(const b of document.querySelectorAll('#hjpro button:not([disabled]),#hjpspot button')){if(!b.getClientRects().length)continue;if(b.closest('#hjpro'))b.scrollIntoView({block:'nearest'});const q=b.getBoundingClientRect()
    if(q.top<0||q.left<0||q.bottom>vh+0.5||q.right>vw+0.5)out.push('Taste außerhalb: '+b.textContent.trim()+' '+[q.top,q.bottom].map(Math.round))
    else{const hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(!hit||!(hit===b||b.contains(hit)))out.push('Taste verdeckt: '+b.textContent.trim())}}
   const a=document.activeElement;if(a&&a!==document.body&&!a.closest('#hjpro,#hjpspot'))out.push('Fokus außerhalb des Rundgangs: '+(a.id||a.tagName))
   return out})
  for(const x of r)failures.push([tag,where+': '+x])
 }
 try{
  await page.waitForFunction(()=>typeof goTab==='function'&&HJ.s)
  await page.evaluate(()=>goTab('held'))
  await page.locator('#hjpro #hjpnext').waitFor()
  await check('Brief');await page.screenshot({path:path.join(out,tag+'-1.jpg'),type:'jpeg',quality:70});gallery.push(tag+'-1.jpg')
  await page.keyboard.press('Enter')
  await page.locator('#hjpboard').waitFor()
  await page.locator('#hjpboard').focus()
  for(const k of ['Enter','ArrowUp','ArrowUp','Enter'])await page.keyboard.press(k)
  await page.waitForFunction(()=>!document.querySelector('#hjpnext').disabled)
  await check('Erster Zug')
  await page.locator('#hjpnext').click()
  let n=0
  while(await page.locator('#hjpspot').count()&&n<8){
   await page.locator('#hjpspot #hjpn2').waitFor()
   await check('Rundgang '+(n+1))
   if(n===0){await page.waitForTimeout(400);await page.screenshot({path:path.join(out,tag+'-rundgang.jpg'),type:'jpeg',quality:70});gallery.push(tag+'-rundgang.jpg')}
   await page.locator('#hjpspot #hjpn2').click();n++
   await page.waitForTimeout(50)
  }
  if(!n)failures.push([tag,'Rundgang nicht erreicht'])
  await page.locator('#hjpro #hjpnext').waitFor();await check('Konten')
  await page.locator('#hjpro #hjpnext').click()
  await page.locator('#hjpro #hjpnext').waitFor();await check('Abschluss')
  await page.locator('#hjpro #hjpnext').click()
  await page.waitForFunction(()=>!document.querySelector('#hjpro')&&!document.querySelector('#hjpspot'))
  const after=await page.evaluate(()=>({inert:[...document.body.children].some(e=>e.inert),focus:document.activeElement&&document.activeElement.tagName,pro:!!HJ.s.pro}))
  if(after.inert)failures.push([tag,'Hintergrund bleibt nach dem Prolog gesperrt'])
  if(!after.pro)failures.push([tag,'Prolog nicht als gesehen gespeichert'])
  // Zweiter Besuch: kein erneuter Prolog
  await page.evaluate(()=>{goTab('heute');goTab('held')});await page.waitForTimeout(500)
  if(await page.locator('#hjpro,#hjpspot').count())failures.push([tag,'Prolog beim zweiten Besuch erneut'])
  // Escape im Rundgang: Neustart über das Tagebuch, Escape = Überspringen
  await page.evaluate(()=>hjProlog(2));await page.locator('#hjpspot #hjpn2').waitFor()
  await page.keyboard.press('Escape');await page.waitForTimeout(100)
  if(await page.locator('#hjpro,#hjpspot').count())failures.push([tag,'Escape schließt den Rundgang nicht'])
  if(await page.evaluate(()=>[...document.body.children].some(e=>e.inert)))failures.push([tag,'Hintergrund bleibt nach Escape gesperrt'])
 }catch(e){failures.push([tag,e.message])}
 await page.close()
}
// Breitenwechsel an 699/700, 780/781 und 959/960 sowie Drehung: Stellung, Ausrichtung, Zugrecht und Fokus bleiben.
async function breiten(browser){
 const now=new Date('2026-03-10T12:00:00Z'),today=Math.floor(now.getTime()/86400000)
 seed({state:{lm:{},endg:{}},hero:{trainDays:{[today]:1},xp:100,done:{dorf1:1},pro:true,stgV:1,stg:6}})
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce',locale:'de-DE',timezoneId:'Europe/Berlin'})
 page.setDefaultTimeout(7000);page.on('pageerror',e=>failures.push(['breiten',e.stack||e.message]))
 await page.clock.setFixedTime(now)
 await page.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute','journey-motion':'0'}))localStorage.setItem('ot-'+k,v)})
 try{
  await page.goto('http://127.0.0.1:'+server.address().port+'/frame');await page.locator('#sw [data-v="train"]').click()
  await page.evaluate(()=>tvGo('tac'));await page.waitForFunction(()=>TC.state==='try')
  const st=()=>page.evaluate(()=>({fen:TC.g.fen(),flip,turn:TC.g.turn(),focus:document.activeElement&&document.activeElement.id,k:document.querySelector('.bwrap .bbox').getBoundingClientRect().width}))
  await page.locator('#prepa').focus()
  const s0=await st()
  for(const [w,h] of [[320,568],[320,660],[390,660],[390,844],[410,890],[430,740],[959,900],[960,900],[781,1024],[780,1024],[700,1024],[699,1024],[1024,768],[768,1024],[1280,900]]){
   await page.setViewportSize({width:w,height:h});await page.waitForTimeout(120)
   const s1=await st()
   for(const k of ['fen','flip','turn','focus'])if(s1[k]!==s0[k])failures.push(['breiten-'+w+'x'+h,k+' geändert: '+s0[k]+' → '+s1[k]])
   const geometry=await page.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect(),mid=s=>rect(s).left+rect(s).width/2
    return [mid('#board cg-board')-mid('.bwrap'),mid('#bdTitle')-mid('.bwrap'),rect('#trainingBar').height,rect('#board cg-board').width-rect('#board cg-board').height]
   })
   if(geometry.some((n,i)=>Math.abs(n)>(i===2?52:1)))failures.push(['breiten-'+w,'Taktik: Brettmitte, Titelmitte, Kopfhöhe, Quadrat '+geometry])
   const t1=await st();if(t1.k!==s1.k)failures.push(['breiten-'+w+'x'+h,'Brett springt ohne Größenänderung'])
  }
  const valid=await page.evaluate(()=>{
   const uci=['e2e4','e7e5','g1f3','b8c6','f1c4','g8f6','e1e2','f6g8','e2e1','g8f6']
   const g=new Chess(),l={uci,fen:[g.fen().split(' ')[0]]}
   for(const u of uci){mvUci(g,u);l.fen.push(g.fen().split(' ')[0])}
   return l.fen[6]===l.fen[10]&&cgInfo(lineFullFen(l,6)).d.get('e1').includes('g1')&&!cgInfo(lineFullFen(l,10)).d.get('e1').includes('g1')
  })
  if(!valid)failures.push(['breiten','Rochaderecht der Eröffnungsfolge'])
  for(const [color,rights] of [['w','KQkq'],['w','-'],['b','KQkq'],['b','-']]){
   const rank=color==='w'?1:8
   await page.evaluate(({color,rights,rank})=>{
    cgRender($('board'),{fen:'r3k2r/8/8/8/8/8/8/R3K2R '+color+' '+rights+' - 0 1',flip:color==='b',sel:'e'+rank,marks:{['g'+rank]:'hint'},onTap:()=>{}})
   },{color,rights,rank})
   await page.waitForTimeout(100)
   const files=await page.locator('#board cg-board').evaluate((b,color)=>{
    const box=b.getBoundingClientRect()
    return [...b.querySelectorAll('square.move-dest')].flatMap(el=>{
     const r=el.getBoundingClientRect(),s=getComputedStyle(el,'::after')
     if(r.top<box.top+box.height*.85||s.content==='none'||s.backgroundColor==='rgba(0, 0, 0, 0)')return []
     return (color==='w'?'abcdefgh':'hgfedcba')[Math.floor(8*(r.left+r.width/2-box.left)/box.width)]
    })
   },color)
   if(['c','g'].some(f=>files.includes(f)!==(rights!=='-')))failures.push(['Rochade',color,rights,files])
  }
 }catch(e){failures.push(['breiten',e.message])}
 await page.close()
}
;(async()=>{
 fs.mkdirSync(out,{recursive:true})
 let browser
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
  const run={
   test:async u=>{const suite=require('./'+u.name+'-browser.cjs');await suite(browser,out);if(suite.gallery)await suite.gallery(browser,out)},
   ansichten:u=>capture(browser,u.w,u.h,u.theme),
   prolog:async()=>{for(const [w,h,theme] of [[320,568,'light'],[390,844,'light'],[844,390,'light'],[1280,900,'light'],[390,844,'dark']])await prologue(browser,w,h,theme)},
   breiten:()=>breiten(browser)
  }
  // ONLY=heute,spielen nimmt nur diese Ansichten auf und lässt alle Tests weg.
  const work=pick(part).filter(u=>!process.env.ONLY||u.art==='ansichten'),times=[]
  for(const u of work){
   const t=Date.now()
   try{await run[u.art](u)}catch(e){console.error(e.stack);failures.push([u.id,e.stack])}
   times.push([Math.round((Date.now()-t)/1000),u.id])
  }
  console.log('Dauer in Sekunden: '+times.sort((a,b)=>b[0]-a[0]).map(([s,id])=>id+' '+s).join(', '))
 }finally{
  if(browser)await browser.close()
  // Stimmen-Wächter: warnt nur. Eine fehlende Aufnahme ist kein Grund, ein Release aufzuhalten (Entscheidung von René).
  const W=require('./stimmen-waechter.cjs')
  fs.writeFileSync(path.join(out,'stumm.json'),JSON.stringify([...W.gemeldet.values()],null,1))
  W.warnen()
  await new Promise(resolve=>server.close(resolve))
  fs.writeFileSync(path.join(out,'index.html'),'<!doctype html><meta charset="utf-8"><title>Schachtrainer – Designprüfung</title><style>body{font:16px system-ui;margin:2em}section{display:grid;grid-template-columns:1fr 1fr;gap:1em}img{width:100%}figure{margin:0}</style>'+
   '<h1>Unterricht</h1><p>Simulierte Konten in Chromium. Bilder zum Vergrößern auswählen.</p>'+
   [390,1280,320,430].map(w=>'<h2>'+w+' px</h2><section>'+['1-plan','2-frage','3-antwort','4-analyse','reise','reise-details','strategie-tipp','strategie-feld','strategie-antwort'].map((step,i)=>['light','dark'].map(theme=>{
    const f='unterricht-'+w+'-'+theme+'-'+step+'.jpg'
    if(!fs.existsSync(path.join(out,f)))return ''
    const label=['Übersicht','Vorderseite','Rückseite','Partieanalyse','Reise · Nebenabenteuer','Reise · Beschreibung','Strategie · Tipp','Strategie · Hinweis am Brett','Strategie · Lösung'][i]+' · '+(theme==='light'?'Hell':'Dunkel')
    return '<figure><figcaption>'+label+'</figcaption><a href="'+f+'"><img alt="'+label+'" src="'+f+'"></a></figure>'
   }).join('')).join('')+'</section>').join('')+
   Object.keys(views).map(tab=>'<h2>'+tab+'</h2><section>'+gallery.filter(f=>f.startsWith(tab+'-')).map(f=>'<figure><figcaption>'+f+'</figcaption><a href="'+f+'"><img src="'+f+'"></a></figure>').join('')+'</section>').join(''))
  fs.writeFileSync(path.join(out,'errors.json'),JSON.stringify(failures,null,2))
 }
 if(failures.length)throw Error(JSON.stringify(failures))
 console.log(gallery.length+' Ansichten geprüft.')
})().catch(e=>{console.error(e);process.exitCode=1})
