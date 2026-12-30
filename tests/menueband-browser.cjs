/* Ein Brett, ein Menüband je Titel: An jeder Brettansicht gilt dieselbe Regel. Vorn Trainer, elektronisches Brett, Hilfe, am Ende höchstens ein goldener Knopf,
   darunter nichts mehr zum Antippen außer in Sprechblasen und bei der Aufgabe selbst. Kommt eine Ansicht dazu, gehört sie in ANSICHT. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),review=require('./review-fixture.cjs')
const puzzle=require('../data/puzzles.json').find(x=>x[2].split(' ').length===4&&!/[a-h][18][qrbn]/.test(x[2]))
const MATCH="{id:41,my:'w',opp:'anna',oppName:'Anna',white:'René',black:'Anna',uci:['e2e4','e7e5'],status:'active',myTurn:true}"
const bot="goTab('spielen');spStart(spOpp('lotte'),'w','off');",gegner="setView('gegner');for(let i=0;i<60&&!PR.data;i++)await warte(50);",gm="goTab('spielen');await gmPlay({san:['e4','e5','Nf3'],white:'Anna',black:'Ben',result:'1-0',date:'2024',event:'Test'},{side:'w',label:'Profil',back:()=>goTab('trainer')});"
const ANSICHT={
 bot,botEnde:bot+"['e4','e5','Qh5','Nc6','Bc4','Nf6'].forEach(m=>game.move(m));doHuman({from:'h5',to:'f7'})",
 freund:`window.__SERVER=true;const a0=window.api,m=${MATCH};window.api=async(u,o)=>u==='/api/matches'?[m]:u.startsWith('/api/matches/')?m:a0(u,o);setView('spiel');mtOpen(41,m)`,
 nachbesprechung:"window.api=async u=>u.startsWith('/api/review/')?{side:'w',revision:1,moves:['e2e4','e7e5','g1f3'],notes:{0:'Idee'},shares:[],result:'1-0'}:{};setView('spiel');await rnOpen('match-41')",
 erklaert:"tvGo('open');setMode('learn')",selbst:"tvGo('open');setMode('drill')",frei:"tvGo('open');setMode('play')",lektion:"tvGo('open');olStart(olSpec())",
 lektionFertig:"tvGo('open');olStart(olSpec());const o=olActive();for(let i=0;i<20;i++){o.solved?.add(i);o.visited?.add(i)}errs=0;olFinish();draw()",
 gegner,gegnerZug:gegner+"prepPush('e2e4')",gegnerLernen:gegner+"startQuiz('w')",gegnerUeben:gegner+"startRep('b')",duellplan:gegner+"gtPlanOpen()",
 endspiel:"tvGo('end')",endspielUhr:"goTab('train');await warte(100);$('trAll')?.click();await warte(100);document.querySelector('[data-td=clock]').click()",
 taktik:"tvGo('tac');for(let i=0;i<60&&TC.state!=='try';i++)await warte(50)",geloest:"tvGo('tac');for(let i=0;i<60&&TC.state!=='try';i++)await warte(50);for(let n=0;n<4&&TC.state==='try';n++){const u=TC.sol[TC.step];tacTap(u.slice(0,2));tacTap(u.slice(2,4));await warte(800)}",
 eigeneFehler:"TC.own={t:'hang',list:null,i:0};tvGo('tac')",karte:"goTab('train');await warte(100);$('trAll')?.click();await warte(100);document.querySelector('[data-td=lpStart]').click();for(let i=0;i<60&&mode!=='tactic';i++)await warte(50)",
 uebung:"studyStart('intro')",pruefung:"studyStart('erna')",offen:"studyStart('open')",minispiel:"goTab('held');mgStart('bauern')",wuerfel:"goTab('held');mgStart('wuerfel')",naschen:"goTab('held');mgStart('kuchen')",miniZuzweit:"goTab('held');mgStart('baeren');mzStart('Mila')",
 nachspielen:gm,nachspielenEnde:gm+"gmRun();for(let i=0;i<80&&GMR.state!=='end';i++)await warte(100)",
 partie:"setView('game');loadGame('[White \"Ada\"]\\n[Black \"Ben\"]\\n\\n1. e4 e5 2. Nf3 Nc6 *');GV.my='w';GV.myKnown=true;gRender()",
 zuzweitOhneBrett:"for(const k of ['hid','bluetooth','serial'])Object.defineProperty(navigator,k,{get:()=>undefined,configurable:true});goTab('spielen');zzStart('Mila','w','5+3');zzZug('e2e4')", // kein Anschluss für ein E-Brett, also kein „Mehr“
 zuzweit:"goTab('spielen');zzStart('Mila','w','5+3');zzZug('e2e4')",zuzweitLernen:"goTab('spielen');zlStart('Mila','w',{...zlVorgabe(),st:'guide'})",
 analyse:`(${review})()`,fehlerPuzzle:`(${review})();await warte(200);document.querySelector('#zkreise .pri').click()`}
module.exports=async function menueband(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 const N=Object.keys(ANSICHT),halb=N.length/2
 const fehler=await Promise.all([[390,844,'light','de',N.slice(0,halb)],[390,844,'dark','de',N.slice(halb)],[1280,800,'light','ru',N.slice(0,halb)],[1280,800,'dark','ru',N.slice(halb)]].map(s=>one(browser,out,...s)))
 assert.deepEqual(fehler.flat(),[])
 console.log('PASS: Ein Menüband an '+N.length+' Brettansichten, am Handy und am Rechner')
}
// Eine Ansicht auf einer frischen Seite öffnen, auch für gegner-browser.cjs
async function oeffne(p,n,lang){
 await p.route('**/api/tactics/status',r=>r.fulfill({json:{count:5,user:{rating:1000,n:3},job:{}}}));await p.route('**/api/tactics/next?**',r=>r.fulfill({json:{id:puzzle[0],fen:puzzle[1],moves:puzzle[2],rating:puzzle[3],themes:puzzle[4],themes_de:['Gabel']}}));await p.route('**/api/tactics/result',r=>r.fulfill({json:{rating:1010,delta:10}}))
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus','coach-on':'1'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced)
 await p.evaluate(`(async()=>{const warte=ms=>new Promise(r=>setTimeout(r,ms));${ANSICHT[n]}})()`);await p.waitForFunction(()=>[...document.querySelectorAll('#board cg-board,#zboard cg-board')].some(e=>e.getClientRects().length));await p.waitForTimeout(150)
}
Object.assign(module.exports,{ANSICHT,oeffne})
async function one(browser,out,width,height,colorScheme,lang,namen){
 const handy=width<700,fehler=[]
 for(const n of namen){
  const p=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=`${n} bei ${lang} ${width}`
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await oeffne(p,n,lang)
   const r=await p.evaluate(n=>{
    // Ragt etwas hinaus, steht da, was: das innerste Element, ohne das die Seite wieder passt
    const breit=()=>{const w=()=>document.documentElement.scrollWidth;if(w()<=innerWidth+1)return[];const o=[w()];let k=document.body;while(k){k=[...k.children].filter(c=>c.getClientRects().length).find(c=>{const d=c.style.display;c.style.setProperty('display','none','important');const gut=w()<=innerWidth+1;c.style.display=d;return gut});if(k)o.push((k.id||k.className?.baseVal||k.className||k.tagName)+' '+Math.round(k.getBoundingClientRect().right)+'/'+k.scrollWidth+'/'+k.clientWidth)}return o.length>1?o:[...o,scrollX,innerWidth,visualViewport.scale]}
    const v=e=>e.checkVisibility({visibilityProperty:true})&&e.getBoundingClientRect().width>1,band=[...document.querySelectorAll('#spKreise,#zkreise')].find(v);if(!band)return{band:false}
    const B=[...band.querySelectorAll('button')].filter(v),box=e=>e.getBoundingClientRect(),mitte=e=>(box(e).top+box(e).bottom)/2,lies=[...B].sort((a,b)=>box(a).left-box(b).left),wort=e=>(e.ariaLabel||e.innerText).trim()
    const tipp=[trRaw('Tipp'),stT(['Tipp','Hint']),T('open.help'),T('lesson.piece')],unten=box(band).bottom
    const g=B.find(e=>e.matches('.pri')),R=B;let voll=true;if(g&&band.classList.contains('krEng')){g.click();voll=band.classList.contains('krVoll')&&box(g).width>box(g).height*1.5&&g.scrollWidth<=g.clientWidth+1;document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(band.classList.contains('krVoll'))voll=false}
    const mk=band.querySelector('[data-krmehr]'),im=kmListe(band),M={da:v(mk),n:im.length,z:im.length,gut:true}
    if(v(mk)){mk.click();const e=$('krMenue'),b=box(e),Z=[...e.querySelectorAll('[data-km]')];M.z=Z.length;M.gut=Z.every(z=>box(z).height>43.5&&(z.ariaLabel||z.innerText).trim())&&b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight;M.fokus=e.contains(document.activeElement);M.rot=Z.filter(z=>z.matches('.ende')).every(z=>z===Z.at(-1));mk.click();M.zu=KM.row===null}
    const br=[...document.querySelectorAll('.bwrap>.bbox,#zen .zbbox')].find(v),nav=[...document.querySelectorAll('#nav,#znav')].find(v)
    return{band:true,M,rechts:innerWidth<960?null:[!!nav&&box(nav).left>=box(br).right,box(band).left>=box(br).right,!!nav&&Math.abs(box(band).top-box(nav).bottom)<=16,!!nav&&box(nav).bottom<=innerHeight,!!nav&&box(nav).right<=innerWidth],worte:B.filter(e=>!e.matches('.krText,.krSeg,#ztools>.pri')).map(e=>[e.dataset.kurz||'',getComputedStyle(e,'::before').content.length>3]),zahl:B.filter(e=>!e.matches('.pri,[data-kr=erklaert]')).length,reihe:R.every(e=>Math.abs(mitte(e)-mitte(R[0]))<2),zeile:!g||box(g).height<47&&(!g.matches('.krText,#ztools>.pri')||g.scrollWidth<=g.clientWidth+1),voll,namen:lies.map(wort),mehr:lies.findIndex(e=>e.matches('[data-krmehr]')),hilfe:lies.findIndex(e=>tipp.includes(wort(e))||e.id==='cohint'),gold:lies.map((e,i)=>e.matches('.pri')?i:-1).filter(i=>i>=0),
     klein:B.filter(e=>Math.min(box(e).width,box(e).height)<43.5).map(wort),stumm:B.filter(e=>!wort(e)).length,doppelt:lies.map(wort).filter((x,i,L)=>L.indexOf(x)!==i),
     unten:[...document.querySelectorAll('main :is(button,summary,select,input,a)')].filter(e=>v(e)&&box(e).top>=unten-1&&!e.closest('nav,#nav,#znav,.cobub,.obub,#bdTool,#spKreise,#zkreise,.geMore')).map(e=>(e.id||wort(e)).slice(0,40)),
     oben:[...document.querySelectorAll('.bwrap button,#zen button')].filter(e=>v(e)&&box(e).bottom<=box(document.querySelector('#zboard')?.getClientRects().length?document.querySelector('#zboard'):document.querySelector('#board')).top+1&&!e.closest('#spKreise,#zkreise,.otop,.ztop,.bdHead,#bdTitle')).map(e=>(e.id||wort(e)).slice(0,40)),
     lage:Math.round(box([...document.querySelectorAll('#board,#zboard')].find(v)).top+scrollY),kopf:v($('bdTitle'))?Math.round((v($('lgTop'))?box($('lgTop')):box($('bdTitle'))).bottom+scrollY):0,raet:n==='fehlerPuzzle'&&v($('zevaltx')),     breit:breit()}},n)
   assert.ok(r.band,'Menüband fehlt');assert.deepEqual([r.klein,r.stumm,r.doppelt,r.breit],[[],0,[],[]],'Groß genug, benannt, nichts doppelt')
   // Gold und Kreise teilen sich eine Reihe, der Text bleibt in einer Zeile (René, 27.12.2026). Passt er nicht, klappt der goldene Kreis erst auf
   assert.deepEqual([r.reihe,r.zeile,r.voll],[true,true,true],'Eine Reihe, eine Zeile, aufklappbar: '+r.namen)
   // Höchstens drei Knöpfe mit einem Wort darunter, dazu der goldene. Links die Hilfe, ganz rechts „Mehr“ mit allem anderen als Liste (René, 27.12.2026).
   assert.ok(r.zahl<=3,'Höchstens drei: '+r.namen);assert.ok(r.worte.every(([w,da])=>w&&da),'Jeder Knopf trägt sein Wort: '+JSON.stringify(r.worte));if(r.hilfe>=0)assert.equal(r.hilfe,0,'Hilfe links: '+r.namen)
   assert.equal(r.M.da,r.M.n>0,'„Mehr“ nur, wenn etwas darin steht');if(r.M.da){assert.equal(r.mehr,r.namen.length-1,'„Mehr“ ganz rechts: '+r.namen);assert.deepEqual([r.M.z,r.M.gut,r.M.fokus,r.M.rot,r.M.zu],[r.M.n,true,true,true,true],'Menü vollständig, im Bild, Aufgeben unten')}
   // Am Rechner stehen Zugleiste und Knöpfe beide rechts neben dem Brett, direkt untereinander (René, 30.12.2026).
   if(!handy)assert.deepEqual(r.rechts,[true,true,true,true,true],'Zugleiste rechts, Knöpfe rechts direkt darunter, alles im Bild')
   assert.ok(r.gold.length<=1,'Höchstens ein goldener Knopf: '+r.namen);if(r.gold.length)assert.equal(r.gold[0],r.namen.length-1-r.M.da,'Der goldene Knopf steht vor „Mehr“: '+r.namen)
   assert.deepEqual(r.unten,[],'Darunter kein Menü');assert.deepEqual(r.oben,[],'Darüber kein Menü');assert.ok(r.lage-r.kopf>=0&&r.lage-r.kopf<=16,'Das Brett beginnt direkt unter dem Titel, mit Uhr direkt unter ihr: '+r.kopf+' bis '+r.lage);assert.equal(r.raet,false,'Die Bewertung verrät nichts');assert.deepEqual(errors,[])
   // Zen macht nur unsichtbar: Das Brett bleibt überall auf den Pixel stehen, der Knopf liegt nie darauf (René, 27.12.2026)
   if(await p.locator('#zentop').isVisible()){const ort=()=>p.evaluate(()=>{const b=[...document.querySelectorAll('#board,#zboard')].find(e=>e.getClientRects().length).getBoundingClientRect(),z=$('zentop').getBoundingClientRect();return[[b.left,b.top,b.width].map(Math.round).join(),z.bottom<=b.top+1||z.left>=b.right-1]}),vor=await ort();assert.equal(vor[1],true,'Knopf neben dem Brett')
    await p.locator('#zentop').click();await p.waitForTimeout(450);assert.equal(await p.evaluate(()=>ZEN.on),true,'Zen an');assert.deepEqual(await ort(),vor,'Brett bleibt im Zen stehen');await p.locator('#zentop').click();await p.waitForTimeout(450);assert.deepEqual(await ort(),vor,'Brett bleibt nach Zen stehen')}else fehler.push(at+': kein Zen-Knopf')
   if(out)await p.screenshot({path:path.join(out,`menueband-${n}-${width}.png`)})
  }catch(e){if(out)await p.screenshot({path:path.join(out,`menueband-rot-${n}-${lang}-${width}.png`)}).catch(()=>{});fehler.push(at+': '+e.message.replace(/\s+/g,' ').slice(0,600)+' '+errors.join(' ').slice(0,200))}finally{await p.close()}
 }
 return fehler
}
