/* Nachgeladene Geschichten: stehen zur rechten Zeit in Reise und Kalender, mit Bild, eigener Figur, Duell und Sticker. Eine kaputte stört niemanden. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function geschichten(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:900,eloN:14}})
 const open=async(day,lang,width,change)=>{
  const p=await browser.newPage({viewport:{width,height:844},locale:'de-DE'}),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message))
  await p.clock.setFixedTime(new Date(day+'T10:00:00'))
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  if(change)await p.route('**/frame*',async r=>{const a=await r.fetch();await r.fulfill({response:a,body:(await a.text()).replace(/"packs":\[.*?\],"pack":/s,m=>'"packs":'+JSON.stringify(change(JSON.parse(m.slice(8,-8))))+',"pack":')})})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame?packs=1');await p.locator('#tdgo').waitFor();await p.waitForFunction(()=>HJ.synced);return{p,errors}}
 const scene=p=>p.evaluate(()=>{HJ.open='muster';HJ.read=null;goTab('held');hjRender()})
 await Promise.all([[390,'de'],[1280,'de'],[320,'fr']].map(async([width,lang])=>{
  const {p,errors}=await open('2027-04-24',lang,width),at=lang+' '+width,fr=lang==='fr';try{
  // Heute zeigt sie an, die Reise erzählt sie mit ihrem eigenen Bild
  assert.ok(await p.evaluate(()=>document.body.innerText).then(t=>t.includes(fr?'Le jour modèle':'Der Mustertag')),at+' Heute')
  await scene(p);const cur=p.locator('.hjsc.cur');await cur.waitFor();const text=await cur.innerText()
  assert.match(text,fr?/Une feuille sans texte/:/Ein Blatt ohne Text liegt auf dem Tisch/,at);assert.match(text,fr?/Résoudre deux exercices/:/Zwei Rätsel lösen/,at)
  await p.waitForFunction(()=>document.querySelector('#hview .hjimg.pic img')?.src.includes('/pack/muster/muster1.jpg?v=ab12'))
  assert.equal(await cur.locator('.vlBtn').count(),0,'Ohne Aufnahmen kein Knopf zum Vorlesen')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,at)
  if(out)await p.screenshot({path:path.join(out,`geschichten-${lang}-${width}.jpg`),quality:84})
  // Zweiter Abschnitt: Bild geladen, der Trainer nennt die Bedingung, die neue Figur hat Bild und Namen
  await p.evaluate(()=>{HJ.s.done.muster1=Date.now();hjRender()})
  await p.waitForFunction(()=>[...document.querySelectorAll('.hjsc.cur img')].some(i=>i.src.includes('/pack/muster/muster2.jpg?v=ab12')&&i.naturalWidth>100))
  await cur.getByText(fr?/roque tôt/:/rochier früh/).first().waitFor()
  // Das Duell läuft gegen sie, mit ihren Sprüchen
  assert.deepEqual(await p.evaluate(()=>{const c=CHARS.find(c=>c.id==='probus');return[c.elo,c.hid,hjPic('p-probus'),HJ_DS.muster2.lose[0],hjStep('muster2').task.cond.castle,HL(hjStep('muster2').task,'cf')]}),[1000,true,'/pack/muster/p-probus.jpg?v=ab12','Bestanden!',10,fr?'Gagner et roquer avant le 10e coup.':'Gewinnen und spätestens im 10. Zug rochieren.'])
  await cur.locator('button.pri').last().click();await p.locator('button:visible',{hasText:fr?/duel/i:/^Zum Duell$/}).last().click();await p.waitForFunction(()=>view==='spiel')
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('*')].some(e=>getComputedStyle(e).backgroundImage.includes('p-probus.jpg'))),true,at+' Porträt am Brett')
  // Kalender: Kachel mit Sticker, und der Weg zu neuen Geschichten führt Administratoren in die Verwaltung
  await p.evaluate(()=>{HJ.s.nar={muster:Date.now()};narAlbum()});const tile=p.locator('[data-narch="muster"]');assert.equal(await tile.evaluate(e=>e.classList.contains('have')),true)
  const link=p.locator('#narw a');assert.deepEqual([await link.getAttribute('href'),await link.getAttribute('target')],['/settings/admin/schachtrainer#stp-packs','_top'])
  assert.deepEqual(errors,[],at)
 }finally{await p.close()}}))
 // Außerhalb ihrer Tage ist sie zu wie jede andere
 {const {p}=await open('2027-05-02','de',390);try{assert.deepEqual(await p.evaluate(()=>[HNAR.some(c=>c.id==='muster'),narOpen(HNAR.find(c=>c.id==='muster')),hjSideOpen().some(c=>c.id==='muster')]),[true,false,false])}finally{await p.close()}}
 // Kaputt, doppelt oder mit unbekanntem Gegner: Die Geschichte fehlt, alles andere geht
 {const bad=([m])=>[{id:'kaputt'},{...m,id:'putz'},{...m,id:'fremd',figure:false},m],{p,errors}=await open('2027-04-24','de',390,bad);try{
  assert.deepEqual(await p.evaluate(()=>[HNAR.filter(c=>c.pack).map(c=>c.id),HNAR.filter(c=>c.id==='putz').length,CHARS.filter(c=>c.id==='probus').length]),[['muster'],1,1]);assert.deepEqual(errors,[])}finally{await p.close()}}
 console.log('PASS: Nachgeladene Geschichten: Heute, Reise, Duell mit eigener Figur und Kalender, drei Breiten, kaputte stören nicht')
}
