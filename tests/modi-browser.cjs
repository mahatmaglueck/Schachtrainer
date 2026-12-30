/* Zwei Modi (Ticket 304). Display: Was der Trainer sagt, steht unter dem Brett, die Seite rollt dorthin, und das Brett bleibt frei (seit 1.95.29).
   Brett: Mit verbundenem elektronischem Brett ist das Gerät nur das Gespräch, das Brett bleibt unter „Mehr“ wählbar. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs'),{fake}=require('./brettgeraet-browser.cjs'),{oeffne}=require('./menueband-browser.cjs')
module.exports=async function modi(browser,out){
 seed({state:{lm:{},endg:{}},hero:{xp:900,done:{dorf1:1,dorf2:2,dorf3:3},pro:1,stgV:1,stg:99,elo:1050,eloN:14}})
 await Promise.all([[390,844,'light','de'],[320,640,'light','ru'],[1280,800,'dark','de']].map(r=>one(browser,out,...r)))
 console.log('PASS: Modus Display lässt das Brett frei und rollt zum Trainer. Modus Brett sperrt es und zeigt das Gespräch, „Mehr“ holt das Brett zurück')
}
async function one(browser,out,width,height,theme,lang){
 const p=await browser.newPage({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),errors=[],at=' bei '+lang+' '+width;p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 const T=(k,o)=>p.evaluate(([k,o])=>T(k,o),[k,o]),bild=async n=>{if(out)await p.screenshot({path:path.join(out,`modi-${n}-${lang}-${width}-${theme}.jpg`),quality:88})},
  art=a=>p.waitForFunction(a=>($('moG').dataset.art||'')===a,a),gross=()=>p.locator('#moG .moT').innerText(),wort=(t,q)=>p.evaluate(([t,q])=>trRaw(t)+' '+q,[t,q]),
  passt=was=>p.evaluate(()=>{const o=[],V=innerWidth,G=$('moG').getBoundingClientRect(),K=$('spKreise').getBoundingClientRect();if(document.documentElement.scrollWidth>V+1)o.push('zu breit');for(const e of $('moG').querySelectorAll('p,button,b,small')){const r=e.getBoundingClientRect();if(r.left<-1||r.right>V+1||e.scrollWidth>e.clientWidth+1&&e.clientWidth)o.push(e.textContent)}
   if($('moG').dataset.art==='g'&&G.bottom>K.top+1&&G.right>K.left+1)o.push('liegt auf den Knöpfen');for(const b of $('moG').querySelectorAll('button'))if(b.getBoundingClientRect().height<43.5)o.push('klein: '+b.textContent);return o}).then(o=>assert.deepEqual(o,[],was+at)),
  // Seine Blase steht unter dem Brett, ganz im Bild und nicht hinter der Leiste unten. Das Brett ist frei.
  unten=(s,was)=>p.evaluate(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),b=$('board').getBoundingClientRect(),n=$('sw').getBoundingClientRect(),o=[],mitte=(x,y)=>document.elementFromPoint(x,y)
    if($('board').inert||document.body.matches('.moD,.moG'))o.push('gesperrt');if(r.top<b.bottom&&r.bottom>b.top&&r.left<b.right-1&&r.right>b.left+1)o.push('liegt auf dem Brett')
    const boden=n.top>innerHeight/2?n.top:innerHeight;const c=getComputedStyle(e),platz=innerHeight-parseFloat(c.scrollMarginTop)-parseFloat(c.scrollMarginBottom),lang=r.height>platz;if(r.top<-1||(lang?r.top>parseFloat(c.scrollMarginTop)+2:r.bottom>boden+1))o.push(`nicht im Bild: ${[r.top,r.bottom,boden].map(Math.round)}`)
    for(const k of e.querySelectorAll('.btn')){const q=k.getBoundingClientRect();if(!q.width||lang)continue;const z=mitte(q.left+q.width/2,q.top+q.height/2);if(!k.contains(z))o.push('verdeckt: '+k.textContent)}
    const f=mitte(b.left+b.width*.2,Math.max(b.top+b.height*.55,5));if(b.bottom>20&&!$('board').contains(f)&&!f?.closest('.bbox'))o.push('Brett verdeckt von '+(f?.id||f?.className));return o},s).then(o=>assert.deepEqual(o,[],was+at)),
  mehr=async t=>{await p.locator('#spKreise [data-krmehr]').click();const z=p.locator('#krMenue [data-km]',{hasText:t});await z.waitFor();return z}
 try{
  await p.addInitScript(fake);await oeffne(p,'zuzweitLernen',lang)
  // 1 · Display: Nach dem dritten Zug fragt der Trainer kurz. Die Erklärung darunter verriete die Antwort und ist so lange weg.
  await p.evaluate(()=>zlNochmal('see'));assert.equal(await p.evaluate(()=>[ZZ.lern.st,moArt()].join()),'see,');await p.evaluate(()=>{zzZug('e2e4');zzZug('e7e5')});assert.equal(await p.evaluate(()=>moArt()),'')
  await p.evaluate(()=>zzZug('g1f3'));await art('u');assert.ok((await gross()).includes(await p.evaluate(()=>de('Nf3'))));const wahl=await p.locator('#moG .moB button').allInnerTexts();assert.equal(wahl.length,3);assert.ok(wahl.includes(await wort('Bauer','e5')),wahl.join());assert.equal(wahl[2],await T('mo.keine'))
  assert.equal(await p.evaluate(()=>$('otext').querySelector('.cobub').getClientRects().length),0);await passt('Frage');await bild('frage')
  await unten('#moG .cobub','Frage');assert.equal(await p.locator('#moG .moAuge').count(),0)
  // Falsch geantwortet: Er sagt, was stimmt. „Weiter“ bringt die Erklärung zurück.
  await p.locator('#moG .moB button').nth(2).click();assert.equal(await gross(),await T('mo.nein',{f:await wort('Bauer','e5')}));await passt('Antwort');await unten('#moG .cobub','Antwort');await p.locator('#moG [data-moweiter]').click();await art('');assert.equal(await p.evaluate(()=>$('otext').querySelector('.cobub').getClientRects().length),1)
  await p.evaluate(()=>zzZug('b8c6'));assert.equal(await p.evaluate(()=>[zzZahl(),moArt()].join()),'4,')
  // Wer die Frage liegen lässt, spielt einfach weiter. Ein falscher Zug wird auch dann berichtigt, und die Seite rollt hin.
  await p.evaluate(()=>{zlNochmal('see');['e2e4','e7e5','g1f3'].forEach(u=>zzZug(u))});await art('u');await p.evaluate(()=>{scrollTo(0,0);zzZug('a7a6')});assert.equal(await p.evaluate(()=>!!ZZ.lern.wort&&zzZahl()),3);await unten('#otext .cobub','Falscher Zug');await p.evaluate(()=>zzZug('b8c6'));assert.equal(await p.evaluate(()=>[zzZahl(),moArt(),!!MO.f].join()),'4,,false')
  // Ohne Hilfe und ohne Trainer fragt niemand. Beim Aufsagen auch nicht.
  for(const f of ["ZZ.lern.hilfe={ich:'keine',gast:'keine'}","CO.on=false"]){await p.evaluate(f=>{zlNochmal('see');eval(f);['e2e4','e7e5','g1f3'].forEach(u=>zzZug(u))},f);assert.equal(await p.evaluate(()=>[zzZahl(),moArt()].join()),'3,',f+at)}
  await p.evaluate(()=>{CO.on=true;ZZ.lern.hilfe={ich:'wenig',gast:'wenig'};zlNochmal('recall');['e2e4','e7e5','g1f3'].forEach(u=>zzZug(u))});assert.equal(await p.evaluate(()=>moArt()),'')
  // 2 · Brett: Vor dem Verbinden steht nichts davon im Menü. Danach ist die Stellung kurz zu sehen, dann kommt das Gespräch.
  await p.evaluate(()=>zlNochmal('see'));assert.equal(await p.locator('#krVorn [data-kr=brettsicht]').count(),0);await verbinde(p);await p.waitForFunction(()=>EB.da);assert.equal(await p.evaluate(()=>moArt()),'','erst das Brett'+at)
  const vorher=await p.evaluate(()=>Math.round($('spKreise').getBoundingClientRect().top+scrollY));await art('g');assert.ok((await gross()).length>5);assert.equal(await p.evaluate(()=>getComputedStyle($('board')).visibility),'hidden');assert.match(await p.locator('#moG .moZug').innerText(),/e2 → e4/,'Der gezeigte Zug ist zu lesen'+at);await passt('Gespräch');await bild('gespraech')
  if(lang==='de')assert.equal(await p.evaluate(()=>Math.round($('spKreise').getBoundingClientRect().top+scrollY)),vorher,'Die Knöpfe bleiben stehen'+at)
  // Unter „Mehr“ holt ein Tipp das Brett zurück, mit Haken. Noch einer führt wieder ins Gespräch.
  let z=await mehr(await T('mo.brett'));assert.equal(await z.getAttribute('aria-checked'),'false');await z.click();await art('');await p.waitForTimeout(100);z=await mehr(await T('mo.brett'));assert.equal(await z.getAttribute('aria-checked'),'true');await bild('mehr');await z.click();await art('g')
  // Züge kommen vom Brett. Steht eine Figur falsch, ist das Brett von selbst wieder da, bis alles stimmt.
  const zieh=(u,x)=>p.evaluate(([u,x])=>B.zieh(u,x),[u,x]),zahl=n=>p.waitForFunction(n=>zzZahl()===n,n);await zieh('e2e4','P');await zahl(1);await zieh('e7e5','p');await zahl(2);assert.equal(await p.evaluate(()=>moArt()),'g')
  await zieh('g1h3','N');await p.waitForFunction(()=>EB.fehl);await art('');await p.evaluate(()=>{B.setz('h3','.');B.setz('g1','N');FB.push()});await art('g')
  // Die Frage steht im Gespräch. Eine Antwort braucht kein „Weiter“, der nächste Zug am Brett genügt.
  await zieh('g1f3','N');await zahl(3);await p.waitForFunction(()=>MO.f);await passt('Frage im Gespräch');await bild('brettfrage');await p.locator('#moG .moB button',{hasText:await wort('Bauer','e5')}).click();assert.equal(await gross(),await T('mo.ja',{f:await wort('Bauer','e5')}));assert.equal(await p.locator('#moG .moB').count(),0);await passt('Richtig');await bild('richtig')
  await zieh('b8c6','n');await zahl(4);assert.equal(await p.evaluate(()=>!!MO.f),false)
  // Reißt die Verbindung kurz ab, bleibt das Gespräch und sagt es. Getrennt ist das Brett wieder auf dem Bildschirm.
  await p.evaluate(()=>BG.trennen());await art('');assert.equal(await p.locator('#krVorn [data-kr=brettsicht]').count(),0)
  // 3 · Partie gegen einen Bot: Hält der Trainer nach einem Fehler an, steht er mit seinen Knöpfen in seiner Blase unter dem Brett, und die Seite rollt hin.
  await oeffne(p,'bot',lang);
  // Zu Beginn sagt er von selbst etwas. Erst danach kommt der Fehler.
  const halt=()=>p.evaluate(()=>{scrollTo(0,0);CO.on=true;window.x=0;CO.wait=true;const b=[{t:'A',pri:true,f:()=>{x++;CO.wait=false;coSay('')}},{t:'B',f:()=>{CO.arrows=[['b','e2e4']];coSay('Pfeil','crit wait',b)}}];CO.way=b;coSay(COACHES[1].cr[1],'crit wait',b);draw()})
  await p.waitForFunction(()=>CO.chat);await halt();assert.equal(await p.evaluate(()=>moArt()),'');assert.deepEqual(await p.locator('#cobtns button').allInnerTexts(),['A','B']);await unten('#cobub','Fehler');await bild('fehler')
  // Derselbe Satz holt die Seite nicht noch einmal zurück. Wer weiterliest, bleibt dort.
  const y=await p.evaluate(()=>{scrollTo(0,document.documentElement.scrollHeight);const y=scrollY;draw();return y===scrollY});assert.equal(y,true);await p.locator('#cobtns button').first().click();assert.equal(await p.evaluate(()=>x),1)
  // Auch eine Warnung, nach der es gleich weitergeht, kommt ins Bild.
  await p.evaluate(()=>{scrollTo(0,0);CO.arrows=[];coSay(COACHES[1].cr[0],'crit',[]);draw()});await unten('#cobub','Warnung');await p.evaluate(()=>coSay(''))
  // Dasselbe an den anderen Brettern, hier bei einer Taktikaufgabe.
  await oeffne(p,'taktik',lang);await p.evaluate(()=>{scrollTo(0,0);const u=TC.sol[TC.step],m=TC.g.moves({verbose:true}).find(m=>m.from+m.to!==u.slice(0,4)&&!m.promotion);tacTap(m.from);tacTap(m.to)});await p.waitForFunction(()=>TC.tries>0||TC.help);await p.waitForTimeout(150);await unten('#otext .cobub','Taktik');await bild('taktik')
  await oeffne(p,'bot',lang);await p.waitForFunction(()=>CO.chat)
  // Spielt das elektronische Brett mit und ist das Brett auf dem Bildschirm gewählt, liegt der Text darüber und sperrt es. Nachsehen geht mit dem Auge, der nächste Tipp führt zurück.
  await verbinde(p);await art('g');z=await mehr(await T('mo.brett'));await z.click();await art('');await halt();await art('d');assert.deepEqual(await p.locator('#moG .moB button').allInnerTexts(),['A','B']);await passt('Fehler am Brett');await bild('fehlerbrett')
  assert.equal(await p.evaluate(()=>{const r=$('board').getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width*.2,r.top+r.height*.95);return $('board').inert&&!$('board').contains(e)}),true)
  await p.locator('.moAuge').click();assert.equal(await p.evaluate(()=>getComputedStyle($('moG').querySelector('.moI')).visibility+$('board').inert+getComputedStyle($('moG')).backgroundColor),'hiddentruergba(0, 0, 0, 0)');await bild('auge');await p.locator('.moAuge').click()
  // Zeigt er etwas auf dem Brett, muss man es sehen. Gezogen wird erst nach der Entscheidung.
  await p.locator('#moG .moB button').nth(1).click();await art('');assert.equal(await p.evaluate(()=>CO.wait),true);await p.evaluate(()=>{CO.arrows=[];draw()});await art('d');await p.locator('#moG .moB button').first().click();await art('');assert.equal(await p.evaluate(()=>x),1)
  z=await mehr(await T('mo.brett'));await z.click()
  // Dieselbe Partie am elektronischen Brett: Das Gespräch sagt, wer dran ist und was vom Gegner nachzustellen ist.
  await art('g');await bild('bot');// Lob und Warnung kommen sonst je nach Rechenzeit dazwischen.
  await p.evaluate(()=>{computer=()=>{};coReview=async()=>false;B.zieh('e2e4','P')});await p.waitForFunction(()=>game.history().length===1);await p.evaluate(()=>{thinking=false;CO.busy=false;CO.wait=false;game.move('e5');draw()});
  await p.waitForFunction(()=>/e7 → e5/.test($('moG').innerText));await passt('Nachstellen');await bild('nachstellen');await p.evaluate(()=>B.zieh('e7e5','p'));await p.waitForFunction(()=>!EB.text);assert.equal(await p.evaluate(()=>moArt()),'g')
  // Fragt oder rät der Trainer, steht das groß da, auch die Denkfrage vor dem Tipp. Der Zug des Bots bleibt klein darunter, das Brett auf dem Bildschirm weg und gesperrt.
  await p.evaluate(()=>B.zieh('d2d4','P'));await p.waitForFunction(()=>game.history().length===3);await p.evaluate(()=>{thinking=false;CO.busy=false;CO.wait=false;game.move('d5');coSay(T('think.q2'),'think');draw()});await p.waitForFunction(()=>/d7 → d5/.test($('moG').innerText));
  assert.equal(await gross(),await T('think.q2'));assert.match(await p.locator('#moG .moN').innerText(),/d7 → d5/);assert.deepEqual(await p.evaluate(()=>[moArt(),$('board').inert,getComputedStyle($('board')).visibility,getComputedStyle($('nav')).visibility]),['g',true,'hidden','hidden']);await passt('Frage in der Botpartie');await bild('botfrage')
  await p.evaluate(()=>{coSay('Oma Erna schaut hin …','think')});assert.match(await gross(),/d7 → d5/,'Ein Wartezeichen ist keine Frage'+at)
  // Hält er nach einem Fehler an, gehen seine Frage und seine Knöpfe vor.
  await p.evaluate(()=>{const b=[{t:'A',pri:true,f:()=>{CO.wait=false;coSay('')}}];CO.wait=true;CO.way=b;coSay(COACHES[1].cr[1],'crit wait',b);draw()});assert.equal(await p.locator('#moG .moB button').innerText(),'A');assert.equal(await p.locator('#moG .moT').innerText(),await p.evaluate(()=>$('cotext').textContent));await p.locator('#moG .moB button').click()
  // Die eigene kurze Frage kommt nach dem Zug des Bots, sobald er auf dem Brett steht.
  await p.evaluate(()=>{for(const m of ['exd5','Qxd5','Nc3','Qd8','Nf3','Nf6','Bc4','Bg4'])game.move(m);MO.letzt=0;const s=ebStellung(game.fen());for(let i=0;i<64;i++)B.setz(bgFeld(i),s[i]);FB.push();draw()});await p.waitForFunction(()=>MO.f);assert.equal(await p.locator('#moG .moB button').count(),3);assert.equal(await p.evaluate(()=>MO.f.was),await wort('Springer','f3'));await passt('Kurze Frage im Bot-Spiel')
  // Zu zweit ohne Lektion schweigt der Trainer, also liegt auch nichts über dem Brett.
  await oeffne(p,'zuzweitOhneBrett',lang);await p.evaluate(()=>['e2e4','e7e5','g1f3'].forEach(u=>zzZug(u)));assert.equal(await p.evaluate(()=>moArt()+moDa()),'')
  assert.deepEqual(errors,[])
 }catch(e){if(out)await p.screenshot({path:path.join(out,`modi-rot-${lang}-${width}.png`)}).catch(()=>{});throw Object.assign(e,{message:e.message+at+' '+errors.join('\n')})}finally{await p.close()}
}
async function verbinde(p){
 await p.evaluate(()=>{const Z='.qkbpnRPrBNQK',nr=f=>(8-+f[1])*8+7-'abcdefgh'.indexOf(f[0]),B=window.B={setz:(f,x)=>FB.set(nr(f),Z.indexOf(x)),zieh:(u,x)=>{B.setz(u.slice(0,2),'.');B.setz(u.slice(2,4),x);FB.push()}}
  const b=document.createElement('button');b.id='los';b.textContent='los';b.onclick=()=>bgVerbinden();document.body.append(b);b.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:44px;height:44px'})
 await p.locator('#los').click();await p.waitForFunction(()=>BG.zustand==='an'&&BG.stellung);await p.evaluate(()=>$('los').remove())
}
// Für andere Tests: Fragt der Trainer gerade, antworten und mit „Weiter“ zurück zu seiner Erklärung.
module.exports.antworte=async p=>{if(!await p.evaluate(()=>/[du]/.test(moArt())&&!!MO.f))return;if(await p.evaluate(()=>MO.f.ab==null))await p.locator('#moG .moB button').first().click();await p.locator('#moG [data-moweiter]').click()}
module.exports.verbinde=verbinde
