/* Drei eigene Figurensätze: überall dieselben Figuren, gut zu sehen, gut zu unterscheiden, im Profil wählbar. */
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process')
const {server,seed}=require('./browser-fixture.cjs')
const SETS=['geschnitzt','klar','bauernhain']
module.exports=async function pieces(browser,out){
 execFileSync('python3',[path.join(__dirname,'../tools/figuren.py'),'--check'],{stdio:'pipe'})
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3,dorf4:4,bru1:5,bru2:6},pro:true,stgV:1,stg:99,elo:1050,eloN:14}})
 const runs=[[390,844,'light','de'],[320,568,'dark','de'],[1280,800,'light','ru']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(r=>one(browser,out,...r)))
 console.log('PASS: Drei Figurensätze auf allen Brettern, Kontrast und Unterscheidbarkeit gemessen, Auswahl im Profil')
}
async function one(browser,out,width,height,theme,lang){
 const de=lang==='de',at=lang+' '+width,p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[]
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const shot=n=>out&&p.screenshot({path:path.join(out,`figuren-${n}-${width}-${theme}.jpg`),quality:84})
 const url='http://127.0.0.1:'+server.address().port+'/frame'+(de?'':'?lang='+lang)
 // Ein alter oder kaputter Wert fällt auf den Standard zurück
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,fx:'aus',sound:'0'}))localStorage.setItem('ot-'+k,v);if(!localStorage.getItem('ot-pieces'))localStorage.setItem('ot-pieces','quatsch')},lang)
 // img.decode() scheitert in Chrome bei Seiten im Hintergrund gelegentlich, das Ladeereignis nicht
 await p.addInitScript(()=>{window.load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Bild lädt nicht: '+src.slice(0,60)+' … '+src.length));i.src=src})})
 await p.goto(url);await p.locator('#tdgo').waitFor()
 const start=()=>p.evaluate(()=>{pgClear();goTab('spielen');spStart(spOpp('lotte'),'w','off');draw()})
 const king=()=>p.evaluate(()=>getComputedStyle(document.querySelector('#board piece.white.king')).backgroundImage)
 try{
  await start();assert.equal(await p.evaluate(()=>document.documentElement.dataset.pieces),'geschnitzt','Standard')
  // 1 · Großes Brett, Vorschaubrett und Einzelfigur zeigen in jedem Satz dieselben zwölf Bilder, alle lassen sich laden.
  const seen={}
  for(const set of SETS){
   const r=await p.evaluate(async set=>{
    document.documentElement.dataset.pieces=set;const bg=e=>getComputedStyle(e).backgroundImage,role={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'},o=[]
    const box=document.createElement('div');box.innerHTML=miniBoard('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR')+[...'wb'].flatMap(c=>[...'kqrbnp'].map(k=>`<span class="pc ${c} p${k}"></span>`)).join('');document.body.append(box)
    for(const c of 'wb')for(const k of 'kqrbnp'){const a=bg(document.querySelector(`#board piece.${c==='w'?'white':'black'}.${role[k]}`)),i=await load(a.slice(5,-2))
     o.push([c+k,a===bg(box.querySelector(`.mb b.${c}.p${k}`))&&a===bg(box.querySelector(`.pc.${c}.p${k}`)),i.naturalWidth>0,a])}
    box.remove();return o},set)
   for(const [k,same,ok,img] of r){assert.ok(same&&ok,set+' '+k);assert.ok(!seen[img],'Doppeltes Bild '+set+' '+k);seen[img]=1}
  }
  assert.equal(Object.keys(seen).length,36)
  // 2 · Messung in Vereinsgröße 30 px: Jede Figur hebt sich auf beiden Feldern ab und gleicht keiner anderen ihrer Farbe.
  const m=await p.evaluate(async sets=>{
   const out=[],lin=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4},lum=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b)
   const lab=([r,g,b])=>{[r,g,b]=[lin(r),lin(g),lin(b)];const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]}
   const c=document.createElement('canvas');c.width=c.height=30;const g=c.getContext('2d',{willReadFrequently:true}),px=(...f)=>{for(const x of f){g.fillStyle=x;g.fillRect(0,0,30,30)}return[...g.getImageData(0,0,1,1).data].slice(0,3)}
   for(const set of sets){document.documentElement.dataset.pieces=set;const s=getComputedStyle(document.documentElement),v=n=>s.getPropertyValue(n).trim()
    const sq={hell:v('--light'),dunkel:v('--dark')}
    for(const [f,col] of Object.entries(sq))for(const mk of ['--b-last','--b-sel','--b-err']){const a=lab(px(col)),b=lab(px(col,v(mk)));out.push(['marke',set,f+mk,Math.hypot(...a.map((x,i)=>x-b[i]))])}
    const shape={}
    for(const side of 'wb')for(const k of 'kqrbnp'){const i=await load(v('--pc-'+side+k).replace(/^url\((['"]?)([\s\S]*)\1\)$/,'$2'))
     for(const [f,col] of Object.entries(sq)){const [r,gg,b]=px(col),base=lum(r,gg,b);g.drawImage(i,1,1,28,28);const d=g.getImageData(0,0,30,30).data;let n=0;for(let q=0;q<d.length;q+=4){const l=lum(d[q],d[q+1],d[q+2]);if((Math.max(l,base)+.05)/(Math.min(l,base)+.05)>=2.2)n++}out.push(['kontrast',set,side+k+' '+f,n/900]);if(f==='hell')shape[side+k]=d}}
    for(const side of 'wb')for(const a of 'kqrbnp')for(const b of 'kqrbnp')if(a<b){let n=0;const x=shape[side+a],y=shape[side+b];for(let q=0;q<x.length;q+=4)if(Math.abs(x[q]-y[q])+Math.abs(x[q+1]-y[q+1])+Math.abs(x[q+2]-y[q+2])>120)n++;out.push(['gleich',set,side+a+b,n/900])}}
   document.documentElement.dataset.pieces='geschnitzt';return out},SETS)
  const low=(k,min)=>{const w=m.filter(x=>x[0]===k).sort((a,b)=>a[3]-b[3]);if(process.env.ZEIG)console.log(at,k,w.slice(0,4).map(x=>x.slice(1).join(' ')).join(' | '));assert.ok(w[0][3]>=min,`${k} ${w[0].join(' ')} bei ${theme}`)}
  low('marke',12);// Untergrenze: Der frühere Satz „cburnett“ kam an seiner schwächsten Stelle (weißer Bauer) auf 0,072.
  low('kontrast',.07);low('gleich',.07)
  // 3 · Auswahl im Profil: Die Zeile nennt den aktuellen Satz, drei Vorschauen zeigen je ihren eigenen.
  await p.evaluate(()=>goTab('trainer'));await p.locator('#lookb').scrollIntoViewIfNeeded()
  assert.equal(await p.locator('#lookb small').innerText(),await p.evaluate(()=>T('look.geschnitzt')));assert.ok((await p.locator('#lookb').boundingBox()).height>=43.5)
  assert.equal(await p.locator('#lookb [data-symbol=pawn] .ic').evaluate(e=>getComputedStyle(e).transform),'none','Das Symbol steht aufrecht')
  const before=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--pc-wk'))
  await p.locator('#lookb').click();await p.locator('#lookw').waitFor();assert.equal(await p.locator('.cedw:visible').count(),0,'Seite statt Fenster')
  const prev=await p.locator('.lookOpt .mb').evaluateAll(a=>a.map(e=>[getComputedStyle(e.querySelector('.pk.w')).backgroundImage,getComputedStyle(e.querySelector('i.d')).backgroundColor,e.querySelectorAll('b').length].join().length+'|'+getComputedStyle(e.querySelector('i.d')).backgroundColor))
  assert.equal(new Set(prev).size,3,'Drei verschiedene Vorschauen');assert.equal(await p.locator('[name=look]:checked').inputValue(),'geschnitzt')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,at);assert.doesNotMatch(await p.locator('#lookw').innerText(),/look\.|undefined/)
  for(const b of await p.locator('.lookOpt').all())assert.ok((await b.boundingBox()).height>=100);await shot('auswahl')
  // 4 · Antippen und Pfeiltasten wählen sofort, auch nach dem Neuladen. Nextcloud bekommt den Wert unter „pieces“.
  await p.locator('.lookOpt').nth(2).click();assert.equal(await p.evaluate(()=>document.documentElement.dataset.pieces),'bauernhain');assert.equal(await p.locator('#lookb small').textContent(),await p.evaluate(()=>T('look.bauernhain')))
  await p.keyboard.press('ArrowUp');assert.deepEqual(await p.evaluate(()=>[ls.get('ot-pieces'),document.documentElement.dataset.pieces,UIK['ot-pieces']]),['klar','klar','pieces'])
  assert.notEqual(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--pc-wk')),before)
  await p.locator('#lookw [data-x]').click();await p.locator('#lookb').waitFor();await p.reload();await p.waitForFunction(()=>typeof lookId==='function'&&document.querySelector('#lookb b').textContent);await start()
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.pieces),'klar');assert.equal(await king(),await p.evaluate(()=>{const d=document.createElement('span');d.className='pc w pk';document.body.append(d);const b=getComputedStyle(d).backgroundImage;d.remove();return b}));await shot('klar')
  assert.deepEqual(errors,[],at)
 }catch(e){e.message=at+': '+e.message;await shot('fehler');throw e}finally{await p.close()}
}
