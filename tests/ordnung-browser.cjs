/* Gegnerliste ordnen: Favorit, Archiv, Löschen mit Rückfrage, laufende Partie, fehlgeschlagener Import. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function order(browser,out){
 for(const [width,height] of [[320,568],[390,844],[430,932],[1280,800]])for(const theme of ['light','dark']){
  seed({state:{lm:{},endg:{}},hero:{done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
  p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  const shot=n=>out?p.screenshot({path:path.join(out,'ordnung-'+n+'-'+width+'-'+theme+'.jpg'),quality:84}):null
  const names=()=>p.locator('#spsetup .splist [data-spc]').evaluateAll(b=>b.map(x=>x.dataset.spc))
  // Karten einer Reihe zum Wischen dürfen rechts hinausreichen, die Seite selbst nie.
  const fits=async(sel,what)=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,what+': Seite nicht breiter als '+width);assert.deepEqual(await p.locator(sel).evaluate(el=>[...el.querySelectorAll('button,select,input')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(!b.closest('.tdShelf:not(.tdFew)')&&(r.left<0||r.right>innerWidth+1)||r.height<43.5)}).map(b=>b.outerHTML.slice(0,90))),[],what)}
  try{
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdgo').waitFor()
   await p.evaluate(()=>{
    const bot=(id,name,status='ready')=>({id,site:'lichess',name,status,progress:0,msg:status==='error'?'Spieler nicht gefunden':'',profile:{elo:1500+id,games:20,fav_w:[],fav_b:[]}}),a0=api
    window.mkBots=[bot(1,'Anna'),bot(2,'Bert'),bot(3,'Cleo'),bot(4,'Kaputt','error')];window.mkCalls=[];window.mkFail=false
    api=async(u,o)=>{
     if(u.startsWith('/api/bots')){
      if(o?.method==='DELETE'){mkCalls.push(u);if(mkFail)throw Error('500');mkBots=mkBots.filter(b=>b.id!==+u.split('/').pop());return{ok:true}}
      return{bots:mkBots,engines:{}}
     }
     return a0(u,o)
    }
    SP.bots=mkBots.slice();goTab('spielen');spSetup(null);SPV.grp='spezial';SPV.eng='ok';SPV.d.c='b1';spRender()
   })
   // Eine Zeile öffnet die Karte des Gegners, dort sitzen Stern, Archiv und Löschen. Escape führt zur selben Zeile zurück.
   const open=async id=>{await p.locator('#spsetup [data-spc='+id+']').click();await p.locator('#cpw .prHead').waitFor()},back=async()=>{await p.keyboard.press('Escape');await p.waitForFunction(()=>document.querySelector('#cpw').classList.contains('hide'))}
   assert.deepEqual((await names()).slice(0,3),['b1','b2','b3']);assert.equal(await p.locator('[data-spg=fav]').count(),0,'Ohne Favoriten kein leerer Reiter')
   // Favorit: zuerst in der Liste und eigener Reiter
   await open('b3');await p.locator('#cpw [data-mkfav=b3]').click()
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.mkfav),'b3','Fokus bleibt am Knopf')
   assert.equal(await p.locator('#cpw [data-mkfav=b3]').getAttribute('aria-pressed'),'true');assert.equal((await p.locator('#cpw [data-mkdel=b3]').innerText()).trim(),'Löschen')
   await back();await p.waitForFunction(()=>document.activeElement.dataset.spc==='b3');assert.equal((await names())[0],'b3')
   await fits('#spsetup .spmanage','Einrichtung');await fits('#spsetup .sppend','Gescheiterter Import');await shot('favorit')
   assert.notEqual(await p.locator('.favOn').first().evaluate(e=>getComputedStyle(e).fill),'none','Stern in der Liste gefüllt')
   await p.locator('[data-spg=fav]').click();assert.deepEqual(await names(),['b3'])
   await open('b3');await p.locator('#cpw [data-mkfav=b3]').click();await back();assert.equal(await p.locator('[data-spg=fav]').count(),0,'Letzter Favorit weg, Reiter weg')
   assert.equal(await p.locator('[data-spg=spezial]').getAttribute('aria-pressed'),'true')
   // Archiv: ausgeblendet, aufklappbar, zurückholbar
   await open('b2');await p.locator('#cpw [data-mkarch=b2]').click();await back()
   assert.ok(!(await names()).includes('b2'));assert.notEqual(await p.evaluate(()=>SPV.d.c),'b2')
   assert.match(await p.locator('#splive').textContent(),/Bert ist archiviert/)
   await p.locator('[data-sparch]').click();await open('b2')
   assert.match(await p.locator('#cpw [data-mkarch=b2]').innerText(),/Wiederherstellen/);await back();await p.locator('[data-sparch]').scrollIntoViewIfNeeded();await shot('archiv')
   assert.deepEqual(await p.evaluate(()=>[JSON.parse(ls.get('ot-arch','[]')),JSON.parse(ls.get('ot-favs','[]'))]),[['b2'],[]])
   await open('b2');await p.locator('#cpw [data-mkarch=b2]').click();await back();assert.ok((await names()).includes('b2'));assert.equal(await p.locator('[data-sparch]').count(),0)
   // Löschen: Rückfrage, Abbruch, Fehler, Erfolg
   await open('b2');await p.locator('#cpw [data-mkdel=b2]').click();await p.locator('#askw').waitFor()
   assert.equal(await p.evaluate(()=>document.activeElement.hasAttribute('data-no')),true,'Fokus nie auf Löschen');await fits('#askw','Rückfrage');await shot('loeschen')
   await p.locator('#askw [data-no]').click();assert.deepEqual(await p.evaluate(()=>mkCalls),[]);assert.ok((await names()).includes('b2'))
   await p.evaluate(()=>{mkFail=true});await p.locator('#cpw [data-mkdel=b2]').click();await p.locator('#askw [data-yes]').click()
   await p.waitForFunction(()=>/nicht geklappt/.test(document.querySelector('#askw [role=alert]').textContent));assert.ok((await names()).includes('b2'))
   await p.evaluate(()=>{mkFail=false});await p.locator('#askw [data-yes]').click();await p.waitForFunction(()=>!document.querySelector('[data-spc=b2]'))
   assert.equal(await p.locator('#askw').isVisible(),false)
   // Gescheiterter Import lässt sich entfernen
   await p.locator('[data-spbot="4"] [data-mkdel]').click();await p.locator('#askw [data-yes]').click();await p.waitForFunction(()=>!document.querySelector('[data-spbot="4"]'))
   assert.deepEqual(await p.evaluate(()=>mkCalls),['/api/bots/2','/api/bots/2','/api/bots/4'])
   // Laufende Partie: kein Löschen, Partie bleibt
   await p.evaluate(()=>{ls.set('ot-spsave',JSON.stringify({c:'b1',m:['e4'],side:'w',ts:Date.now()}));spRender()})
   await open('b1');await p.locator('#cpw [data-mkdel=b1]').click()
   assert.equal(await p.locator('#askw [data-yes]').count(),0);assert.match(await p.locator('#askw').innerText(),/läuft noch eine Partie/)
   await p.keyboard.press('Escape');assert.ok(await p.evaluate(()=>!!spRaw()));await back()
   // Dieselben Knöpfe im Profil; Löschen schließt es. Figuren der Reise bleiben unlöschbar.
   await open('b3')
   await p.locator('#cpw [data-mkfav=b3]').click();assert.equal(await p.locator('#cpw [data-mkfav=b3]').getAttribute('aria-pressed'),'true')
   await fits('#cpw .ced-b','Profil');await p.locator('#cpw [data-pr=manage]').scrollIntoViewIfNeeded();await shot('profil')
   await p.locator('#cpw [data-mkdel=b3]').click();await p.locator('#askw [data-yes]').click();await p.waitForFunction(()=>document.querySelector('#cpw').classList.contains('hide'))
   assert.deepEqual(await p.evaluate(()=>[document.body.classList.contains('modal-on'),document.querySelector('main').inert,ls.get('ot-favs','')]),[false,false,'[]'])
   await p.locator('[data-spg=reise]').click();assert.equal(await p.locator('#spsetup .spcfg [data-mkfav]').count(),1);assert.equal(await p.locator('#spsetup .spcfg :is([data-mkdel],[data-mkarch])').count(),0)
   assert.doesNotMatch(await p.locator('#spsetup').innerText(),/\bmk\.[a-z]|undefined/)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 console.log('PASS: Gegner merken, archivieren und löschen, vier Breiten')
}
