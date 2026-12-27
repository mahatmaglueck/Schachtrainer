/* Chat mit einem Menschen aus der Nextcloud: Seine Nachricht kommt links an wie die eines Bots, deine Antwort steht rechts wie die des Trainers, beide mit Profilbild. */
const assert=require('node:assert/strict')
const {tippe,server,seed}=require('./browser-fixture.cjs')
module.exports=async function freundchat(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:900,eloN:14}})
 await Promise.all([[390,844,'light'],[1280,900,'dark']].map(async([width,height,theme])=>{
  const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],bilder=[],at=' bei '+width
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.route('**/index.php/avatar/**',r=>{bilder.push(new URL(r.request().url()).pathname);return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#b08458"/></svg>'})})
   await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
   await p.evaluate(()=>{
    window.__SERVER=true;localStorage.setItem('ot-konto','rene');window.__NC=Object.assign({},window.__NC,{talk:true,uid:'rene',webroot:''})
    const d={id:41,my:'w',opp:"anna o'neil",oppName:'Anna',white:'René',black:'Anna',uci:['e2e4','e7e5','g1f3'],status:'active',myTurn:false,link:'https://cloud.example/apps/schachtrainer/match/41'}
    window.api=async u=>u==='/api/matches'?[d]:u.startsWith('/api/matches/')?d:{}
    const ok=data=>({ok:true,status:200,json:async()=>({ocs:{data}})}),f0=window.fetch
    window.fetch=async(u,o)=>{u=String(u)
     if(u.includes('/spreed/api/v4/room'))return ok({token:'tk41'})
     if(o?.method==='POST'&&u.includes('/chat/tk41'))return ok({id:2,actorType:'users',actorId:'rene',actorDisplayName:'René',message:JSON.parse(o.body).message})
     if(u.includes('lookIntoFuture=0'))return ok([])
     if(u.includes('lookIntoFuture=1'))return new Promise(r=>{window.__an=m=>r(ok(m))})
     return f0(u,o)}
    setView('spiel');mtOpen(41,d);if(!TCH.open)document.getElementById('mtchatt').click()})
   await p.waitForFunction(()=>window.__an)
   // Die Nachricht des Gegners kommt herein
   await p.evaluate(()=>window.__an([{id:1,actorType:'users',actorId:"anna o'neil",actorDisplayName:'Anna',message:'Viel Glück!'}]))
   const an=p.locator('#mtmsgs>.obub'),ich=p.locator('#mtmsgs>.cobub')
   await an.waitFor();assert.equal(await an.locator('.obtx>p').textContent(),'Viel Glück!');assert.equal(await an.locator('.obtx>b').textContent(),'Anna');assert.equal(await ich.count(),0)
   // Das Eingabefeld steht darunter, die Antwort erscheint rechts
   const unten=(await p.locator('#mtchatf').boundingBox()).y;assert.ok(unten>=(await an.boundingBox()).y,'Eingabe unter den Nachrichten'+at)
   await p.locator('#mtchatin').fill('Danke dir');await p.locator('#mtchatgo').click();await ich.waitFor()
   assert.equal(await ich.locator('.cotx>p').textContent(),'Danke dir');assert.equal(await p.locator('#mtchatin').inputValue(),'')
   const [ga,gt,ia,it]=await Promise.all([an.locator('.obav'),an.locator('.obtx'),ich.locator('.coav'),ich.locator('.cotx')].map(l=>l.boundingBox()))
   assert.ok(ga.x+ga.width<=gt.x,'Gegner: Bild links'+at);assert.ok(ia.x>=it.x+it.width,'Du: Bild rechts'+at);assert.ok(it.y>=gt.y+gt.height,'Antwort darunter'+at)
   // Dieselbe Blase wie bei Bot und Trainer
   const stil=(l)=>l.evaluate(e=>{const s=getComputedStyle(e),b=getComputedStyle(e.querySelector('b'));return [s.backgroundColor,s.borderRadius,s.paddingTop,s.boxShadow,b.fontSize,b.color].join()})
   const chat=[await stil(an.locator('.obtx')),await stil(ich.locator('.cotx'))]
   for(const uid of ["anna o'neil",'rene'])assert.ok(bilder.some(b=>decodeURIComponent(b).endsWith('/index.php/avatar/'+uid+'/64')),'Profilbild geladen: '+uid+' '+bilder)
   // Lange Nachrichten: drei Zeilen und ein Aufklappzeichen, kurze ohne
   const lang='Ich habe mir die Partie von gestern noch einmal angesehen. Im Mittelspiel stand dein Springer richtig stark, und ich habe zu spät gemerkt, dass mein König in der Mitte bleibt. Heute rochiere ich früher und passe besser auf meine Bauern auf. Danach können wir gern noch eine zweite Partie spielen, wenn du Zeit und Lust hast.'
   await p.waitForFunction(()=>window.__an);await p.evaluate(t=>{const f=window.__an;window.__an=null;f([3,4,5,6,7,8].map(i=>({id:i,actorType:'users',actorId:i%2?'anna':'rene',actorDisplayName:i%2?'Anna':'René',message:i===4?'Kurz':t+' Nummer '+i})))},lang)
   await p.waitForFunction(()=>document.querySelectorAll('#mtmsgs>li').length===8)
   const zeilen=()=>p.evaluate(()=>[...document.querySelectorAll('#mtmsgs>li')].map(e=>{const q=e.querySelector('p');return [Math.round(q.clientHeight/parseFloat(getComputedStyle(q).lineHeight)),!!e.querySelector('.tchAuf').getClientRects().length]}))
   assert.deepEqual((await zeilen()).slice(2),[[3,true],[1,false],[3,true],[3,true],[3,true],[3,true]],'Höchstens drei Zeilen, Zeichen nur bei langen'+at)
   // Die letzten beiden sind ganz zu sehen, samt Eingabe und Brett. Ältere scrollen unter das Menü
   const sicht=()=>p.evaluate(()=>{const o=document.querySelector('#mtmsgs').getBoundingClientRect(),r=e=>document.querySelector(e).getBoundingClientRect(),nav=[...document.querySelectorAll('nav')].map(e=>e.getBoundingClientRect()).filter(b=>b.top>innerHeight/2)[0];return {zu:[...document.querySelectorAll('#mtmsgs>li')].map(e=>{const b=e.getBoundingClientRect();return b.top>=o.top-1&&b.bottom<=o.bottom+1}),brett:r('#board').top>=0,eingabe:r('#mtchatf').bottom<=(nav?nav.top:innerHeight),kreise:r('#spKreise').bottom<=o.top,oben:document.elementFromPoint(r('#spKreise').x+20,r('#spKreise').y+20)?.closest('#spKreise')!=null}})
   await p.evaluate(()=>{const b=document.getElementById('mtchatt');b.click();b.click()});await p.waitForTimeout(150)
   if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/freundchat-lang-'+width+'.png'})
   let s=await sicht();assert.deepEqual(s.zu.slice(-2),[true,true],'Letzte beiden ganz zu sehen'+at);assert.deepEqual([s.brett,s.eingabe,s.kreise,s.oben],[true,true,true,true],'Brett, Menü und Eingabe zugleich zu sehen'+at)
   if(width<700)assert.equal(s.zu[0],false,'Ältere liegen oberhalb');await p.evaluate(()=>{document.querySelector('#mtmsgs').scrollTop=0});s=await sicht();assert.equal(s.zu[0],true,'Ältere durch Scrollen erreichbar'+at);assert.equal(s.kreise,true)
   // Wer oben liest, bleibt dort. Aufklappen zeigt alles und bleibt beim Neuzeichnen offen
   await p.waitForFunction(()=>window.__an);await p.evaluate(()=>window.__an([{id:9,actorType:'users',actorId:'anna',actorDisplayName:'Anna',message:'Bist du da?'}]));await p.waitForFunction(()=>document.querySelectorAll('#mtmsgs>li').length===9);assert.equal(await p.evaluate(()=>document.querySelector('#mtmsgs').scrollTop),0,'Beim Lesen nicht wegspringen'+at)
   const auf=p.locator('.tchAuf').nth(2);await auf.click();assert.ok((await zeilen())[2][0]>3,'Aufgeklappt'+at);assert.equal(await auf.getAttribute('aria-expanded'),'true');await p.evaluate(()=>tchRender());assert.ok((await zeilen())[2][0]>3,'Bleibt offen'+at);await auf.click();assert.equal((await zeilen())[2][0],3,'Wieder zu'+at)
   await p.evaluate(()=>{const o=document.querySelector('#mtmsgs');o.scrollTop=o.scrollHeight})
   // „Neue Partie“ steckt hinter dem Pluszeichen im runden Menü. Offen ist immer nur eins
   const plus=p.locator('#krSpiele [data-kr=neu]'),neu=p.locator('#so-friends');assert.equal(await neu.isVisible(),false);
   assert.equal(await plus.getAttribute('title'),'Neue Partie');const reihe=await p.locator('#spKreise').boundingBox(),vorher=await p.locator('#spKreise button:visible').count();assert.deepEqual(await p.locator('#spKreise button:visible').evaluateAll(L=>L.map(b=>b.id||'mehr')),[await p.evaluate(()=>tchOn())?'mtchatt':'mtNotes','mehr'],'Chat oder Notizen, dann Mehr'+at);await tippe(plus);assert.equal(await p.locator('#mtq').isVisible(),true,'Pluszeichen öffnet'+at);assert.equal(await p.locator('#mtmsgs').isVisible(),false)
   // Am Handy liegt das Suchfeld über der ganzen Knopfreihe, am Rechner direkt darunter. Man kann sofort tippen, das kleine ✕ steht rechts darin
   const gap=await p.evaluate(()=>parseFloat(getComputedStyle($('spKreise')).rowGap)),lage=await p.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect(),z=r('#krSuche .krZu'),f=r('#mtq'),k=r('#spKreise'),B=[...document.querySelectorAll('#spKreise button')].filter(b=>b.getClientRects().length&&!b.closest('#krSuche')).map(b=>b.getBoundingClientRect());return{fokus:document.activeElement.id,knoepfe:B.length,darunter:B.every(b=>b.bottom<=f.top&&f.top-b.bottom<32),breit:f.width>k.width-12,hoch:Math.round(k.height),zu:z.right<=f.right+1&&z.left>f.right-50&&z.width>=43.5&&z.height>=43.5}}),handy=width<700
   assert.deepEqual(lage,{fokus:'mtq',knoepfe:handy?0:vorher,darunter:true,breit:true,hoch:Math.round(reihe.height)+(handy?0:24+gap),zu:true},'Lage des Suchfelds'+at)
   if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/freundchat-neu-'+width+'.png'})
   // Der gefundene Name fordert heraus
   await p.evaluate(()=>{const a=window.api;window.__q=[];window.api=async(u,o)=>u.startsWith('/api/players')?(window.__q.push(u),u.includes('Bea')?[{id:'bea',name:'Bea'}]:[]):a(u,o)})
   await p.locator('#mtq').fill('Bea');await p.locator('#krSuche [type=submit]').click();const bea=p.locator('#mtres [data-u=bea]');await bea.waitFor();assert.equal(await bea.getAttribute('title'),'Bea herausfordern')
   assert.ok(await p.evaluate(()=>{const f=$('mtq').getBoundingClientRect(),b=document.querySelector('#mtres [data-u=bea]').getBoundingClientRect();return b.top>=f.bottom&&b.top-f.bottom<40+(innerWidth<700?parseFloat(getComputedStyle($('spKreise')).paddingBottom):0)&&b.bottom<innerHeight}),'Treffer direkt unter dem Feld'+at)
   if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/freundchat-suche-'+width+'.png'})
   await p.evaluate(()=>{const a=window.api;window.__her=[];window.api=async(u,o)=>{if(u==='/api/matches'&&o?.method==='POST'){__her.push(JSON.parse(o.body));throw Error('Test')}return a(u,o)}})
   // Der Name klappt nur auf: Knopf, Farbkreis und Bedingungen in einer Zeile. Erst der Knopf verschickt etwas
   await bea.click();assert.equal(await p.evaluate(()=>document.activeElement.dataset.u),'bea');assert.equal(await p.locator('#mtLos').textContent(),'Herausfordern');assert.equal(await p.locator('.cedw:not(.hide)').count(),0);const farbe=await p.locator('#mtres [data-spcol]').getAttribute('data-spcol');await p.locator('#mtres [data-spcol]').click();assert.deepEqual(await p.evaluate(()=>__her),[],'Noch nichts verschickt'+at)
   assert.ok(await p.evaluate(()=>{const r=$('mtLos').getBoundingClientRect(),f=document.querySelector('#mtres [data-spcol]').getBoundingClientRect();return r.height>=43.5&&f.width===f.height&&f.width>=43.5&&document.documentElement.scrollWidth<=innerWidth+1}),'Aufgeklappt passt alles'+at);if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/freundchat-treffer-'+width+'.png'})
   await p.locator('#mtLos').click();await p.waitForFunction(()=>__her.length);assert.deepEqual(await p.evaluate(()=>__her),[{opponent:'bea',color:farbe}])
   await p.locator('#mtq').fill('Zzz');await p.locator('#mtq').press('Enter');await p.waitForFunction(()=>$('mtres').textContent==='Niemand gefunden.')
   await p.locator('#krSuche .krZu').click();assert.deepEqual([await neu.isVisible(),await p.locator('#mtq').count(),await p.locator('#mtNotes').isVisible()||await p.locator('#mtchatt').isVisible(),await p.evaluate(()=>document.activeElement.hasAttribute('data-krmehr'))],[false,0,true,true],'✕ bringt die Knöpfe zurück'+at)
   await tippe(plus);assert.equal(await p.locator('#mtq').inputValue(),'','Neue Suche beginnt leer');await p.keyboard.press('Escape');assert.equal(await neu.isVisible(),false,'Escape schließt'+at)
   await p.locator('#mtchatt').click();await an.first().waitFor()
   if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/freundchat-seite-'+width+'.png'})
   if(process.env.OUT)await p.locator('#mtchat').screenshot({path:process.env.OUT+'/freundchat-'+width+'.png'}).catch(()=>{})
   await p.evaluate(()=>{HJ.s.mg||={};HJ.s.mg.bauern={lv:0};mgStart('bauern');MGS.say='Diesmal komme ich durch!';MGS.co='Zähle die Schritte.';draw()})
   assert.deepEqual(chat,[await stil(p.locator('#otext .obub>.obtx')),await stil(p.locator('#otext .cobub>.cotx'))],'Blasen im Chat wie bei Bot und Trainer'+at)
   assert.deepEqual(errors,[])
  }catch(e){throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
 }))
 console.log('PASS: Chat mit Freunden: Gegner links wie ein Bot, du rechts wie der Trainer, mit Profilbild, drei Zeilen und immer den letzten beiden im Blick')
}
