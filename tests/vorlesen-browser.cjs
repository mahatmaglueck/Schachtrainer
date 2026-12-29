/* Vorlesen: Knopf nur mit vollständigen Aufnahmen, Reihenfolge, Pause, Verlassen, Fehler, Breiten und Farbschemata.
   Die Töne sind erzeugte Stille, die echten Aufnahmen prüft der Test nicht. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
function silence(ms){const n=Math.round(8*ms),b=Buffer.alloc(44+n,128);b.write('RIFF',0);b.writeUInt32LE(36+n,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(8000,28);b.writeUInt16LE(1,32);b.writeUInt16LE(8,34);b.write('data',36);b.writeUInt32LE(n,40);return b}
module.exports=async function vorlesen(browser,out){
 const IDS=['1','2','3','4','out','say'].map(x=>'dorf1-'+x),IDS2=['1','2','3','4','5','say'].map(x=>'dorf2-'+x)
 async function open(width,theme,{ids=[...IDS,...IDS2],lang='de',ms=700,fail=false}={}){
  seed({state:{lm:{},endg:{}},hero:{pro:true,stgV:1,stg:99,xp:900,done:{dorf1:1}}})
  const p=await browser.newPage({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],heard=[]
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/audio/de/*',r=>{const u=new URL(r.request().url());heard.push(u.pathname.split('/').pop()+u.search);return fail?r.fulfill({status:404}):r.fulfill({contentType:'audio/wav',body:silence(ms)})})
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'held',fx:'aus',coach:'gustav','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>typeof vlBind==='function'&&!!HJ.s.done.dorf1)
  await p.evaluate(ids=>{for(const k of Object.keys(VL_FILES))delete VL_FILES[k];for(const id of ids)VL_FILES[id]='abc';goTab('held');HJ.open='dorf';hjRender()},ids)
  await p.locator('.hjsc.cur').waitFor()
  return{p,errors,heard,names:()=>heard.map(x=>x.replace('.mp3?v=abc','')).filter((x,i,a)=>x!==a[i-1])}
 }
 // Sprechliste und Bildschirm sagen dasselbe, auch in Saison, Narrenkalender und Prolog
 {
  const spoken={};let id;for(const line of require('./sprachliste.cjs').sprechtexte().split('\n')){const h=/^\[(\w+-\w+)\]$/.exec(line),t=/^[a-z]+: (.+)/.exec(line);if(h)spoken[id=h[1]]='';else if(t)spoken[id]+=t[1]}
  // Die Aufnahme kennt keinen Namen und liest keine Zugkürzel.
  const other=['dorf1-2','dorf1-4','dorf2-5','dorf4-1','turm2-3','win1-3','win2-say','np1-say','nv2-1','pro1-1','pro2-1','bauern-3','huegel-say','kuchen-2','mauer-2','suche-2']
  const {p}=await open(390,'light'),flat=t=>t.replace(/<[^>]+>|\[[a-z ,]+\]|[\s„“]/g,'').replace(/([!?]),/g,'$1')
  try{
   const seen=await p.evaluate(()=>{const o={};for(const s of HSTEPS){s.story.forEach((t,i)=>o[s.k+'-'+(i+1)]=t);for(const e in VL_END)if(s[e])o[s.k+'-'+VL_END[e]]=s[e];o[s.k+'-say']=s.task.say}
    const S=hjProScenes();for(const k in VL_PRO)for(let i=0;i<VL_PRO[k];i++)o[k+'-'+(i+1)]=S[k.slice(3)-1].p[i]
    for(const k in MG){const m=MG[k];if(m.line&&(!m.na||m.na.solo))o[k+'-1']=mgT(m.line);m.story.forEach((t,i)=>o[vlMini(k,i+2)]=mgT(t));o[k+'-say']=mgT(m.task)}
    for(const c of COACHES)for(const x of ['pr','cr','end'])c[x].forEach((t,i)=>o[c.id+'-'+x+(i+1)]=t);return o})
   // Ein Geräusch (…-ton) steht nur in der Sprechliste und gehört zu einer Szene
   for(const k of Object.keys(spoken).filter(k=>k.endsWith('-ton'))){assert.ok(seen[k.replace('-ton','-1')],k);assert.match(spoken[k],/^\d+ /);delete spoken[k]}
   // Eine neue Geschichte darf noch ganz ohne sprecher.txt sein, dann gibt es dort kein „Vorlesen“. Fängt sie an zu sprechen, muss jeder Absatz da sein.
   const neu=(await p.evaluate(()=>[...HCH,...HNAR,...HSIDE].map(c=>c.steps.map(s=>s.k)))).filter(ks=>!Object.keys(spoken).some(id=>ks.includes(id.split('-')[0]))).flat()
   if(neu.length){console.log((process.env.GITHUB_ACTIONS?'::warning title=Stimmen::':'WARNUNG ')+'Noch ohne sprecher.txt: '+[...new Set(neu)].join(', '));for(const id in seen)if(neu.includes(id.split('-')[0]))delete seen[id]}
   assert.deepEqual(Object.keys(spoken).sort(),Object.keys(seen).sort(),'Jeder Absatz steht in der Sprechliste')
   assert.deepEqual(Object.keys(spoken).filter(k=>flat(spoken[k])!==flat(seen[k])&&!(seen[k].includes('{n}')&&!other.includes(k)&&!spoken[k].includes('{'))).sort(),[...other].sort())
   // Die erste Zeile eines Gegners kommt vom Brett. Jedes Minispiel hat alle Absätze und damit einen Knopf.
   const brett=fs.readFileSync(path.join(__dirname,'../stimmen/de/brett/texte.txt'),'utf8')
   const mini=await p.evaluate(()=>Object.keys(MG).map(k=>{const d=document.createElement('div');document.body.append(d);nbIntro(d,k);const r=[k,[...d.querySelectorAll('[data-vl]')].map(x=>x.dataset.vl),d.querySelector('[data-vl]').textContent];d.remove();return r}))
   assert.equal(mini.length,24);for(const [k,ids,line] of mini){assert.ok(ids.length>=3,k);for(const id of ids)assert.ok(spoken[id]!=null||brett.includes('['+id+']\n'),k+': '+id+' steht in keiner Liste');if(ids[0].includes('-k'))assert.ok(brett.split('['+ids[0]+']')[1].slice(0,200).includes(line),k+' spricht einen anderen Satz')}
   assert.equal(new Set(mini.flatMap(x=>x[1])).size<mini.flatMap(x=>x[1]).length,true,'Gleiche Geschichten teilen sich eine Aufnahme')
  }finally{await p.close()}
 }
 const on=p=>p.locator('.vlOn').evaluateAll(L=>L.map(x=>x.dataset.vl))
 for(const width of [320,390,430,1280])for(const theme of ['light','dark']){
  const {p,errors,heard,names}=await open(width,theme)
  try{
   const b=p.locator('.hjsc.cur .vlBtn');assert.equal(await p.locator('.vlBtn').count(),1);assert.equal((await b.innerText()).trim(),'Vorlesen')
   assert.deepEqual(heard,[],'Startet nie von selbst')
   const r=await b.boundingBox();assert.ok(r.height>=44&&r.x>=0&&r.x+r.width<=width,'Knopf passt bei '+width)
   await b.click();await p.locator('[data-vl="dorf2-2"].vlOn').waitFor();assert.equal((await b.innerText()).trim(),'Pause');assert.deepEqual(await on(p),['dorf2-2'])
   if(width<900)assert.ok(await p.evaluate(()=>document.querySelector('.vlOn').getBoundingClientRect().bottom<=document.querySelector('#sw').getBoundingClientRect().top),'Gelesener Absatz steht über der Navigation')
   if(out)await p.screenshot({path:path.join(out,'vorlesen-'+width+'-'+theme+'.jpg'),quality:84,fullPage:true})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   if(width===390){
    // Pause hält an, Neuzeichnen stört nicht, weiter geht es an derselben Stelle
    await b.click();await p.waitForFunction(()=>VL.au.paused);assert.equal((await b.innerText()).trim(),'Weiter vorlesen');const n=heard.length,at=await on(p)
    await p.waitForTimeout(900);await p.evaluate(()=>hjRender());assert.equal(heard.length,n);assert.deepEqual(await on(p),at);assert.equal((await b.innerText()).trim(),'Weiter vorlesen')
    await b.click();await p.waitForFunction(()=>!VL.k)
    assert.deepEqual(names(),IDS2,'Alle Absätze in Reihenfolge, zum Schluss die Lehrperson');assert.deepEqual(await on(p),[]);assert.equal((await b.innerText()).trim(),'Vorlesen')
   }
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Abgeschlossene Szene: mit Ausgang, eine Szene löst die andere ab, im Tagebuch dasselbe
 {
  const {p,errors,heard,names}=await open(390,'light')
  try{
   await p.locator('.hjsc.cur .vlBtn').click();await p.locator('[data-vl="dorf2-1"].vlOn').waitFor()
   await p.evaluate(()=>{HJ.read='dorf1';hjRender()});assert.equal(await p.locator('.vlBtn').count(),2)
   heard.length=0;await p.locator('[data-vlplay=dorf1]').click();await p.waitForFunction(()=>!VL.k);assert.deepEqual(names().filter(x=>x.startsWith('dorf1')),IDS.slice(0,5))
   await p.evaluate(()=>{HJ.open=null;HJ.diary=true;hjRender()});await p.locator('[data-jcview=album]').click()
   await p.locator('[data-memory=dorf1]').first().click();heard.length=0
   await p.locator('#jrScene .vlBtn').click();await p.locator('#jrScene [data-vl="dorf1-2"].vlOn').waitFor()
   await p.locator('#jrScene [data-x]').click();await p.waitForFunction(()=>!VL.k&&VL.au.paused);assert.deepEqual(names(),IDS.slice(0,2),'Zurück beendet das Vorlesen')
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Szene mit Geräusch: Es läuft vor dem ersten Absatz, ohne einen Absatz zu markieren. Pause hält es an.
 {
  const {p,errors,names}=await open(390,'light',{ids:['ton',...['1','2','3','4','5','say']].map(x=>'dorf2-'+x)})
  try{
   const b=p.locator('.hjsc.cur .vlBtn');await b.click();await p.waitForFunction(()=>VL.id==='dorf2-ton'&&VL.au.currentTime>0);assert.deepEqual(await on(p),[]);assert.equal((await b.innerText()).trim(),'Pause')
   await b.click();await p.waitForFunction(()=>VL.au.paused);await b.click();await p.waitForFunction(()=>!VL.k);assert.deepEqual(names(),['dorf2-ton',...IDS2]);assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Anderer Bereich: Ton aus
 {
  const {p}=await open(390,'light',{ms:4000})
  try{await p.locator('.hjsc.cur .vlBtn').click();await p.waitForFunction(()=>VL.au.currentTime>0);await p.evaluate(()=>goTab('heute'));await p.waitForFunction(()=>!VL.k&&VL.au.paused)}finally{await p.close()}
 }
 /* Das Display bleibt an, solange vorgelesen wird, auch zwischen zwei Absätzen (René, 27.12.2026). Pause, Ende und Verlassen geben es frei.
    Ohne diese Fähigkeit des Browsers und im Energiesparmodus wird trotzdem vorgelesen. */
 for(const art of ['an','nein','fehlt']){
  const {p,errors,names}=await open(390,'light',{ms:900})
  try{
   await p.evaluate(art=>{window.__sperren=[];const f={request:async()=>{const w=new EventTarget();w.an=true;w.release=async()=>{w.an=false;w.dispatchEvent(new Event('release'))};__sperren.push(w);if(art==='nein')throw new DOMException('Energiesparmodus','NotAllowedError');return w}};Object.defineProperty(navigator,'wakeLock',{configurable:true,value:art==='fehlt'?undefined:f})},art)
   const b=p.locator('.hjsc.cur .vlBtn'),an=()=>p.evaluate(()=>__sperren.filter(w=>w.an).length)
   if(art==='an'){
    await b.click();await p.waitForFunction(()=>WACH.sperre);await p.locator('[data-vl="dorf2-3"].vlOn').waitFor();assert.deepEqual(await p.evaluate(()=>[__sperren.length,__sperren[0].an]),[1,true],'Zwischen den Absätzen bleibt es dieselbe Sperre')
    await b.click();await p.waitForFunction(()=>VL.au.paused&&!WACH.sperre);assert.equal(await an(),0,'Pause gibt das Display frei');await b.click();await p.waitForFunction(()=>WACH.sperre);assert.equal(await an(),1)
    // Seite verdeckt und wieder da
    await p.evaluate(()=>{window.__zu=true;Object.defineProperty(document,'hidden',{configurable:true,get:()=>__zu});WACH.sperre.release();document.dispatchEvent(new Event('visibilitychange'))});assert.equal(await an(),0);await p.evaluate(()=>{__zu=false;document.dispatchEvent(new Event('visibilitychange'))});await p.waitForFunction(()=>WACH.sperre);assert.equal(await an(),1,'Wieder da, wieder an')
    await p.evaluate(()=>goTab('heute'));await p.waitForFunction(()=>!VL.k&&!WACH.sperre);assert.equal(await an(),0,'Verlassen gibt das Display frei');await p.evaluate(()=>{goTab('held');HJ.open='dorf';hjRender()})
   }
   const n=names().length;await b.click();await p.waitForFunction(()=>VL.k);await p.waitForFunction(()=>!VL.k);assert.deepEqual(names().slice(n),IDS2,'Vorgelesen wird immer: '+art);await p.waitForFunction(()=>!WACH.sperre);if(art==='an')assert.equal(await an(),0,'Am Ende frei');assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Datei fehlt: Hinweis statt Stille, Knopf wieder bereit
 {
  const {p,errors}=await open(390,'light',{fail:true})
  try{await p.locator('.hjsc.cur .vlBtn').click();await p.locator('#hjtoast').filter({hasText:'nicht abspielen'}).waitFor();assert.equal((await p.locator('.hjsc.cur .vlBtn').innerText()).trim(),'Vorlesen');assert.deepEqual(errors,[])}finally{await p.close()}
 }
 // Narrenkalender und Prolog
 for(const width of [320,390,1280])for(const theme of ['light','dark']){
  const {p,errors,names}=await open(width,theme,{ids:['nq1-1','nq1-out','nq1-say','pro1-1','pro1-2','pro2-1']})
  try{
   await p.evaluate(()=>{ls.set('ot-nartest','quak');HJ.open='quak';hjRender()});await p.locator('[data-vlplay=nq1]').click();await p.waitForFunction(()=>!VL.k);assert.deepEqual(names(),['nq1-1','nq1-say'])
   await p.evaluate(()=>hjProlog(0));const b=p.locator('#hjpro .vlBtn');await b.click();await p.locator('#hjpro [data-vl="pro1-2"].vlOn').waitFor()
   const r=await b.boundingBox();assert.ok(r.height>=44&&r.x>=0&&r.x+r.width<=width)
   if(out)await p.screenshot({path:path.join(out,'vorlesen-prolog-'+width+'-'+theme+'.jpg'),quality:84})
   await p.locator('#hjpnext').click();await p.waitForFunction(()=>!VL.k&&VL.au.paused);assert.equal(await b.count(),1);assert.equal((await b.innerText()).trim(),'Vorlesen','Nächste Seite startet nicht von selbst')
   await p.keyboard.press('Escape');assert.equal(await p.locator('#hjpro').count(),0);assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Minispiel und Trainer in der Partie
 for(const width of [320,390,1280])for(const theme of ['light','dark']){
  const mg=['bauern-1','bauern-2','bauern-3','bauern-say'],co=['gustav','erna','theo','fridolin','irina'].map(x=>x+'-pr1')
  const {p,errors,heard,names}=await open(width,theme,{ids:[...mg,...co,'erna-cr1','erna-cr2','erna-cr3','erna-pr2','erna-pr3','erna-pr4','erna-pr5']})
  try{
   await p.evaluate(()=>{HJ.open=null;HJ.mgIntro='bauern';hjRender()});await p.locator('#mgIntro .vlBtn').click();await p.waitForFunction(()=>!VL.k);assert.deepEqual(names(),mg)
   // Ausgeschaltet bleibt still (persönliche Einstellungen)
   heard.length=0;await p.evaluate(()=>{window.__NC.ui.voices='0';HJ.mgIntro=null;CO.id='erna';vlSay('erna-pr1')});assert.deepEqual(heard,[],'Trainer schweigt')
   // Gesprochen wird genau der Satz aus der Sprechblase
   assert.equal(await p.evaluate(()=>{window.__NC.ui.voices='1';const c=COACHES.find(c=>c.id==='erna');for(let i=0;i<20;i++){const t=vlPick(c,'cr');if(c.cr[VL.say.slice(-1)-1]!==t)return VL.say+t}vlStop();return ''}),'')
   assert.deepEqual(errors,[])
  }finally{await p.close()}
 }
 // Unvollständige Szene, keine Aufnahmen oder andere Sprache: kein Knopf
 for(const o of [{ids:IDS2.slice(1)},{ids:[]},{lang:'en'}]){const {p}=await open(390,'light',o);try{assert.equal(await p.locator('.vlBtn').count(),0,JSON.stringify(o));assert.ok(await p.locator('.hjsc.cur .hjp').count()>=4)}finally{await p.close()}}
 console.log('Vorlesen: ok')
}
if(require.main===module){const {chromium}=require('playwright');server.listen(0,'127.0.0.1',async()=>{let code=0;const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});try{await module.exports(b,process.env.OUT)}catch(e){console.error(e.stack);code=1}await b.close();process.exit(code)})}
