/* Die drei Fenster: Person wählen, Bestätigen, „Woher kommst du?“. Gleiches Verhalten, nichts geht versehentlich verloren. */
const assert=require('node:assert/strict'),path=require('node:path')
const {tippe,server,seed}=require('./browser-fixture.cjs')
module.exports=async function windows(browser,out){
 const runs=[[320,568,'light','de'],[390,844,'dark','de'],[768,1024,'light','de'],[1280,800,'light','de'],[320,568,'dark','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Drei Fenster in fünf Größen, Abbrechen ändert nichts, Fokus kehrt zurück')
}
async function one(browser,out,width,height,theme,lang){
 seed({state:{lm:{},endg:{}},hero:{xp:40,done:{dorf1:1},pro:true,stgV:1,stg:99}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],native=[],at=lang+' '+width
 p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.stack||e.message));p.on('dialog',d=>{native.push(d.message());d.dismiss()})
 const shot=n=>out&&p.screenshot({path:path.join(out,`fenster-${n}-${lang}-${width}-${theme}.jpg`),quality:84})
 // Ein Fenster, ganz im Bild, Fokus darin, Rest gesperrt, Knöpfe groß genug
 const fits=async id=>assert.deepEqual(await p.evaluate(id=>{
  const out=[],w=document.getElementById(id),c=w?.querySelector('.ced')?.getBoundingClientRect();if(!c?.width)return['nicht sichtbar']
  const top=document.elementFromPoint(c.left+c.width/2,c.top+12);if(!w.contains(top))out.push('verdeckt')
  if(!document.body.classList.contains('modal-on')||!document.querySelector('[inert]'))out.push('Hintergrund offen');if(!w.contains(document.activeElement))out.push('Fokus außerhalb')
  if(c.left<-1||c.right>innerWidth+1||c.top<-1||c.bottom>innerHeight+1)out.push('nicht ganz im Bild')
  if(w.getAttribute('role')!=='dialog'||!document.getElementById(w.getAttribute('aria-labelledby'))?.textContent.trim())out.push('ohne Titel')
  if(/\b(mt|rn|mk|mx|tour|sp)\.[a-zA-Z]+\b/.test(w.innerText))out.push('Schlüssel statt Text')
  for(const b of w.querySelectorAll('.askBtns .btn,.ced-f .btn,.ced-h button,.ngseg button')){const r=b.getBoundingClientRect();if(r.width&&(r.height<43.5||r.right>innerWidth+1||b.scrollWidth>b.clientWidth+1))out.push('Knopf: '+b.textContent+' '+Math.round(r.height))}
  return out},id),[],id+' bei '+at)
 const shut=()=>p.evaluate(()=>!document.querySelector('.cedw:not(.hide)')&&!document.body.classList.contains('modal-on')&&!document.querySelector('[inert]'))
 // Startknopf mit Namen, damit der Rückweg des Fokus prüfbar ist
 const from=()=>p.evaluate(()=>{document.querySelector('#probe')?.remove();const b=document.createElement('button');b.id='probe';b.textContent='x';document.querySelector('main').append(b);b.focus({preventScroll:true})})
 const back=async what=>{assert.ok(await shut(),what+' ist zu bei '+at);assert.equal(await p.evaluate(()=>document.activeElement.id),'probe',what+': Fokus zurück bei '+at)}
 try{
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor()

  // 1 · Bestätigen: Abbrechen, Kreuz und Escape ändern nichts. Der Fokus steht nie auf der Aktion.
  const ask=o=>p.evaluate(o=>{window.res=[];askBox('Titel?',{text:'Text',yes:'Ja',danger:true,done:()=>res.push('done'),...o}).then(x=>res.push(x))},o||{})
  for(const how of ['no','x','Escape','daneben']){
   await from();await ask();await fits('askw');assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-no')),true,'Fokus auf Abbrechen')
   if(how==='Escape')await p.keyboard.press('Escape');else if(how==='daneben')await p.mouse.click(2,2);else await p.locator('#askw [data-'+how+']').click()
   assert.deepEqual(await p.evaluate(()=>res),[false],how);await back('Bestätigen')
  }
  await from();await ask();await p.evaluate(()=>{const b=document.querySelector('#askw [data-yes]');b.click();b.click()});assert.deepEqual(await p.evaluate(()=>res),['done',true],'Doppelklick zählt einmal');await back('Bestätigen')
  // Scheitert die Aufgabe, bleibt das Fenster offen und lässt sich wiederholen
  await from();await p.evaluate(()=>{window.res=[];window.n=0;askBox('Löschen?',{yes:'Löschen',danger:true,fail:'Nicht geklappt.',run:async()=>{if(++n===1)throw Error('Netz')},done:()=>res.push('done')}).then(x=>res.push(x))})
  await p.locator('#askw [data-yes]').click();await p.waitForFunction(()=>document.querySelector('#askw [role=alert]').textContent==='Nicht geklappt.');assert.deepEqual(await p.evaluate(()=>res),[]);await fits('askw')
  await p.locator('#askw [data-yes]').click();await p.waitForFunction(()=>res.length===2);assert.deepEqual((await p.evaluate(()=>res)).sort(),['done',true].sort());await back('Bestätigen')
  // Ohne Fokus (der gedrückte Knopf ist weg) gehört Escape trotzdem dem obersten Fenster
  await from();await p.evaluate(()=>personBox('probe','Wählen',[]));await ask();await p.evaluate(()=>document.activeElement.blur());await p.keyboard.press('Escape');assert.deepEqual(await p.evaluate(()=>[$('askw').classList.contains('hide'),$('personw').classList.contains('hide')]),[true,false]);await p.evaluate(()=>document.activeElement.blur());await p.keyboard.press('Escape');assert.ok(await shut())
  // Schließt man, während sie läuft, zählt das Ergebnis trotzdem
  await p.evaluate(()=>{window.res=[];askBox('Löschen?',{yes:'Löschen',run:()=>new Promise(r=>window.goOn=r),done:()=>res.push('done')}).then(x=>res.push(x))});await p.locator('#askw [data-yes]').click();await p.waitForFunction(()=>window.goOn);await p.keyboard.press('Escape');assert.deepEqual(await p.evaluate(()=>res),[])
  await p.evaluate(()=>goOn());await p.waitForFunction(()=>res.length===2)

  // Fortschritt zurücksetzen: das Gefährlichste. Abbrechen löscht nichts.
  // Der erste Eintrag der Prüfungen kommt etwas später dazu. Erst danach ist der Stand ruhig.
  await p.evaluate(()=>{exState();hjSave()});await p.waitForFunction(()=>JSON.parse(ls.get('ot-hero')).exam?.__init);
  const hero=await p.evaluate(()=>ls.get('ot-hero'));await from();await p.evaluate(()=>stgResetAsk());await fits('askw');await shot('bestaetigen');await p.locator('#askw [data-no]').click();assert.equal(await p.evaluate(()=>ls.get('ot-hero')),hero);await back('Zurücksetzen')
  // Aufgeben gegen einen Bot
  await p.evaluate(()=>{SP.c='lotte';ls.set('ot-char','lotte');side='w';setView('spiel');setMode('play',true)});await p.waitForFunction(()=>mode==='play'&&!thinking&&game)
  await p.evaluate(()=>playResign());await fits('askw');await p.locator('#askw [data-no]').click();assert.equal(await p.evaluate(()=>PG.over),null);await p.evaluate(()=>playResign());await p.locator('#askw [data-yes]').click();assert.equal(await p.evaluate(()=>PG.over.why),'resign')

  // Läuft noch eine Partie: „Zur Partie“ führt hinein, „Neue Partie“ ersetzt sie, Schließen ändert nichts
  await p.evaluate(()=>{spStart(spOpp('lotte'),'w','off')});await p.waitForFunction(()=>mode==='play'&&game&&!thinking);await p.evaluate(()=>{game.move('e4');spSave();spSelEnter()});await p.waitForFunction(()=>SPV.sel)
  const los=()=>p.evaluate(()=>{window.went=0;spGuard(()=>{went++;spStart(spOpp('ben'),'w','off')})}),stand=()=>p.evaluate(()=>[went,spRaw()?.c,SPV.sel])
  await los();await fits('askw');await shot('laufende-partie');assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#askw .askBtns .btn')].map(b=>b.textContent)),await p.evaluate(()=>[T('today.togame'),trRaw('Neue Partie')]))
  assert.deepEqual(await p.evaluate(()=>[document.activeElement.hasAttribute('data-no'),document.querySelector('#askw [data-no]').classList.contains('pri')]),[true,true])
  await p.locator('#askw [data-x]').click();assert.ok(await shut());assert.deepEqual(await stand(),[0,'lotte',true],'Kreuz ändert nichts');await los();await p.keyboard.press('Escape');assert.deepEqual(await stand(),[0,'lotte',true],'Escape ändert nichts')
  await los();await p.locator('#askw [data-no]').click();await p.waitForFunction(()=>mode==='play'&&!SPV.sel);assert.ok(await shut());assert.deepEqual(await p.evaluate(()=>[went,SP.c,view,game.history()[0]]),[0,'lotte','spiel','e4'],'Zur Partie')
  await los();const zug=await p.evaluate(()=>game.history().length);await p.locator('#askw [data-no]').click();assert.ok(await p.evaluate(n=>went===0&&SP.c==='lotte'&&game.history().length>=n,zug),'schon am Brett')
  await p.evaluate(()=>spSelEnter());await los();await p.locator('#askw [data-yes]').click();await p.waitForFunction(()=>SP.c==='ben'&&mode==='play');assert.deepEqual(await p.evaluate(()=>[went,game.history().length]),[1,0],'Neue Partie');await p.evaluate(()=>{ls.set('ot-spsave','');goTab('train')})

  // 2 · Neue Partie: kein Fenster davor, es gelten die zuletzt gewählte Farbe und Zeit. Läuft schon eine, fragt es wie überall nach
  assert.deepEqual(await p.evaluate(()=>{ls.set('ot-spsave','');ls.set('ot-ngcol','b');CK.tc='5+3';goTab('train');newBotGame(spOpp('ben'));return[view,mode,SP.c,side,CK.tc,document.querySelectorAll('.cedw:not(.hide)').length]}),['spiel','play','ben','b','5+3',0])
  await p.evaluate(()=>{ls.set('ot-spsave','');ls.set('ot-ngcol','w');CK.tc='off';goTab('train')})

  // 3 · Person wählen: ein Fenster für Gegner, Trainer und Suche. Die Bausteine kehren an ihren Platz zurück.
  await from();await p.evaluate(()=>openCoaches());await fits('personw');assert.equal(await p.evaluate(()=>$('personw').dataset.kind),'coach');await shot('trainer')
  await p.keyboard.press('Escape');await back('Trainer');assert.equal(await p.evaluate(()=>!!$('cobody').closest('#personw')),false)
  await p.evaluate(()=>openCoaches());const other=await p.evaluate(()=>[...document.querySelectorAll('#colist [data-co]')].find(b=>b.dataset.co!==CO.id).dataset.co);await p.locator('#colist [data-co="'+other+'"]').click();assert.equal(await p.evaluate(()=>CO.id),other);assert.ok(await shut())
  // „Von Lichess nachbauen“ auf der Gegnerseite. Escape schließt nur das Fenster, der Fokus liegt wieder auf der Kachel
  await p.evaluate(()=>{window.__SERVER=true;engHint=()=>{SPV.eng='ok'};goTab('spielen');spSetup('spezial');SPV.eng='ok';spRender()});await p.locator('#spsetup [data-spbuild=import]').click();await fits('personw');await shot('gegner')
  assert.ok(await p.locator('#personw #bname').isVisible());await p.keyboard.press('Escape');assert.ok(await shut(),'Nachbauen ist zu bei '+at);assert.deepEqual(await p.evaluate(()=>[document.activeElement.dataset.spbuild,!!spSeite(),$('botmake').parentElement.parentElement.id]),['import',true,'addopp'])
  await p.evaluate(()=>{pgClear();goTab('heute')})
  // Trainer direkt nach Gegner: nichts vom einen steht im anderen
  await p.evaluate(()=>{personBox('import',T('sp.import'),[$('botmake').parentElement]);openCoaches()});assert.deepEqual(await p.evaluate(()=>[$('personw').contains($('cobody')),$('personw').contains($('botmake')),document.querySelectorAll('.cedw:not(.hide)').length]),[true,false,1]);await p.keyboard.press('Escape');assert.ok(await shut())

  // 4 · Auswahl, darüber eine Rückfrage: erst schließt die Rückfrage, dann die Auswahl
  await from();await p.evaluate(()=>personBox('probe','Wählen',[]));await fits('personw');await ask();await fits('askw');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>!$('personw').classList.contains('hide')&&!$('personw').inert&&$('askw').classList.contains('hide')),true,'Auswahl bleibt offen');await p.keyboard.press('Escape');await back('Auswahl')
  // Exportieren braucht keine Seite: PGN und Pfeile sind Kreise am Brett, die Studie steht bei den Eröffnungen
  await p.evaluate(()=>{navigator.clipboard.writeText=async t=>{window.kopie=t};setView('auto')});await tippe(p.locator('#krSeite [data-kr=pgn]'));await p.waitForFunction(()=>window.kopie===pgn());const pf=await p.evaluate(()=>arrowsOn);await tippe(p.locator('#krSeite [data-kr=pfeile]'));assert.equal(await p.evaluate(()=>arrowsOn),!pf);await tippe(p.locator('#krSeite [data-kr=pfeile]'))
  await p.evaluate(()=>lwPage());await p.locator('#lwStudie').click();await p.waitForFunction(()=>window.kopie.split('[Event ').length-1===REP.length);assert.ok(await shut());await p.keyboard.press('Escape')
  assert.deepEqual(native,[],'Keine Rückfrage des Browsers');assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
