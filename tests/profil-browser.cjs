/* Ein Profil für alle: dieselben Abschnitte und Knöpfe für Figuren, nachgebaute Spieler, Trainer und dich. Netz nachgestellt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),gm=require('./gm-fixture.json')
module.exports=async function profiles(browser,out){
 for(const width of [320,390,430,1280])for(const theme of ['light','dark']){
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
  const fits=async(sel,what)=>assert.deepEqual(await p.locator(sel).evaluateAll(els=>els.flatMap(el=>[...el.querySelectorAll('button,p,h3,h4,small,b,span,li')]).filter(b=>{
   const r=b.getBoundingClientRect(),s=getComputedStyle(b)
   return r.width&&!b.closest('.bar')&&(r.right>innerWidth+1||r.left<-1||b.matches('.prHead button,.prActs button,.prSec button,#prRecent button')&&r.height<44||b.tagName==='BUTTON'&&b.scrollWidth>b.clientWidth+1)
  }).map(b=>[b.className||b.tagName,b.textContent.slice(0,30),Math.round(b.getBoundingClientRect().height)])),[],what+' passt bei '+width)
  const clean=async sel=>assert.doesNotMatch(await p.locator(sel).innerText(),/\b(pr|gp|gm|tv|lp|dev)\.[a-z]|\{\w\}|undefined|NaN/,'Alle Texte vorhanden')
  const shot=(name,fullPage)=>out&&p.screenshot({path:path.join(out,'profil-'+name+'-'+width+'-'+theme+'.jpg'),quality:84,fullPage:!!fullPage})
  const parts=()=>p.locator('#cpw [data-pr]').evaluateAll(e=>e.map(x=>x.dataset.pr).join())
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdPreview').waitFor()
   await p.evaluate(()=>{
    const s=(blun,hang)=>({acc:70+blun,blun,mist:1,inacc:2,mmate:0,mot:{hang,mate:1,mated:0,other:0},ph:{o:[0,0,0,10],m:[blun,1,0,20],e:[0,0,1,8]}})
    const g=(id,black,source,opening)=>({id,source,white:'tester',black,result:'1-0',my_color:'w',played_at:1780000000-id*86400,opening,time_control:'rapid',summary:id===4?null:s(id%2,id)})
    TV.data={games:[g(1,'Lotte (≈800)','trainer','Italian Game: Giuoco'),g(2,'Lotte (≈800)','trainer','Italian Game'),g(3,'Fremder','lichess','Scotch Game'),g(4,'MeisterMuster','lichess','Pirc Defense')],tac:{n:20,rating:1030,themes:{}},srv:{backend:'none'}};TV.sk=null;window.demo=TV.data
    SP.bots=[{id:7,site:'lichess',name:'MeisterMuster',status:'ready',progress:100,msg:'',profile:{elo:2105,speed:'rapid',games:180,span:'2025–2026',fav_w:[['Italienisch',40],['Schottisch',20]],fav_b:[['Sizilianisch',50]],
     analysis:{analysed:25,moves:900,rates:{inacc:.06,mist:.03,blun:.012},phases:{eroeffnung:{n:300,inacc:.03,mist:.01,blun:.004},mittelspiel:{n:400,inacc:.07,mist:.03,blun:.015},endspiel:{n:200,inacc:.05,mist:.02,blun:.02}},style:{}},
     traits:[{key:'captures',z:1.6,value:.26,mean:.2,n:900,band:'rapid/2000'},{key:'castle_ply',z:-1.2,value:11.2,mean:14.9,n:900,band:'rapid/2000'}]}}]
    HJ.s.opp={lotte:{w:3,d:0,l:1,acc:[]}};loadBots=()=>{};window.opened=[];openSrvGame=id=>opened.push(id)
   })
   // Reisefigur: eigene Bilanz, keine leeren Abschnitte, keine Abfrage nach außen
   await p.evaluate(()=>cpOpen('lotte'));await p.locator('#cpw .prHead').waitFor()
   assert.equal(await parts(),'find,strength,open,games');assert.equal(await p.locator('#cpw button.prSource').count(),0)
   assert.match(await p.locator('#cpw [data-pr=strength]').innerText(),/3 : 1/,'Botpartien zählen nicht doppelt')
   await p.evaluate(()=>{HJ.s.opp={};cpOpen('lotte')});assert.match(await p.locator('#cpw [data-pr=strength]').innerText(),/2 : 0/,'Ohne Reisebilanz zählt der Server')
   assert.equal(await p.locator('#cpw [data-prgame]').count(),2);assert.equal(await p.locator('#cpw .btn.pri').count(),1)
   await fits('#cpw .ced-b','Figur');await clean('#cpw');await shot('lotte')
   // Nachgebauter Spieler: alle Abschnitte in fester Reihenfolge, Partien erst auf Knopfdruck
   await p.evaluate(()=>cpOpen('b7'));await p.waitForFunction(()=>document.querySelector('#cpw .cpname')?.textContent==='MeisterMuster')
   assert.equal(await parts(),'find,strength,open,tac,end,games,manage');assert.deepEqual(asked,[],'Vor dem Knopfdruck keine Abfrage')
   await p.locator('#cpw [data-pract=analyse]').click();await p.locator('#cpw [data-prplay]').first().waitFor()
   assert.equal(asked.length,1);assert.equal(await p.locator('#cpw [data-prplay]').count(),2)
   assert.match(await p.locator('#cpw [data-pr=find]').innerText(),/Rochiert früher/)
   await fits('#cpw .ced-b','Spieler');await clean('#cpw')
   await p.locator('#cpw .ced-b').evaluate(e=>e.scrollTop=0);await shot('spieler')
   if(full){
    // Geführt nachspielen und zurück zur selben Zeile
    await p.locator('#cpw [data-prplay="1"]').click();await p.locator('#gmPanel #gmNext').waitFor()
    assert.ok(!(await p.locator('#gmPanel').innerText()).includes('Großmeister'),'Kein Großmeister im Text');await clean('#gmPanel')
    assert.equal(await p.locator('#spback').innerText(),'Zurück zum Profil')
    await p.locator('#spback').click();await p.locator('#cpw [data-prplay="1"]').waitFor()
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.prplay),'1');assert.equal(asked.length,1,'Geladene Partien bleiben')
    // Eigene Partie gegen ihn: Analyse
    await p.locator('#cpw [data-prgame="4"]').click();assert.deepEqual(await p.evaluate(()=>opened),[4])
    // Quelle führt in die Suche mit diesem Namen
    await p.evaluate(()=>{SPV.eng='ok';engHint=()=>{SPV.eng='ok'};cpOpen('b7')});await p.locator('#cpw .prSource').click()
    await p.locator('#spImport #bname').waitFor();assert.equal(await p.locator('#bname').inputValue(),'MeisterMuster')
    await p.evaluate(()=>$('spImport').__close())
    // Vorbereiten und Spielen
    await p.evaluate(()=>cpOpen('lotte'));await p.locator('#cpw [data-pract=prep]').click();assert.equal(await p.evaluate(()=>view+'|'+PR.c.id),'gegner|lotte')
    await p.evaluate(()=>cpOpen('ben'));await p.locator('#cpw [data-pract=play]').click();assert.equal(await p.evaluate(()=>view+'|'+SPV.d.c),'spiel|ben')
    // Ausfall: verständliche Meldung, erneuter Versuch möglich
    await p.evaluate(()=>{PR_GAMES.clear();PF.pause.lichess=Date.now()+9e4;cpOpen('b7')});await p.locator('#cpw [data-prload]').click()
    await p.locator('#cpw [role=alert]').waitFor();assert.equal(await p.locator('#cpw [data-prload]').count(),1)
    await p.keyboard.press('Escape')
   }
   await p.evaluate(()=>cpOpen('erna'));await p.waitForFunction(()=>document.querySelector('#cpw .prHead.cp-coach'));await clean('#cpw');await fits('#cpw .ced-b','Trainer')
   // Du: kein eigenes Fenster, sondern der Reiter Profil mit demselben Kopf
   await p.evaluate(()=>cpOpen('held'));await p.locator('#tvgrid .prHead.cp-me').waitFor()
   assert.equal(await p.locator('#cpw').isVisible(),false);assert.equal(await p.evaluate(()=>view),'coach')
   await p.waitForFunction(()=>TV.data)
   await p.evaluate(()=>{TV.data=window.demo;TV.sk=null;tvRender()})
   assert.equal(await p.locator('#prMine [data-pr]').evaluateAll(e=>e.map(x=>x.dataset.pr).join()),'find,strength,open,tac,end')
   assert.equal(await p.locator('#prRecent [data-prgame]').count(),4)
   assert.equal(await p.locator('#tvgrid .tvMetric:visible').evaluateAll(e=>new Set(e.map(x=>Math.round(x.getBoundingClientRect().top))).size)<=1,true,'Werte nebeneinander')
   const order=await p.evaluate(()=>['.prHead','.prActs','#prMine','#tvgames','#prRecent','#tvDevelopment'].map(s=>document.querySelector('#tview '+s).getBoundingClientRect().top))
   assert.deepEqual(order,[...order].sort((a,b)=>a-b),'Reihenfolge im eigenen Profil')
   await fits('#tvgrid','Eigener Kopf');await fits('#prMine','Eigene Abschnitte');await clean('#tview');await shot('eigenes',true)
   if(full){
    await p.locator('#prMotto').click();await p.locator('#cpq').fill('Ich opfere gern.');await p.locator('#cpqs').click()
    assert.match(await p.locator('#tvgrid .cpq').innerText(),/opfere gern/)
    await p.locator('#tvgrid [data-prsrc]').click();assert.equal(await p.evaluate(()=>PV.on),true,'Quelle führt zu den Spielkonten')
   }
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Ein Profil für Figuren, Spieler, Trainer und dich, vier Breiten')
}
