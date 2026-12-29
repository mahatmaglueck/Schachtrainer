/* Zughilfe nach Spielstärke: Punkte bei 700, später bei 1000, keine bei 1400, bei 1800 dazu keine Hinweise ohne Nachfrage.
   Die Einstellung geht vor, im Duell gilt die Stufe des Schwächeren, der Trainer sagt einen Wechsel genau einmal. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function zughilfe(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4},pro:true,stgV:1,stg:99,elo:700,eloN:10}})
 await Promise.all([['erna','de',390],['fridolin','ru',320],['theo','ja',1280]].map(async([trainer,lang,width])=>{
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[],at=' bei '+trainer+' '+lang
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(([l,c])=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:c,'coach-on':'1'}))localStorage.setItem('ot-'+k,v)},[lang,trainer])
  // Punkte, die man wirklich sieht
  const punkte=(id='#board')=>p.evaluate(async id=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);return[...document.querySelectorAll(id+' square.move-dest:not(.oc)')].filter(e=>getComputedStyle(e,'::after').content!=='none').length},id)
  // Drei Partien mit dieser Elo
  const elo=e=>p.evaluate(e=>{HJ.s.elo=e;const L=[];for(let i=0;i<3;i++){HJ.s.eloN++;zhMessen();L.push(zhEigen())}return L},e)
  const partie=()=>p.evaluate(()=>{setView('spiel');spStart(spOpp('lotte'),'w','off')}).then(()=>p.waitForFunction(()=>mode==='play'&&game&&!thinking)).then(()=>p.waitForTimeout(900))
  const nimm=f=>p.evaluate(f=>{if(sel)playTap(sel);playTap(f)},f)
  const blase=()=>p.evaluate(()=>document.querySelector('#cotext').textContent)
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced);assert.equal(await p.evaluate(()=>coach().id),trainer)
   const T=k=>p.evaluate(k=>T(k),k)
   // 700: alle Felder, keine Ansage
   assert.deepEqual(await elo(700),[0,0,0]);await partie();await nimm('e2');assert.equal(await punkte(),2,'700'+at)
   // 1000: gewechselt wird erst nach der dritten Partie. Ein Ausreißer dazwischen zählt neu.
   assert.deepEqual(await p.evaluate(()=>{const L=[];for(const e of [1000,1000,700,1000,1000]){HJ.s.elo=e;HJ.s.eloN++;zhMessen();L.push(zhEigen())}zhMessen();L.push(zhEigen());return L}),[0,0,0,0,0,0],'Ausreißer'+at)
   assert.equal((await elo(1000))[0],1);await nimm('d2');assert.equal(await punkte(),0,'1000 sofort'+at);assert.equal(await blase(),await T('zh.1'));if(out)await p.screenshot({path:path.join(out,`zughilfe-1000-${lang}.png`)})
   // Neu zeichnen fängt das Warten nicht von vorn an.
   await p.waitForTimeout(1600);await p.evaluate(()=>draw());assert.equal(await punkte(),0);await p.waitForTimeout(1700);assert.equal(await punkte(),2,'1000 nach drei Sekunden'+at)
   await nimm('e2');assert.equal(await punkte(),0,'neue Figur, neues Warten'+at)
   // 1400: keine Punkte, die gewählte Figur bleibt markiert, unmögliche Felder gehen weiter nicht
   assert.deepEqual(await elo(1400),[1,1,2]);await p.evaluate(()=>coSay(''));await nimm('d2');assert.equal(await blase(),await T('zh.2'));await p.waitForTimeout(3200);assert.equal(await punkte(),0,'1400'+at)
   assert.equal(await p.locator('#board square.selected').count(),1);assert.equal(await p.evaluate(()=>{playTap('d6');return game.history().length}),0)
   await p.evaluate(()=>coSay(''));await nimm('e2');assert.equal(await p.locator('#cobub').isVisible(),false,'nur einmal gesagt'+at)
   // Mit der Tastatur bleiben die Felder abrufbar
   await p.evaluate(()=>{if(sel)playTap(sel);document.querySelector('#board').__kbSq='e2'});await p.focus('#board');await p.keyboard.press('Enter');await p.keyboard.press('ArrowUp');assert.ok(await punkte()>0,'Tastatur'+at);await p.evaluate(()=>document.activeElement.blur())
   // Die Einstellung geht vor
   for(const [w,n] of [['an',2],['aus',0],['auto',0]]){await p.evaluate(w=>ls.set('ot-zughilfe',w),w);await nimm('a2');assert.equal(await punkte(),n,w+at);await p.evaluate(()=>playTap('a2'))}
   await p.evaluate(()=>{HJ.s.zh.lv=0;ls.set('ot-zughilfe','aus')});await nimm('b2');assert.equal(await punkte(),0,'aus bei 700'+at);await p.evaluate(()=>{ls.set('ot-zughilfe','auto');HJ.s.zh.lv=2})
   // Duell: Es zählt die Stufe der Partie, nicht die eigene. „Immer an“ gilt dort nicht, „Immer aus“ schon.
   for(const [zh,w,n] of [[0,'auto',2],[2,'auto',0],[2,'an',0],[0,'aus',0],[undefined,'auto',2]]){
    await p.evaluate(([zh,w])=>{ls.set('ot-zughilfe',w);window.__SERVER=true;const d={id:7,my:'w',opp:'anna',oppName:'Anna',white:'Ich',black:'Anna',uci:[],status:'active',myTurn:true,rev:0,draw:'-',updated:1,created:1,zh};window.__api||=api;window.api=async(u,o)=>u==='/api/matches'?[]:u.startsWith('/api/matches/')?d:__api(u,o);return mtOpen(7,d)},[zh,w])
    await p.evaluate(()=>{sel=null;mtTap('e2')});assert.equal(await punkte(),n,'Duell '+zh+' '+w+at)}
   await p.evaluate(()=>{window.api=__api})
   // Übungen: 1800 bekommt nach einem Fehlversuch nur den Grund, die Frage erst auf „Tipp“
   for(const [e,frage] of [[1400,true],[1800,false]]){
    await elo(e);await p.evaluate(()=>{ls.set('ot-zughilfe','auto');delete HJ.s.zh.neu;goTab('heute');tacLeer();return soPlay({id:null,fen:'4k3/8/8/8/8/2n5/8/R3K2R b KQ - 0 1',moves:'c3e4 e1g1',rating:900,themes:'fork short',themes_de:[],review:1})});await p.waitForFunction(()=>TC.p&&TC.state==='try'&&!TC.busy,null,{timeout:5000}).catch(async()=>{throw Error(JSON.stringify(await p.evaluate(()=>[view,mode,TC.state,TC.busy,!!TC.p,!!TC.inject,TC.msg,document.querySelector('.hjdlg,dialog,.modal')?.innerText])))})
    await p.evaluate(()=>{tacTap('a1');tacTap('a2')});await p.waitForFunction(()=>TC.help);assert.equal(await p.evaluate(()=>TC.tipp||0),frage?1:0,'Hinweis bei '+e+at);await p.evaluate(()=>tacA());assert.ok(await p.evaluate(()=>TC.tipp)>0)}
   // Wer eine Figur gerade erst kennenlernt, sieht die Felder immer.
   assert.equal(await p.evaluate(()=>{const alt=TC.p;TC.p={lp:{id:3}};const n=zhStufe();TC.p=alt;return n}),0)
   // Auch das Analysebrett richtet sich danach.
   assert.equal(await p.evaluate(()=>{HJ.s.zh.lv=2;const e=document.createElement('div');e.style.width='200px';e.style.height='200px';e.id='probe';document.body.append(e);cgRender(e,{fen:new Chess().fen(),sel:'e2',onTap(){}});return e.classList.contains('zhAus')}),true)
   assert.deepEqual(errors,[],at)
  }finally{await p.close()}
 }))
 console.log('PASS: Zughilfe in vier Stufen, Wechsel nach drei Partien, Einstellung geht vor, im Duell zählt der Schwächere')
}
