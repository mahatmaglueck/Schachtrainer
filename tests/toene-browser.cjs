/* Moment am Brett: Kreuz und Häkchen am Feld, Sterne nur für allein gelöste Aufgaben, Töne im Takt der Animationen. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const HERO={xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}
// Grundreihenmatt ohne Schlag, dann ein Matt mit Schlag
const PZ=[{id:'t1',fen:'6k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1',moves:'a2a7 b1b8',rating:700,themes:'mateIn1',themes_de:['Matt in 1']},
 {id:'t2',fen:'1r4k1/5ppp/8/8/8/8/r4PPP/1R4K1 b - - 0 1',moves:'a2a7 b1b8',rating:700,themes:'mateIn1',themes_de:['Matt in 1']}]
module.exports=async function sounds(browser,out){
 seed({state:{lm:{},endg:{}},hero:HERO})
 const runs=[[390,844,'light','de','voll'],[320,568,'dark','de','aus'],[1280,800,'light','ru','dezent']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Kreuz, Häkchen, Sterne und Töne im Takt der Animationen, drei Effektstufen')
}
async function one(browser,out,width,height,theme,lang,fx){
 const de=lang==='de',at=fx+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let k=0;await p.route('**/api/tactics/next**',r=>r.fulfill({json:PZ[Math.min(k++,PZ.length-1)]}))
 await p.route('**/api/tactics/result**',r=>r.fulfill({json:{delta:0,rating:1000}}))
 await p.addInitScript(([l,fx])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx}))localStorage.setItem('ot-'+k,v)},[lang,fx])
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdgo').waitFor()
 const shot=n=>out&&p.screenshot({path:path.join(out,`toene-${n}-${width}-${theme}.jpg`),quality:84})
 const xy=async s=>{const r=await p.locator('#board cg-board').boundingBox(),f=await p.evaluate(()=>flip),x=s.charCodeAt(0)-97,y=+s[1]-1;return[r.x+((f?7-x:x)+.5)*r.width/8,r.y+((f?y:7-y)+.5)*r.height/8]}
 const tap=async s=>p.mouse.click(...await xy(s)),drag=async(a,b)=>{await p.mouse.move(...await xy(a));await p.mouse.down();await p.mouse.move(...await xy('d4'),{steps:4});await p.mouse.move(...await xy(b),{steps:4});await p.mouse.up()}
 const heard=()=>p.evaluate(()=>{const h=window.__ton;window.__ton=[];return h.map(x=>x[0])}),mark=()=>p.evaluate(()=>[...document.querySelectorAll('#board .cgok')].map(e=>e.className+' '+e.dataset.sq))
 const wait=ms=>p.waitForTimeout(ms)
 try{
  // 1 · Vor der ersten Berührung gibt es keinen Tonausgang, danach läuft er.
  assert.equal(await p.evaluate(()=>TON.ctx),null,'Ton erst nach einer Berührung')
  await p.mouse.click(2,2);await p.waitForFunction(()=>TON.ctx?.state==='running')
  await p.evaluate(()=>{window.__ton=[];const t=ton;ton=(n,o={})=>{window.__ton.push([n,o,performance.now()]);return t(n,o)}})
  // 2 · Falscher Zug: rotes Kreuz am Zielfeld, ein Aufsetzen, ein Fehlerton. Das Kreuz geht wieder weg.
  await p.evaluate(()=>{goTab('train');trainingOptions().find(o=>o[0]==='taktik')[4]()});await p.waitForFunction(()=>TC.state==='try');await wait(400)
  assert.deepEqual(await heard(),['zug'],'Der Zug des Gegners setzt einmal auf')
  await tap('b1');await tap('b7');await wait(300);assert.deepEqual(await mark(),['cgok no b7'],at);await shot('falsch')
  let h=await p.evaluate(()=>window.__ton.map(x=>[x[0],x[1].after]));await heard();assert.deepEqual(h,[['zug',190],['falsch',190]])
  await wait(1700);assert.deepEqual(await mark(),[])
  // 3 · Selbst korrigiert: Das Häkchen bleibt stehen, Sterne gibt es nicht. Ein Schritt zurück nimmt es weg und bleibt still.
  await tap('b1');await tap('b8');await p.waitForFunction(()=>TC.done);await wait(1500);assert.deepEqual(await mark(),['cgok stay b8'],'Häkchen bleibt')
  assert.deepEqual(await heard(),['zug','richtig'])
  assert.equal(await p.locator('.tdc').filter({hasText:/^0$/}).count(),0,'Keine nackte Null')
  await p.locator('#bp').click();await wait(300);assert.deepEqual(await mark(),[]);assert.deepEqual(await heard(),[],'Zurückblättern ist still')
  // 4 · Allein gelöst, gezogen statt getippt und mit Schlag: sofort hörbar, danach Sterne
  await p.locator('#navnext').click();await p.waitForFunction(()=>TC.state==='try'&&TC.p.id==='t2');await wait(400);await heard()
  await drag('b1','b8');await p.waitForFunction(()=>TC.done);await wait(100);await p.waitForFunction(()=>window.__ton.some(x=>x[0]==='stern'))
  await wait(fx==='voll'?800:300);h=await p.evaluate(()=>window.__ton.map(x=>[x[0],x[1].after??0]))
  if(fx==='voll')assert.ok(await p.locator('.fxl .fxp').count()>=9,'Sterne')
  assert.deepEqual([await mark(),await p.locator('.fxbad').count()],[['cgok stay b8'],0],'Nur ein Zeichen am Feld')
  await shot('richtig');await wait(500);h=await p.evaluate(()=>window.__ton.map(x=>[x[0],x[1].after??0]));await heard()
  assert.deepEqual(h[0],[fx==='aus'?'schlag':'zug',0],'Gezogene Figuren setzen sofort auf')
  const names=h.map(x=>x[0]).sort();assert.deepEqual(names,fx==='voll'?['explosion','schlag','stern','turm','zug']:fx==='dezent'?['schlag','stern','zug']:['schlag','stern'],at)
  if(fx==='voll')assert.equal(h.find(x=>x[0]==='stern')[1],750,'Die Sterne warten auf den Schlag-Effekt')
  // 5 · Jede Figur hat zum Bild ihren Ton, im selben Augenblick. Kleine Schläge und „dezent“ bleiben beim Treffer.
  const caps=await p.evaluate(()=>{const o=[];for(const piece of 'bprnqk')for(const q of ['','!','!!']){window.__ton=[];fxClear();const a=performance.now();fxCap({from:'a1',to:'d5',color:'w',piece,captured:'n',flags:''},'me',$('board'),q)
   o.push([piece+q,document.querySelectorAll('.fxl>*').length>0,window.__ton.map(x=>x[0]+(x[1].full?'+':'')).join(' '),window.__ton.every(x=>x[2]-a<60),window.__ton[1]?.[1].col??null])}window.__ton=[];fxClear();return o})
  const own={b:'schnitt',p:'bauern',r:'turm',n:'springer',q:'dame',k:'koenig'}
  for(const [key,seen,tones,now,col] of caps){
   const f=own[key[0]],q=key.slice(1);assert.equal(seen,fx!=='aus',key)
   assert.equal(tones,fx==='aus'?'':fx==='dezent'||!q?'schlag':q==='!'?`schlag ${f} explosion`:`schlag ${f}+ explosion+`,key+' '+at);assert.ok(now,key)
   if(fx==='voll'&&q)assert.equal(col,await p.evaluate(()=>flip?4:3),'Bauern laufen von der richtigen Linie los')
  }
  // 5b · Naschspiele: Ein Stück klingt wie ein leichter Schlag, ein leeres Feld wie jeder Zug.
  await p.evaluate(()=>{fxClear();mgStart('kuchen');MGS.set={solo:true,par:2,men:[{q:naSq('a1'),c:'w',t:'r'}],food:[[naSq('a4'),'f'],[naSq('d4'),'f']]};MGS.g=naGame(MGS.set);draw()});await wait(400);await heard()
  await tap('a1');await tap('b1');await wait(300);assert.deepEqual(await heard(),['zug'],'Leeres Feld '+at);await tap('b1');await tap('a1');await wait(300);await heard();await tap('a1');await tap('a4');await wait(300);assert.deepEqual(await heard(),['schlag'],'Kuchen '+at)
  // 6 · Der Klang selbst: hörbar, nie übersteuert, und der stärkste Moment liegt auf dem Bild.
  if(fx==='voll'){
   const wave=await p.evaluate(async()=>{const old={...TON},o={};try{for(const n of Object.keys(TONE))for(const full of [false,true]){const c=new OfflineAudioContext(1,22050*2.6,22050);tonUse(c);TON.out.gain.value=.55;TONE[n](.005,{full,val:3,col:3})
     const a=(await c.startRendering()).getChannelData(0);let top=0,best=0,when=0;for(let i=0;i+220<a.length;i+=220){let e=0;for(let j=0;j<220;j++){top=Math.max(top,Math.abs(a[i+j]));e+=a[i+j]**2}if(e>best){best=e;when=i/22.05}}o[n+(full?'+':'')]=[top,when]}}finally{Object.assign(TON,old)}return o})
   for(const [n,[top]] of Object.entries(wave)){assert.ok(top>.04,n+' ist zu leise: '+top);assert.ok(top<.8,n+' übersteuert: '+top)}
   const near=(n,ms,tol)=>assert.ok(Math.abs(wave[n][1]-ms)<=tol,`${n}: ${wave[n][1]} statt ${ms} ms`)
   near('schnitt',175,60);near('schnitt+',315,70);near('matt+',975,50);near('explosion+',20,60);near('schlag',10,40)
   // Alle großen Effekte gleichzeitig
   const all=await p.evaluate(async()=>{const old={...TON};try{const c=new OfflineAudioContext(1,44100,44100);tonUse(c);TON.out.gain.value=.55;for(const n of ['schlag','koenig','explosion','donner','herz','stern'])TONE[n](.005,{full:true,val:9});return Math.max(...(await c.startRendering()).getChannelData(0).map(Math.abs))}finally{Object.assign(TON,old)}});assert.ok(all<1,'Summe '+all)
  }
  // 7 · Sprung in eine andere Stellung bleibt still, eine Rochade klingt einmal.
  const quiet=await p.evaluate(()=>{const b=$('board'),keep=b.__cgCfg,B=b.__cgB,o=[];window.__ton=[];const run=(a,c,last)=>{b.__cgB=parse(c);b.__cgCfg={lastMove:last};b.__tonDid='';tonBoard(b,parse(a));o.push(window.__ton.length);window.__ton=[]}
   run('8/8/8/8/8/8/8/R3K3','r1bqkbnr/pppppppp/2n5/8/8/8/PPPPPPPP/RNBQKBNR',['b8','c6']);run('4k3/8/8/8/8/8/8/4K2R','4k3/8/8/8/8/8/8/5RK1',['e1','g1']);run('4k3/8/8/8/8/8/8/5RK1','4k3/8/8/8/8/8/8/4K2R',['e8','e7'])
   b.__cgCfg=keep;b.__cgB=B;return o});assert.deepEqual(quiet,[0,1,0])
  // 8 · Der Schalter steht bei den Trainern am Brett und gilt sofort, ganz unabhängig von den Effekten.
  await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off');openCoaches()});const box=p.locator('#cosound');await box.waitFor();assert.equal(await box.isChecked(),true)
  assert.equal(await p.locator('label:has(#cosound)').innerText(),await p.evaluate(()=>T('sound.board')));assert.ok((await p.locator('label:has(#cosound)').boundingBox()).height>=43.5,'Tippfläche');await shot('schalter')
  await box.uncheck();assert.equal(await p.evaluate(()=>{let n=0;const f=TONE.zug;TONE.zug=()=>n++;try{ton('zug');return[n,ls.get('ot-sound')].join()}finally{TONE.zug=f}}),'0,0')
  await box.check();assert.equal(await p.evaluate(()=>{let n=0;const f=TONE.zug;TONE.zug=()=>n++;try{ton('zug');return n}finally{TONE.zug=f}}),1)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
