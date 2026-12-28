/* Fünf Seiten, ein Raster: gleiche Breite, gleicher Titel, gleiche Höhe. Ruhige Karte, ein Gegnervorschlag, echte Bilder. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const TABS=['heute','train','spielen','held','trainer']
// Nur Knöpfe, Plattformen und noch fehlende Werte dürfen ein bloßes Zeichen zeigen.
// Themen unter „Trainieren“ haben ein eigenes Zeichen, denn sie beginnen nicht mit einer bestimmten Stellung.
const SIGNS=/^(plat-|brett$|plus$|invite$|all$|course$|strength$|open$|tac$|matches$|inbox$|daily$|week$)|^pick-(free-(taktik|own|auto)|lernpfad|lpStart|classRule)$|^train-own$/
module.exports=async function pages(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14,opp:{lotte:{w:3,d:0,l:1}}}})
 const runs=[[320,568,'dark','de'],[390,844,'light','de'],[820,1100,'light','ru'],[1280,900,'light','de'],[1680,950,'dark','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Gleiche Breite, Titel und Höhe auf allen Seiten, ruhige Karte, ein Gegnervorschlag, echte Bilder')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 // Morgens passt „Guten Morgen, René!“ bei 320 px nicht in eine Zeile, der Kopf wird höher. Verglichen wird deshalb immer zur selben Tageszeit.
 await p.clock.setFixedTime(new Date(2026,11,27,14))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
 const shot=n=>out&&p.screenshot({path:path.join(out,`seiten-${n}-${width}-${theme}.jpg`),quality:82})
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang));await p.locator('#tdLos').waitFor()
 try{
  // 0 · Trainieren und Spielen tragen den Kopf von „Heute“: gleiche Lage, Höhe und Schrift, Text und Knopf lesbar darin (René, 26.12.2026)
  const kopf={};for(const t of ['heute','train','spielen']){await p.evaluate(t=>{goTab(t);scrollTo(0,0)},t);await p.waitForTimeout(250)
   kopf[t]=await p.evaluate(()=>{const L=[...document.querySelectorAll('main .tdhero')].filter(e=>e.getClientRects().length),h=L[0],r=h.getBoundingClientRect(),z=h.querySelector('.tddate'),n=h.querySelector('.tdhi'),b=h.querySelector('button'),c=b?.getBoundingClientRect(),s=getComputedStyle(n)
    return{zahl:L.length,lage:[r.left,r.top,r.width].map(Math.round).join(),hoch:Math.round(r.height),schrift:[s.fontFamily,s.fontSize,s.color,getComputedStyle(z).fontSize,getComputedStyle(z).color,getComputedStyle(h).borderRadius].join('|'),drin:!!c&&c.left>=r.left&&c.right<=r.right&&c.bottom<=r.bottom&&c.height>=43.5&&h.scrollWidth<=h.clientWidth+1&&h.scrollHeight<=h.clientHeight+1,bild:getComputedStyle(h,'::before').backgroundImage.includes('url(')}})}
  for(const t of ['train','spielen']){const a=kopf.heute,b=kopf[t],wo=' '+t+' '+lang+' '+width;assert.equal(b.zahl,1,'Ein Kopf'+wo);assert.equal(b.lage,a.lage,'Lage wie Heute'+wo);assert.equal(b.schrift,a.schrift,'Schrift wie Heute'+wo);assert.ok(b.drin&&b.bild,'Bild, Knopf und Text im Kopf'+wo);if(de)assert.ok(Math.abs(b.hoch-a.hoch)<=8,'Höhe wie Heute'+wo+' '+a.hoch+'/'+b.hoch)}
  // 1 · Raster
  const seen={}
  for(const t of TABS){
   await p.evaluate(t=>goTab(t),t);await p.waitForTimeout(350)
   seen[t]=await p.evaluate(t=>{scrollTo(0,0);const v=e=>e.getClientRects().length,h=[...document.querySelectorAll('main h2')].filter(v)[0],top=(document.querySelector({heute:'.tdhero',train:'.tdhero',spielen:'.spHero',trainer:'.prHead'}[t]||'x')||h).getBoundingClientRect().top,nav=document.querySelector('#sw').getBoundingClientRect()
    const box=[...document.querySelectorAll('main :is(.tdhero,.atlas,.tdGroup,.spHero,.gcard,.prHead)')].filter(v).map(e=>e.getBoundingClientRect()).filter(r=>r.width>200)
    return{size:getComputedStyle(h).fontSize,top:Math.round(top),nav:Math.round(nav.left)+'/'+Math.round(nav.top),left:Math.round(Math.min(...box.map(r=>r.left))),right:Math.round(Math.max(...box.map(r=>r.right))),fits:document.documentElement.scrollWidth<=innerWidth+1,
     signs:[...document.querySelectorAll('main .tdSign')].filter(e=>v(e)&&!e.closest('#trAllW')).map(e=>e.closest('[data-td]')?.dataset.td||'?')}},t)
   await shot(t)
  }
  const same=k=>assert.equal(new Set(TABS.map(t=>seen[t][k])).size,1,k+' bei '+at+': '+TABS.map(t=>t+' '+seen[t][k]).join(', '))
  same('nav');same('left');same('top')
  if(width>=900)same('right')
  assert.deepEqual([...new Set(['held','trainer'].map(t=>seen[t].size))],[width<700?'28px':'34px'],at)
  // „Alle Übungen“ steht am Rechner offen (28.12.2026). Geprüft wird wie bisher die Auswahl darüber.
  for(const t of TABS){assert.equal(seen[t].fits,true,t+' '+at);assert.deepEqual(seen[t].signs.filter(x=>!SIGNS.test(x)),[],'Nur ein Zeichen: '+t)}
  // Auch am Brett bleibt die Navigation stehen.
  await p.evaluate(()=>{pgClear();goTab('spielen');spStart(spOpp('lotte'),'w','off')});await p.waitForTimeout(400);const board=await p.evaluate(()=>{scrollTo(0,0);const n=document.querySelector('#sw').getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect();return[Math.round(n.left)+'/'+Math.round(n.top),Math.round(b.width),b.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1,Math.round(b.right),document.documentElement.scrollWidth,innerWidth]});assert.equal(board[0],seen.heute.nav,'Navigation am Brett '+at);assert.ok(board[1]>=Math.min(280,width*.8)&&board[2],'Brett passt bei '+at+': '+board.join(' '));await shot('brett');await p.evaluate(()=>ls.set('ot-spsave',''))
  // 2 · Karte: klein zwei Knöpfe auf dem Bild, der eigene Ort bleibt frei. Pfeiltasten schieben. Ausgeklappt sind alle Werkzeuge da.
  await p.evaluate(()=>goTab('held'));await p.locator('#hjAtlas .stop.hero').waitFor();await p.waitForTimeout(300)
  const tools=()=>p.locator('#hjAtlas .mapTools button').evaluateAll(a=>a.filter(e=>e.getClientRects().length).map(e=>e.dataset.a))
  assert.deepEqual(await tools(),['locate','expand'],at)
  assert.equal(await p.evaluate(()=>{const m=document.querySelector('#hjAtlas .mapScroll').getBoundingClientRect(),h=document.querySelector('#hjAtlas .stop.hero').getBoundingClientRect();return[...document.querySelectorAll('#hjAtlas .mapTools button')].filter(e=>e.getClientRects().length).every(e=>{const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.bottom<=m.bottom+1&&r.right<=m.right+1&&(r.left>=h.right||r.top>=h.bottom||r.bottom<=h.top||r.right<=h.left)})}),true,'Knöpfe auf der Karte '+at)
  const move=await p.evaluate(async()=>{const m=document.querySelector('#hjAtlas .mapScroll');m.focus();return[m.scrollLeft,m.scrollTop,m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]})
  if(move[2]>40){await p.keyboard.press(move[0]>20?'ArrowLeft':'ArrowRight');await p.waitForTimeout(400);assert.notEqual(await p.evaluate(()=>document.querySelector('#hjAtlas .mapScroll').scrollLeft),move[0],'Pfeiltaste schiebt '+at)}
  await p.locator('#hjAtlas [data-a=expand]').click();await p.locator('#hjAtlas .atlas.wide').waitFor();const all=await tools();assert.equal(all.length,8);assert.ok(['pan-left','pan-right','plus','minus','reduce'].every(x=>all.includes(x)));await shot('karte');await p.locator('#hjAtlas [data-a=reduce]').click();await p.waitForFunction(()=>!document.querySelector('#hjAtlas .atlas.wide'));assert.deepEqual(await tools(),['locate','expand'])
  assert.equal(await p.locator('#hview .tdLock:visible').count()>=1,true,'Verschlossenes Kapitel im Dunkeln')
  // 3 · Spielen: ein Vorschlag, ein goldener Knopf, der andere führt zur Auswahl.
  await p.evaluate(()=>goTab('spielen'));await p.locator('.spHero').waitFor();assert.equal(await p.locator('#scur [data-sp=quick]').count(),0);assert.equal(await p.locator('#scur .btn.pri:visible').count(),1)
  assert.deepEqual(await p.evaluate(()=>[...document.querySelector('#scur').children].filter(e=>e.getClientRects().length).map(e=>e.classList.contains('spHero')||e.className)),[true],'Unter dem Bild steht nichts, solange es keine Partien gibt');await p.locator('#spside [data-td=more]').click();await p.locator('#spsetup').waitFor()
  // 4 · Jede Übung hat ihr eigenes Bild. Wo eine Stellung steht, ist sie spielbar.
  const art=await p.evaluate(()=>{const o={};for(const [k,a] of [...trLessons().map(x=>[x.id,x.art]),...trOptions().map(x=>[x.id,x.art])])if(a.fen){const g=new Chess();o[k]=[a.fen.split(' ')[0],g.load(a.fen.includes(' ')?a.fen:a.fen+' w - - 0 1')&&g.moves().length>0]}return o})
  assert.ok(Object.values(art).every(x=>x[1]),'Legale Stellungen');assert.ok(art['free-study'],'„Schlagen oder warten?“ beginnt mit einer festen Stellung');const pics=await p.evaluate(()=>[...trLessons(),...trOptions()].map(x=>tdArt(x.art)));assert.equal(pics.length,8);assert.equal(new Set(pics).size,8,'Jede Karte hat ihr eigenes Bild')
  assert.equal(await p.evaluate(()=>LP_RULES.every((_,i)=>{const a=artRule(i),g=new Chess();return g.load(a.fen)&&/^[a-h][1-8][a-h][1-8]$/.test(a.last)})),true,'Alle 22 Grundsätze')
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
