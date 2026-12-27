/* Kreise unter dem Brett: Trainer an und aus, elektronisches Brett, bisherige Partien mit Ergebnis und Lupe. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function circles(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 const now=Math.floor(Date.now()/1000),game=(id,result,my,opp,sum)=>({id,source:'trainer',white:my==='w'?'tester':opp,black:my==='w'?opp:'tester',result,my_color:my,played_at:now-id*86400,opening:'Italian Game',summary:sum})
 const L='Lotte (≈600)',GAMES=[game(1,'1-0','w',L,{pz:2,ok:2}),game(2,'1-0','b',L,null),game(3,'1/2-1/2','w',L,null),game(4,'0-1','w','Ben (≈900)',null),...Array.from({length:12},(_,i)=>game(5+i,'0-1','b',L,null))]
 await Promise.all([[320,640,'light','de'],[390,844,'light','de'],[390,844,'dark','ru'],[768,1024,'light','de'],[1280,900,'dark','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR).map(async([width,height,theme,lang])=>{
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),shot=n=>out&&p.screenshot({path:path.join(out,`partiekreise-${n}-${lang}-${width}-${theme}.jpg`),quality:86})
  try{
   await p.route(/\/api\/games\?source=trainer/,r=>r.fulfill({json:{games:GAMES,total:GAMES.length}}))
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',coach:'erna','coach-on':'1'}))localStorage.setItem('ot-'+k,v);Object.defineProperty(navigator,'bluetooth',{configurable:true,value:{requestDevice:async()=>{throw new DOMException('x','NotFoundError')}}})},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdgo').waitFor();await p.evaluate(()=>{window.__SERVER=true;return loadOppResults()});await p.waitForFunction(()=>SP.gegen)
   const start=()=>p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');draw()});await start();await p.locator('#spKreise .krCo').waitFor()
   // 1 · Reihenfolge und Inhalt: Trainer, Brett, dann nur Lottes Partien, neueste zuerst, höchstens zwölf
   const K=await p.evaluate(()=>[...document.querySelectorAll('#spKreise button')].filter(b=>b.getClientRects().length).map(b=>({k:b.dataset.kr||b.id||'bt',t:b.closest('#playrow')?'':b.textContent.trim(),a:!!b.querySelector('.krA'),name:!!b.ariaLabel,r:(r=>[Math.round(r.width),Math.round(r.height)])(b.getBoundingClientRect())})))
   assert.deepEqual(K.slice(0,9).map(x=>[x.k,x.t,x.a]),[['co','',false],['bt','',false],['cohint','',false],['botEnd','',false],['botShare','',false],['botNotes','',false],['1','1',true],['2','0',false],['3','½',false]],'Kreise'+at);assert.equal(K.length,18);assert.ok(!K.some(x=>x.k==='4'),'Keine Partie gegen andere');assert.ok(K.every(x=>x.name&&x.r[0]===44&&x.r[1]===44),'Rund, groß genug und benannt'+at+JSON.stringify(K.slice(0,3)))
   // 2 · „Du spielst Weiß“ ist nicht mehr zu sehen, Vorleser hören es weiter. Die Reihe steht unter dem Brett, nichts ragt hinaus.
   assert.deepEqual(await p.evaluate(()=>{const l=document.querySelector('#olabel').getBoundingClientRect(),k=document.querySelector('#spKreise').getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect();return[l.width<=1,document.querySelector('#olabel').textContent.length>3,k.left>=0&&k.right<=innerWidth+1,innerWidth>1000||k.top>=b.bottom-1,document.documentElement.scrollWidth<=innerWidth+1,!!document.querySelector('#corow:not(.hide)')]}),[true,true,true,true,true,false],'Lage'+at);assert.equal(await p.evaluate(()=>{const e=document.querySelector('#cohint .hintCount');return !e.textContent&&!!e.getClientRects().length}),false,'Kein leerer Punkt');await shot('an')
   // Gewischt sind auch die letzten Partien ganz zu sehen. Die Werkzeuge tun, was sie taten, und zeigen, dass sie offen sind.
   await p.locator('#spKreise [data-kr="13"]').scrollIntoViewIfNeeded();assert.equal(await p.evaluate(()=>{const a=document.querySelector('#spKreise [data-kr="13"]').getBoundingClientRect(),b=document.querySelector('#spKreise').getBoundingClientRect();return a.right<=b.right+1&&a.left>=b.left}),true,'Letzte Partie erreichbar'+at);await shot('gewischt');await p.evaluate(()=>{document.querySelector('#spKreise').scrollLeft=0})
   for(const [id,sel] of [['botEnd','#presign'],['botNotes','#botDetail textarea'],['botShare','#botDetail details']]){await p.locator('#'+id).click();await p.locator(sel).first().waitFor();assert.equal(await p.locator('#'+id).getAttribute('aria-expanded'),'true');if(id==='botEnd')await shot('ende');await p.locator('#'+id).click();await p.locator('#botTools').waitFor({state:'hidden'})}
   // 3 · Trainer: ein Tipp schaltet aus, der nächste führt zur Auswahl
   assert.equal(await p.locator('.krCo').getAttribute('aria-pressed'),'true');await p.locator('.krCo').click();assert.deepEqual(await p.evaluate(()=>[CO.on,ls.get('ot-coach-on','1'),document.querySelector('.krCo').getAttribute('aria-pressed')]),[false,'0','false']);assert.equal(await p.locator('#spKreise .krG').count(),12,'Die Partien bleiben');await shot('aus')
   await p.locator('.krCo').click();await p.waitForFunction(()=>personOpen('coach'));await p.keyboard.press('Escape')
   // 4 · Brett: ohne Verbindung kommt die Auswahl, zurück geht es in die Partie
   await p.locator('#spKreise [data-bgan]').click();await p.locator('#bg-chessnut').waitFor();await p.keyboard.press('Escape');await p.locator('#spKreise [data-bgan]').waitFor()
   // 5 · Partie antippen: Analyse genau dieser Partie. Zurück steht die laufende Partie wieder da.
   await p.evaluate(()=>{game.move('e4');spSave?.();draw()});const fen=await p.evaluate(()=>game.fen());await p.evaluate(()=>{window.__an=[];pvAnalyse=id=>{__an.push(id);goTab('train')};window.pvBackTo=pvBackTo=f=>{window.__zurueck=f}});await p.locator('#spKreise [data-kr="2"]').click();assert.deepEqual(await p.evaluate(()=>__an),[2])
   await p.evaluate(()=>__zurueck());await p.locator('#spKreise .krCo').waitFor();assert.equal((await p.evaluate(()=>game.fen())).split(' ')[0],fen.split(' ')[0],'Laufende Partie bleibt'+at)
   // 6 · Woanders gibt es die Reihe nicht
   await p.evaluate(()=>goTab('train'));assert.deepEqual(await p.evaluate(()=>{const weg=!document.querySelector('#spKreise').getClientRects().length;setView('open');draw();return[weg,document.querySelector('#spKreise').classList.contains('bot'),document.querySelector('#olabel').getBoundingClientRect().width>1,document.querySelectorAll('#spKreise .krG,#spKreise .krCo').length]}),[true,false,true,0],'Trainer und Partien nur bei Bots')
   // 7 · Beim allerersten Brett ist das Menü offen (seit 1.95.2). Danach ist es am Handy zu: nur ⋯ in der Zugleiste. Ein Tipp holt die Kreise, die Wahl bleibt nach dem Neuladen. Am Rechner gibt es kein ⋯.
   await p.evaluate(()=>localStorage.removeItem('ot-kreise'));const neu=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame?kreise=zu'+(lang==='de'?'':'&lang='+lang));await p.locator('#tdgo').waitFor();await start();await p.locator('#bflip').waitFor()},zahl=()=>p.locator('#spKreise button:visible').count(),handy=width<700
   await neu();assert.ok(await zahl()>0,'Beim ersten Brett offen'+at);await p.evaluate(()=>goTab('heute'));
   await neu();assert.equal(await p.locator('#nav .krMehr').isVisible(),handy);assert.equal(await p.locator('#ntrack').isVisible(),!handy);assert.equal(await zahl()>0,!handy,'Zu am Handy, offen am Rechner'+at)
   assert.deepEqual(await p.evaluate(()=>{const n=document.querySelector('#nav').getBoundingClientRect(),L=[...document.querySelectorAll('#nav button')].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect());return[L.every(r=>r.right<=innerWidth+1&&r.height>=43.5&&r.width>=43.5),new Set(L.map(r=>Math.round(r.top))).size,document.documentElement.scrollWidth<=innerWidth+1]}),[true,1,true],'Zugleiste in einer Reihe'+at)
   if(handy){const y=()=>p.evaluate(()=>document.querySelector('#otext').getBoundingClientRect().top),zu=await y();await shot('zu');await p.locator('#nav .krMehr').click();assert.ok(await zahl()>5);assert.ok(await y()-zu>=44,'Geschlossen ist mehr Platz');assert.equal(await p.locator('#nav .krMehr').getAttribute('aria-expanded'),'true');await shot('auf');await neu();assert.ok(await zahl()>5,'Offen bleibt offen');await p.locator('#nav .krMehr').click();assert.equal(await zahl(),0)}
   assert.deepEqual(errors,[])
  }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
 }))
 console.log('PASS: Kreise unter dem Brett: Trainer, Brett, bisherige Partien, fünf Ansichten und Russisch')
}
