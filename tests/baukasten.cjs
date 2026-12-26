/* Design-Baukasten: node tests/baukasten.cjs --schreiben   schreibt tools/baukasten.html
   Holt jeden Baustein aus der laufenden App, dazu nur die Stile, die er braucht. Was es gibt und wofür, steht in tools/baukasten/bausteine.json. */
const fs=require('node:fs'),path=require('node:path'),R=path.join(__dirname,'..'),ORT=path.join(R,'tools/baukasten'),ZIEL=path.join(R,'tools/baukasten.html')
const plan=()=>JSON.parse(fs.readFileSync(path.join(ORT,'bausteine.json'),'utf8'))
const SEITE={heute:'heute',trainieren:'train',spielen:'spielen',reise:'held',profil:'trainer'}
async function sammeln(browser,port){
 const P=plan(),p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE',colorScheme:'light'});try{
  // Fester Tag, damit Datum und Tagesplan immer gleich sind
  await p.clock.setFixedTime(new Date('2027-03-08T10:00:00'));await p.addInitScript(()=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:'de',view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)})
  await p.goto('http://127.0.0.1:'+port+'/frame');await p.waitForFunction(()=>HJ.synced);await p.locator('#tdgo').waitFor();await p.evaluate(()=>{HJ.me={...HJ.me,name:'Alex'};window.BK={teile:{},css:new Map}})
  await p.evaluate(()=>{
   // Regeln, die auf ein Element des Bausteins oder seine Umgebung passen
   const ohne=x=>x.trim().replace(/::?(before|after|hover|active|focus(-visible|-within)?|disabled|first-letter|marker|placeholder|selection|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?/g,'')||'*'
   const teilen=s=>{const o=[''];let t=0;for(const c of s){t+=c==='('?1:c===')'?-1:0;if(c===','&&!t)o.push('');else o[o.length-1]+=c}return o}
   const passt=(sel,E)=>teilen(sel).filter(x=>{const y=ohne(x);if(/^(\*|:root|html)$/.test(y)||/^(:root|html)[.:[][^\s]*$/.test(y))return true;try{return E.some(e=>e.matches(y))}catch(e){return false}}).map(x=>x.trim())
   // Jede Regel einmal, mit allem, was auf sie passt. Sortiert wird am Ende so wie in der App, sonst überschrieben sich die Stile falsch.
   const lauf=(L,E,vor='',nach='')=>{for(const r of L){if(r.type===1){const s=passt(r.selectorText,E);if(s.length){const v=BK.css.get(r);BK.css.set(r,{vor,nach,stil:r.style.cssText,sel:new Set([...(v?.sel||[]),...s])})}}else if(r.type===4)lauf(r.cssRules,E,'@media '+r.conditionText+'{','}')}}
   BK.stile=()=>{const folge=[],alle=L=>{for(const r of L)r.type===4?alle(r.cssRules):folge.push(r)};for(const s of document.styleSheets)try{alle(s.cssRules)}catch(x){}
    const n=new Map(folge.map((r,i)=>[r,i])),text=r=>r.vor+[...r.sel].join(',')+'{'+r.stil+'}'+r.nach;return[...new Set([...BK.css].sort((a,b)=>(n.get(a[0])??1e9)-(n.get(b[0])??1e9)).map(([,r])=>text(r)))].join('')}
   const sauber=h=>h.replace(/\s+(data-(?!ui|av|p\b)[\w-]+|aria-labelledby|tabindex)(="[^"]*")?/g,'').replaceAll('René','Alex')
   BK.nimm=(id,e,um=true)=>{const E=[e,...e.querySelectorAll('*')];let huelle='<!---->';for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){E.push(a);if(um)huelle=`<${a.localName}${a.id?` id="${a.id}"`:''}${a.className?` class="${a.className}"`:''}>${huelle}</${a.localName}>`}
    E.push(document.body,document.documentElement);for(const s of document.styleSheets)try{lauf(s.cssRules,E)}catch(x){}
    BK.teile[id]={html:sauber(e.outerHTML),um:um?huelle:''}}
   BK.bau=(id,h)=>{const d=document.createElement('div');d.innerHTML=h;document.body.append(d);BK.nimm(id,d,false);BK.teile[id].html=sauber(h);d.remove()}
   BK.bau('knopf','<button class="btn pri">Training beginnen</button>\n<button class="btn">Später</button>\n<button class="btn" disabled>Gerade nicht möglich</button>')
   BK.bau('karte',`<ul class="tdShelf">${tdCard({id:'x',t:'Gabel üben',r:'3 Min.',art:artTheme('fork')})}${tdCard({id:'y',t:'Lotte wartet',r:'Zug 3',hot:1,art:{face:'lotte'}})}${tdCard({id:'z',t:'Fenster auf!',r:'Narrenkalender',art:{scene:'nz1'}})}</ul>`)
   BK.bau('reihe',tdGroup('beispiel','Dein Training',[{id:'a',t:'Eigene Fehler',r:'2 offen',art:biKraft()},{id:'b',t:'Dame gegen König',r:'5 Min.',art:biEnd('8/8/8/3k4/8/8/4Q3/4K3 w - - 0 1')}],true,'ca. 9 Min.'))
   askBox('Partie löschen?',{text:'Sie lässt sich nicht wiederherstellen.',yes:'Löschen',danger:true});BK.nimm('fenster',document.querySelector('#askw .ced'));document.querySelector('#askw [data-x]').click()})
  const fehlt=[]
  for(const b of P.bereiche){if(!SEITE[b.id])continue;await p.locator(`#sw [data-v="${SEITE[b.id]}"]`).click();await p.waitForTimeout(500)
   for(const t of b.teile)if(t.wo&&!await p.evaluate(([id,wo])=>{const e=document.querySelector(wo);if(!e||e.getBoundingClientRect().height<10)return false;BK.nimm(id,e);return true},[t.id,t.wo]))fehlt.push(t.name+' ('+t.wo+')')}
  await p.evaluate(()=>{goTab('held');HJ.open='dorf';hjRender();const s=document.querySelector('.hjsc.cur');BK.nimm('szene',s);BK.nimm('blase',s.querySelector('.cobub'))})
  const {teile,css,werte}=await p.evaluate(V=>{const w=t=>{const c=document.documentElement.classList;c.toggle('th-dark',t==='dunkel');c.toggle('th-light',t!=='dunkel');const s=getComputedStyle(document.documentElement);return Object.fromEntries(V.map(k=>[k,s.getPropertyValue(k).trim()]))};const werte={hell:w('hell'),dunkel:w('dunkel')};return{teile:BK.teile,css:BK.stile(),werte}},[...P.farben,...P.schriften].map(x=>x[0]))
  for(const b of P.bereiche)for(const t of b.teile){if(teile[t.id])Object.assign(t,teile[t.id]);else if(!t.wo)fehlt.push(t.name);delete t.wo}
  return{...P,css,werte,fehlt}
 }finally{await p.close()}}
