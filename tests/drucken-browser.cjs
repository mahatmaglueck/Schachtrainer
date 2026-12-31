/* Aufgaben drucken (#338): Jana druckt jede Art aus dem Dozenten-Bereich. Geprüft wird, was auf dem Blatt steht (drBlatt, drSetzen),
   das fertige PDF und dass nichts hinausgeht und kein Name von Lernenden darauf steht. */
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const {server,seed}=require('./browser-fixture.cjs')
const M=[['ada','Ada Geheim'],['ben','Ben Geheim']].map(([uid,name])=>({uid,name}))
const QUIZ={white:'Morphy, Paul',black:'Herzog',event:'Paris',date:'1858',result:'1-0',moves:'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3',q:[{at:6,k:'pick',t:'Was droht Weiß?',o:[['Bauerngewinn',1],['Matt',0],['Nichts',0]]},{at:8,k:'move',t:'Wie schlägst du zurück?',m:['d1f3']},{at:12,k:'text',t:'Was ist der Plan?\nNenne zwei Ziele.'}]}
const AUFG=[{kind:'tac',item:'fork',goal:5},{kind:'card',item:'15',goal:5},{kind:'opening',item:'0',goal:1},{kind:'opening',item:'2',goal:1},{kind:'end',item:'kpk',goal:1},{kind:'pos',item:'',goal:1,fen:'7k/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1',moves:'h8g8 d1d8'},{kind:'game',item:'',goal:3,quiz:QUIZ}].map((t,i)=>({fen:'',moves:'',due:'2027-01-08',...t,id:i+1,to:['ada','ben'],done:['ada'],begun:[],answers:{ada:[[0],'d1f3','GEHEIME Antwort']}}))
// Zwölf Gabeln zur Wahl, wie der Server sie einzeln auslost
const P=require('../data/puzzles.json').filter(r=>r[4].split(' ').includes('fork')&&r[3]<1200).slice(0,12)
module.exports=async function drucken(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2},pro:true,stgV:1,stg:99,elo:1000,eloN:12}})
 await Promise.all([[390,'light','de'],[320,'dark','ja'],[1280,'light','ru']].map(async([width,theme,lang])=>{
  const x=await browser.newContext({viewport:{width,height:844},colorScheme:theme,reducedMotion:'reduce',acceptDownloads:true}),p=await x.newPage(),errors=[],fremd=[],at=` ${lang} ${width}`;let i=0,leer=false
  p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.stack||e.message));p.on('request',r=>{if(/^http/.test(r.url())&&new URL(r.url()).hostname!=='127.0.0.1')fremd.push(r.url())})
  await p.route(/\/api\/groups/,r=>r.fulfill({json:r.request().url().endsWith('/groups')?{groups:[{id:'ag',name:'Schach-AG',more:false,members:M,tasks:AUFG}]}:{groups:[],sheets:[]}}))
  const gefragt=[];await p.route('**/api/tactics/next*',r=>{gefragt.push(new URL(r.request().url()).searchParams);if(leer)return r.fulfill({status:404,json:{detail:'keine'}});const z=P[i++%P.length];return r.fulfill({json:{id:z[0],fen:z[1],moves:z[2],rating:z[3],themes:z[4],themes_de:[]}})})
  await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,coach:'erna','coach-on':'1',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v);let c;Object.defineProperty(window,'__NC',{get:()=>c,set:v=>{c={...v,teach:true,uid:'jana'}},configurable:true})},lang)
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   // Mitschreiben, was auf die Seiten kommt
   await p.evaluate(()=>{const f=drSetzen;window.__S=[];drSetzen=(b,k,l)=>{const s=f(b,k,l);__S.push({b,k,l,s});return s}})
   const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bereit=n=>p.waitForFunction(n=>__S.length>=n&&!document.querySelector('#drSave').disabled,n),letzte=()=>p.evaluate(()=>__S.at(-1)),texte=s=>s.flatMap(x=>x.filter(y=>y.t!=null).map(y=>y.t))
   const auf=async id=>{await p.evaluate(()=>{__S.length=0});await p.locator(`[data-dztask="${id}"]`).click();const b=p.locator('#dzDruck');assert.ok((await b.boundingBox()).height>=44);await b.click();await bereit(1);return letzte()}
   const zu=async()=>{await p.locator('#dzdr .pgBack').click();await p.locator('#dzaw .pgBack').click();await p.locator('#dozw').waitFor()}
   await p.evaluate(()=>goTab('trainer'));await p.locator('#prDozent').click();await p.locator('[data-dztask="1"]').waitFor()
   for(const t of AUFG){
    const d=await auf(t.id),L=d.b.L,alle=texte(d.s).join('\n'),mitBrett=d.s.flat().filter(y=>y.brett)
    assert.ok(!/Geheim|GEHEIM/.test(alle),'kein Name, keine Antwort'+at);assert.ok(alle.includes('Schach-AG')&&alle.includes(await T('gg.name'))&&alle.includes(await T('dr.sols')),'Kopf und Lösungen'+at)
    assert.deepEqual(mitBrett.map(y=>y.brett),L.map(y=>y.fen),'jede Stellung einmal, in der Reihenfolge'+at)
    // Lösungen stehen erst nach der letzten Aufgabe, auf einer eigenen Seite.
    const los=await T('dr.sols'),s=d.s.findIndex(z=>z.some(y=>y.t===los));assert.ok(s>0&&d.s.slice(s).every(z=>!z.some(y=>y.brett)),'eigene Lösungsseite'+at)
    // Nichts ragt über den Rand, nichts liegt aufeinander.
    const raus=await p.evaluate(()=>{const x=document.createElement('canvas').getContext('2d');return __S.at(-1).s.flat().filter(y=>y.t!=null?(x.font=y.f,!y.ende&&y.x+x.measureText(y.t).width>DR.W-DR.RAND+2)||y.y>DR.H-60:y.brett?y.x+8*y.q>DR.W-DR.RAND+2||y.y+8*y.q+40>DR.H-DR.RAND:false).map(y=>y.t||y.brett)});assert.deepEqual(raus,[],'über den Rand'+at)
    // Züge und Lösungen gegen die Aufgabe geprüft
    if(t.kind==='tac'||t.kind==='card'){assert.equal(L.length,6);assert.equal(d.s[0].filter(y=>y.brett).length,6,'sechs auf einer Seite'+at);assert.equal(new Set(L.map(y=>y.fen)).size,6,'keine doppelt'+at)}
    if(t.kind==='tac'){assert.ok(gefragt.every(q=>q.get('theme')==='fork'&&q.get('level')==='leicht'));const soll=await p.evaluate(P=>Object.fromEntries(P.map(z=>{const g=new Chess(z[1]),[a,...r]=z[2].split(' ');mvUci(g,a);const f=g.fen();return[f,sanNum(f,r.map(u=>mvUci(g,u).san))]})),P);for(const y of L)assert.equal(y.los,soll[y.fen],'Lösung'+at)}
    if(t.kind==='opening'){const r=await p.evaluate(i=>({san:REP[i].line.san.map(z=>de(z)),side:REP[i].side,n:ST_LEARNING.ownCount(REP[i].line,REP[i].side)}),+t.item),zahl=L.map(y=>(y.luecken.match(/________/g)||[]).length).reduce((a,b)=>a+b,0);assert.equal(zahl,r.n,'eine Lücke je eigenem Zug'+at);const gelesen=L.map(y=>y.los).join(' ').split(' ').filter(z=>!/^\d+[.…]/.test(z));assert.deepEqual(gelesen,r.san.slice(0,gelesen.length),'die ganze Eröffnung'+at);assert.ok(L.every(y=>y.flip===(r.side==='b')))}
    if(t.kind==='end')assert.deepEqual(L.map(y=>y.fen),await p.evaluate(()=>endList(ENDG.find(e=>e.id==='kpk'))))
    if(t.kind==='pos')assert.deepEqual([L.length,L[0].los,L[0].fen.split(' ')[0]],[1,await p.evaluate(()=>'2. '+de('Rd8#')),'6k1/5ppp/8/8/8/8/5PPP/3R2K1'])
    if(t.kind==='game'){assert.equal(L.length,3);assert.equal(d.s.length,2,'drei Fragen auf einer Seite'+at);assert.deepEqual(L[0].o,['Bauerngewinn','Matt','Nichts']);assert.equal(L[0].los,'Bauerngewinn');assert.equal(L[1].los,await p.evaluate(()=>'5. '+de('Qxf3')));assert.equal(L[2].los,await T('dr.free'));assert.ok(L[2].text.startsWith('5. ________'),'der gesuchte Zug steht nicht auf dem Blatt: '+L[2].text);assert.equal(d.s.flat().filter(y=>y.kasten).length,3)}
    assert.equal(await p.locator('#drSeiten canvas').count(),d.s.length);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'kein Querrollen'+at)
    if(out){await p.screenshot({path:path.join(out,`drucken-${t.kind}${t.item==='2'?2:''}-${lang}-${width}.png`)});await p.evaluate(async()=>{const F=await drFiguren();window.__B=__S.at(-1).s.map(z=>{const c=Object.assign(document.createElement('canvas'),{width:DR.W,height:DR.H});drMalen(c,z,F);return c.toDataURL('image/png')})});for(const [k,b] of (await p.evaluate(()=>__B)).entries())fs.writeFileSync(path.join(out,`blatt-${t.kind}${t.item==='2'?2:''}-${lang}-${k+1}.png`),Buffer.from(b.split(',')[1],'base64'))}
    if(t.kind==='tac'){
     // Ohne Lösungen dieselben Aufgaben, mehr Aufgaben behalten die alten, „Andere Aufgaben“ zieht neu.
     const vor=L.map(y=>y.fen);let n=await p.evaluate(()=>__S.length);await p.locator('[data-drs=""]').click();await bereit(n+1);let e=await letzte();assert.deepEqual(e.b.L.map(y=>y.fen),vor,'dieselben ohne Lösungen'+at);assert.ok(!texte(e.s).includes(los)&&e.s.length<d.s.length)
     await p.locator('[data-drn="12"]').click();await bereit(n+2);e=await letzte();assert.equal(e.b.L.length,12);assert.ok(vor.every(f=>e.b.L.some(y=>y.fen===f)))
     await p.locator('[data-drl="mittel"]').click();await bereit(n+3);assert.equal(gefragt.at(-1).get('level'),'mittel');const z=gefragt.length;await p.locator('#drNeu').click();await bereit(n+4);assert.ok(gefragt.length>z)
     // Gibt es zu Thema und Stufe nichts mehr, steht dort ein Satz statt eines leeren Blatts.
     leer=true;await p.locator('#drNeu').click();await p.waitForFunction(s=>document.querySelector('#drMsg').textContent===s,await T('dr.none'));assert.ok(await p.locator('#drSave').isDisabled());assert.equal(await p.locator('#drSeiten canvas').count(),0);leer=false;await p.locator('#drNeu').click();await p.waitForFunction(()=>!document.querySelector('#drSave').disabled)
    }
    if(t.kind==='end'){
     const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#drSave').click()]),b=fs.readFileSync(await dl.path()),z=b.toString('latin1');assert.ok(dl.suggestedFilename().endsWith('.pdf'));assert.ok(z.startsWith('%PDF-1.4')&&z.endsWith('%%EOF\n'));assert.equal((z.match(/\/Type \/Page /g)||[]).length,d.s.length);assert.ok(z.includes('/MediaBox [0 0 595 842]'))
     // Jede Adresse in der Liste am Ende zeigt auf ihr Objekt.
     const xr=+z.match(/startxref\n(\d+)/)[1],zeilen=z.slice(xr).split('\n').slice(3).filter(y=>/^\d{10} 00000 n/.test(y));zeilen.forEach((y,k)=>assert.ok(z.startsWith(k+1+' 0 obj\n',+y.slice(0,10)),'Objekt '+(k+1)));if(out)fs.copyFileSync(await dl.path(),path.join(out,`blatt-${lang}.pdf`))
    }
    await zu()
   }
   // Drucken geht auch, bevor man die Aufgabe jemandem gibt, und ohne jemanden gewählt zu haben.
   await p.locator('[data-dzneu]').click();await p.locator('[data-dzkind=end]').click();for(const b of await p.locator('[data-dzto][aria-pressed=true]').all())await p.locator('[data-dzto][aria-pressed=true]').first().click();assert.ok(await p.locator('#dzGeben').isDisabled());await p.evaluate(()=>{__S.length=0});await p.locator('#dzBlatt').click();await bereit(1);assert.equal((await letzte()).b.L.length,4)
   await p.locator('#dzdr .pgBack').click();await p.locator('[data-dzkind=pos]').click();assert.ok(await p.locator('#dzBlatt').isDisabled(),'ohne Stellung kein Blatt'+at)
   assert.deepEqual(errors,[],at);assert.deepEqual(fremd,[],'nichts geht hinaus'+at)
  }finally{await x.close()}
 }))
 console.log('PASS: Jede Aufgabe lässt sich als Blatt drucken, Lösungen stimmen und stehen für sich')
}
