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
     if(u.startsWith('/api/gm?'))return{ready:true,players:[{id:4100018,name:'Kasparov, Garry',fed:'RUS',elo:2812,games:31},{id:5,name:'Kasparova, Nona',fed:'BLR',elo:2000,games:0}]}
     if(u.includes('/games?')){const all=u.includes('wins=0'),off=+u.match(/offset=(\d+)/)[1];return{games:[...Array(off?1:3)].map((_,i)=>({...row(g),id:i||off?'other'+off+i+'x':g.id})),more:all&&!off}}
     if(u.endsWith('/save'))return{path:'Schachtrainer/Großmeister/Kasparov, Garry/Partie.pgn'}
     return g
    }
    engHint=()=>{SPV.eng='ok'};goTab('spielen');spSetup(null);SPV.grp='spezial';SPV.eng='ok';spRender()
    SPV.eng='ok';spEngPaint();spBuildOpen(document.querySelector('[data-spbuild=import]'))
   },game)
   await p.locator('#spImport #bname').fill('kasparov');await p.locator('#spImport #bname').press('Enter')
   const open=p.locator('#bfound [data-gm]')
   await open.waitFor()
   assert.equal(await open.count(),1,'Ohne Partien kein Knopf')
   await open.click()
   await p.locator('[data-gmgame=kaspTopa]').waitFor()
   assert.equal(await p.locator('[data-gmwins="1"]').getAttribute('aria-pressed'),'true','Zuerst die Gewinnpartien')
   await fits('#bfound','Partienliste');await shot('liste')
   if(full){
    await p.locator('[data-gmwins="0"]').click();await p.locator('[data-gmmore]').click()
    await p.waitForFunction(()=>document.querySelectorAll('[data-gmgame]').length===4)
    assert.equal(await p.locator('[data-gmmore]').count(),0)
    await p.locator('[data-gmhits]').click();assert.equal(await open.count(),1,'Zurück zu den Treffern');await open.click()
    await p.locator('[data-gmgame=kaspTopa]').waitFor()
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
   await p.locator('#spImport [data-gmgame=kaspTopa]').waitFor()
   assert.equal(await p.evaluate(()=>GMR===null&&document.activeElement.dataset.gmgame),'kaspTopa','Rückweg zur Partie in der Liste')
   // Gegenprobe: Bereichswechsel beendet das Nachspielen ohne Reste
   if(full){
    await p.locator('[data-gmgame=kaspTopa]').click();await p.locator('#gmNext').click()
    await p.evaluate(()=>setView('heute'));await p.waitForTimeout(600)
    assert.deepEqual(await p.evaluate(()=>[GMR,mode==='gm',!!document.querySelector('#gmPanel')]),[null,false,false])
   }
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Großmeisterpartien mit Liste, Schlüsselstellen, Erklärung und Rückweg, vier Breiten')
}
