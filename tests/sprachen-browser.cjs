/* Stimmen in den anderen Sprachen: Jeder Satz findet seine Aufnahme, Züge werden in der eigenen Sprache zusammengesetzt, gespielt wird nur,
   was es in dieser Sprache gibt. Ob eine Sprechliste zum heutigen Text passt, ist nur eine Warnung: Bis zur nächsten Aufnahme bleibt der Satz Text. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),B=require('./brettsaetze.cjs'),S=require('./sprachliste.cjs'),A=require('./analysestimmen-browser.cjs')
const lesen=l=>{const o={};let id;for(const z of S.gespeichert(l).split('\n')){const h=/^\[(.+)\]$/.exec(z),t=/^([a-z]+): (.+)/.exec(z);if(h)o[id=h[1]]={sagt:''};else if(t&&t[1]==='zeigt')o[id].zeigt=t[2];else if(t)o[id].sagt+=t[2].replace(/^\[[a-z ,]+\] /,'')+' '}return o}
module.exports=async function sprachen(browser){
 seed({state:{lm:{},endg:{}},hero:{pro:true,xp:900,stgV:1,stg:99,done:{dorf1:1}}})
 // stimme: Sprache, deren Aufnahmen der Server mitgibt. nur: Welche davon da sind.
 const open=async(l,{stimme=l,nur=()=>true,coach='erna',view='heute'}={})=>{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'}),errors=[],heard=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.route('**/audio/de/*',r=>{const u=new URL(r.request().url());if(r.request().resourceType()==='media')heard.push(u.pathname.split('/').pop().replace('.mp3','')+u.search);return r.fulfill({status:404})})
  await p.addInitScript(([l,c,v])=>{for(const [k,x] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:v,fx:'aus',coach:c,'coach-on':'1'}))localStorage.setItem('ot-'+k,x)},[l,coach,view])
  await p.goto('http://127.0.0.1:'+server.address().port+'/frame?stimme='+stimme+'&ui='+encodeURIComponent('{"voices":"1","sound":"0"}'));await p.waitForFunction(()=>typeof vlFind==='function'&&HJ.synced)
  const liste=l==='de'?{}:lesen(l);await p.evaluate(ids=>{for(const k of Object.keys(VL_FILES))delete VL_FILES[k];for(const i of ids)VL_FILES[i]='abc'},Object.keys(liste).filter(nur));return{p,errors,heard,liste}
 }
 const eine=async l=>{const {p,errors,liste}=await open(l);try{
  // Die Suche der App findet jeden Satz, den die Sprechliste kennt, und zwar unter genau diesem Namen.
  const L=await p.evaluate(B.sammeln),fehlt=await p.evaluate(L=>L.filter(x=>x[2]!=='teil'&&VL_FILES[x[0]]&&vlFind(x[1],x[4])[0]!==x[0]).map(x=>x[4]),L)
  assert.deepEqual(fehlt,[],l+': Satz und Aufnahme passen nicht zusammen');assert.equal(new Set(L.map(x=>x[0])).size,L.length)
  const neu=L.filter(x=>B.spricht(x[1],x[2])&&!liste[x[0]]).length
  if(neu)console.log((process.env.GITHUB_ACTIONS?'::warning title=Stimmen::':'WARNUNG ')+l+': '+neu+' Sätze sind neu und noch stumm. node tests/sprachliste.cjs '+l)
  // Züge setzt die App aus Teilen zusammen, mit den Figurenbuchstaben dieser Sprache
  const zug=await p.evaluate(()=>[T('ana.played.erna',{move:'23. '+PL.N+'xg7+'}),T('pa.besser.erna',{m:'5… '+PL.Q+'d8#'}),T('ana.lost',{p:T('at.r',{s:'e8'})+', '+T('at.k',{s:'g8'})}),T('own.now',{m:'O-O-O'}),T('ana.reply',{move:'e8='+PL.Q})].map(t=>vlFind('erna',t)))
  const t=(...x)=>x.map(k=>S.sprecher(l).teil(k)),sagt=zug.map(z=>z.slice(1).map(i=>liste[i]?.sagt.trim()))
  assert.deepEqual(sagt,[t('Springer schlägt','G7','Schach'),t('Dame','D8','Matt'),t('Turm','E8','König','G8'),t('Lange Rochade'),t('Bauer','E8','wird Dame')],l)
  // Auch die Sätze der Partieanalyse sind nie stumm.
  const R=await p.evaluate(A.stellungen,{puzzles:A.AUFGABEN.filter((x,i)=>i%5===0),coach:'erna'});assert.deepEqual(R.bad,[],l);assert.ok(R.n>=100&&R.k>=15,JSON.stringify(R))
  // Namen: der eigene fällt weg, fremde sind eine Lücke. Mehrere Sätze hintereinander werden alle gefunden.
  assert.deepEqual(await p.evaluate(()=>[vlFind('erna',T('na.bridge',{n:'Magnus',s:T('gr.s2',{m:PL.N+'f3',n:'x',s:'e4',t:'e4'})})).length,vlFind('erna',T('think.q2')+' '+T('think.q3')).length,vlFind('erna','Xyz.').length,vlFind('erna',T('kn.frieden.r',{k:3,l:T('kn.p.r')+', '+T('kn.p.q')})).length]),[3,2,0,1],l)
  // Trainernamen stehen auch in zusammengesetzten Zeilen und Sätzen in der eigenen Sprache. Keine Übersetzung führt im Kreis, sonst friert die Seite ein.
  assert.deepEqual(await p.evaluate(()=>{const n=[...COACHES,...CHARS].map(c=>c.n).filter(n=>trRaw(n)!==n);return{n:n.length>0,zeile:n.filter(x=>trS(x+' · ♞')!==trRaw(x)+' · ♞'),satz:n.filter(x=>T('adv.by',{n:x})!==T('adv.by',{n:trRaw(x)})),sicht:document.body.innerText.split('\n').filter(z=>n.some(x=>z.includes(x))),
   kreis:[...TRX.ex.keys()].filter(k=>{let t=k+' · '+k,i=0;for(let r;i<6&&(r=trS(t));i++)t=r;return i>5})}}),{n:true,zeile:[],satz:[],sicht:[],kreis:[]},l)
  if(l==='en')assert.deepEqual(await p.evaluate(()=>[vlOhne('Rosa, look at this.','Rosa'),vlOhne('Well done, Rosa!','Rosa'),vlOhne('Rosamunde wins.','Rosa')]),['Look at this.','Well done!','Rosamunde wins.'])
  assert.deepEqual(errors,[])
 }finally{await p.close()}}
 for(let i=0;i<S.SPRACHEN.length;i+=3)await Promise.all(S.SPRACHEN.slice(i,i+3).map(eine))
 const partie=p=>p.evaluate(()=>{ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');SP.say=trS(SAY_CHAR.lotte.start[0]);draw()})
 // Gustav hat hier keine Stimme: Er bleibt Text, Lotte spricht trotzdem, und die Adresse nennt die Sprache.
 {const {p,heard,errors}=await open('en',{coach:'gustav',nur:k=>!k.startsWith('gustav')});try{await p.mouse.click(2,2);await partie(p);await p.waitForFunction(()=>VLB.seen.foe);for(let i=0;i<60&&!heard.some(x=>x.startsWith('lotte-'));i++)await p.waitForTimeout(50)
  assert.ok(heard.some(x=>/^lotte-k\w+\?v=abc&l=en$/.test(x)),heard.join());assert.equal(await p.evaluate(()=>vlFind('gustav',T('think.q2')).length),0);assert.deepEqual(errors,[])}finally{await p.close()}}
 // Vorlesen gibt es auch auf Englisch. Gibt der Server andere Aufnahmen mit als die Sprache der App, bleibt alles still.
 {const {p}=await open('en',{view:'held'});try{await p.evaluate(()=>{goTab('held');HJ.open='dorf';hjRender()});assert.equal((await p.locator('.hjsc.cur .vlBtn').innerText()).trim(),await p.evaluate(()=>T('voice.play')))}finally{await p.close()}}
 {const {p}=await open('en',{stimme:'de',view:'held'});try{await p.evaluate(()=>{goTab('held');HJ.open='dorf';hjRender()});await p.locator('.hjsc.cur').waitFor();assert.equal(await p.locator('.vlBtn').count(),0);assert.equal(await p.evaluate(()=>vlCoachCan()),false)}finally{await p.close()}}
 console.log('PASS Stimmen in zehn Sprachen')
}
