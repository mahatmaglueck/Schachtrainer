/* Design-Baukasten: node tests/baukasten.cjs --schreiben   schreibt tools/baukasten.html
   Holt jeden Baustein aus der laufenden App, dazu nur die Stile, die er braucht. Was es gibt und wofür, steht in tools/baukasten/bausteine.json. */
const fs=require('node:fs'),path=require('node:path'),R=path.join(__dirname,'..'),ORT=path.join(R,'tools/baukasten'),ZIEL=path.join(R,'tools/baukasten.html')
const plan=()=>JSON.parse(fs.readFileSync(path.join(ORT,'bausteine.json'),'utf8'))
const {tippe}=require('./browser-fixture.cjs')
const SEITE={heute:'heute',trainieren:'train',spielen:'spielen',reise:'held',profil:'trainer'}
// Formen, die erst nach einem Handgriff zu sehen sind: Kennung, was zu tun ist, wo sie steht. Jede wird in der App wirklich geöffnet.
const kuerzen=(sel,n)=>p=>p.evaluate(([sel,n])=>[...document.querySelectorAll(sel)].slice(n).forEach(x=>x.remove()),[sel,n])
const taktik=async p=>{await p.evaluate(()=>tvGo('tac'));await p.waitForFunction(()=>TC.state==='try')}
const FORMEN=[
 ['navigation',p=>p.evaluate(()=>goTab('heute')),'#sw'],
 ['klapptafel',p=>p.locator('#tdStreak').click(),'#tdStreakBox'],
 ['kalender',p=>p.locator('#classWeek').click(),'#classYear .ced-b'],
 ['frage',p=>p.evaluate(()=>void askBox('Laufende Partie',{text:'Du spielst noch gegen Lotte.',yes:'Zur Partie',no:'Neue Partie'})),'#askw .ced'],
 ['fenster',p=>p.evaluate(()=>void askBox('Partie löschen?',{text:'Sie lässt sich nicht wiederherstellen.',yes:'Löschen',danger:true})),'#askw .ced'],
 ['nurhinweis',p=>p.evaluate(()=>void askBox('Noch nicht freigeschaltet',{text:'Theo zeigt dir das in Kapitel 3.',yes:false})),'#askw .ced'],
 ['personwahl',async p=>{await p.evaluate(()=>openCoaches());await kuerzen('#colist .coc',2)(p)},'#personw .ced'],
 ['willkommen',p=>p.evaluate(()=>welOpen('ask')),'#welw .ced'],
 // Schließt sich „Willkommen“, beginnt der Vorspann
 ['vorspann',p=>p.locator('#hjpro .hjpbody').waitFor(),'#hjpro > *'],
 ['hinweis',async p=>{await p.locator('#hjpskip').click();await p.locator('#hjpro').waitFor({state:'detached'});await p.evaluate(()=>{goTab('heute');hjToast('Aufgabe geschafft','+12')})},'#hjtoast'],
 ['ganzeseite',p=>p.evaluate(()=>void hjPage('bspW','Bauernstrukturen','<p>Ein Bauer kommt nie zurück. Schau dir an, welche Felder er zurücklässt.</p>',null,'Trainieren')),'#bspW'],
 ['listenkarte',async p=>{await p.evaluate(()=>lwPage());await kuerzen('#lwW .lwList>li',2)(p)},'#lwW .lwList'],
 ['rangliste',p=>p.evaluate(()=>{const d=document.createElement('div');d.id='bspR';d.innerHTML=soBoardHTML([{name:'Mira',ok:true,ms:45000,streak:3},{name:'Alex',ok:true,ms:52000},{name:'Jonas',ok:true,ms:71000,help:true}]);document.querySelector('#today').append(d)}),'#bspR'],
 ['fehler',p=>p.evaluate(()=>{goTab('spielen');spSetup('freunde');const b=document.querySelector('#so-friends'),l=MT.list,e=MT.err;MT.list=[];MT.err=true;mtRender();MT.list=l;MT.err=e;const d=document.createElement('div');d.id='bspF';d.append(b.querySelector('.mterr').cloneNode(true));spSeiteZu();document.querySelector('main').append(d)}),'#bspF'],
 ['klappe',p=>p.evaluate(()=>{const d=document.createElement('div');d.id='bspK';d.innerHTML='<details class="openingMore" open><summary>Hintergrund</summary>Weiß achtet auf das Zentrum.</details>';document.querySelector('main').append(d)}),'#bspK'],
 ['schalter',p=>p.evaluate(()=>{const d=document.createElement('div');d.id='bspS';d.innerHTML='<label class="mtCheck"><input type="checkbox" checked>Erst nach der Partie zeigen</label>';document.querySelector('main').append(d)}),'#bspS'],
 ['filter',p=>p.evaluate(()=>{const d=document.createElement('div');d.id='bspC';d.innerHTML='<div class="chips pchips"><button class="chip pch on">Alle</button><button class="chip pch">Gabel</button><button class="chip pch">Fesselung</button><button class="chip pch">Spieß</button></div>';document.querySelector('main').append(d)}),'#bspC'],
 ['felder',async p=>{await p.evaluate(()=>openEditor('lotte'));await p.evaluate(()=>{const d=document.createElement('div');d.className='ced-b';d.id='bspE';const c=document.querySelector('#ced .ced-b');d.append(c.children[0].cloneNode(true),c.children[1].cloneNode(true));c.append(d);d.querySelectorAll('input,textarea').forEach(x=>x.localName==='input'?x.setAttribute('value',x.value):x.textContent='Das schnellste Mädchen im Dorf.')})},'#bspE'],
 ['umschalter',p=>p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spSetup()}),'#spsetup .seg'],
 ['gegnerliste',async p=>{await p.evaluate(()=>{spSetup()});await kuerzen('#spsetup .sprow',3)(p)},'#spsetup .sprow',1],
 ['leer',p=>p.evaluate(()=>{goTab('trainer');goPartien()}),'#pvacc'],
 ['brettkopf',taktik,'#trainingBar'],['schachbrett',taktik,'#board'],['trainer',taktik,'#ocard'],['werkzeuge',taktik,'#spKreise'],
 ['tafel',async p=>{await taktik(p);await p.evaluate(()=>tacticDialog())},'#bdTool'],
 ['gegner',async p=>{await p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');side='w';game.load_pgn('1. e4 e5 2. Nf3 Nc6');SP.say='Ha! Den Springer hab ich schon lange gesehen!';draw()});await p.waitForTimeout(200)},'#ocard'],
 ['partieende',async p=>{await p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');side='w';game.load_pgn('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 d6');draw();CO.stats={acc:[],praise:0,inacc:0};PG.over={res:'1-0',why:'resign'};finishTrainerGame()});await p.locator('.geCard').waitFor()},'.geCard'],
 ['zugleiste',p=>p.evaluate(require('./review-fixture.cjs')),'#znav'],
 ['auswertung',async()=>{},'#zen .zcard'],
 ['teilen',p=>tippe(p.locator('#zshare')),'#bdTool']
]
async function sammeln(browser,port){
 const P=plan(),p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE',colorScheme:'light'});p.setDefaultTimeout(6000);try{
  // Fester Tag, damit Datum und Tagesplan immer gleich sind
  await p.clock.setFixedTime(new Date('2027-03-08T10:00:00'));await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+port+'/frame');await p.waitForFunction(()=>HJ.synced);await p.locator('#tdLos').waitFor();await p.evaluate(()=>{const s=lpLoad();s.probe={cards:[],solved:0,finished:hjToday()};for(const r of LP_DECK[16].filter(r=>lpActive(16,r)).slice(0,2))s.cards[r[0]]={id:16,next:hjToday(1)};lpStore(s);ls.set('ot-today','null');ls.set('ot-heute','null');HJ.s.tl={d:hjToday(),l:[{i:'line-0',t:'Italienisch',a:{ic:'rep'},g:'x'}]};tdRender();HJ.me={...HJ.me,name:'Alex'};window.BK={teile:{},css:new Map}})
  await p.evaluate(()=>{
   // Regeln, die auf ein Element des Bausteins oder seine Umgebung passen
   const ohne=x=>x.trim().replace(/::?(before|after|hover|active|focus(-visible|-within)?|disabled|first-letter|marker|placeholder|selection|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g,'')||'*'
   const teilen=s=>{const o=[''];let t=0;for(const c of s){t+=c==='('?1:c===')'?-1:0;if(c===','&&!t)o.push('');else o[o.length-1]+=c}return o}
   const passt=(sel,E)=>teilen(sel).filter(x=>{const y=ohne(x);if(/^(\*|:root|html)$/.test(y)||/^(:root|html)[.:[][^\s]*$/.test(y))return true;try{return E.some(e=>e.matches(y))}catch(e){return false}}).map(x=>x.trim())
   // Jede Regel einmal, mit allem, was auf sie passt. Sortiert wird am Ende so wie in der App, sonst überschrieben sich die Stile falsch.
   const lauf=(L,E,vor='',nach='')=>{for(const r of L){if(r.type===1){const s=passt(r.selectorText,E);if(s.length){const v=BK.css.get(r);BK.css.set(r,{vor,nach,stil:r.style.cssText,sel:new Set([...(v?.sel||[]),...s])})}}else if(r.type===4)lauf(r.cssRules,E,'@media '+r.conditionText+'{','}')}}
   BK.stile=()=>{const folge=[],alle=L=>{for(const r of L)r.type===4?alle(r.cssRules):folge.push(r)};for(const s of document.styleSheets)try{alle(s.cssRules)}catch(x){}
    const n=new Map(folge.map((r,i)=>[r,i])),text=r=>r.vor+[...r.sel].join(',')+'{'+r.stil+'}'+r.nach;return[...new Set([...BK.css].sort((a,b)=>(n.get(a[0])??1e9)-(n.get(b[0])??1e9)).map(([,r])=>text(r)))].join('')}
   // Merkmale, an denen Stile hängen, bleiben stehen. Alles andere braucht nur die App.
   const braucht=new Set(['data-ui','data-av','data-p',...[...document.styleSheets].flatMap(s=>{try{return[...s.cssRules].flatMap(r=>[...r.cssText.matchAll(/\[(data-[\w-]+)/g)].map(m=>m[1]))}catch(x){return[]}})])
   const sauber=h=>h.replace(/\s+(data-[\w-]+|aria-labelledby|tabindex)(="[^"]*")?/g,(m,n)=>braucht.has(n)?m:'').replaceAll('René','Alex')
   BK.nimm=(id,e,um=true)=>{const E=[e,...e.querySelectorAll('*')];let huelle='<!---->';for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){E.push(a);if(um)huelle=`<${a.localName}${a.id?` id="${a.id}"`:''}${a.className?` class="${a.className}"`:''}>${huelle}</${a.localName}>`}
    E.push(document.body,document.documentElement);for(const s of document.styleSheets)try{lauf(s.cssRules,E)}catch(x){}
    BK.teile[id]={html:sauber(e.outerHTML),um:um?huelle:''}}
   BK.bau=(id,h)=>{const d=document.createElement('div');d.innerHTML=h;document.body.append(d);BK.nimm(id,d,false);BK.teile[id].html=sauber(h);d.remove()}
   BK.bau('knopf','<button class="btn pri">Training beginnen</button>\n<button class="btn">Später</button>\n<button class="btn" disabled>Gerade nicht möglich</button>')
   BK.bau('karte',`<ul class="tdShelf">${tdCard({id:'x',t:'Gabel üben',r:'3 Min.',art:artTheme('fork')})}${tdCard({id:'y',t:'Lotte wartet',r:'Zug 3',hot:1,art:{face:'lotte'}})}${tdCard({id:'z',t:'Fenster auf!',r:'Narrenkalender',art:{scene:'nz1'}})}</ul>`)
   BK.bau('reihe',tdGroup('beispiel','Dein Training',[{id:'a',t:'Eigene Fehler',r:'2 offen',art:biKraft()},{id:'b',t:'Dame gegen König',r:'5 Min.',art:biEnd('8/8/8/3k4/8/8/4Q3/4K3 w - - 0 1')}],true,'ca. 9 Min.'))})
  const fehlt=[]
  for(const seite of Object.keys(SEITE)){await p.locator(`#sw [data-v="${SEITE[seite]}"]`).click();await p.waitForTimeout(500)
   for(const t of P.bereiche.flatMap(b=>b.teile.filter(t=>(t.seite||b.id)===seite)))if(t.wo&&!await p.evaluate(([id,wo])=>{const e=document.querySelector(wo);if(!e||e.getBoundingClientRect().height<10)return false;BK.nimm(id,e);return true},[t.id,t.wo]))fehlt.push(t.name+' ('+t.wo+')')}
  await p.evaluate(()=>{goTab('held');HJ.open='dorf';hjRender();const s=document.querySelector('.hjsc.cur');BK.nimm('szene',s);BK.nimm('blase',s.querySelector('.cobub'))})
  for(const [id,tun,wo,eltern] of FORMEN){try{await tun(p);await p.waitForTimeout(60);if(!await p.evaluate(([id,wo,eltern])=>{let e=document.querySelector(wo);if(eltern)e=e?.parentElement;if(!e||e.getBoundingClientRect().height<10)return false;BK.nimm(id,e);return true},[id,wo,eltern]))fehlt.push(id+' ('+wo+')')}catch(e){fehlt.push(id+': '+e.message.split('\n')[0])}
   // Fenster und Seiten wieder schließen, damit die nächste Form frei liegt.
   await p.evaluate(()=>document.querySelectorAll('.cedw:not(.hide)').forEach(w=>w.__close?.()));await p.evaluate(()=>pgClear())}
  const {teile,css,werte}=await p.evaluate(V=>{const w=t=>{const c=document.documentElement.classList;c.toggle('th-dark',t==='dunkel');c.toggle('th-light',t!=='dunkel');const s=getComputedStyle(document.documentElement);return Object.fromEntries(V.map(k=>[k,s.getPropertyValue(k).trim()]))};const werte={hell:w('hell'),dunkel:w('dunkel')};return{teile:BK.teile,css:BK.stile(),werte}},[...P.farben,...P.schriften].map(x=>x[0]))
  for(const b of P.bereiche)for(const t of b.teile){if(teile[t.id])Object.assign(t,teile[t.id]);else if(!t.wo)fehlt.push(t.name);delete t.wo;delete t.seite}
  return{...P,css,werte,fehlt}
 }finally{await p.close()}}
const seite=d=>fs.readFileSync(path.join(ORT,'vorlage.html'),'utf8').replace('<!DOCTYPE html>','<!DOCTYPE html>\n<!-- Erzeugt: node tests/baukasten.cjs --schreiben. Ändern in tools/baukasten/. -->\n').replace('/*__DATEN__*/',()=>JSON.stringify(d).replaceAll('<','\\u003c'))
// Was einen Baustein ausmacht: seine Klassen. Texte und Zahlen dürfen sich ändern.
const kern=d=>d.bereiche.flatMap(b=>b.teile.map(t=>t.id+':'+[...new Set([...(t.html||'').matchAll(/class="([^"]*)"/g)].flatMap(m=>m[1].split(/\s+/)))].filter(Boolean).sort().join(' ')))
const lesen=()=>JSON.parse(/const D=(.*),\$=/.exec(fs.readFileSync(ZIEL,'utf8'))[1])
module.exports={sammeln,seite,kern,lesen,plan,ZIEL,HELD:{state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:900,eloN:14}}}
if(require.main===module){const {chromium}=require('playwright-core'),{server,seed}=require('./browser-fixture.cjs')
 server.listen(0,'127.0.0.1',async()=>{seed(module.exports.HELD);const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),d=await sammeln(b,server.address().port);if(d.fehlt.length)console.log('Nicht gefunden: '+d.fehlt.join(', '));if(process.argv.includes('--schreiben'))fs.writeFileSync(ZIEL,seite(d));console.log(d.bereiche.flatMap(b=>b.teile).filter(t=>!t.mit).length+' Formen: '+d.bereiche.map(b=>b.name+' '+b.teile.length).join(', ')+' · Stile '+Math.round(d.css.length/1024)+' KB');await b.close();process.exit(d.fehlt.length?1:0)})}
