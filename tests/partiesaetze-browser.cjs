/* Was der Trainer in der Partie zu einem Fehler sagt: Er behauptet nur, was auf dem Brett wirklich stimmt.
   Geprüft bei allen fünf Trainern: ungedeckte Figur, Matt, verpasstes Matt und ein Fehler, zu dem sich nichts zeigen lässt. Dazu der ganze Weg am Handy. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const TRAINER=['erna','gustav','theo','fridolin','irina']
const FALL={allein:['k7/8/8/3r4/8/8/3Q4/K7 w - - 0 1','a1b1'],matt:['1r4k1/5ppp/8/8/8/4P3/5PPP/6K1 w - - 0 1','e3e4'],verpasst:['6k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1','b1b2'],ruhig:['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1','a2a3']}
module.exports=async function partiesaetze(browser,out){
 seed({state:{lm:{},endg:{}},hero:{pro:true,stgV:1,stg:99}})
 await Promise.all(['de','en','ja'].map(async lang=>{
  const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE'}),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'voll',coach:'erna','coach-on':'1',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   // 1 · Jeder Trainer, jeder Fall, oft genug für alle Fassungen
   const r=await p.evaluate(([TRAINER,FALL])=>{const aus={};for(const w of TRAINER){CO.on=true;CO.id=w;trainingCoach=null;const c=coach();aus[w]={take:c.take}
     for(const [k,[fen,u]] of Object.entries(FALL)){const s=new Set();for(let i=0;i<80;i++)s.add(coKrit(c,fen,u,{cp:0,mate:null}));aus[w][k]=[...s]}
     const nur=CR_NUR[w]||{};aus[w].nur=Object.keys(nur).map(i=>c.cr[i]);aus[w].allein1=T('tn.allein.q.'+w);aus[w].matt1=T('tn.mattweg.'+w);aus[w].mate1=T('goal.mate1'+(w==='theo'?'':'.'+w));aus[w].krit=[T('pa.krit.'+w),T('pa.krit.'+w+'.2')]}return aus},[TRAINER,FALL])
   for(const w of TRAINER){const x=r[w],wo=lang+' '+w
    assert.deepEqual(x.allein,[x.allein1],wo+': Die Dame steht ungedeckt');assert.deepEqual(x.matt,[x.matt1],wo+': Matt')
    // Wer zurücknehmen lässt, weist auf das verpasste Matt hin. Die anderen bleiben allgemein, der Zug steht ja schon.
    if(x.take)assert.deepEqual(x.verpasst,[x.mate1],wo);else assert.ok(!x.verpasst.includes(x.mate1),wo)
    assert.ok(x.ruhig.length>=4,wo+': mehrere Fassungen');for(const t of x.krit)assert.ok(x.ruhig.includes(t),wo+': '+t)
    for(const t of x.nur)assert.ok(!x.ruhig.includes(t),wo+' behauptet etwas, das nicht stimmt: '+t)}
   // 2 · Theo spricht nur von einem Vorteil, wenn es einen gab
   assert.deepEqual(await p.evaluate(([fen,u])=>{CO.id='theo';const c=coach(),da=cp=>{for(let i=0;i<200;i++)if(coKrit(c,fen,u,{cp,mate:null})===c.cr[0])return true;return false};return[da(500),da(0)]},FALL.ruhig),[true,false])
   // 3 · Ist die Stimme an, beginnt der Satz mit etwas, das es als Aufnahme gibt. Danach steht der genaue Befund.
   if(lang==='de')assert.deepEqual(await p.evaluate(([fen,u])=>{const an=vlCoachOn,find=vlFind,say=vlSay;let n=0;vlSay=()=>{n++};CO.id='erna';const c=coach();window.__NC.ui.voices='1';const talk=vlCoachOn(),ohne=[...'12345678'].map(()=>coKrit(c,fen,u,{cp:0,mate:null}));window.__NC.ui.voices='0';vlSay=say
     return[talk,ohne.every(t=>c.cr.some(x=>t.startsWith(x))&&t.endsWith(T('tn.allein.q.erna'))),n]},FALL.allein),[true,true,8])
   // 4 · Der ganze Weg: Fehler, besserer Zug, zurücknehmen
   for(const w of ['erna','gustav','theo']){
    await p.evaluate(async w=>{CO.id=w;ls.set('ot-coach',w);computer=()=>{};SAMPLE=null;evalPos=async f=>f.includes(' w ')?{cp:60,mate:null,best:'e2e4'}:{cp:-900,mate:null,best:null}
     ls.set('ot-spsave','');goTab('spielen');spStart(spOpp('lotte'),'w','off');const fb=game.fen(),r=game.move('a3');await coReview(fb,r)},w)
    const t=()=>p.locator('#cotext').innerText(),btn=n=>p.locator('#cobtns .btn').nth(n)
    if(out&&lang==='de')await p.screenshot({path:path.join(out,`partie-fehler-${w}.png`)})
    const vor=await p.evaluate(w=>T('pa.besser.'+w,{m:de('e4')}),w);await btn(1).click();assert.equal(await t(),vor);if(out&&lang==='de')await p.screenshot({path:path.join(out,`partie-besser-${w}.png`)})
    await btn(0).click();assert.deepEqual([await t(),await p.evaluate(()=>[CO.wait,game.history().length])],[await p.evaluate(w=>T('pa.nochmal.'+w),w),[false,0]])
   }
   // 5 · Ausruf am Feld: Jeder Trainer hat seinen eigenen
   const flug=await p.evaluate(T5=>T5.map(w=>{CO.id=w;fxLevel=()=>'voll';coFly('besorgt','e4');const t=document.querySelector('.cofbub')?.textContent;cofCancel();return t===T('pa.flug.besorgt.'+w)&&t}),TRAINER);assert.equal(new Set(flug).size,5,lang+' '+flug)
   assert.ok(flug.every(Boolean),lang+' '+flug);assert.deepEqual(errors,[])
  }finally{await p.close()}
 }))
 console.log('PASS: Der Trainer sagt in der Partie nur, was stimmt, fünf Trainer, drei Sprachen')
}
