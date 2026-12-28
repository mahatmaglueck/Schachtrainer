/* Elo im Profil: Mittelwert aus Lichess, Chess.com und Schachtrainer. Partien gegen Bots ändern nur den Anteil des Schachtrainers. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function elo(browser,out){
 await Promise.all([[320,568,'light','de'],[390,844,'dark','de'],[1280,800,'light','ru']].map(async([width,height,theme,lang])=>{
  seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:1050,eloN:14,eloH:[{t:1,r:1050,d:5}]}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=lang+' '+width;p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
   const mit=(rt,s={})=>p.evaluate(([rt,s])=>{TV.rt=rt;Object.assign(HJ.s,{elo:1050,eloN:14,eloH:[{t:1,r:1050}]},s);return[hjEloShown(),hjEloMix(),hjEloText()]},[rt,s]),w=(r,n=20)=>({r,n}),mix=l=>p.evaluate(l=>T('pr.mix',{l}),l)
   // Jede Quelle zählt gleich viel. Schnellschach vor Blitz, erst ab zehn Partien.
   assert.deepEqual(await mit({li:{rapid:w(1200),blitz:w(1500)},cc:{rapid:w(900)}}),[1050,await mix('Lichess 1200 · Chess.com 900 · Schachtrainer 1050'),'1050'],at)
   assert.deepEqual((await mit({li:{rapid:w(1900,9),blitz:w(1500)},cc:null})).slice(0,2),[1275,await mix('Lichess 1500 · Schachtrainer 1050')],'Zu wenige Partien zählen nicht')
   // Eine einzige Quelle braucht keine Erklärung. Der Startwert ohne gewertete Partie zählt nie mit.
   assert.deepEqual(await mit({}),[1050,'','1050']);assert.deepEqual(await mit({li:{rapid:w(1400)}},{elo:1400,eloN:0,eloH:[]}),[1400,'','–']);assert.deepEqual(await mit({},{elo:800,eloN:0,eloH:[]}),[null,'','–'])
   // Im Profil steht der Mittelwert genau einmal, darunter, woraus er besteht
   await mit({li:{rapid:w(1200)},cc:{rapid:w(930)}});await p.evaluate(()=>{tvRatings=async()=>{};goTab('trainer')});await p.locator('.prHead .prMix').waitFor()
   assert.deepEqual([(await p.locator('.prHead .prElo b').innerText()),await p.locator('.prHead .prMix').innerText()],['1060',await mix('Lichess 1200 · Chess.com 930 · Schachtrainer 1050')],at);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('.prMix').getBoundingClientRect().right<=innerWidth),true,at)
   if(out)await p.screenshot({path:path.join(out,`elo-${lang}-${width}-${theme}.jpg`),quality:84})
   // Ein Sieg gegen einen Bot ändert nur den Schachtrainer, und die Meldung sagt das dazu
   const g=await p.evaluate(()=>{goTab('spielen');spStart(spOpp('lotte'),'w','off');side='w';game.load('6k1/5ppp/8/8/8/8/8/R3K3 w Q - 0 1');game.move('Ra8#');const e=hjEloGame();return[e.d,e.txt,HJ.s.elo,hjEloShown()]})
   assert.ok(g[0]>0);assert.equal(g[2],1050+g[0]);assert.match(g[1],/Elo \(Schachtrainer\) → 10/);assert.equal(g[3],Math.round((1200+930+g[2])/3))
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 // Antwortet eine Plattform nicht, gilt ihr letzter Wert, solange das Konto dasselbe ist
 {seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:1,stgV:1,stg:99,elo:1000,eloN:3}});const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE'});try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)});await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()
  const nach=konto=>p.evaluate(async konto=>{window.__SERVER=true;ls.set('ot-tvr',JSON.stringify({t:0,li:{rapid:{r:1234,n:50}},cc:null,liName:'anna',ccName:''}));api=async()=>({user:{lichess:konto}});window.fetch=async()=>{throw Error('offline')};await tvRatings(true);return TV.rt.li?.rapid.r??null},konto)
  assert.equal(await nach('anna'),1234);assert.equal(await nach('bernd'),null,'Kein Wert von einem anderen Konto')
 }finally{await p.close()}}
 console.log('PASS: Elo als Mittelwert, drei Breiten, Herkunft, Botpartie und ausgefallene Plattform')
}
