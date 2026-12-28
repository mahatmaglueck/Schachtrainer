/* Ein Profil für alle: derselbe Kopf, dieselben drei Reihen mit Karten für Figuren, nachgebaute Spieler, Trainer und dich.
   Kein Fenster, Zurück führt genau dorthin, woher man kam. Netz nachgestellt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),gm=require('./gm-fixture.json')
module.exports=async function profiles(browser,out){
 for(const width of [320,390,430,1280].filter(w=>!process.env.NUR||w===+process.env.NUR))for(const theme of ['light','dark']){
  const full=width===390&&theme==='light'
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99,elo:834,opp:{lotte:{w:3,d:0,l:1,acc:[]}}}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],asked=[]
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route(/^https:\/\/(lichess\.org|api\.chess\.com)\//,r=>{
   const u=r.request().url();asked.push(u)
   const games=[0,1].map(i=>JSON.stringify({id:'abcd000'+i,variant:'standard',speed:'rapid',createdAt:1780000000000-i*864e5,winner:'white',players:{white:{user:{name:'MeisterMuster'}},black:{user:{name:'Gegner'+i}}},
    opening:{name:'Pirc Defense: Test'},moves:gm.san.join(' '),analysis:gm.eval.map(e=>typeof e==='string'?{mate:+e.slice(1)}:{eval:e}),pgn:'[Event "x"]\n\n1. e4 1-0'})).join('\n')
   r.fulfill({status:/games\/user/.test(u)?200:404,contentType:'application/x-ndjson',headers:{'Access-Control-Allow-Origin':'*'},body:games})
  })
  // Karten einer Reihe zum Wischen dürfen rechts hinausreichen, die Seite selbst nie.
  const fits=async(sel,what)=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,what+': Seite nicht breiter als '+width);assert.deepEqual(await p.locator(sel).evaluateAll(els=>els.flatMap(el=>[...el.querySelectorAll('button,p,h3,h4,small,b,span,li')]).filter(b=>{
   const r=b.getBoundingClientRect(),s=getComputedStyle(b)
   return r.width&&!b.closest('.bar,.tdArt,.vh')&&(!b.closest('.tdShelf:not(.tdFew)')&&(r.right>innerWidth+1||r.left<-1)||b.matches('.prHead button,.prActs button,.prPanel button,.prRows button,.pgBack')&&r.height<44||b.tagName==='BUTTON'&&b.scrollWidth>b.clientWidth+1)
  }).map(b=>[b.className||b.tagName,b.textContent.slice(0,30),Math.round(b.getBoundingClientRect().height)])),[],what+' passt bei '+width)}
  const clean=async sel=>assert.doesNotMatch(await p.locator(sel).innerText(),/\b(pr|gp|gm|tv|lp|dev)\.[a-z]|\{\w\}|undefined|NaN/,'Alle Texte vorhanden')
  const shot=(name,fullPage)=>out&&p.screenshot({path:path.join(out,'profil-'+name+'-'+width+'-'+theme+'.jpg'),quality:84,fullPage:!!fullPage})
  const cards=root=>p.locator(root+' [data-prcard]').evaluateAll(e=>e.map(x=>x.dataset.prcard).join()),rows=root=>p.locator(root+' .prRows h3').evaluateAll(e=>e.map(x=>x.textContent).join())
  const tab=(root,k)=>p.locator(root+' [data-prtab='+k+']').click(),count=sel=>p.locator(sel).count()
  // Karte öffnen, Inhalt lesen, mit Escape zur selben Karte zurück
  const card=async(root,id)=>{await p.locator(root+' [data-prcard='+id+']').click();const t=await p.locator('#prCard').innerText();await fits('#prCard','Karte '+id);assert.equal(await p.locator('.cedw:not(.hide)').count(),0,'Kein Fenster');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.activeElement.dataset.prcard),id,'Zurück zur Karte');return t}
  const order=root=>p.evaluate(r=>['.prHead',':is(.prActs,.prGrow)','.prRows .tdGroup','[data-prgame],[data-prload]','[data-prtrain]'].map(s=>document.querySelector(r+' '+s).getBoundingClientRect().top),root)
  const sorted=async(root,what)=>{const o=await order(root);assert.deepEqual(o,[...o].sort((a,b)=>a-b),'Reihenfolge bei '+what)}
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()
   await p.evaluate(()=>{
    const s=(blun,hang)=>({acc:70+blun,blun,mist:1,inacc:2,mmate:0,mot:{hang,mate:1,mated:0,other:0},ph:{o:[0,0,0,10],m:[blun,1,0,20],e:[0,0,1,8]}})
    const g=(id,black,source,opening)=>({id,source,white:'tester',black,result:'1-0',my_color:'w',played_at:1780000000-id*86400,opening,time_control:'rapid',summary:id===4?null:s(id%2,id)})
    TV.data={games:[g(1,'Lotte (≈800)','trainer','Italian Game: Giuoco'),g(2,'Lotte (≈800)','trainer','Italian Game'),g(3,'Fremder','lichess','Scotch Game'),g(4,'MeisterMuster','lichess','Pirc Defense')],tac:{n:20,rating:1030,themes:{}},srv:{backend:'none'}};TV.sk=null;window.demo=TV.data
    const ask=api;api=(u,o)=>u==='/api/insights'?new Promise(r=>setTimeout(()=>r({...window.demo}),60)):ask(u,o)
    SP.bots=[{id:7,site:'lichess',name:'MeisterMuster',status:'ready',progress:100,msg:'',profile:{elo:2105,speed:'rapid',games:180,span:'2025–2026',fav_w:[['Italienisch',40],['Schottisch',20]],fav_b:[['Sizilianisch',50]],
     analysis:{analysed:25,moves:900,rates:{inacc:.06,mist:.03,blun:.012},phases:{eroeffnung:{n:300,inacc:.03,mist:.01,blun:.004},mittelspiel:{n:400,inacc:.07,mist:.03,blun:.015},endspiel:{n:200,inacc:.05,mist:.02,blun:.02}},style:{}},
     traits:[{key:'captures',z:1.6,value:.26,mean:.2,n:900,band:'rapid/2000'},{key:'castle_ply',z:-1.2,value:11.2,mean:14.9,n:900,band:'rapid/2000'}]}}]
    HJ.s.opp={lotte:{w:3,d:0,l:1,acc:[]}};loadBots=()=>{};window.opened=[];openSrvGame=id=>opened.push(id)
   })
   // Reisefigur: von „Heute“ aus geöffnet, Karten nur mit Daten, keine Abfrage nach außen
   await p.evaluate(()=>{window.scrollTo(0,40);cpOpen('lotte')});await p.locator('#cpw .prHead').waitFor()
   assert.deepEqual(await p.evaluate(()=>[view,document.body.classList.contains('modal-on'),!!document.querySelector('#today').getClientRects().length,!!document.querySelector('#sw').getClientRects().length]),['heute',false,false,true],'Seite statt Fenster, Navigation bleibt')
   assert.equal(await rows('#cpw'),'Überblick,Partien,Üben');assert.equal(await cards('#cpw'),'strength,open');assert.equal(await p.locator('#cpw button.prSource').count(),0)
   assert.equal(await p.locator('#cpw .btn.pri:visible').count(),1);await sorted('#cpw','Lotte')
   assert.match(await card('#cpw','strength'),/3 : 1/,'Botpartien zählen nicht doppelt')
   await p.evaluate(()=>{HJ.s.opp={};cpOpen('lotte')});assert.match(await card('#cpw','strength'),/2 : 0/,'Ohne Reisebilanz zählt der Server')
   await fits('#cpw','Figur');await clean('#cpw');await shot('lotte')
   // Partien und Üben stehen ohne Umschalten da. „Alle Partien“ zeigt die Liste, „Überblick“ führt zur Karte zurück.
   assert.equal(await count('#cpw .tdCard[data-prgame]:visible'),2);assert.ok(await count('#cpw .tdCard[data-prtrain]:visible')>=3)
   assert.match(await p.locator('#cpw [data-prgame="1"]').innerText(),/Lotte\s+Gewonnen/)
   await tab('#cpw','games');assert.equal(await count('#cpw .pfrow [data-prgame]:visible'),2);assert.equal(await count('#cpw [data-prcard]'),0);await fits('#cpw','Alle Partien');await shot('lotte-partien')
   await tab('#cpw','over');assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'all');assert.equal(await rows('#cpw'),'Überblick,Partien,Üben')
   // Zurück: dieselbe Ansicht, derselbe Scrollstand
   await p.locator('#cpw .pgBack').click();assert.deepEqual(await p.evaluate(()=>[view,!!document.querySelector('#today').getClientRects().length,document.body.classList.contains('pgOn')]),['heute',true,false])
   // Gegenprobe: Bereichswechsel schließt auch gestapelte Seiten
   await p.evaluate(()=>cpOpen('lotte'));await p.locator('#cpw [data-prcard=open]').click();await p.locator('#sw [data-v="spielen"]').click()
   assert.deepEqual(await p.evaluate(()=>[view,SEITEN.stack.length,document.querySelectorAll('.pg:not(.hide)').length]),['spiel',0,0])
   // Nachgebauter Spieler: alle Karten in fester Reihenfolge, fremde Partien erst auf Knopfdruck
   await p.evaluate(()=>cpOpen('b7'));await p.waitForFunction(()=>document.querySelector('#cpw .cpname')?.textContent==='MeisterMuster')
   assert.equal(await cards('#cpw'),'strength,open,tac,end');assert.equal(await p.locator('#cpw [data-pr=manage]').count(),1);assert.deepEqual(asked,[],'Ohne Knopfdruck keine Abfrage')
   assert.match(await p.locator('#cpw [data-pr=find]').innerText(),/Rochiert früher/);await card('#cpw','tac')
   await fits('#cpw','Spieler');await clean('#cpw');await shot('spieler')
   await p.locator('#cpw [data-pract=look]').click();await p.locator('#cpw .tdCard[data-prplay]').first().waitFor()
   assert.equal(await count('#cpw [data-prload]'),0);assert.equal(await p.evaluate(()=>document.activeElement.id),'cpGamesH','Der Fokus bleibt bei den Partien')
   assert.equal(asked.length,1);assert.equal(await p.locator('#cpw [data-prplay]').count(),2);await fits('#cpw','Partien')
   if(full){
    // Geführt nachspielen und zurück zur selben Zeile
    await p.locator('#cpw [data-prplay="1"]').click();await p.locator('#gmNext').waitFor()
    assert.ok(!(await p.locator('#gmPanel').innerText()).includes('Großmeister'),'Kein Großmeister im Text');await clean('#gmPanel')
    assert.equal(await p.locator('#spback').getAttribute('aria-label'),'Zurück zum Profil')
    await p.locator('#spback').click();await p.locator('#cpw [data-prplay="1"]').waitFor()
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.prplay),'1');assert.equal(asked.length,1,'Geladene Partien bleiben')
    // Eigene Partie gegen ihn: Analyse
    await p.locator('#cpw [data-prgame="4"]').click();assert.deepEqual(await p.evaluate(()=>[view,opened.join(),$('trainingBack').title]),['game','4','Zurück zum Profil'])
    await p.locator('#trainingBack').click();await p.locator('#cpw [data-prgame="4"]').waitFor();assert.equal(await p.evaluate(()=>document.activeElement.dataset.prgame),'4')
    await p.keyboard.press('Escape');await p.evaluate(()=>goTab('heute'))
    // Quelle führt in die Suche mit diesem Namen
    await p.evaluate(()=>{SPV.eng='ok';engHint=()=>{SPV.eng='ok'};cpOpen('b7')});await p.locator('#cpw .prSource').click()
    await p.locator('#personw #bname').waitFor();assert.equal(await p.locator('#bname').inputValue(),'MeisterMuster')
    await p.evaluate(()=>$('personw').__close())
    // Auswertung: Punkte je Farbe aus allen Partien, Fehler nur aus analysierten. Ein Matt gegen ihn zählt als Patzer.
    const stats=await p.evaluate(()=>{const g=(side,score,ev)=>({side,score,opp:'x',at:1,end:'rook',elo:1700,d:{opening:side==='w'?'Italian Game: a':'French Defense: b',eval:ev}}),G=[g('w','1',[20,30,'#-3',-900]),g('w','½'),g('b','0',[10,900,900,900])]
     PR_GAMES.set('b7',{games:G});const S=prStats(G);return[S.n,S.w,S.d,S.l,S.pct('w'),S.pct('b'),S.an,S.moves,S.blun,S.top('w')]})
    assert.deepEqual(stats,[3,1,1,1,75,0,2,4,2,'Italian Game · 2'])
    await p.evaluate(()=>cpOpen('b7'));assert.match(await p.locator('#cpw [data-pr=find]').innerText(),/Weiß 75 % der Punkte, mit Schwarz 0 %/);assert.equal(await count('#cpw .prGet'),0,'Nach dem Laden kein Knopf mehr');assert.match(await card('#cpw','strength'),/Letzte 3 Partien/);await p.keyboard.press('Escape')
    // Üben startet im Gegner-Training mit der gewählten Aufgabe
    for(const [k,want] of [['explore','explore'],['quiz:w','quiz'],['rep:b','rep']]){
     await p.evaluate(()=>cpOpen('lotte'));await p.locator('#cpw [data-prtrain="'+k+'"]').click()
     await p.waitForFunction(m=>view==='gegner'&&PR.c?.id==='lotte'&&PR.mode===m,want)
    }
    await p.evaluate(()=>cpOpen('ben'));await p.locator('#prFarbe').click();assert.equal(await p.locator('#prStand').innerText(),'Schwarz · ohne Uhr')
    // Die Regel vom Brett: erst Knöpfe mit Wort und runden Ecken, darunter alles andere als gleich große Kreise in einer Reihe
    assert.deepEqual(await p.locator('#cpw .prActs').evaluate(n=>{const R=b=>b.getBoundingClientRect(),rund=b=>getComputedStyle(b).borderRadius==='50%',oben=[...n.querySelectorAll(':scope>.btn')],k=[...n.querySelectorAll('.prKreise>.btn')];return[oben.map(rund),k.length>=4,k.every(b=>rund(b)&&R(b).width===44&&R(b).height===44&&R(b).top===R(k[0]).top),R(k[0]).top>=R(oben[0]).bottom,k.every(b=>b.ariaLabel)]}),[[false],true,true,true,true],'Knöpfe und Kreise');await fits('#cpw .prActs','Knöpfe und Kreise');await p.evaluate(()=>{SPV.w=null})
    // Ausfall: verständliche Meldung, erneuter Versuch möglich
    await p.evaluate(()=>{PR_GAMES.clear();PF.pause.lichess=Date.now()+9e4;cpOpen('b7')});await p.locator('#cpw [data-prload]').click()
    await p.locator('#cpw .prGet [role=alert]').waitFor();assert.equal(await p.locator('#cpw [data-prload]').count(),1);assert.equal(await p.locator('#cpw [data-prload]').isEnabled(),true)
    await p.keyboard.press('Escape')
   }
   // Trainer: nur der Kopf und seine Worte, also keine Reihen
   await p.evaluate(()=>cpOpen('erna'));await p.waitForFunction(()=>document.querySelector('#cpw .prHead.cp-coach'));assert.equal(await rows('#cpw'),'');await clean('#cpw');await fits('#cpw','Trainer')
   // Du: derselbe Aufbau im Bereich Profil
   await p.evaluate(()=>cpOpen('held'));await p.locator('#tvgrid .prHead.cp-me').waitFor()
   assert.deepEqual(await p.evaluate(()=>[view,document.querySelectorAll('.pg:not(.hide)').length]),['coach',0])
   await p.waitForFunction(()=>TV.data)
   await p.evaluate(()=>{TV.data=window.demo;TV.sk=null;tvRender()})
   assert.equal(await rows('#tview'),'Überblick,Partien','Das Profil zeigt, Trainieren übt');assert.equal(await cards('#prMine'),'strength,open,tac,end,course,wins,coach')
   assert.equal(await p.locator('#tview .prElo:visible').count(),1,'Die Elo steht genau einmal')
   await fits('#tvgrid','Eigener Kopf');await fits('#prMine','Eigene Karten');await clean('#tview');await shot('eigenes',true)
   for(const id of ['strength','open','tac','end','course','wins','coach']){await p.locator('#prMine [data-prcard='+id+']').click();await clean('#prCard');if(full)await shot('karte-'+id,true);await p.keyboard.press('Escape')}
   assert.deepEqual(await p.evaluate(()=>['tvStats','tvBreakdown','tvtro','tvrate','prCloud','tvDevelopment','tvcosel','tvhello'].filter(id=>!document.querySelector('#prStore #'+id))),[],'Ausgeliehene Bausteine kehren zurück')
   assert.equal(await count('#tview [data-prtrain]'),0,'Keine Übung im Profil');assert.equal(await count('#prMine [data-prgame]'),4)
   // Eine Partie aus der Reihe führt zu ihrer Karte zurück, auch die Reihe steht wieder dort.
   await p.locator('#prMine [data-prgame="4"]').scrollIntoViewIfNeeded();const row=await p.locator('#meGames .tdShelf').evaluate(e=>e.scrollLeft)
   await p.locator('#prMine [data-prgame="4"]').click();assert.equal(await p.evaluate(()=>view),'game');await p.locator('#trainingBack').click()
   for(const wait of [0,250]){await p.waitForTimeout(wait);assert.deepEqual(await p.evaluate(()=>[view,PV.on,document.activeElement.dataset.prgame]),['coach',false,'4'],'Karte bleibt auch nach dem Nachladen')}
   assert.ok(Math.abs(await p.locator('#meGames .tdShelf').evaluate(e=>e.scrollLeft)-row)<3,'Die Reihe bleibt stehen')
   await tab('#prMine','games');assert.ok(await p.locator('#pview').isVisible());assert.equal(await p.locator('#prMine').isVisible(),false)
   await tab('#prTabs','over');assert.equal(await p.evaluate(()=>document.activeElement.dataset.td),'all');await tab('#prMine','games')
   await p.locator('#sw [data-v="trainer"]').click();await p.locator('#prMine').waitFor({state:'visible'});assert.equal(await p.evaluate(()=>PV.on),false,'Der Reiter Profil führt zum Überblick')
   if(full){
    // Spruch an Ort und Stelle, Erfolge gestapelt, Import als Seite
    assert.match(await p.locator('#prMotto').innerText(),/Spruch des Tages/);await p.locator('#prMotto').click();await p.locator('#cpq').fill('Verworfen');await p.keyboard.press('Escape');assert.match(await p.locator('#prMotto').innerText(),/Spruch des Tages/)
    await p.locator('#prMotto').click();await p.locator('#cpq').fill('Ich <b>opfere</b> gern.');await p.keyboard.press('Enter')
    assert.equal(await p.locator('#tvgrid .cpq q').innerText(),'Ich <b>opfere</b> gern.');assert.equal(await p.evaluate(()=>document.activeElement.id),'prMotto')
    await p.locator('#prMine [data-prcard=wins]').click();await p.locator('#tvc-ach').click();await p.locator('#achw .ach').first().waitFor();await fits('#achw','Erfolge')
    await p.keyboard.press('Escape');assert.ok(await p.locator('#prCard #tvtro').isVisible(),'Zurück eine Stufe');await p.keyboard.press('Escape');assert.ok(await p.locator('#prMine').isVisible())
    await p.locator('#tvgrid [data-prsrc]').click();assert.equal(await p.evaluate(()=>PV.on),false,'Quelle öffnet die Spielkonten, ohne das Profil zu verlassen');assert.ok(await p.locator('#impw #gcc').isVisible());assert.equal(await p.locator('.cedw:not(.hide)').count(),0)
    await p.locator('#impx').click();assert.ok(await p.locator('#prMine').isVisible())
   }
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Ein Profil für Figuren, Spieler, Trainer und dich, vier Breiten')
}
