/* Stellungen beim Namen (#347): Je weiter hinten ein Trainer in der Reise kommt, desto mehr Themen kennt er. Er fragt vor der Lösung danach
   und nennt danach den Namen. Wer das Thema nicht kennt, verweist auf den nächsten Kollegen, den man schon getroffen hat. Den Fehler sehen alle fünf. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const TRAINER=['gustav','erna','theo','fridolin','irina'],AB={wettlauf:0,durch:1,h7:2,zwischen:2,still:3,waechter:3,dame:4,bauer:4}
const alle=new Map([...require('../data/puzzles.json'),...require('../data/puzzles-lang.json')].map(r=>[r[0],r])),nm=require('../data/stellungsindex.json').nm
// Zu jedem Thema eine von Hand geprüfte Aufgabe, dazu eine ohne Thema
const BEISPIEL={wettlauf:'WPegd',durch:'LirRk',h7:'oG35u',zwischen:'VKbCH',still:'9f6WX',waechter:'AP3l5',dame:'CwMZX',bauer:'JnyNs'},OHNE='00rTX'
const SPRACHEN=['de','en','es','fr','pt','zh','ru','nl','it','pl','ja']
module.exports=async function trainerwissen(browser,out){
 for(const [k,id] of Object.entries(BEISPIEL))assert.ok(nm[k].includes(id),k)
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,from:'new',stgV:1,stg:99,elo:1134,eloN:30}})
 await Promise.all(SPRACHEN.map(async lang=>{
  const [width,height]=lang==='ru'?[320,640]:lang==='en'?[1280,800]:[390,844],p=await browser.newPage({viewport:{width,height},locale:'de-DE',reducedMotion:'reduce'}),errors=[],at=' '+lang
  p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',coach:'gustav','coach-on':'1',fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   await p.evaluate(()=>{
    window.zu=[];const l0=hjLocked;hjLocked=id=>window.zu.includes(id)||(!COACHES.some(c=>c.id===id)&&l0(id))
    window.wer=id=>{CO.on=!!id;if(id){CO.id=id;ls.set('ot-coach',id);trainingCoach=COACHES.find(c=>c.id===id)}}
    // geloest: Stellung nach der Lösung, wie nach einem allein gelösten Rätsel
    window.stell=([id,fen,moves,rating,themes],own)=>{const sol=moves.split(' '),s=new Chess(fen);mvUci(s,sol[0]);const start=s.fen();if(mode!=='tactic'){goTab('spielen');extEnter('tactic')}cofCancel()
     Object.assign(TC,{state:'try',busy:false,own:own?{t:'other',list:[],i:1}:null,mt:null,nm:null,done:false,help:false,hinted:false,hintStage:0,tipp:0,weg:null,probe:null,line:null,reply:null,arrow:null,vh:null,vg:null,request:(TC.request||0)+1,p:{id,fen,moves,rating,themes,themes_de:[],...(own?{own:{fen:start,pre:sol[0],best:sol[1],line:sol.slice(1),t:'other',ok:1,...own}}:{})},g:s,startFen:start,sol,step:1,me:s.turn()});TC.msg=TC.ask=tacAsk();draw()}
    window.fertig=()=>{for(const u of TC.sol.slice(1))mvUci(TC.g,u);TC.step=TC.sol.length;TC.state='solved';TC.done=true;TC.msg='';tacVInit();draw();return tacStep().x.replace(/<[^>]+>/g,'')}
   })
   const W=Object.fromEntries(Object.entries(BEISPIEL).map(([k,id])=>[k,alle.get(id)]))
   // 1 · Frage, Name und Verweis zu jedem Thema bei jedem Trainer
   const r=await p.evaluate(([W,TRAINER])=>Object.entries(W).flatMap(([k,z])=>TRAINER.map(id=>{wer(id);window.zu=[];stell(z);const still=sagtNicht(),frage=tippText(1),allg=goalAsk(tippZiel(),TC.g.fen()),ende=fertig();window.zu=TRAINER.slice(TRAINER.indexOf(id)+1);const allein=fertigText();return{k,id,still,frage,allg,ende,allein}
     function sagtNicht(){return document.querySelector('#otext').innerText}
     function fertigText(){return tacStep().x.replace(/<[^>]+>/g,'')}})),[W,TRAINER])
   const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),text={};for(const k in AB){text[k]=await p.evaluate(k=>[esc(T('nm.n.'+k)),esc(T('nm.i.'+k))],k)}
   for(const x of r){const i=TRAINER.indexOf(x.id),kennt=i>=AB[x.k],wo=x.k+' '+x.id+at
    assert.ok(!x.still.includes(text[x.k][0]),wo+': Am Anfang verrät niemand etwas')
    assert.equal(x.frage,kennt?await T('nm.q.'+x.k+'.'+x.id):x.allg,wo);assert.ok(!/nm\.\w|\{n\}|undefined/.test(x.frage+x.ende),wo+': '+x.ende)
    assert.equal(x.ende.includes(text[x.k][0]),kennt,wo+': Name '+x.ende);assert.equal(x.ende.includes(text[x.k][1]),kennt,wo)
    const kollege=await p.evaluate(id=>trRaw(COACHES.find(c=>c.id===id).n),TRAINER[AB[x.k]]),verweis=await p.evaluate(([id,n])=>esc(T('nm.wer.'+id,{n})),[kennt?'irina':x.id,kollege])
    if(!kennt){assert.ok(x.ende.includes(verweis),wo+': '+x.ende);assert.ok(!x.allein.includes(verweis),wo+': Wen man noch nicht kennt, den nennt niemand')}
    else assert.equal(x.ende,x.allein,wo+': Wer es kennt, verweist nicht')
    if(lang==='de'&&x.id==='fridolin')assert.doesNotMatch(x.frage+x.ende,/\b(du|dir|dich|dein\w*)\b/,wo)}
   for(const k in AB){const F=r.filter(x=>x.k===k&&TRAINER.indexOf(x.id)>=AB[k]).map(x=>x.frage);assert.equal(new Set(F).size,F.length,k+': jeder fragt auf seine Art'+at)}
   // 2 · Ohne Trainer steht der Name trotzdem da, ohne Thema bleibt alles beim Alten
   const s=await p.evaluate(([z,o])=>{wer('');stell(z);const a=fertig();wer('irina');stell(o);const n=nmAufgabe(),b=fertig();return[a,n,b,nmSagt('')]},[W.h7,alle.get(OHNE)]);assert.ok(s[0].includes(text.h7[0]));assert.equal(s[1],'');assert.equal(s[3],'')
   // 3 · Eigener Fehler: Der Merksatz am Ende nennt das Muster, Gustav gibt den allgemeinen Rat und den Verweis. Womit der Gegner straft, steht beim Fehler.
   const w=await p.evaluate(([z,TRAINER])=>TRAINER.map(id=>{wer(id);window.zu=[];stell(z,{mine:'a7a6',opp:'Kim',why:{ng:'h7'}});const L=TC.p.own.line,b=wegBauen(TC.startFen,L,TC.p.own,null,nmAufgabe());return{id,problem:b.steps[0].x.join(' '),merk:b.steps.at(-1).x.join(' '),rat:T('merk.'+b.merk)}}),[W.zwischen,TRAINER])
   for(const x of w){const kennt=TRAINER.indexOf(x.id)>=2;assert.equal(x.merk.includes(await T('nm.n.zwischen')),kennt,x.id+at+x.merk);assert.equal(x.merk.includes(x.rat),!kennt,x.id+at);assert.equal(x.problem.includes(await T('nm.ng',{n:await T('nm.n.h7')})),kennt,x.id+at+x.problem)}
   // 4 · Lesbar auf jeder Breite
   for(const id of ['gustav','theo']){await p.evaluate(([z,id])=>{wer(id);window.zu=[];stell(z);TC.tipp=0;TC.msg=tippWeiter();draw()},[W.h7,id]);if(out&&['de','ru','en'].includes(lang))await p.screenshot({path:path.join(out,`trainerwissen-frage-${id}-${lang}-${width}.jpg`),quality:85});await p.evaluate(()=>fertig());assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite'+at);if(out&&['de','ru','en'].includes(lang))await p.screenshot({path:path.join(out,`trainerwissen-name-${id}-${lang}-${width}.jpg`),quality:85})}
   assert.deepEqual(errors,[])
  }catch(e){if(out)await p.screenshot({path:path.join(out,`trainerwissen-rot-${lang}.png`)}).catch(()=>{});throw e}finally{await p.close()}
 }))
 console.log('PASS: Fünf Trainer kennen immer mehr Themen: Frage, Name, Verweis, eigene Fehler, elf Sprachen')
}
