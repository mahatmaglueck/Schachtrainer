/* Kreise unter dem Brett: Trainer an und aus, elektronisches Brett, bisherige Partien mit Ergebnis und Lupe. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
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
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.evaluate(()=>{window.__SERVER=true;return loadOppResults()});await p.waitForFunction(()=>SP.gegen)
   const start=()=>p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');draw()});await start();await p.locator('#spKreise [data-krmehr]').waitFor()
   // 1 · Zu sehen sind Tipp, Zurück und Mehr. Im Menü: Teilen, Notizen, Lottes Partien (neueste zuerst, höchstens zwölf), Trainer, gegen einen Gegner spielen, Brett, Remis, Aufgeben
   const offen=()=>p.evaluate(()=>[...document.querySelectorAll('#spKreise button')].filter(b=>b.getClientRects().length).map(b=>b.id||'mehr')),mehr=p.locator('#spKreise [data-krmehr]'),kn=k=>p.locator('#spKreise [data-kr="'+k+'"]')
   const menue=()=>p.evaluate(()=>{const L=kmListe(KM.row);return[...document.querySelectorAll('#krMenue [data-km]')].map(z=>{const b=L[+z.dataset.km],r=z.getBoundingClientRect();return{k:b.dataset.kr||b.id||'bt',t:z.matches('.krG')?z.textContent.trim():'',a:!!z.querySelector('.krA'),name:!!(z.ariaLabel||z.innerText).trim(),hoch:r.height>43.5,an:z.ariaChecked}})})
   assert.deepEqual(await offen(),['cohint','undo','mehr'],'Leiste'+at);await mehr.click();const K=await menue();await shot('mehr')
   assert.deepEqual([...K.slice(0,5),...K.slice(lang==='de'?-6:-5)].map(x=>[x.k,x.t,x.a]),[['botShare','',false],['botNotes','',false],['1','1',true],['2','0',false],['3','½',false],['co','',false],['gg','',false],['bt','',false],...(lang==='de'?[['stimme','',false]]:[]),['pdraw','',false],['presign','',false]],'Menü'+at);assert.equal(K.length,lang==='de'?20:19,'Stimme nur, wo es Aufnahmen gibt');assert.ok(!K.some(x=>x.k==='4'),'Keine Partie gegen andere');assert.ok(K.every(x=>x.name&&x.hoch),'Groß genug und benannt'+at)
   // Tastatur: Pfeile gehen durch die Zeilen, Escape schließt und führt zu „Mehr“ zurück. Ein Tipp daneben schließt auch.
   {const wo=()=>p.evaluate(()=>+document.activeElement.dataset.km);const a=await wo();await p.keyboard.press('ArrowDown');const b=await wo();await p.keyboard.press('ArrowUp');assert.deepEqual([b!==a,await wo()],[true,a],'Pfeiltasten'+at);await p.keyboard.press('Escape');assert.deepEqual(await p.evaluate(()=>[KM.row===null,document.activeElement.hasAttribute('data-krmehr'),document.activeElement.ariaExpanded]),[true,true,'false'],'Escape'+at);await mehr.click();await p.mouse.click(3,3);assert.equal(await p.locator('#krMenue').isVisible(),false,'Daneben getippt'+at)}
   // 2 · „Du spielst Weiß“ ist nicht mehr zu sehen, Vorleser hören es weiter. Die Reihe steht unter dem Brett, nichts ragt hinaus.
   assert.deepEqual(await p.evaluate(()=>{const l=document.querySelector('#olabel').getBoundingClientRect(),k=document.querySelector('#spKreise').getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect();return[l.width<=1,document.querySelector('#olabel').textContent.length>3,k.left>=0&&k.right<=innerWidth+1,innerWidth>1000||k.top>=b.bottom-1,document.documentElement.scrollWidth<=innerWidth+1,!!document.querySelector('#corow:not(.hide)')]}),[true,true,true,true,true,false],'Lage'+at);assert.equal(await p.evaluate(()=>{const e=document.querySelector('#cohint .hintCount');return !e.textContent&&!!e.getClientRects().length}),false,'Kein leerer Punkt');await shot('an')
   // Die letzte Partie erreicht man durch Wischen im Menü. Die Werkzeuge tun, was sie taten.
   await mehr.click();const letzte=p.locator('#krMenue .krG').last();await letzte.scrollIntoViewIfNeeded();assert.equal(await letzte.evaluate(e=>{const a=e.getBoundingClientRect(),b=document.querySelector('#krMenue').getBoundingClientRect();return a.right<=b.right+1&&a.left>=b.left}),true,'Letzte Partie erreichbar'+at);await p.keyboard.press('Escape')
   for(const [id,sel] of [['botNotes','#botDetail textarea'],['botShare','#botDetail details']]){const b=p.locator('#'+id);await tippe(b);await p.locator(sel).first().waitFor();assert.equal(await b.getAttribute('aria-expanded'),'true');await tippe(b);await p.locator('#botTools').waitFor({state:'hidden'})}
   // Remis und Aufgeben stehen ganz unten im Menü, Aufgeben rot. Vor dem ersten Zugpaar sind sie zu. Aufgeben fragt nach.
   {const zu=()=>p.evaluate(()=>['pdraw','presign'].map(id=>$(id).disabled));assert.deepEqual(await zu(),[true,true]);await p.evaluate(()=>{['e4','e5','Nf3','Nc6'].forEach(m=>game.move(m));draw()});assert.deepEqual(await zu(),[false,false]);await mehr.click();assert.equal(await p.locator('#krMenue .krZeile').last().evaluate(e=>e.matches('.ende')),true,'Aufgeben ganz unten'+at);await p.keyboard.press('Escape')
    await tippe(p.locator('#presign'));await p.locator('#askw [data-no]').click();assert.equal(await p.evaluate(()=>!PG.over),true,'Aufgeben fragt nach'+at)}
   // Zurücknehmen ist ein eigener Kreis, wo der Trainer es erlaubt oder keiner zuschaut
   {const sicht=take=>p.evaluate(take=>{const c=coach(),alt=c.take;c.take=take;draw();const da=!!$('undo').getClientRects().length;c.take=alt;draw();return da},take);assert.deepEqual([await sicht(true),await sicht(false)],[true,false],'Zurücknehmen'+at)}await start();await mehr.waitFor()
   // 3 · Trainer: ein Tipp schaltet aus, der nächste führt zur Auswahl
   assert.equal(await p.locator('.krCo').getAttribute('aria-pressed'),'true');await tippe(kn('co'));assert.deepEqual(await p.evaluate(()=>[CO.on,ls.get('ot-coach-on','1'),document.querySelector('.krCo').getAttribute('aria-pressed')]),[false,'0','false']);assert.equal(await p.locator('#spKreise .krG').count(),12,'Die Partien bleiben');await shot('aus')
   await tippe(kn('co'));await p.waitForFunction(()=>personOpen('coach'));await p.keyboard.press('Escape')
   // 4 · Brett: ohne Verbindung sucht der Kreis sofort, die Partie bleibt stehen
   await p.evaluate(()=>{window.__bt=0;navigator.bluetooth.requestDevice=async()=>{__bt++;throw new DOMException('User cancelled','NotFoundError')}});await tippe(p.locator('#spKreise [data-bgan]'));await p.waitForFunction(()=>__bt===1&&!BG.wahl);assert.equal(await p.evaluate(()=>view==='spiel'&&mode==='play'&&!SPV.sel),true);await p.keyboard.press('Escape');await mehr.waitFor()
   // 5 · Partie antippen: Analyse genau dieser Partie. Zurück steht die laufende Partie wieder da.
   await p.evaluate(()=>{game.move('e4');spSave?.();draw()});const fen=await p.evaluate(()=>game.fen());await p.evaluate(()=>{window.__an=[];pvAnalyse=id=>{__an.push(id);goTab('train')};window.pvBackTo=pvBackTo=f=>{window.__zurueck=f}});await tippe(kn(2));assert.deepEqual(await p.evaluate(()=>__an),[2])
   await p.evaluate(()=>__zurueck());await mehr.waitFor();assert.equal((await p.evaluate(()=>game.fen())).split(' ')[0],fen.split(' ')[0],'Laufende Partie bleibt'+at)
   // 6 · Woanders gibt es die Reihe nicht
   await p.evaluate(()=>goTab('train'));assert.deepEqual(await p.evaluate(()=>{const weg=!document.querySelector('#spKreise').getClientRects().length;setView('open');draw();return[weg,document.querySelector('#spKreise').classList.contains('bot'),document.querySelector('#olabel').getBoundingClientRect().width>1,document.querySelectorAll('#spKreise .krG,#spKreise .krCo').length]}),[true,false,true,0],'Trainer und Partien nur bei Bots')
   // 7 · Die Zugleiste bleibt frei von Werkzeugen: am Handy ohne Regler, in einer Reihe
   await start();await mehr.waitFor();assert.equal(await p.locator('#ntrack').isVisible(),width>=700)
   assert.deepEqual(await p.evaluate(()=>{const n=document.querySelector('#nav').getBoundingClientRect(),L=[...document.querySelectorAll('#nav button')].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect());return[L.every(r=>r.right<=innerWidth+1&&r.height>=43.5&&r.width>=43.5),new Set(L.map(r=>Math.round(r.top))).size,document.documentElement.scrollWidth<=innerWidth+1]}),[true,1,true],'Zugleiste in einer Reihe'+at)
   assert.deepEqual(errors,[])
  }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
 }))
 console.log('PASS: Kreise unter dem Brett: Trainer, Brett, bisherige Partien, fünf Ansichten und Russisch')
}
