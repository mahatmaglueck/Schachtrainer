/* Nach der Geschichte fordern die Weltmeister heraus: letzte Karte in „Heute“, Absage ohne Nachteil, Stärke knapp über der eigenen,
   Eröffnung aus seinen Partien, Sieg, Sammlung im Profil, zweite Runde. Alle Partien sind erfunden. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
// 1…b6 stünde in keiner seiner Lieblingseröffnungen. Kommt der Zug, stammt er aus seinen Partien.
const GAMES=Array.from({length:3},(_,i)=>({w:'Muster, Gustav',b:'Steinitz, William',r:'0-1',d:'1886.01.11',n:String(i+1),m:'wm1886',e:'B00',s:'e4 b6 d4 Bb7 Nc3 e6 Nf3 Bb4 Bd3 Nf6',me:'b'}))
module.exports=async function challenge(browser,out){
 await Promise.all([[320,568,'dark','ru'],[390,844,'light','de'],[1280,900,'light','en']].map(r=>one(browser,out,...r)))
 console.log('PASS: Weltmeister fordern nach der Geschichte heraus, zuletzt in „Heute“, Sammlung im Profil')
}
async function one(browser,out,width,height,theme,lang){
 const at=' bei '+lang+' '+width,errors=[]
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1200,eloN:14}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'});p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let server_moves=0
 await p.route('**/api/champions',r=>r.fulfill({json:{need:20,list:[{id:'steinitz',n:'Wilhelm Steinitz',y:1886,games:3},{id:'lasker',n:'Emanuel Lasker',y:1894,games:0},{id:'fischer',n:'Bobby Fischer',y:1972,games:60}],me:{games:12}}}))
 await p.route('**/api/champions/*',r=>r.fulfill({json:{games:GAMES,matches:[]}}))
 await p.route('**/api/play/move',r=>{server_moves++;return r.fulfill({json:{uci:'b8c6',src:'maia',ms:1}})})
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),shot=x=>out&&p.screenshot({path:path.join(out,`wcduell-${x}-${lang}-${width}.png`)})
 const fits=async(sel,was)=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,was+' passt'+at);const L=p.locator(sel);assert.doesNotMatch((await L.allInnerTexts()).join(' '),/\b(wc|chp|rv|today)\.\w|\{\w\}|undefined|NaN|null/,was+at)
  assert.deepEqual(await L.locator('button:visible').evaluateAll(b=>b.filter(x=>{const r=x.getBoundingClientRect();return r.height<44||r.width<44}).map(x=>x.outerHTML.slice(0,90))),[],was+': große Tippflächen'+at)}
 const heute=()=>p.evaluate(()=>{goTab('heute');tdListPaint()}),karte=p.locator('#tdRow-wc')
 // Der Gegner steht vor dem Matt, der eigene Turm setzt es
 const ende=won=>p.evaluate(won=>{game.load(won===(side==='w')?'6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1':'r3k3/8/8/8/8/8/5PPP/6K1 b - - 0 1');game.move(won===(side==='w')?'Ra8':'Ra1');thinking=false;afterMove()},won)
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&MEHR.da&&typeof cpOpen==='function')
  // Vor dem Ende der Geschichte weiß niemand davon.
  assert.deepEqual([await karte.count(),await p.evaluate(()=>[allOpp().filter(c=>c.wc).length,wcTile().length,'wc' in HJ.s])],[0,[0,0,false]],'Erst nach der Geschichte'+at)
  await p.evaluate(()=>{HJ.s.done.heim1=Date.now()-3*864e5;hjSave()});await heute();await karte.waitFor()
  assert((await karte.innerText()).includes('Wilhelm Steinitz')&&(await karte.locator('.tdNow').innerText()).toLowerCase().includes((await T('wc.tag')).toLowerCase()),'Der Erste ist Steinitz'+at)
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#today .tdRow')].at(-1).dataset.row),'wc','Weltmeister stehen als Letztes'+at)
  assert.equal(await karte.locator('.btn:visible:not(.tdMore)').count(),0,'Karten in „Heute“ haben keine Knöpfe'+at);if(width<850)assert.match(await karte.locator('.tdav').evaluate(e=>getComputedStyle(e).backgroundImage),/wm-steinitz/,'Gesicht in der Karte'+at);await karte.scrollIntoViewIfNeeded();await shot('heute');await fits('#tdRow-wc','Heute')
  // Absagen: Die Karte geht, er wartet weiter unter den Bots, nach einer Woche fragt er wieder.
  await p.evaluate(()=>tdOpenCard('wc'));await p.locator('[data-wcno]').waitFor();await fits('#tdZoom','Frage');await shot('frage');await p.locator('[data-wcno]').click();await karte.waitFor({state:'detached'})
  assert.deepEqual(await p.evaluate(()=>[Math.round((HJ.s.wc.next-Date.now())/864e5),spLists().reise.some(c=>c.wc==='steinitz'),spLists().spezial.some(c=>c.wc),wcBeaten()]),[7,true,false,0],'Absage kostet nichts'+at)
  assert.deepEqual(await p.evaluate(()=>{const r=SP.recent;SP.recent=allOpp().filter(c=>!c.wc).map(spKey);const ids=spBots().map(x=>x.id);SP.recent=r;return[ids.slice(-2),ids.length<=SP_BOTS+1]}),[['bot-wc:steinitz','more'],true],'Auch unter den Bots ganz am Ende'+at)
  await p.evaluate(()=>{HJ.s.wc.next=Date.now()-1});await heute();await karte.waitFor()
  // Aus der Mitteilung der Nextcloud: seine Frage auf „Heute“. Ist sie beantwortet, seine Karte. Ein anderer Name führt nirgendwohin.
  assert.deepEqual(await p.evaluate(async()=>{const wo=()=>[view,TDL.open,prKey],r=[];goTab('trainer');await bellGo('wclasker');r.push(wo());await bellGo('wcsteinitz');r.push(wo());HJ.s.wc.next=Date.now()+9e8;goTab('trainer');await bellGo('wcsteinitz');r.push(wo());HJ.s.wc.next=Date.now()-1;goTab('trainer');await bellGo('duels');const d=$('today').querySelector('[data-td="wc"]').getBoundingClientRect();r.push([view,d.height>0&&d.top<innerHeight&&d.bottom>0]);return r}),[['coach',null,null],['heute','wc',null],['spiel',null,'wc:steinitz'],['heute',true]],'Weg aus der Mitteilung'+at);await heute();await karte.waitFor()
  // Annehmen: seine Karte, 100 Elo über der eigenen Zahl
  await p.evaluate(()=>tdOpenCard('wc'));await p.locator('[data-wcyes]').click();const los=p.locator('#cpw [data-pract=play]');await los.waitFor();await p.waitForFunction(()=>document.activeElement?.dataset.pract==='play')
  assert.deepEqual(await p.evaluate(()=>[prKey,spOpp(prKey).elo]),['wc:steinitz',1300],'Etwas stärker als 1200'+at);assert.match(await p.locator('#cpw .prElo').innerText(),/1300/,'Seine Stärke'+at);await fits('#cpw','Karte')
  assert.match(await p.locator('#cpw .prHead').getAttribute('style'),/wm-steinitz/,'Sein Gesicht'+at);await shot('karte')
  while(await p.evaluate(()=>prSettings().col)!=='w')await p.locator('#prFarbe').click();await los.click();await p.waitForFunction(()=>mode==='play'&&view==='spiel');await p.waitForFunction(()=>WCD.games.get('steinitz')?.length===3)
  await p.evaluate(()=>{game.move('e4');if(!afterMove())computer()});
  await p.waitForFunction(()=>game.history().length>=2);assert.equal(await p.evaluate(()=>game.history()[1]),'b6','Zug aus seinen Partien'+at);assert.equal(server_moves,0,'Dafür rechnet niemand'+at);await shot('partie')
  // Fortsetzen behält die Stärke, auch wenn sich die eigene Zahl inzwischen geändert hat.
  assert.deepEqual(await p.evaluate(()=>{spSave();HJ.s.elo=1500;spSelEnter('list');const neu=spOpp('wc:steinitz').elo;spResume();const alt=curChar().elo;HJ.s.elo=1200;return[neu,alt,game.history().length]}),[1600,1300,2],'Stärke bleibt während der Partie'+at)
  // Niederlage: Er bleibt dran.
  await ende(false);await p.waitForFunction(()=>game.__wc===1);assert.deepEqual(await p.evaluate(()=>[wcBeaten(),wcNow().id]),[0,'steinitz'],'Niederlage'+at)
  // Mit Vorgabe gewonnen zählt nicht, ehrlich gewonnen einmal.
  const neu=()=>p.evaluate(()=>{SP.c='wc:steinitz';side='w';SP.resume=null;SPV.d=null;setMode('play',true)})
  await neu();await p.evaluate(()=>{game.__odds='q'});await ende(true);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>wcBeaten()),0,'Vorgabe zählt nicht'+at)
  await neu();await ende(true);await p.waitForFunction(()=>wcBeaten()===1);const satz=await T('wc.won',{n:'Steinitz',k:1,m:10});await p.waitForFunction(t=>document.body.innerText.includes(t),satz);await shot('sieg')
  assert.deepEqual(await p.evaluate(()=>{wcAfter();return[HJ.s.wc.won,wcNow().id,curChar().n,!!wcCard()]}),[{steinitz:1},'lasker','Wilhelm Steinitz',false],'Einmal gezählt, der Nächste ist Lasker'+at)
  // Sammlung im Profil
  await p.evaluate(()=>goTab('trainer'));const kachel=p.locator('#prMine [data-prcard=wc]');await kachel.waitFor();assert((await kachel.innerText()).includes(await T('today.of',{n:1,m:10})),'Kachel'+at);/* Das Profil zeichnet sich beim Nachladen neu, deshalb suchen und rollen in einem Schritt */await p.waitForFunction(()=>{const e=document.querySelector('#prMine [data-prcard=wc]');e?.scrollIntoView({block:'center'});return !!e});await shot('profil');await kachel.click()
  const S=p.locator('#wcSet');await S.locator('[data-wcset]').first().waitFor();assert.deepEqual(await S.evaluate(w=>[w.querySelectorAll('[data-wcset]').length,w.querySelectorAll('.tdCard.done').length,w.querySelectorAll('.tdLock').length]),[10,1,8],'Besiegt, dran, verschlossen'+at);await fits('#wcSet','Sammlung');await shot('sammlung')
  assert.equal(await S.locator('[data-wcset=alekhine] b').innerText(),'Alekhine','Der Name wird nicht als Eröffnung übersetzt'+at)
  const hoch=await S.locator('.tdCard').evaluateAll(L=>[...new Set(L.map(x=>Math.round(x.getBoundingClientRect().height)))]);assert.equal(hoch.length,1,'Alle Kacheln gleich hoch: '+hoch+at)
  await S.locator('[data-wcset=fischer]').click();await p.waitForFunction(()=>document.querySelector('#cpw .cpname')?.textContent==='Bobby Fischer');assert.equal(await p.locator('#cpw [data-pract=play]').count(),0);await p.evaluate(()=>document.querySelector('#cpw').__close())
  // Von der Seite dessen, der dran ist, führt ein Weg zur Partie.
  await p.evaluate(()=>cpOpen('wc:lasker'));await p.locator('#cpw [data-pract=play]').click();await p.waitForFunction(()=>mode==='play'&&curChar().id==='wc:lasker');await p.evaluate(()=>{ls.set('ot-spsave','');goTab('trainer')});
  // Zweite Runde: wieder Steinitz, 50 Elo stärker als in der ersten
  assert.deepEqual(await p.evaluate(()=>{for(const c of WC_DUEL)HJ.s.wc.won[c.id]=1;HJ.s.elo=1200;return[wcNow().id,spOpp('wc:steinitz').elo,wcBeaten()]}),['steinitz',1350,10],'Zweite Runde'+at)
  // Nur die zehn Legenden fordern heraus. Ein alter Sieg gegen einen anderen Weltmeister zählt nicht mit und stört nicht.
  assert.deepEqual(await p.evaluate(()=>{HJ.s.wc.won={karpov:3};const r=[wcNow().id,wcBeaten(),allOpp().filter(c=>c.wc).map(c=>c.wc)],reihe=[];while(reihe.length<10){reihe.push(wcNow().id);HJ.s.wc.won[wcNow().id]=1}for(const c of WC_DUEL)HJ.s.wc.won[c.id]=1;delete HJ.s.wc.won.karpov;return[...r,reihe]}),['steinitz',0,['steinitz'],['steinitz','lasker','capablanca','alekhine','euwe','botvinnik','smyslov','tal','petrosian','fischer']],'Zehn Legenden'+at)
  // Neue Reise: Die Sammlung bleibt.
  assert.deepEqual(await p.evaluate(()=>{const d=HJ.s.done;HJ.s.done={};HJ.s.ngp=1;const r=[wcOn(),wcBeaten()];HJ.s.done=d;HJ.s.ngp=0;return r}),[true,10],'Neue Reise'+at)
  assert.deepEqual(errors,[])
 }catch(e){if(out)await p.screenshot({path:path.join(out,`wcduell-fehler-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
