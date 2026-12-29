/* Menschlichkeit: Die Zahl steht für alle am Profilbild, im Profil, in der Rangliste, in der Partieliste und am Brett. Nur die Zahl, keine Erklärung.
   Karte mit Zahl und Verlauf bei dir und den Bots, Lob für menschliche Bots. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const prof={ac:{},opp:3,skills:null,eh:[],ec:0},row=(name,x)=>({name,me:false,xp:500,elo:1200,games:20,title:'',ch:3,stars:3,ngp:0,cur:'',last:0,streak:0,dayn:0,cnt:{tac:3},uid:name,prof,...x})
const LIST=[row('Anna',{human:100}),row('Bodo',{human:64,prof:undefined,uid:undefined}),row('Cleo',{}),row('René',{me:true,human:100,uid:'tester'})]
const HUMAN={need:6,needBot:3,people:{anna:88,tester:100},me:{games:14,now:100,line:[71,78,84,92,97,100,100,100,100,100,100,100]},bots:{lotte:{games:12,now:100,line:[90,95,100,100]},emil:{games:9,now:12,line:[30,22,15,12]},mira:{games:2,now:null,line:[]},drei:{games:3,now:93,line:[93]}}}
module.exports=async function menschlich(browser,out){
 await Promise.all([[320,568,'dark','ru'],[390,844,'light','de'],[1280,900,'light','ja']].map(r=>one(browser,out,...r)))
 console.log('PASS: Menschlichkeit am Profilbild für alle, auch am Brett, Verlauf bei dir und den Bots, Lob für menschliche Bots')
}
async function one(browser,out,width,height,theme,lang){
 const at=' bei '+lang+' '+width
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:true,stgV:1,stg:99,elo:1200,eloN:14,opp:{lotte:{w:3,d:0,l:1}}}})
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let asked=0,human=HUMAN
 await p.route('**/api/hero/board',r=>r.fulfill({json:{list:LIST}}));await p.route('**/api/human',r=>{asked++;return r.fulfill({json:human})})
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 const open=async()=>{await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&typeof cpOpen==='function');await p.evaluate(()=>hjBoard())}
 const T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o]),shot=x=>out&&p.screenshot({path:path.join(out,`menschlich-${x}-${lang}-${width}.png`)})
 const zu=()=>p.evaluate(()=>document.querySelectorAll('#cpw').forEach(w=>w.__close?.()))
 // Das Profil zeichnet sich nach, sobald Daten kommen. click() scrollt selbst hin und sucht die Karte dabei neu.
 const karte=async(root,name)=>{
  const c=p.locator(root==='#prMine'?'#prHuman':root+' [data-prcard=human]');await c.waitFor();const kurz=(await c.innerText()).replace(/\s*\n\s*/g,'|');await c.click();const w=p.locator('#prCard');await w.waitFor()
  const t=await w.innerText();assert.doesNotMatch(t,/\bhm\.|\{\w\}|undefined|NaN|null/,'Texte vorhanden'+at);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,name+' passt'+at)
  const bild=await w.locator('.hmChart').evaluateAll(L=>L.map(e=>({n:e.querySelector('polyline').getAttribute('points').split(' ').length,hoch:e.querySelector('svg').getBoundingClientRect().height>80,label:e.getAttribute('aria-label')})))
  await shot(name);await p.keyboard.press('Escape');await w.waitFor({state:'hidden'});return{kurz,t,bild}}
 try{
  await open();const orden=await T('hm.medal'),titel=await T('hm.title')
  assert.equal(asked,0,'Erst ein Profil fragt den Server'+at)
  // Andere Spieler: die Zahl im Bild, bei vollen 100 der Orden. Keine Karte, kein erklärender Satz. Wer zu wenig Partien hat, hat keine Zahl.
  const wer=async i=>{await p.evaluate(i=>cpOpen('nc:'+i),i);await p.locator('#cpw .prHead').waitFor();const r=await p.evaluate(()=>{const b=document.querySelector('#cpw .prPic .hmPct'),k=b?.getBoundingClientRect(),q=document.querySelector('#cpw .prPic').getBoundingClientRect();return{zahl:b?.textContent||'',innen:!b||k.left>=q.left-1&&k.right<=q.right+1&&k.bottom<=q.bottom+1&&k.height>=18,orden:document.querySelectorAll('#cpw .cptag.human').length,karte:document.querySelectorAll('#cpw [data-prcard=human]').length,text:document.querySelector('#cpw').innerText}});await shot('spieler'+i);await zu();return r}
  const [anna,bodo,cleo]=[await wer(0),await wer(1),await wer(2)]
  assert.deepEqual([anna,bodo,cleo].map(x=>[x.zahl,x.innen,x.orden,x.karte]),[['100 %',true,1,0],['64 %',true,0,0],['– %',true,0,0]],'Zahl im Profilbild, ohne genug Partien ein Strich'+at)
  assert.equal(cleo.text.includes(titel),false);assert.equal(bodo.text.includes(titel),false,'Nur die Zahl, keine Erklärung'+at)
  // Rangliste: dieselben Zahlen am kleinen Bild
  assert.deepEqual(await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=hjBoardHTML();return[...d.querySelectorAll('[data-hjrow]')].map(r=>r.querySelector('.hmPct')?.textContent||'')}),['100 %','64 %','','100 %'],'Rangliste'+at)
  // Bots: Lob und Orden, wenn sie wie ein Mensch spielen. Sonst sagt die App offen, dass man die Engine merkt.
  const bot=async id=>{await p.evaluate(i=>cpOpen(i),id);await p.locator('#cpw [data-prcard=human]').waitFor();const zahl=await p.locator('#cpw .prPic .hmPct').innerText(),n=await p.locator('#cpw .cpname').innerText(),orden=await p.locator('#cpw .cptag.human').count(),k=await karte('#cpw',id);await zu();return{n,zahl,orden,...k}}
  const namen=await p.evaluate(()=>CHARS.filter(c=>!c.bot&&!c.custom).slice(0,5).map(c=>[c.id,spKey(c).toLowerCase()]))
  human={...HUMAN,bots:Object.fromEntries(namen.slice(0,4).map(([,n],i)=>[n,Object.values(HUMAN.bots)[i]]))};assert.equal(asked,1,'Zwei Profile, ein Abruf'+at);asked=0;await p.evaluate(()=>{hmAt=0;HM=null})
  const [a,b,c,d]=[await bot(namen[0][0]),await bot(namen[1][0]),await bot(namen[2][0]),await bot(namen[3][0])]
  assert.deepEqual([a,b,c,d].map(x=>x.zahl),['100 %','12 %','– %','93 %'],'Jeder Bot hat die Zahl am Bild'+at);assert(!d.bild.length&&d.t.includes('93 %'),'Drei Partien: Zahl ohne Verlauf'+at)
  await p.evaluate(i=>cpOpen(i),namen[4][0]);assert.equal(await p.locator('#cpw .prPic .hmPct').innerText(),'– %','Bot ohne Partie'+at);assert.equal(await p.locator('#cpw [data-prcard=human]').count(),0);await shot('neu');await zu()
  assert.equal(a.orden,1,'Orden für den menschlichen Bot'+at);assert(a.t.includes(await T('hm.bot.hi',{n:a.n}))&&a.kurz.includes('100 %'),'Lob'+at);assert.deepEqual(a.bild.map(x=>[x.n,x.hoch]),[[4,true]],'Verlauf'+at);assert(a.bild[0].label.endsWith('90 %, 95 %, 100 %, 100 %'))
  assert.equal(b.orden,0);assert(!b.t.includes(b.n+' ')&&b.kurz.includes('12 %')&&b.bild[0].n===4,'Engine erkannt, nur die Zahl'+at)
  assert(c.kurz.includes(await T('hm.wait',{n:1}))&&!c.bild.length&&!/\d %/.test(c.kurz),'Zu wenig Partien: wie viele fehlen'+at)
  // Du: Orden, Prozent, Verlauf und wer das sieht
  await p.evaluate(()=>goTab('trainer'));await p.locator('#prHuman').waitFor();assert.equal(await p.locator('#prMine [data-prcard=human]').count(),0,'Die Zahl steht nur am Bild'+at);assert.equal((await p.locator('#prMine .cptag.human').innerText()).trim(),orden)
  assert.equal(await p.locator('#tvgrid .prPic .hmPct').innerText(),'100 %','Zahl im eigenen Bild'+at)
  const ich=await karte('#prMine','ich');assert.equal(ich.bild[0].n,12);assert.equal(ich.t.split('\n').filter(x=>x.length>40).length,0,'Kein erklärender Satz'+at);assert.equal(asked,1,'Ein Abruf reicht für alle Profile'+at);await shot('profil')
  // Partie gegen einen Benutzer: sein Bild mit der Zahl im Brettkopf und in der Partieliste. Kommt sie später, zeichnet sich beides nach.
  await p.evaluate(()=>{window.__SERVER=true;localStorage.setItem('ot-konto','tester');window.__NC=Object.assign({},window.__NC,{uid:'tester',webroot:''});hmAt=0;HM=null;HJ.board=null
   const m=(id,opp,oppName)=>({id,my:'w',opp,oppName,white:'René',black:oppName,uci:['e2e4','e7e5'],status:'active',myTurn:true,link:'https://cloud.example/m/'+id}),L=[m(41,'anna','Anna'),m(42,'cleo','Cleo')],ask=api
   api=async(u,o)=>u==='/api/matches'?L:u.startsWith('/api/matches/')?L.find(d=>u.endsWith('/'+d.id))||{}:ask(u,o);setView('spiel');mtOpen(41,L[0])})
  await p.waitForFunction(()=>document.querySelector('#otitle .hmPct'))
  const brett=await p.evaluate(()=>{const o=document.querySelector('#otitle'),b=o.querySelector('.hmPct').getBoundingClientRect(),r=document.querySelector('#bdTitle').getBoundingClientRect();return{t:o.innerText.replace(/\s+/g,' ').trim(),hoch:b.height>=14&&b.width>=24,drin:b.top>=r.top-1&&b.left>=0&&b.right<=innerWidth,passt:document.documentElement.scrollWidth<=innerWidth+1}})
  assert.deepEqual({...brett,t:brett.t.startsWith('88 %')&&brett.t.includes('Anna')},{t:true,hoch:true,drin:true,passt:true},'Partie gegeneinander'+at+' '+brett.t);await shot('brett')
  // Die Karten unter „Freunde“ zeigen Bild und Zahl genauso
  await p.evaluate(()=>spSetup('freunde'));await p.waitForFunction(()=>document.querySelectorAll('#so-friends [data-m]').length===2);assert.deepEqual(await p.locator('#so-friends [data-m]').evaluateAll(L=>L.map(x=>x.querySelector('.hmPct')?.textContent||'')),['88 %',''],'Freunde'+at);await shot('freunde')
  await p.evaluate(()=>{mtStop();goTab('trainer')})
  // Server ohne Engine oder noch ohne Partien: keine Karte, kein Orden, kein Fehler
  human={need:6,me:{games:0,now:null,line:[]},bots:{}};await p.evaluate(()=>{HJ.board=null;HM=null;hmAt=0;prMine()});await p.waitForFunction(()=>HM);assert.equal(await p.locator(':is(#prHuman,#prMine .cptag.human)').count(),0,'Ohne Werte kein Verlauf'+at);assert.equal(await p.locator('#tvgrid .prPic .hmPct').innerText(),'– %','Ohne Werte ein Strich'+at)
  // Zwei Profile kurz nacheinander: Beide zeigen die Zahl, sobald die eine Anfrage da ist.
  human={...HUMAN,me:{games:9,now:71,line:[71,71]},bots:{[namen[0][1]]:HUMAN.bots.emil}};asked=0;await p.evaluate(i=>{HM=null;hmAt=0;prMine();cpOpen(i)},namen[0][0]);await p.waitForFunction(()=>document.querySelector('#cpw .prPic .hmPct').textContent==='12 %'&&document.querySelector('#tvgrid .prPic .hmPct').textContent==='71 %');assert.equal(asked,1)
  assert.deepEqual(errors,[])
 }catch(e){if(out)await p.screenshot({path:path.join(out,`menschlich-fehler-${width}.png`)}).catch(()=>{});throw e}finally{await p.close()}
}
