/* Eine Figur in der Hand: Wer sie zurücklegt oder auf ein unmögliches Feld zieht, hat nichts gezogen und nichts mehr gewählt.
   Der nächste Tipp aufs Brett darf keinen Zug auslösen. Geprüft mit Finger und Maus. */
const assert=require('node:assert/strict')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function loslassen(browser){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1},pro:true,from:'new',stgV:1,stg:99,elo:1134,eloN:30}})
 await Promise.all(['Finger','Maus'].map(async art=>{
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'de-DE',reducedMotion:'reduce'}),p=await c.newPage(),errors=[]
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  try{
   await p.goto('http://127.0.0.1:'+server.address().port+'/frame');await p.waitForFunction(()=>MEHR.da&&HJ.synced)
   await p.evaluate(()=>{
    const x={fen:'6k1/6pp/8/8/3Q4/8/6PP/6K1 b - - 0 1',pre:'h7h6',best:'d4d8',mine:'d4d3',reply:'g8h7',opp:'Lotte',t:'other'}
    window.los=()=>{TC.own={t:'other',list:[x],i:0};TC.p={own:x,id:'own',fen:x.fen,moves:x.pre+' '+x.best,themes:'',themes_de:[]};TC.g=new Chess(x.fen);mvUci(TC.g,x.pre);TC.sol=[x.pre,x.best];TC.step=1;TC.me='w';flip=false;TC.state='try';TC.done=TC.busy=TC.help=TC.hinted=false;TC.startFen=TC.g.fen();TC.vh=null;TC.msg='';sel=null}
    los();setView('taktik');setMode('tactic');los();draw();window.zuege=[];tacAttempt=r=>{zuege.push(r.u)}
   })
   await p.waitForTimeout(500)
   const [l,o,f]=await p.evaluate(()=>{const r=document.querySelector('#board cg-board').getBoundingClientRect();return[r.left,r.top,r.width/8]})
   const xy=(q,dx=0)=>[l+(q.charCodeAt(0)-96.5+dx)*f,o+(8.5-+q[1])*f],cdp=await c.newCDPSession(p),warte=n=>p.waitForTimeout(n)
   const T=(type,a)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:a?[{x:a[0],y:a[1]}]:[]})
   const H=art==='Finger'?{ab:a=>T('touchStart',a),hin:a=>T('touchMove',a),auf:()=>T('touchEnd')}:{ab:async a=>{await p.mouse.move(...a);await p.mouse.down()},hin:a=>p.mouse.move(...a),auf:()=>p.mouse.up()}
   const zieh=async(...w)=>{await H.ab(w[0]);await warte(40);for(const a of w.slice(1)){await H.hin(a);await warte(35)}await H.auf();await warte(500)}
   const tipp=async q=>{await H.ab(xy(q));await H.auf();await warte(120)}
   const neu=async()=>{await p.evaluate(()=>{zuege=[];los();draw()});await warte(80)},stand=()=>p.evaluate(()=>[zuege.join(),sel||''])
   const d4=xy('d4'),mitte=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
   // Kein möglicher Zug: danach ist nichts gewählt, und der nächste Tipp bewirkt nichts
   for(const [name,wege] of [['unmögliches Feld',[xy('b7')]],['neben das Brett',[[d4[0],o-2*f]]],['zurückgelegt',[xy('d5'),[d4[0]+2,d4[1]]]]]){
    await neu();await zieh(d4,mitte(d4,wege[0]),...wege);assert.deepEqual(await stand(),['',''],art+': '+name)
    await tipp('g4');assert.deepEqual(await stand(),['',''],art+': Tipp nach '+name)
   }
   // Ein verrutschter Finger am Feldrand ist ein Tippen, kein Zug
   const rand=xy('d4',.42);await neu();await zieh(rand,[rand[0]+4,rand[1]],[rand[0]+8,rand[1]]);assert.deepEqual(await stand(),['','d4'],art+': verrutscht')
   // Gegenproben: Richtige Züge gehen weiter, gezogen, getippt und erst getippt, dann gezogen
   await neu();await zieh(d4,mitte(d4,xy('d6')),xy('d6'));assert.equal((await stand())[0],'d4d6',art+': gezogen')
   await neu();await tipp('d4');assert.equal((await stand())[1],'d4');await tipp('g4');assert.equal((await stand())[0],'d4g4',art+': getippt')
   await neu();await tipp('d4');await zieh(d4,mitte(d4,xy('d6')),xy('d6'));assert.equal((await stand())[0],'d4d6',art+': getippt und gezogen')
   await neu();await tipp('d4');await tipp('d4');assert.deepEqual(await stand(),['',''],art+': noch einmal tippen wählt ab')
   assert.deepEqual(errors,[])
  }finally{await c.close()}
 }))
 console.log('PASS: Losgelassene Figuren ziehen nicht von selbst, mit Finger und Maus')
}
