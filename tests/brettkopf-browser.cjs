/* Ein Kopf für jedes Brett: derselbe Pfeil oben links, Titel in einer Zeile, Ziel des Rückwegs. Gelöste Aufgabe mit einer Leiste und ganzer Erklärung. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),review=require('./review-fixture.cjs')
const puzzle=require('../data/puzzles.json').find(x=>x[2].split(' ').length===4&&!/[a-h][18][qrbn]/.test(x[2])&&/mateIn2/.test(JSON.stringify(x[4])))
// Ansicht öffnen, Beschriftung des Pfeils, Ansicht nach dem Zurückgehen
const VIEWS={
 taktik:[()=>tvGo('tac'),'Zurück zum Training','training'],
 uebung:[()=>studyStart('intro'),'Zurück zum Training','training'],
 eroeffnung:[()=>tvGo('open'),'Zurück zum Training','training'],
 endspiel:[()=>tvGo('end'),'Zurück zum Training','training'],
 gegner:[()=>setView('gegner'),'Zurück zum Training','training'],
 analyse:[review,'Zurück zum Training','training'],
 bot:[()=>{goTab('spielen');spStart(spOpp('lotte'),'w','off')},'Zur Spielauswahl','spiel'],
 minispiel:[()=>{goTab('held');mgStart('bauern')},'Reise','held'],
 nachspielen:[async()=>{goTab('spielen');await gmPlay({san:['e4','e5','Nf3'],white:'Anna',black:'Ben',result:'1-0',date:'2024',event:'Test'},{side:'w',label:T('pr.back'),back:()=>goTab('trainer')})},'Zurück zum Profil','coach'],
}
module.exports=async function heads(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 const sizes=[[320,568,'light'],[390,844,'dark'],[390,844,'light'],[768,1024,'light'],[1280,800,'light']].filter(s=>!process.env.NUR||s[0]===+process.env.NUR)
 await Promise.all(sizes.map(s=>one(browser,out,...s)))
 console.log('PASS: Derselbe Kopf an jedem Brett und eine Leiste nach der Lösung, fünf Größen')
}
// Kleinster Kontrast und zu kleine Knöpfe in der sichtbaren Ansicht
async function measure(){
 // Farbübergänge erst zu Ende laufen lassen, sonst misst man Zwischentöne.
 await Promise.race([Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getComputedTiming().endTime<2000).map(a=>a.finished)),new Promise(r=>setTimeout(r,1500))])
 const seen=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.opacity!=='0'}
 const rgb=s=>{const c=(s.match(/[\d.]+/g)||[]).map(Number);return /^color\(srgb/.test(s)?c.map((x,i)=>i<3?x*255:x):c}
 const lum=c=>{const v=c.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
 const ground=e=>{for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);if(s.backgroundImage!=='none')return null;const c=rgb(s.backgroundColor);if(c.length===3||c[3]>.95)return c}return null}
 const bad=[],walk=document.createTreeWalker(document.querySelector('main')||document.body,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){
  const t=walk.currentNode.textContent.trim(),e=walk.currentNode.parentElement
  if(!t||!seen(e)||e.closest('script,style,[disabled],coords,cg-container'))continue
  const s=getComputedStyle(e),c=rgb(s.color),b=ground(e);if(!b||c[3]<1)continue
  const x=lum(c),y=lum(b),k=(Math.max(x,y)+.05)/(Math.min(x,y)+.05),f=parseFloat(s.fontSize)
  if(k<(f>=24||f>=18.66&&+s.fontWeight>=700?3:4.5))bad.push('Kontrast '+k.toFixed(2)+': '+t.slice(0,24))
 }
 for(const e of document.querySelectorAll('main :is(button,summary,select)')){
  const r=e.getBoundingClientRect();if(seen(e)&&Math.min(r.width,r.height)<(e.closest('.tsl')?24:43.5)&&!e.closest('p,small')&&!e.closest('.ztrack'))bad.push('Klein '+Math.round(r.width)+'x'+Math.round(r.height)+': '+(e.id||e.textContent.trim().slice(0,24)))
 }
 if(document.documentElement.scrollWidth>innerWidth+1)bad.push('Seite zu breit')
 return bad
}
async function one(browser,out,width,height,theme){
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=width+' '+theme
 p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`brettkopf-${n}-${width}-${theme}.jpg`),quality:84})
 await p.route(/\/api\/tactics\/next/,r=>r.fulfill({contentType:'application/json',body:JSON.stringify({id:puzzle[0],fen:puzzle[1],moves:puzzle[2],rating:puzzle[3],themes:['mateIn2'],themes_de:['Matt in 2']})}))
 const head=()=>p.evaluate(()=>{
  const seen=e=>e&&e.getClientRects().length>0,box=e=>e.getBoundingClientRect(),board=box([document.querySelector('#board'),document.querySelector('#zboard')].find(seen))
  const all=[...document.querySelectorAll('.bdBack,.pvlink,.pgBack')].filter(seen),b=box(all[0]),t=box(document.querySelector('#bdTitle'))
  return{ways:all.length,label:all[0].title,read:all[0].textContent.trim(),name:all[0].ariaLabel,icon:!!all[0].querySelector('svg'),x:Math.round(b.left),y:Math.round(b.top),w:b.width,h:b.height,title:document.querySelector('#bdTitle').innerText.trim(),
   tall:t.height>45,row:Math.abs(t.top-b.top)<=1,over:b.bottom<=board.top,gap:Math.round(board.top-b.bottom),twice:[...document.querySelectorAll('.otop,.bwrap>.zeval')].filter(seen).length}
 })
 try{
  await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.locator('#tdLos').waitFor()
  // 1 · Überall derselbe Pfeil an derselben Stelle, genau ein Rückweg, Titel daneben
  let place=null
  for(const [name,[open,label,to]] of Object.entries(VIEWS)){
   const say=name+' bei '+at
   await p.evaluate(()=>{pgClear();document.querySelectorAll('.hjtoast,.toast').forEach(e=>e.remove())});await p.evaluate(open)
   await p.waitForFunction(()=>document.querySelector('#bdTitle')?.innerText.trim());await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(120)
   const h=await head()
   assert.deepEqual([h.ways,h.label,h.read,h.icon,h.name.startsWith('Zurück')&&h.name.endsWith(label),h.h,h.row,h.over,h.twice],[1,label,'Zurück',true,true,44,true,true,0],say+' '+JSON.stringify(h))
   place??=[h.x,h.y];assert.deepEqual([h.x,h.y],place,say+': Der Pfeil springt')
   if(width<700&&name!=='analyse'&&!h.tall)assert.ok(h.gap<=20,say+': Brett beginnt direkt unter dem Kopf, Abstand '+h.gap)
   assert.deepEqual(await p.evaluate(measure),[],say)
   if(name==='minispiel')assert.equal(await p.locator('#prepb').isVisible(),false,'Kein zweites „Beenden“')
   if(['eroeffnung','minispiel'].includes(name))await shot(name)
   await p.locator('.bdBack:visible').click();await p.waitForFunction(v=>view===v,to)
   assert.equal(await p.evaluate(()=>document.querySelectorAll('#bdTitle').length),to==='spiel'?0:await p.evaluate(()=>+!!document.querySelector('#bdTitle')?.getClientRects().length),say+': Titel zurückgegeben')
  }
  // 2 · Ein Zurück-Knopf für die ganze App (René, 27.12.2026): Pfeil, Farbe, Größe und Ort sind auf jeder Seite und an jedem Brett gleich
  const zurueck=()=>p.evaluate(()=>{const b=[...document.querySelectorAll('.pgBack,.bdBack')].filter(e=>e.getClientRects().length&&!e.closest('.pgUnder'));if(b.length!==1)return b.map(e=>e.id||e.className);const r=b[0].getBoundingClientRect(),c=getComputedStyle(b[0]),i=b[0].querySelector('.ic').getBoundingClientRect(),wort=[...b[0].children].find(e=>e.tagName==='SPAN'&&!e.querySelector('.ic')&&!e.matches('.vh'));return{y:Math.round(r.top+scrollY),h:Math.round(r.height),pfeil:Math.round(i.width),ab:Math.round(i.left-r.left),grund:c.backgroundColor,farbe:c.color,schrift:c.fontSize+c.fontWeight,breit:Math.round(r.width),wort:wort?.innerText||'',name:/^Zurück/.test(b[0].ariaLabel||b[0].textContent.trim())}})
  const auf=async f=>{await p.evaluate(()=>{pgClear();document.querySelectorAll('.hjtoast,.toast').forEach(e=>e.remove());TDL.open=null;HJ.open=null;HJ.diary=false;goTab('heute');tdRender()});await p.evaluate(f);await p.waitForTimeout(150);await p.evaluate(()=>scrollTo(0,0));return zurueck()}
  const brett=await auf(()=>setView('endspiel'));assert.deepEqual([brett.wort,brett.breit,brett.h,brett.pfeil,brett.name],['',44,44,20,true],'Am Brett '+at)
  for(const [name,f] of Object.entries({'Alle Bots':()=>{goTab('spielen');spSetup()},Gegner:()=>cpOpen('lotte'),Trainer:()=>cpOpen('theo'),'Eröffnungen':()=>lwPage(),Bauernstrukturen:()=>bsPage(),'Eine Struktur':()=>bsOpen('iso'),'Grundsätze':()=>grPage(),Fehler:()=>mistPage(),Plattformen:()=>spPlatPage(),Erfolge:()=>hjAchOpen(),Editor:()=>openEditor('lotte'),Kapitel:()=>{goTab('held');HJ.open='dorf';hjRender()},Tagebuch:()=>{goTab('held');HJ.diary=true;hjRender()},'Karte auf „Heute“':()=>{tdShow('week')}})){
   const z=await auf(f);assert.deepEqual(z,brett,name+' bei '+at)
  }
  await p.evaluate(()=>{pgClear();goTab('spielen');spSetup()});assert.deepEqual(await p.evaluate(measure),[],'Alle Bots '+at);await shot('alle-bots')
  await p.locator('#spsetup .pgBack').click();assert.equal(await p.locator('#spsetup').isVisible(),false)
  // Der Rahmen erscheint nur mit der Tastatur, nie nach einem Tipp, auch wenn die App den Fokus selbst setzt (Safari)
  const rahmen=()=>p.evaluate(()=>{document.activeElement.blur();cpOpen('lotte');const s=getComputedStyle(document.activeElement);return[document.activeElement.className,s.outlineStyle]})
  await p.keyboard.press('Shift');assert.deepEqual(await rahmen(),['btn pgBack','solid'],'Tastatur '+at);await p.mouse.click(2,2);assert.deepEqual(await rahmen(),['btn pgBack','none'],'Tipp '+at);await p.evaluate(()=>pgClear())

  // 3 · Gelöst: eine Leiste zum Blättern, die Erklärung ganz, genau ein „Weiter“
  await p.evaluate(()=>tvGo('tac'))
  for(let i=0;i<2;i++){await p.waitForFunction(i=>TC.state==='try'&&!TC.busy&&TC.step===2*i+1,i);await p.evaluate(()=>{const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4))})}
  await p.waitForFunction(()=>TC.state==='solved'&&!TC.busy);await p.waitForTimeout(200);await shot('geloest')
  const done=()=>p.evaluate(()=>{const seen=e=>e.getClientRects().length>0,q=s=>[...document.querySelectorAll(s)].filter(seen),x=document.querySelector('#otext .cotx p')
   return{bars:q('#nav .zarr').length,own:q('#otext [data-sv]').length,cut:x.scrollHeight>x.clientHeight+2&&!document.querySelector('#otext .comore'),why:x.innerText.length>60,next:q('#prepb').map(e=>e.id),tools:q('#preprow button').map(e=>e.id),gold:q('main .pri').length,moves:q('#otext [data-sk]').length,now:q('#otext [aria-current]').map(e=>e.dataset.sk)}})
  assert.deepEqual(await done(),{bars:5,own:0,cut:false,why:true,next:['prepb'],tools:['prepa','prepb'],gold:1,moves:4,now:['4']},'Gelöst '+at)
  assert.deepEqual(await p.evaluate(measure),[],'Gelöst '+at)
  // Blättern über die Zugleiste und über die Zugfolge zeigt dieselbe Stellung
  await p.locator('#bp').click();assert.deepEqual((await done()).now,['3']);await p.locator('#otext [data-sk="1"]').click();assert.deepEqual(await p.evaluate(()=>[TC.vi,document.querySelector('#bp').disabled]),[1,false])
  await p.locator('#bf').click();assert.equal(await p.evaluate(()=>TC.vi),0);await p.locator('#bl').click();assert.equal(await p.evaluate(()=>TC.vi),4)
  await p.locator('#prepb').click();await p.waitForFunction(()=>TC.state==='try'&&!TC.busy);assert.ok(await p.locator('#prepa').isVisible()&&await p.locator('#prepb').isVisible(),'Neue Aufgabe: Tipp und Überspringen sind wieder da')
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
