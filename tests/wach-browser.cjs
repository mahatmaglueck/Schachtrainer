/* Beim Nachdenken geht der Bildschirm nicht aus: Partie gegen einen Bot, Aufgabe, Endspiel und Fernpartie. Danach gilt wieder die Einstellung des Geräts. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function wach(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,from:'new',stgV:1,stg:99,elo:1134,eloN:30}})
 await Promise.all(['an','nein','fehlt'].map(async art=>{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'de-DE',reducedMotion:'reduce'}),errors=[]
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  await p.addInitScript(art=>{
   window.sperren=[];const f={request:async()=>{if(art==='nein')throw new DOMException('Energiesparmodus','NotAllowedError');const w=new EventTarget();w.an=true;w.release=async()=>{w.an=false;w.dispatchEvent(new Event('release'))};sperren.push(w);return w}}
   Object.defineProperty(navigator,'wakeLock',{configurable:true,value:art==='fehlt'?undefined:f})
  },art)
  const an=()=>p.evaluate(()=>sperren.filter(w=>w.an).length),soll=async(n,was)=>{if(art!=='an')n=0;await p.evaluate(()=>wachJetzt());await p.waitForTimeout(60);assert.equal(await an(),n,art+': '+was)}
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   await soll(0,'„Heute“')
   await p.evaluate(()=>{setView('spiel');spStart(spOpp('lotte'),'w','off')});await p.waitForFunction(()=>mode==='play'&&document.querySelector('#board cg-board'));await soll(1,'Partie gegen einen Bot')
   // Fünf Minuten ohne Berührung sind noch Nachdenken, eine Viertelstunde nicht mehr. Der nächste Tipp zählt wieder.
   await p.evaluate(()=>{WACH.tipp=Date.now()-5*60e3});await soll(1,'nach fünf Minuten')
   await p.evaluate(()=>{WACH.tipp=Date.now()-16*60e3});await soll(0,'nach sechzehn Minuten')
   await p.evaluate(()=>{CK.run='w'});await soll(1,'mit laufender Uhr');await p.evaluate(()=>{CK.run=null})
   await p.evaluate(()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));await soll(1,'nach einem Tipp')
   // Der Browser nimmt die Sperre beim Verlassen der Seite zurück, danach holt die App sie neu.
   await p.evaluate(()=>{window.zu=true;Object.defineProperty(document,'hidden',{configurable:true,get:()=>zu});sperren.at(-1)?.release();document.dispatchEvent(new Event('visibilitychange'))});await soll(0,'Seite verdeckt')
   await p.evaluate(()=>{zu=false;document.dispatchEvent(new Event('visibilitychange'))});await soll(1,'Seite wieder da')
   await p.evaluate(()=>{PG.over={res:'0-1',why:'resign'}});await soll(0,'Partie vorbei')
   await p.evaluate(()=>{PG.over=null;goTab('heute')});await soll(0,'Brett verlassen')
   await p.evaluate(()=>{setView('spiel');mode='match';MT.d={id:1,status:'active',myTurn:true,uci:[],my:'w'}});await p.waitForTimeout(50)
   if(art==='an')assert.deepEqual(await p.evaluate(()=>{const alt=wachBrett;wachBrett=()=>true;SPV.sel=false;const r=[wachDenken()];MT.d.myTurn=false;r.push(wachDenken());wachBrett=alt;MT.d=null;mode='learn';return r}),[true,false],'Fernpartie: nur wenn man selbst dran ist')
   await p.evaluate(()=>tvGo('tac'));await p.waitForFunction(()=>TC.state==='try');await soll(1,'Aufgabe')
   await p.evaluate(()=>tacDone(true,0));await p.waitForFunction(()=>TC.done);await soll(0,'Aufgabe gelöst')
   await p.evaluate(()=>setView('endspiel'));await p.waitForTimeout(300);await soll(1,'Endspiel')
   await p.evaluate(()=>goTab('heute'));await soll(0,'am Ende')
   assert.deepEqual(errors,[],art)
  }finally{await p.close()}
 }))
 console.log('PASS: Der Bildschirm bleibt beim Nachdenken an')
}
