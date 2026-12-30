/* Gegen einen Gegner spielen: An jedem Brett, dessen Aufgabe sich zu zweit spielen lässt, steht es im Menü „Mehr“ und legt die Auswahl E-Brett, Name und Zurück
   darüber. Geprüft wird an allen Brettansichten (menueband-browser.cjs), was es dort anbietet, dazu Einladen, das Spiel am selben Gerät, das elektronische Brett,
   die ausgespielte Stellung am eigenen und an zwei Geräten und der Weg zurück zur Aufgabe. */
const assert=require('node:assert/strict'),path=require('node:path')
const {seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{ANSICHT,oeffne}=require('./menueband-browser.cjs')
// Nirgends: wo schon ein Mensch gegenübersitzt, in Prüfungen, gegen die Uhr, bei Minispielen für eine Person und ohne Aufgabe
const SOLL={lernen:['erklaert','selbst','frei','lektion','lektionFertig'],partie:['bot','botEnde','nachbesprechung','gegner','gegnerLernen','gegnerUeben','duellplan','partie'],meister:['nachspielen'],
 stellung:['gegnerZug','endspiel','taktik','geloest','karte','uebung','offen','nachspielenEnde','analyse','fehlerPuzzle'],mini:['minispiel','wuerfel'],'':['freund','zuzweit','zuzweitOhneBrett','zuzweitLernen','endspielUhr','pruefung','miniZuzweit','naschen','eigeneFehler']}
const KL='#krMenue ',LEUTE=[{id:'ben',name:'Ben <b>'},{id:'bea',name:'Bea'}]
module.exports=async function gegner(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 assert.deepEqual(Object.values(SOLL).flat().sort(),Object.keys(ANSICHT).sort(),'Jede Brettansicht hat hier ihren Platz')
 const art=n=>Object.keys(SOLL).find(k=>SOLL[k].includes(n)),N=Object.keys(ANSICHT)
 await Promise.all([0,1,2,3].map(async t=>{for(const n of N.filter((_,i)=>i%4===t))await seite(browser,{width:t%2?390:1280,height:800},'de',n,async p=>{
  await p.waitForFunction(x=>!!document.querySelector('[data-kr=gg]')===x&&(ggZiel()?.art||'')===(x?ggZiel().art:''),!!art(n)).catch(()=>{});assert.deepEqual(await p.evaluate(()=>[ggZiel()?.art||'',kmListe([...document.querySelectorAll('#spKreise,#zkreise')].find(e=>e.getClientRects().length)).filter(b=>b.dataset.kr==='gg').length]),[art(n),+!!art(n)])})}))
 // Minispiele zu zweit und ihr Weg zurück: minizuzweit-browser.cjs
 // Zurück am Brett: von jeder Aufgabe wieder zu ihr. Eine gelöste Taktik macht der nächsten Platz, eine nachgespielte Partie beginnt von vorn, und wo die App selbst zieht, darf die Stellung weiter sein.
 const weg=N.filter(n=>art(n)&&art(n)!=='mini'&&n!=='botEnde'),frei=['geloest','nachspielenEnde','gegnerUeben','gegnerLernen']
 await Promise.all([0,1,2,3].map(async t=>{for(const n of weg.filter((_,i)=>i%4===t))await seite(browser,{width:390,height:844},'de',n,async p=>{
  if(n==='bot')await p.evaluate(()=>{game.move('e4');game.move('e5');draw()});const st=()=>p.evaluate(()=>JSON.stringify([view,mode,bzActive()?zVarStartFen():curFullFen()])),vor=await st(),gleich=s=>frei.includes(n)?JSON.stringify(JSON.parse(s).slice(0,2)):s
  await p.evaluate(()=>ggHier(ggZiel(),'Mila'));await p.waitForFunction(()=>mode==='duo');await p.locator('#spback').click();await p.waitForFunction(()=>mode!=='duo');for(let i=0;i<40&&gleich(await st())!==gleich(vor);i++)await p.waitForTimeout(50);await p.waitForTimeout(350);assert.equal(gleich(await st()),gleich(vor))})}))
 await Promise.all([[390,844,'light','de'],[1280,900,'dark','de'],[320,640,'light','ru']].map(r=>wege(browser,out,...r)))
 console.log('PASS: Gegen einen Gegner spielen: an '+(N.length-SOLL[''].length)+' von '+N.length+' Brettern, Einladen, E-Brett, selbes Gerät, Stellung ausspielen und zurück')
}
async function seite(browser,viewport,lang,ansicht,f,colorScheme='light'){
 const p=await browser.newPage({viewport,colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 try{await p.addInitScript(fake);await oeffne(p,ansicht,lang);await f(p);assert.deepEqual(errors,[])}catch(e){throw Object.assign(e,{message:`${ansicht} bei ${lang} ${viewport.width}: ${e.message} ${errors.join('\n')}`})}finally{await p.close()}
}
async function wege(browser,out,width,height,theme,lang){
 const vp={width,height},T=(p,k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),bild=async(p,n)=>{if(out)await p.screenshot({path:path.join(out,`gegner-${n}-${lang}-${width}.png`)})}
 const auf=async p=>{const zen=await p.evaluate(()=>bzActive());await p.locator(zen?'#zkreise [data-krmehr]':'#spKreise [data-krmehr]').click();await p.locator(KL+'[data-km]',{hasText:await T(p,'gg.t')}).click();await p.locator(KL+'[data-gg=brett]').waitFor()}
 const netz=p=>p.evaluate(L=>{window.__SERVER=true;window.__post=[];const a0=api;api=async(u,o)=>{
  if(u.startsWith('/api/players')){const q=decodeURIComponent(u.split('q=')[1]).toLowerCase();return L.filter(x=>x.name.toLowerCase().startsWith(q)||x.id==='ben'&&q==='ben@hier.example')}
  if(u==='/api/pairs'&&o?.method==='POST'){const d=JSON.parse(o.body);__post.push(['pairs',d]);return window.__d={id:7,status:'ask',own:true,with:{uid:d.to,name:'Ben'},my:d.side,line:d.line,half:d.half,stage:d.stage,moves:[],turn:false,note:{f:{},t:[]},run:1,rev:1,since:1,updated:1}}
  if(u==='/api/pairs/7/move'){const d=JSON.parse(o.body);__d={...__d,moves:[...__d.moves,d.move],turn:false,rev:__d.rev+1};return __d}
  if(u==='/api/pairs/7/next'){const d=JSON.parse(o.body);__post.push(['next',d]);__d={...__d,moves:[],run:__d.run+1,my:d.swap?(__d.my==='w'?'b':'w'):__d.my,rev:__d.rev+1};__d.turn=__d.my==='w';return __d}
  if(u.startsWith('/api/pairs/7'))return __d
  if(u==='/api/matches'){if(o?.method!=='POST')return[];const d=JSON.parse(o.body);__post.push(['matches',d]);return{id:41,my:d.color,opp:d.opponent,oppName:'Ben',white:'René',black:'Ben',uci:[],status:'open',myTurn:false}}
  if(u.startsWith('/api/matches/'))return{id:41,my:'w',opp:'ben',oppName:'Ben',white:'René',black:'Ben',uci:[],status:'open',myTurn:false}
  return a0(u,o)}},LEUTE)
 const feld=(p,f)=>p.evaluate(f=>{const o=document.querySelector('#board cg-board').getBoundingClientRect(),x='abcdefgh'.indexOf(f[0]),y=+f[1]-1;return[o.left+(flip?7.5-x:x+.5)*o.width/8,o.top+(flip?y+.5:7.5-y)*o.height/8]},f).then(r=>p.mouse.click(...r))
 // Erst klicken, wenn das Brett nach dem Wechsel an seinem Platz steht
 const ruhig=p=>p.waitForFunction(()=>{const r=JSON.stringify(document.querySelector('#board cg-board').getBoundingClientRect()),g=window.__ort===r;window.__ort=r;return g},null,{polling:80})
 const zug=async(p,u)=>{await ruhig(p);const n=await p.evaluate(()=>ZZ.g.history().length);await feld(p,u.slice(0,2));await feld(p,u.slice(2,4));await p.waitForFunction(n=>ZZ.g.history().length===n+1,n)}
 const imBild=p=>p.evaluate(()=>{const b=$('krMenue').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&[...document.querySelectorAll('#krMenue :is(button,input)')].every(e=>e.getBoundingClientRect().height>=43.5&&e.scrollWidth<=e.clientWidth+1)})
 // 1 · Eröffnung: Die Auswahl liegt über dem Menü, Zurück und Escape führen dorthin, jemand wird eingeladen
 await seite(browser,vp,lang,'selbst',async p=>{await netz(p);await auf(p)
  assert.deepEqual(await p.locator(KL+'.krZeile').allInnerTexts().then(L=>L.map(x=>x.trim())),[await T(p,'gg.brett'),await T(p,'gg.name'),await p.evaluate(()=>trRaw('Zurück'))]);assert.equal(await imBild(p),true);await bild(p,'auswahl')
  await p.keyboard.press('ArrowDown');assert.equal(await p.evaluate(()=>document.activeElement.dataset.gg),'name');await p.locator(KL+'[data-gg=zurueck]').click();assert.equal(await p.evaluate(()=>kmListe(KM.row)[document.activeElement.dataset.km]?.dataset.kr),'gg','Zurück ins Menü, auf derselben Zeile')
  await p.keyboard.press('Enter');await p.locator(KL+'[data-gg=name]').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'ggN');await p.setViewportSize({width,height:height-120});assert.equal(await p.locator('#ggN').isVisible(),true,'Die Tastatur schließt das Feld nicht');await p.setViewportSize(vp)
  await p.keyboard.type('be');await p.locator(KL+'[data-ggto]').nth(1).waitFor();assert.deepEqual(await p.locator(KL+'[data-ggto]>span:nth-child(2)').allTextContents(),['Ben <b>','Bea']);assert.equal(await imBild(p),true);await bild(p,'name')
  // Adresse einer anderen Nextcloud: Es wird gesagt, dass das noch nicht geht. Das Spiel am selben Gerät bietet sich nur für Namen an
  await p.fill('#ggN','mila@wolke.example');await p.waitForFunction(()=>$('ggM').textContent);assert.equal(await p.locator('#ggM').textContent(),await T(p,'gg.fremd'));assert.equal(await p.locator(KL+'[data-gg=hier]').count(),0);assert.equal(await imBild(p),true);await bild(p,'fremd')
  await p.keyboard.press('Escape');assert.equal(await p.locator('#ggN').count(),0);assert.equal(await p.locator('#krMenue').isVisible(),true);await p.locator(KL+'[data-km]',{hasText:await T(p,'gg.t')}).click();await p.locator(KL+'[data-gg=name]').click()
  await p.fill('#ggN','ben@hier.example');await p.keyboard.press('Enter');await p.locator('#zfw #zfWeg').waitFor();const [[wo,d]]=await p.evaluate(()=>__post);assert.deepEqual([wo,d.to,d.line,d.stage,d.side,d.half>0],['pairs','ben',await p.evaluate(()=>zlSchluessel(line)),'guide','w',true]);assert.equal(await p.locator('#krMenue').isVisible(),false)
  await p.evaluate(()=>{__d={...__d,status:'on',turn:true}});await p.waitForFunction(()=>mode==='duo'&&ZZ.fern&&ZZ.lern,null,{timeout:8000})})
 // 2 · Eröffnung am selben Gerät, zurück führt wieder zur Eröffnung
 await seite(browser,vp,lang,'erklaert',async p=>{await auf(p);await p.locator(KL+'[data-gg=name]').click();await p.fill('#ggN',' Mila ');await p.locator(KL+'[data-gg=hier]').click();await p.waitForFunction(()=>mode==='duo'&&ZZ.lern);assert.deepEqual(await p.evaluate(()=>[ZZ.n,ZZ.lern.st,ZZ.lern.l===line]),['Mila','see',true]);await zug(p,'e2e4')
  await p.locator('#spback').click();await p.waitForFunction(()=>view==='auto'&&mode==='learn');assert.equal(await p.locator('#board').isVisible(),true)})
 // 3 · Endspiel auf dem elektronischen Brett: erst verbinden, dann steht die Stellung da. Beide ziehen, danach Farbentausch. Nichts wird gespeichert
 await seite(browser,vp,lang,'endspiel',async p=>{const fen=await p.evaluate(()=>EG.g.fen().split(' ')[0]);await p.evaluate(()=>{window.__post=[];const a0=api;api=async(u,o)=>{if(o?.method==='POST')__post.push(u);return a0(u,o)}});await auf(p);await p.locator(KL+'[data-gg=brett]').click();await p.waitForFunction(()=>mode==='duo');assert.deepEqual(await p.evaluate(()=>[BG.zustand,ZZ.g.fen().split(' ')[0],!!ebSpiel()?.beide]),['an',fen,true])
  assert.equal(await p.locator('#otitle').textContent(),await T(p,'gg.stellung'));await zug(p,'e1e2');await zug(p,'e5d4');await bild(p,'stellung');assert.equal(await p.evaluate(()=>localStorage.getItem('ot-duo')),null,'Die laufende Partie zu zweit bleibt unberührt')
  await p.evaluate(()=>zzEnde('w','mt.reason.resign'));assert.equal(await p.locator('#prepb').isVisible(),false);await p.evaluate(()=>zzA());assert.deepEqual(await p.evaluate(()=>[ZZ.ich,ZZ.g.fen().split(' ')[0],flip]),['b',fen,true]);assert.ok(!(await p.evaluate(()=>__post)).includes('/api/games'))
  await p.locator('#spback').click();await p.waitForFunction(()=>mode==='endg');assert.equal(await p.evaluate(()=>EG.g.fen().split(' ')[0]),fen)})
 // 4 · Taktik an zwei Geräten: Der Server bekommt genau diese Stellung, gezogen wird abwechselnd, Nochmal fängt für beide neu an
 await seite(browser,vp,lang,'taktik',async p=>{await netz(p);const fen=await p.evaluate(()=>TC.g.fen().split(' ').slice(0,2).join(' '));await auf(p);await p.locator(KL+'[data-gg=name]').click();await p.fill('#ggN','bea');await p.locator(KL+'[data-ggto]').click();await p.locator('#zfw').waitFor();await bild(p,'einladung')
  const [[,d]]=await p.evaluate(()=>__post);assert.deepEqual([d.to,d.stage,d.half,d.line.startsWith('fen|'+fen)],['bea','free',0,true]);await p.evaluate(()=>{__d={...__d,status:'on',turn:true}});await p.waitForFunction(()=>mode==='duo'&&ZZ.fern&&!ZZ.lern);assert.equal(await p.evaluate(()=>ZZ.g.fen().split(' ').slice(0,2).join(' ')),fen)
  const u=await p.evaluate(()=>{const m=ZZ.g.moves({verbose:true})[0];return m.from+m.to});await zug(p,u);await p.waitForFunction(()=>__d.moves.length===1);await p.evaluate(()=>zfWeiter('free',true));await p.waitForFunction(()=>ZZ.fern.run===2&&!zzZahl());assert.deepEqual(await p.evaluate(()=>__post.at(-1)[1].stage),'free')})
 // 5 · Aus der Grundstellung wird es eine richtige Partie, mit der Farbe, die man am Brett hat
 await seite(browser,vp,lang,'bot',async p=>{await netz(p);await auf(p);await p.locator(KL+'[data-gg=name]').click();await p.fill('#ggN','be');await p.locator(KL+'[data-ggto="0"]').click();await p.waitForFunction(()=>mode==='match');assert.deepEqual(await p.evaluate(()=>__post[0]),['matches',{opponent:'ben',color:'w'}])})
 // 6 · Von der Analyse aus und wieder dorthin, an denselben Zug
 await seite(browser,vp,lang,'analyse',async p=>{const vor=await p.evaluate(()=>[Z.mode,Z.i,zVarStartFen()]);await auf(p);await p.locator(KL+'[data-gg=name]').click();await p.fill('#ggN','Mila');await p.locator(KL+'[data-gg=hier]').click();await p.waitForFunction(()=>mode==='duo');assert.equal(await p.evaluate(()=>ZZ.fen.split(' ')[0]),vor[2].split(' ')[0]);await p.locator('#spback').click();await p.waitForFunction(()=>view==='game'&&bzActive());assert.deepEqual(await p.evaluate(()=>[Z.mode,Z.i,zVarStartFen()]),vor)},theme)
}
