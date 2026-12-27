/* Sprechblasen im Spiel: Nichts verschwindet von selbst. Früheres rutscht nach unten, beim Scrollen gleitet es hinter das stehende Brett, weg geht es nur über das ✕. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),review=require('./review-fixture.cjs')
module.exports=async function sprechverlauf(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:true,stgV:1,stg:99,elo:900,eloN:14}})
 await Promise.all([[390,664,'light'],[768,1024,'light'],[1280,800,'dark']].map(s=>one(browser,out,...s)))
 console.log('PASS: Sprechblasen bleiben im Spiel, das Brett steht beim Scrollen, weg nur über das ✕, auch nach dem Fortsetzen')
}
async function one(browser,out,width,height,colorScheme){
 const p=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+width
 p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const bild=n=>out&&p.screenshot({path:path.join(out,`sprechverlauf-${n}-${width}.png`)})
 // Alles, was gerade zu lesen ist: oben das Aktuelle, darunter der Verlauf
 const alt=()=>p.evaluate(()=>[...document.querySelectorAll('#spAlt>div')].filter(e=>e.getClientRects().length).map(e=>[e.matches('.cobub')?'co':'foe',e.querySelector('p').textContent,e.querySelector('small')?.textContent||'']))
 const brett=id=>p.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();return{y:Math.round(r.top),unten:r.bottom,h:innerHeight}},id)
 const runter=async()=>{await p.evaluate(()=>scrollTo(0,1e6));await p.waitForTimeout(80)}
 try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus','coach-on':'1'}))if(!localStorage.getItem('ot-'+k))localStorage.setItem('ot-'+k,v)})
  const auf=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)};await auf()
  // Partie gegen einen Bot. Sprüche und Züge kommen hier fest, damit nichts vom Zufall abhängt.
  await p.evaluate(()=>{window.__sagt=['Mein Bauer rennt!','','Deine Dame macht mir Angst.'];pickSay=(c,r,w)=>w==='bot'?window.__sagt.shift()||'':'';coReview=async()=>{coSay('Trainer schaut hin …','think');coSay(window.__lob||'','praise');window.__lob='';return false}
   charMove=()=>{const mv=window.__ant.shift();setTimeout(()=>{const r=game.move(mv);SP.say=pickSay(null,r,'bot');thinking=false;draw()},30)}
   window.__ant=['e5','Nc6','Nf6','a6'];fillSay=()=>'Hallo, ich bin Lotte!';goTab('spielen');spStart(spOpp('lotte'),'w','off')})
  assert.deepEqual(await alt(),[],'Am Anfang nichts Früheres'+at);assert.equal(await p.locator('#spAlt').isVisible(),false)
  const zug=async(a,b,n)=>{await p.evaluate(([a,b])=>{doHuman({from:a,to:b})},[a,b]);await p.waitForFunction(n=>game.history().length===n&&!thinking,n)}
  await p.evaluate(()=>{window.__lob='Schöner erster Zug.'});await zug('e2','e4',2)
  assert.deepEqual(await alt(),[['foe','Hallo, ich bin Lotte!','']],'Die Begrüßung bleibt'+at);assert.equal(await p.locator('#otext .obtx>p').textContent(),'Mein Bauer rennt!');assert.equal(await p.locator('#cotext').textContent(),'Schöner erster Zug.')
  await zug('g1','f3',4)
  assert.deepEqual((await alt()).slice(0,2).map(x=>x[1]).sort(),['Mein Bauer rennt!','Schöner erster Zug.'],'Beide Stimmen bleiben'+at);assert.ok((await alt()).slice(0,2).every(x=>x[2]==='Zug 1'),'Mit Zugnummer'+at)
  await p.evaluate(()=>{window.__lob='Der Läufer steht gut. '.repeat(14)});await zug('f1','c4',6);await zug('d2','d3',8)
  let a=await alt();assert.equal(a.length,5);assert.equal(a.at(-1)[1],'Hallo, ich bin Lotte!','Das Neueste oben'+at);assert.ok(!a.some(x=>x[1].includes('schaut hin')),'„schaut hin …“ ist keine Rede')
  assert.ok(await p.evaluate(()=>[...document.querySelectorAll('#spAlt p')].every(e=>Math.round(e.clientHeight/parseFloat(getComputedStyle(e).lineHeight))<=3)),'Höchstens drei Zeilen'+at)
  await bild('oben')
  // Beim Scrollen steht das Brett, die Blasen gleiten dahinter
  await runter();let b=await brett('board');if(width<960)assert.equal(b.y,0,'Brett steht oben'+at);assert.ok(b.y>=0&&b.unten<=b.h,'Brett ganz zu sehen'+at)
  assert.ok(await p.evaluate(()=>{const e=document.querySelector('#spAlt>div:last-child').getBoundingClientRect(),nav=[...document.querySelectorAll('nav')].map(n=>n.getBoundingClientRect()).find(r=>r.top>innerHeight/2&&r.height);return e.bottom<=(nav?nav.top:innerHeight)&&e.top>=(innerWidth<960?document.querySelector('#board').getBoundingClientRect().bottom:0)}),'Die erste Blase ist erreichbar'+at)
  if(width<960)assert.ok(await p.evaluate(()=>{const r=document.querySelector('#board').getBoundingClientRect();return[.1,.5,.9].every(y=>[1,.5*r.width,r.width-2].every(x=>document.elementFromPoint(r.left+x,r.top+r.height*y)?.closest('.bbox')))}),'Nichts liegt über dem Brett'+at)
  await bild('unten');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Nicht zu breit'+at)
  // ✕ nimmt genau eine weg, im Verlauf wie oben
  const x=p.locator('#spAlt>div:last-child .sayx');assert.ok((await x.boundingBox()).height>=43.5);await x.click();assert.equal((await alt()).length,4);assert.ok(!(await alt()).some(x=>x[1].startsWith('Hallo')));assert.equal(await p.evaluate(()=>!!document.activeElement.closest('#spAlt')),true,'Fokus bleibt'+at)
  await p.evaluate(()=>{SP.say='Das liest keiner.';coSay('Das auch nicht.','');draw()});const vor=(await alt()).length
  await p.locator('#otext .sayx').click();await p.locator('#cobub .sayx').click();await p.evaluate(()=>draw());assert.equal((await alt()).length,vor,'Geschlossenes kommt nicht wieder'+at)
  // Fortgesetzte Partie: der Verlauf ist noch da
  await p.evaluate(()=>{coSay('Bis gleich!','');spSave()});await auf();await p.evaluate(()=>{goTab('spielen');spResume?.()});await p.waitForFunction(()=>typeof game!=='undefined'&&game?.history().length===8)
  a=await alt();assert.equal(a[0][1],'Bis gleich!','Nach dem Fortsetzen'+at);assert.equal(a.length,vor+1)
  // Neue Partie beginnt leer
  await p.evaluate(()=>{spStart(spOpp('ben'),'w','off')});assert.deepEqual(await alt(),[],'Neue Partie, neuer Verlauf'+at)
  // Minispiel
  await p.evaluate(()=>{goTab('held');mgStart('bauern');MGS.say='Los!';MGS.co='Zähle die Schritte.';draw();MGS.mine=1;MGS.say='Oh!';MGS.co='Gut so.';draw()});assert.deepEqual((await alt()).map(x=>x[1]).slice(0,2).sort(),['Los!','Zähle die Schritte.'],'Minispiel'+at)
  await p.locator('#otext .cobub .sayx').click();await p.evaluate(()=>{MGS.co='Weiter.';draw()});assert.ok(!(await alt()).some(x=>x[1]==='Gut so.'),'Geschlossen im Minispiel'+at)
  // Lernen hat keinen Verlauf. Das Analysebrett steht beim Scrollen ebenso
  await p.evaluate(()=>tvGo('tac'));assert.deepEqual(await alt(),[]);await p.evaluate(review);await p.locator('#zboard').waitFor();await runter()
  if(width<960)assert.equal((await brett('zboard')).y,0,'Analysebrett steht'+at)
  // Wer in ein Feld tippt, hat den ganzen Platz über der Tastatur
  if(width<700){
   await p.evaluate(()=>{goTab('spielen');spStart(spOpp('lotte'),'w','off');const i=document.createElement('input');i.id='tipp';document.querySelector('.bwrap').append(i);for(let n=0;n<9;n++)coSay('Satz '+n,'')})
   const art=()=>p.evaluate(()=>getComputedStyle(document.querySelector('.bbox')).position);assert.equal(await art(),'sticky');await p.locator('#tipp').focus();assert.equal(await art(),'relative')
   assert.ok(await p.evaluate(()=>parseFloat(getComputedStyle(document.getElementById('spKreise')).scrollMarginTop))<20,'Die Suche rückt beim Tippen ganz nach oben')
   // Danach springt es nicht über das, was man gerade antippt. Erst wieder oben bleibt es stehen
   await runter();await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(80);assert.equal(await art(),'relative','Kein Sprung nach dem Tippen');await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(80);assert.equal(await art(),'sticky','Oben steht es wieder')
  }
  assert.deepEqual(errors,[])
 }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
