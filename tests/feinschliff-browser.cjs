/* Regeln aus der Designdurchsicht vom 27.12.2026: lesbare Schrift am Handy, jede Zahl einmal, eine Art Überschrift, der goldene Ring heißt „an“, nichts schaut halb ins Bild, der Rechner nutzt seine Breite. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
const SEITEN={heute:"goTab('heute')",trainieren:"goTab('train')",spielen:"goTab('spielen')",reise:"goTab('held')",profil:"goTab('trainer')",eroeffnungen:'lwPage(0,null)',kapitel:"goTab('held');HJ.open='bruecke';hjRender()",partien:"goTab('trainer');prTab('games')"}
module.exports=async function feinschliff(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 await Promise.all([[390,844],[1280,900]].map(r=>one(browser,...r)))
 console.log('PASS: Schriftgröße, Überschriften, goldener Ring, ganze Bilder und volle Breite, zwei Breiten')
}
async function one(browser,width,height){
 const at=' bei '+width,p=await browser.newPage({viewport:{width,height},locale:'de-DE',reducedMotion:'reduce'}),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const auf=async n=>{await p.evaluate(js=>{pgClear();(0,eval)(js)},SEITEN[n]);await p.waitForTimeout(500)}
 try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor({state:'attached'});await p.waitForFunction(()=>MEHR.da&&HJ.synced)
  const koepfe=new Set()
  for(const n of Object.keys(SEITEN)){await auf(n)
   // 1 · Ganze Sätze sind am Handy mindestens 14 px groß. 12 px gehört kurzen Angaben.
   if(width<700)assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&parseFloat(getComputedStyle(e).fontSize)<13.5&&[...e.childNodes].some(x=>x.nodeType===3&&x.data.trim().length>40)).map(e=>e.textContent.trim())),[],'Kleingedruckte Sätze auf '+n+at)
   // 2 · Unterseiten: Die Überschrift steht zuerst, vor jedem Bild, immer in derselben Schrift.
   if(['eroeffnungen','kapitel','partien'].includes(n)){const k=await p.evaluate(()=>{const s=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getBoundingClientRect().height>1,h=[...document.querySelectorAll('main :is(h1,h2,.hjtitle)')].filter(s).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)[0],c=getComputedStyle(h),t=h.getBoundingClientRect().top+scrollY
     return{t:h.textContent.trim(),stil:[c.fontFamily.split(',')[0],c.fontSize,c.fontWeight,c.textTransform].join(' '),oben:t,davor:[...document.querySelectorAll('main img,main .tdArt')].filter(e=>s(e)&&e.getBoundingClientRect().height>60&&e.getBoundingClientRect().bottom+scrollY<=t).length}})
    assert.equal(k.davor,0,'Kein Bild über „'+k.t+'“'+at);assert.ok(k.oben<(width<700?160:260),'„'+k.t+'“ steht oben, nicht bei '+k.oben+at);koepfe.add(k.stil)}
  }
  assert.equal(koepfe.size,1,'Eine Art Überschrift'+at+': '+[...koepfe])
  // 3 · Die eigene Elo steht im Profil genau einmal
  await p.locator('#sw [data-v=trainer]').click();await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#tview *')].filter(e=>e.checkVisibility()&&[...e.childNodes].some(x=>x.nodeType===3&&/1\.?050/.test(x.data))).length),1,'Elo einmal'+at)
  // 4 · Geübte Tage in der Farbe der App, nicht grün
  assert.ok(await p.evaluate(()=>{const w=document.querySelector('.growWeek .trWeek>span')||document.querySelector('.trWeek>span');w.classList.add('on');const d=[...w.querySelectorAll('*'),w].map(e=>getComputedStyle(e)),ok=getComputedStyle(document.documentElement).getPropertyValue('--ok').trim(),x=document.createElement('i');x.style.color=ok;document.body.append(x);const g=getComputedStyle(x).color;x.remove();return d.every(c=>c.color!==g&&c.backgroundColor!==g)}),'Kein Grün in der Woche'+at)
  // 5 · Der Tastaturfokus ist kein goldener Ring, denn der heißt „an“
  await auf('trainieren');await p.keyboard.press('Tab');await p.keyboard.press('Tab');const f=await p.evaluate(()=>{const e=document.activeElement,c=getComputedStyle(e),t=n=>{const x=document.createElement('i');x.style.color='var('+n+')';document.body.append(x);const r=getComputedStyle(x).color;x.remove();return r};return{an:e.matches(':focus-visible'),ring:c.outlineStyle,farbe:c.outlineColor,gold:[t('--acc'),t('--gold')]}})
  assert.ok(f.an&&f.ring!=='none','Fokus sichtbar'+at);assert.ok(!f.gold.includes(f.farbe),'Fokus nicht golden'+at)
  if(width<700){
   // 6 · Auf „Heute“ stehen die ersten zwei Kacheln und jede Zeile ganz im Bild, und der Trainer lässt sich mit dem Daumen treffen
   await auf('heute');assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#tdListe>li'),...[...document.querySelectorAll('#tdDazu>li')].slice(0,2)].filter(e=>{const r=e.getBoundingClientRect();return e.checkVisibility()&&(r.left<-1||r.right>innerWidth+1)}).map(e=>e.textContent.trim())),[],'Nichts angeschnitten');assert.ok(await p.evaluate(()=>document.querySelectorAll('#tdDazu>li').length)>0)
   assert.ok(await p.evaluate(()=>{const b=document.querySelector('#tdcoachname');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect(),x=r.left+r.width/2,m=r.top+r.height/2;return[m-18,m,m+18].every(y=>document.elementFromPoint(x,y)?.closest('#tdcoachname'))}),'Trainerzeile ist hoch genug zum Tippen')
  }else{
   // 7 · Am Rechner stehen die Reihen nebeneinander und reichen zusammen bis an den Rand
   for(const [n,sel] of [['trainieren','#today .tdGroup'],['spielen','#spside .tdGroup']]){await auf(n);const r=await p.locator(sel).evaluateAll(g=>g.filter(x=>x.checkVisibility()).map(x=>{const r=x.getBoundingClientRect();return[Math.round(r.top),r.left,r.right]})),rand=await p.evaluate(()=>[...document.querySelectorAll('.kopf')].find(e=>e.checkVisibility()).getBoundingClientRect().right)
    assert.ok(new Set(r.map(x=>x[0])).size<r.length,n+': Reihen nebeneinander '+JSON.stringify(r));for(const y of new Set(r.map(x=>x[0])))assert.ok(Math.abs(Math.max(...r.filter(x=>x[0]===y).map(x=>x[2]))-rand)<2,n+': volle Breite')}
  }
  // 8 · Endspiel mit Uhr: zwei große Uhren am Brett, die laufende in Gold, nach dem Verlassen sind sie weg
  const uhr=()=>p.evaluate(()=>{const b=document.querySelector('.bbox').getBoundingClientRect(),f=n=>{const e=document.querySelector(n),r=e.getBoundingClientRect();return{da:e.checkVisibility(),an:e.classList.contains('run'),text:e.querySelector('.lgClock')?.textContent,groesse:parseFloat(getComputedStyle(e.querySelector('.lgClock')||e).fontSize),name:e.querySelector('b')?.textContent,oben:r.top,unten:r.bottom}},o=f('#lgTop'),u=f('#lgBot');return{o,u,passt:o.unten<=b.top+2&&u.oben>=b.bottom-2,titel:document.querySelector('#oprogtx').textContent,breit:document.documentElement.scrollWidth<=innerWidth+1}})
  await p.evaluate(()=>timedTile().go());await p.waitForFunction(()=>/^0:5\d$/.test(document.querySelector('#lgBot .lgClock')?.textContent));let u=await uhr()
  assert.ok(u.o.da&&u.u.da&&u.passt&&u.breit,'Uhren über und unter dem Brett'+at+JSON.stringify(u));assert.deepEqual([u.o.an,u.u.an,u.u.name,u.titel],[false,true,'Du','']);assert.ok(u.u.groesse>=22);assert.equal(u.o.text,'1:00')
  await p.evaluate(()=>{const t=timedEnd;t.x[t.me]=1;timedTick(t)});await p.waitForFunction(()=>timedEnd.result);u=await uhr();assert.deepEqual([u.o.an,u.u.an,u.u.text],[false,false,'0.0'],'Am Ende läuft keine Uhr mehr'+at)
  await p.locator('#sw [data-v=heute]').click();await p.waitForFunction(()=>view==='heute');assert.equal(await p.locator('.lgBar:visible').count(),0)
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
