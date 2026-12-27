/* Eine Partie nur mit Tastatur und Vorleser: Züge und Sprechblasen werden angesagt, und nach jedem Knopf geht es dort weiter, wo man gelandet ist. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function access(browser){
 const errors=[],hero={xp:100,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},stars:{},pro:true,stgV:1,stg:6}
 seed({state:{lm:{},endg:{}},hero})
 const open=async(w,h)=>{
  const c=await browser.newContext({locale:'de-DE',viewport:{width:w,height:h}}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/api/play/move',r=>r.fulfill({json:{uci:'e7e5',src:'maia',ms:1}}).catch(()=>{}))
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>HJ.synced&&$('tdLos'));await p.waitForTimeout(1500);return p
 }
 const wo=p=>p.evaluate(()=>{const e=document.activeElement;return e===document.body?'nirgends':e.classList.contains('cgb')?'brett':e.localName})
 const sagt=(p,re)=>p.waitForFunction(s=>new RegExp(s).test($('ansage').innerText||$('ansage').textContent),re.source)
 await Promise.all([
 (async()=>{
  const p=await open(1280,900)
  // „Training beginnen“ mit der Eingabetaste: Der Knopf verschwindet, der Fokus nicht.
  await p.focus('#tdLos');await p.keyboard.press('Enter');await p.waitForFunction(()=>view!=='heute');await p.waitForFunction(()=>document.activeElement!==document.body)
  // Partie: Bauer e2 nach e4, nur mit Tasten
  await p.evaluate(()=>{setView('spiel');spStart(spOpp('lotte'),'w','off')});await p.waitForTimeout(600);await p.focus('#board')
  await p.evaluate(()=>{$('board').__kbSq='e2'});for(const k of ['Enter','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(k)
  await sagt(p,/Bauer \(weiß\) von e2 nach e4/);await sagt(p,/\(schwarz\) von [a-h]\d nach [a-h]\d/);assert.equal(await wo(p),'brett','Der Fokus bleibt auf dem Brett')
  // Unbewegter Cursor: Ein neues Brett beginnt nicht auf dem Feld des alten.
  assert.deepEqual(await p.evaluate(()=>{const b=$('board'),um=l=>{b.blur();b.__cgCfg.lastMove=l;b.__cgCfg.selected=undefined;b.focus();return b.__kbSq};b.__kbEigen=0;return[um(['g1','f3']),um(undefined)]}),['f3','e2'])
  // Schlagen und Schach
  await p.evaluate(()=>{cgRender($('board'),{fen:'4k3/8/8/8/8/8/4q3/4R1K1 w - - 0 1'});cgRender($('board'),{fen:'4k3/8/8/8/8/8/4R3/6K1 b - - 0 1',last:'e1e2'})});await sagt(p,/Turm \(weiß\) von e1 nach e2, schlägt Dame \(schwarz\), Schach/)
  // Ein Gesicht öffnet das Profil auch mit der Eingabetaste, und die Rangliste klappt mit der Tastatur auf.
  await p.evaluate(()=>{const d=document.createElement('div');d.id='gesicht';d.innerHTML='<span class="coav"'+hjAv('ben')+'>B</span><button><span'+hjAv('ben')+'>B</span></button>';document.querySelector('main').append(d)})
  await p.waitForFunction(()=>document.querySelector('#gesicht>span').getAttribute('aria-label')==='Profil: Ben');assert.equal(await p.locator('#gesicht button [role=button]').count(),0)
  await p.focus('#gesicht>span');await p.keyboard.press('Enter');await p.waitForFunction(()=>$('cpw')?.querySelector('.cpname')?.textContent.includes('Ben'));await p.evaluate(()=>{$('cpw').__close();$('gesicht').remove()})
  assert.deepEqual(await p.evaluate(()=>{window.__SERVER=true;HJ.board={list:['Anna','Bodo'].map(name=>({name,xp:1,elo:900,cnt:{}}))};const d=document.createElement('div');d.innerHTML=hjBoardHTML();return[...d.querySelectorAll('button.hjrn')].map(b=>[b.querySelector('b').textContent,b.getAttribute('aria-expanded')])}),[['Anna','false'],['Bodo','false']])
  // Sprechblase: neuer Text einmal, gleicher Text nicht noch einmal
  const n=()=>p.evaluate(()=>[...$('ansage').children].filter(x=>x.textContent.includes('Probe')).length)
  await p.evaluate(()=>{$('otext').textContent='Probe eins'});await sagt(p,/Probe eins/);await p.evaluate(()=>{$('otext').innerHTML='<b>Probe</b> eins'});await p.waitForTimeout(600);assert.equal(await n(),1)
  await p.context().close()
 })(),
 (async()=>{
  // Mit dem Finger: Das Brett bekommt keinen Cursor, die Seite springt nicht.
  const p=await open(390,844);await p.click('#tdLos');await p.waitForFunction(()=>view!=='heute');await p.waitForTimeout(1700);assert.notEqual(await wo(p),'brett');assert.equal(await p.locator('.cgkbc').count(),0)
  // Rot und Grün unterscheiden sich auch ohne Farbe.
  const strich=await p.evaluate(()=>{const f=extArrows;mode='endg';extArrows=()=>[['x','e2e4'],['b','d2d4']];overlay();const r=[...$('ov').querySelectorAll('line')].map(l=>l.getAttribute('stroke-dasharray'));extArrows=f;return r});assert.deepEqual(strich,['0 .21',null])
  await p.context().close()
 })()])
 assert.deepEqual(errors,[])
}