const seite=d=>fs.readFileSync(path.join(ORT,'vorlage.html'),'utf8').replace('<!DOCTYPE html>','<!DOCTYPE html>\n<!-- Erzeugt: node tests/baukasten.cjs --schreiben. Ändern in tools/baukasten/. -->\n').replace('/*__DATEN__*/',()=>JSON.stringify(d).replaceAll('<','\\u003c'))
// Was einen Baustein ausmacht: seine Klassen. Texte und Zahlen dürfen sich ändern.
const kern=d=>d.bereiche.flatMap(b=>b.teile.map(t=>t.id+':'+[...new Set([...(t.html||'').matchAll(/class="([^"]*)"/g)].flatMap(m=>m[1].split(/\s+/)))].filter(Boolean).sort().join(' ')))
const lesen=()=>JSON.parse(/const D=(.*),\$=/.exec(fs.readFileSync(ZIEL,'utf8'))[1])
module.exports={sammeln,seite,kern,lesen,plan,ZIEL,HELD:{state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,stgV:1,stg:99,elo:900,eloN:14}}}
if(require.main===module){const {chromium}=require('playwright-core'),{server,seed}=require('./browser-fixture.cjs')
 server.listen(0,'127.0.0.1',async()=>{seed(module.exports.HELD);const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),d=await sammeln(b,server.address().port);if(d.fehlt.length)console.log('Nicht gefunden: '+d.fehlt.join(', '));if(process.argv.includes('--schreiben'))fs.writeFileSync(ZIEL,seite(d));console.log(d.bereiche.map(b=>b.name+' '+b.teile.length).join(', ')+' · Stile '+Math.round(d.css.length/1024)+' KB');await b.close();process.exit(d.fehlt.length?1:0)})}
