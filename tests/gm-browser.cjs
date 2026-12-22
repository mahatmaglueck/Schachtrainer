/* Großmeisterpartien im echten Browser: Suche, Liste, Nachspielen, Rückweg, Breiten und Farbschemata. Die Engine ist nachgestellt. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),game=require('./gm-fixture.json')
module.exports=async function grandmasters(browser,out){
 for(const width of [320,390,430,1280])for(const theme of ['light','dark']){
  const full=width===390&&theme==='light'
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route(/^https:\/\/(lichess\.org|api\.chess\.com)\//,r=>r.fulfill({status:404,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:'{}'}))
  const fits=async(sel,what)=>assert.deepEqual(await p.locator(sel).evaluateAll(els=>els.flatMap(el=>[el,...el.querySelectorAll('button,p,h4,small,b')]).filter(b=>{
   const r=b.getBoundingClientRect()
   return r.width&&(r.right>innerWidth+1||r.left<-1||b.tagName==='BUTTON'&&(r.height<44||b.scrollWidth>b.clientWidth+1))
  }).map(b=>[b.id||b.textContent.slice(0,30),Math.round(b.getBoundingClientRect().right),Math.round(b.getBoundingClientRect().height)])),[],what+' passt bei '+width)
  const words=async()=>assert.doesNotMatch(await p.locator('#gmPanel').textContent(),/\b(gm|lp|own|think|find)\.\w|\{\w\}|undefined/,'Alle Texte vorhanden')
  const shot=name=>out&&p.screenshot({path:path.join(out,'gm-'+name+'-'+width+'-'+theme+'.jpg'),quality:84})
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame')
   await p.locator('#tdPreview').waitFor()
   await p.evaluate(g=>{
    window.gmCalls=[]
    const real=api,row=({san,eval:_,pgn,...x})=>x
    api=async(u,o)=>{
     if(!u.startsWith('/api/gm'))return real(u,o)
     gmCalls.push([u,o?.body])
     if(u.startsWith('/api/gm?')){
      if(window.gmState)return{ready:false,players:[],state:gmState}
      const x=new URLSearchParams(u.split('?')[1]),fed=x.get('fed')||'',off=+(x.get('offset')||0)
      const all=[{id:4100018,name:'Kasparov, Garry',fed:'RUS',elo:2812,rapid:2801,blitz:2790,born:1963,games:31},{id:5,name:'Kasparova, Nona',fed:'BLR',elo:2000,games:0},...Array.from({length:40},(_,i)=>({id:100+i,name:'Muster'+i+', Kasper',fed:i%2?'GER':'NOR',elo:2600-i,games:i,inactive:i===3}))].filter(p=>!fed||p.fed===fed)
      return{ready:true,players:all.slice(off,off+30),total:all.length,more:all.length>off+30,feds:[['GER',20],['NOR',20],['BLR',1],['RUS',1]]}
     }
     if(u.endsWith('/profile')){
      if(u.includes('/gm/5/'))return{player:{id:5,name:'Kasparova, Nona',fed:'BLR',elo:2000},record:[0,0,0],open:{},ends:{},moves:0,rated:0}
      return{player:{id:4100018,name:'Kasparov, Garry',fed:'RUS',elo:2812,rapid:2801,blitz:2790,born:1963},record:[18,10,3],open:{w:[['Ruy Lopez',9]],b:[['Sicilian Defense',12]]},ends:{rook:7,mixed:4},moves:1200,blunders:6,mistakes:14,rated:31}
     }
     if(u.includes('/games?')){const all=u.includes('wins=0'),off=+u.match(/offset=(\d+)/)[1];return{games:[...Array(off?1:3)].map((_,i)=>({...row(g),id:i||off?'other'+off+i+'x':g.id})),more:all&&!off}}
     if(u.endsWith('/save'))return{path:'Schachtrainer/Großmeister/Kasparov, Garry/Partie.pgn'}
     return g
    }
    engHint=()=>{SPV.eng='ok'};goTab('spielen');spSetup(null);SPV.grp='spezial';SPV.eng='ok';spRender()
    SPV.eng='ok';spEngPaint();spBuildOpen(document.querySelector('[data-spbuild=import]'))
   },game)
   await p.locator('#spImport #bname').fill('kasparov');await p.locator('#spImport #bname').press('Enter')
   const open=p.locator('#bfound [data-gm="4100018"]')
   await open.waitFor()
   assert.equal(await p.locator('#bfound [data-gm]').count(),8,'Acht Treffer in der gemeinsamen Suche');assert.match(await p.locator('[data-gmall]').innerText(),/42/)
   await fits('#bfound','Treffer')
   // Verzeichnis: alle Treffer, Land, Blättern und Rückweg
   await p.locator('[data-gmall]').click();await p.waitForFunction(()=>document.querySelectorAll('#bfound [data-gm]').length===30)
   await fits('#bfound','Verzeichnis');await shot('verzeichnis')
   assert.ok(await p.evaluate(()=>{const a=$('bgall').getBoundingClientRect(),b=document.querySelector('[data-gmhits]').getBoundingClientRect();return a.height>=44&&b.top-a.bottom>=8}),'Knöpfe groß genug und getrennt')
   assert.match(await p.locator('#bfound').innerText(),/· 1 Partie(?!n)/)
   if(full){
    await p.locator('[data-gmnext]').click();await p.waitForFunction(()=>document.querySelectorAll('#bfound [data-gm]').length===42)
    assert.equal(await p.locator('[data-gmnext]').count(),0)
    assert.match(await p.locator('#gmFed').innerText(),/Deutschland \(20\)/)
    await p.locator('#gmFed').selectOption('GER');await p.waitForFunction(()=>document.querySelectorAll('#bfound [data-gm]').length===20&&document.activeElement.id==='gmFed')
    await p.locator('[data-gmhits]').click();assert.equal(await p.locator('#bfound [data-gm]').count(),8)
    // Alle Großmeister ohne Suchwort
    await p.locator('#bgall').click();await p.waitForFunction(()=>document.querySelectorAll('#bfound [data-gm]').length===30)
    assert.match(await p.evaluate(()=>gmCalls.at(-1)[0]),/q=&fed=&offset=0/)
    // Großmeister ohne Partien: Profil ohne leere Abschnitte
    await p.locator('#bfound [data-gm="5"]').click();await p.waitForFunction(()=>PR_GM.get(5)?.d)
    assert.equal(await p.locator('#cpw [data-pract]').count(),0);assert.match(await p.locator('#cpw').innerText(),/keine Partien geladen/)
    await p.keyboard.press('Escape');assert.equal(await p.locator('#spImport').isVisible(),true,'Die Suche bleibt darunter offen')
    assert.equal(await p.evaluate(()=>document.body.classList.contains('modal-on')),true)
   }
   await open.click()
   await p.locator('#cpw [data-gmgame=kaspTopa]').waitFor()
   assert.equal(await p.locator('#cpw [data-pr]').evaluateAll(e=>e.map(x=>x.dataset.pr).join()),'strength,open,tac,end,games')
   assert.match(await p.locator('#cpw [data-pr=strength]').innerText(),/18 · 10 · 3/)
   assert.equal(await p.locator('#cpw a.prSource').getAttribute('href'),'https://ratings.fide.com/profile/4100018')
   assert.doesNotMatch(await p.locator('#cpw').innerText(),/\b(gm|pr)\.[a-z]|undefined|NaN/)
   assert.equal(await p.locator('[data-gmwins="1"]').getAttribute('aria-pressed'),'true','Zuerst die Gewinnpartien')
   await fits('#cpw .ced-b','Profil');await shot('profil')
   if(full){
    await p.locator('[data-gmwins="0"]').click();await p.locator('[data-gmmore]').click()
    await p.waitForFunction(()=>document.querySelectorAll('[data-gmgame]').length===4)
    assert.equal(await p.locator('[data-gmmore]').count(),0)
   }
   await p.locator('[data-gmgame=kaspTopa]').click()
   await p.locator('#gmPanel #gmNext').waitFor()
   assert.equal(await p.locator('#spImport').isVisible(),false,'Der Dialog ist zu')
   const keys=await p.evaluate(()=>GMR.keys.map(k=>k.i))
   assert.ok(keys.length>=3&&keys.length<=7,'Schlüsselstellen: '+keys)
   assert.ok(keys.every(i=>i%2===0),'Nur Züge des gewählten Großmeisters')
   await fits('#gmPanel','Einleitung');await words()
   await p.locator('#gmNext').click()
   await p.waitForFunction(()=>GMR.state==='ask')
   assert.equal(await p.locator('#bn').isDisabled(),true,'Der Zug des Großmeisters bleibt verborgen')
   assert.ok(!(await p.locator('#gmPanel').textContent()).includes(await p.evaluate(()=>de(GMR.san[GMR.keys[0].i]))))
   await shot('frage')
   // Zurückblättern ist erlaubt, ziehen erst wieder an der Schlüsselstelle
   await p.locator('#bp').click();assert.equal(await p.evaluate(()=>GMR.i),keys[0]-1);await p.locator('#bn').click()
   if(!full&&width!==1280){
    const u=await p.evaluate(()=>GMR.uci[GMR.keys[0].i])
    const box=await p.locator('#board').boundingBox()
    for(const s of [u.slice(0,2),u.slice(2,4)])await p.mouse.click(box.x+(s.charCodeAt(0)-96.5)*box.width/8,box.y+(8.5-s[1])*box.height/8)
    await p.waitForFunction(()=>GMR.state==='told')
    assert.equal(await p.evaluate(()=>GMR.hits),1,'Eigener Zug am Brett zählt')
   }else{await p.locator('#gmShow').click();await p.waitForFunction(()=>GMR.state==='told');assert.equal(await p.evaluate(()=>GMR.hits),0,'Gezeigter Zug zählt nicht')}
   await fits('#gmPanel','Erklärung');await words();await shot('erklaert')
   assert.ok(await p.locator('#ov line').count(),'Pfeil auf dem Brett')
   if(full){
    // Anderer Zug: Rückmeldung nennt beide Züge
    for(let n=1;n<keys.length;n++){
     await p.locator('#gmNext').click();await p.waitForFunction(n=>GMR.state==='ask'&&GMR.k===n,n)
     if(n===1){
      const [a,m]=await p.evaluate(()=>{const u=GMR.uci[GMR.keys[1].i],v=GMR.g.moves({verbose:true}).find(x=>x.from+x.to!==u.slice(0,4));gmAnswer(v.from+v.to);return[de(v.san),de(GMR.san[GMR.keys[1].i])]})
      await p.waitForFunction(()=>GMR.state==='told')
      const head=await p.locator('#gmPanel h4').textContent()
      assert.ok(head.includes(a)&&head.includes(m),head)
     }else{await p.locator('#gmShow').click();await p.waitForFunction(()=>GMR.state==='told')}
     if(process.env.SHOW)console.log((await p.evaluate(()=>[sanNum(GMR.fens[GMR.keys[GMR.k].i],[GMR.san[GMR.keys[GMR.k].i]]),GMR.told.why,GMR.told.head,...GMR.told.out])).join('\n   '))
    }
    await p.locator('#gmNext').click();await p.locator('#gmAgain').waitFor()
    if(process.env.SHOW)console.log(await p.locator('#gmPanel').innerText())
    await fits('#gmPanel','Abschluss');await words()
    if(await p.locator('#gmKeep').count()){
     await p.locator('#gmKeep').click();await p.waitForFunction(()=>GMR.kept)
     const notes=JSON.parse((await p.evaluate(()=>gmCalls.at(-1)))[1])
     assert.equal(notes.side,'w');assert.deepEqual(Object.keys(notes.notes).map(Number),keys.map(i=>i+1),'Kommentar gehört zum Zug des Großmeisters')
    }
   }
   await p.locator('#spback').click()
   await p.locator('#cpw [data-gmgame=kaspTopa]').waitFor()
   assert.equal(await p.locator('#spImport').isVisible(),true,'Suche und Verzeichnis liegen wieder darunter')
   await p.waitForTimeout(80)
   assert.equal(await p.evaluate(()=>GMR===null&&document.activeElement.dataset.gmgame),'kaspTopa','Rückweg zur Partie in der Liste')
   assert.deepEqual(await p.evaluate(()=>[$('cpw').inert,$('spImport').inert]),[false,true],'Das obere Fenster ist bedienbar, das untere gesperrt')
   // Gegenprobe: Bereichswechsel beendet das Nachspielen ohne Reste
   if(full){
    await p.locator('[data-gmgame=kaspTopa]').click();await p.locator('#gmNext').click()
    await p.evaluate(()=>setView('heute'));await p.waitForTimeout(600)
    assert.deepEqual(await p.evaluate(()=>[GMR,mode==='gm',!!document.querySelector('#gmPanel')]),[null,false,false])
   }
   if(full){
    // Ohne FIDE-Liste steht der Grund da, die Chess.com-Konten bleiben
    for(const [state,text] of [['empty',/Einstellungen → Schachtrainer/],['old',/neuere Schachtrainer Engine/],['off',/nicht erreichbar/]]){
     await p.evaluate(s=>{goTab('spielen');spSetup(null);SPV.grp='spezial';SPV.eng='ok';spRender();window.gmState=s;PF.q='';PF.cache.clear();spBuildOpen(document.querySelector('[data-spbuild=import]'))},state)
     await p.locator('#bname').fill('hikaru');await p.locator('#bname').press('Enter')
     await p.locator('[data-gmstate='+state+']').waitFor();assert.match(await p.locator('[data-gmstate]').innerText(),text)
     await p.locator('#bgall').click();await p.locator('#bfound [data-gmstate='+state+']').waitFor()
     await p.evaluate(()=>$('spImport').__close())
    }
   }
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Großmeister mit Verzeichnis, Profil, Partien, Schlüsselstellen, Erklärung und Rückweg, vier Breiten')
}
