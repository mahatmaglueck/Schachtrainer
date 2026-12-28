/* „Woher kommst du?“ Das Fenster vor dem Prolog: einmal, nur für Neue, mit Konto, Duolingo oder ganz von vorn. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
module.exports=async function welcome(browser,out){
 seed({state:{lm:{},endg:{}},hero:null})
 await Promise.all([look(browser,out,320,568,'dark','de'),look(browser,out,390,844,'light','de'),look(browser,out,1280,800,'light','ru'),chesscom(browser),duolingo(browser),closed(browser),lichess(browser),elo(browser),again(browser)])
 console.log('PASS: Willkommen: vier Antworten, Konto mit Wertung und Partien, Abbruch, nur einmal, Elo auch nach spätem Verbinden')
}
const game=i=>({rules:'chess',time_class:'rapid',url:'https://www.chess.com/game/live/'+i,end_time:1766000000+i,white:{username:'Springerfan',rating:1420,result:'win'},black:{username:'x',rating:1400,result:'resigned'},pgn:'[White "Springerfan"]\n[Black "x"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 1-0'})
async function open(browser,{lang='de',q='',o={},ini,wins=80,hero=null,broken=false,names={},games=[]}={}){
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'de-DE',...o}),errors=[],saved=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.stack||e.message))
 let vault=null;const json=(r,j,status=200)=>r.fulfill({status,json:j}).catch(()=>{})
 await p.route('**/api/hero',r=>{if(r.request().method()==='PUT')hero=r.request().postDataJSON();return json(r,{me:{id:'tester',name:'René'},hero})})
 // Jede Seite hat ihren eigenen Lernstand, sonst schreibt eine in die nächste.
 const state={lm:{},endg:{}};await p.route('**/api/state',r=>{if(r.request().method()==='PUT'){const j=r.request().postDataJSON();state[j.k]=j.v}return json(r,state)})
 if(games.length)await p.route('**/api/insights',r=>json(r,{games,tac:{n:0,themes:{}},srv:{backend:'none'}}))
 await p.route('**/api/settings',r=>{Object.assign(names,r.request().postDataJSON());return json(r,{})})
 await p.route('**/api/me',r=>json(r,{user:{name:'tester',...names},claude:{enabled:false,used:0,limit:0},engine:{remote:false}}))
 await p.route('**/api/lichess',r=>{if(r.request().method()==='PUT')vault=r.request().postDataJSON();return json(r,{access:vault})})
 await p.route('**/api/games/bulk',r=>{const n=r.request().postDataJSON().records.length;saved.push(n);return json(r,{new:n,dup:0,skipped:0})})
 await p.route('https://api.chess.com/**',r=>{const u=r.request().url();return json(r,/falsch/.test(u)?{}:/archives$/.test(u)?{archives:['https://api.chess.com/pub/player/springerfan/games/2026/12']}:/2026.12$/.test(u)?{games:[1,2,3].map(game)}:/stats$/.test(u)?{chess_rapid:{last:{rating:1420},record:{win:wins,loss:0,draw:0}}}:{username:'springerfan'},/falsch/.test(u)?404:200)})
 await p.route('https://lichess.org/**',r=>{const u=r.request().url();return json(r,/token/.test(u)?{access_token:'lio_test',expires_in:9999999}:/api\/account/.test(u)?{id:'turmfan',username:'Turmfan'}:/history/.test(u)?(broken?{}:[]):/api\/user/.test(u)?{perfs:{rapid:{rating:1650,games:200},blitz:{rating:1500,games:90}}}:{})})
 await p.addInitScript(([l,ini])=>{localStorage.setItem('ot-lang',l);if(ini)sessionStorage.setItem('ot-lichess-wait',JSON.stringify({...ini,at:Date.now()}))},[lang,ini])
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?q:'?lang='+lang))
 return{p,errors,names,saved,hero:()=>hero,win:()=>p.locator('#welw .ced-b').waitFor(),probe:()=>p.waitForFunction(()=>TC.p?.lp?.probe&&TC.state==='try'),stand:()=>p.evaluate(()=>[HJ.s.from,!!HJ.s.pro0,HJ.s.elo||null,document.querySelectorAll('#hjpro').length]),
  end:async()=>{assert.deepEqual(errors,[]);await p.close()}}
}
// Alles im Bild, große Knöpfe, Fokus im Fenster, kein Konto vorgewählt, in jeder Größe
async function look(browser,out,width,height,theme,lang){
 const a=await open(browser,{lang,o:{viewport:{width,height},colorScheme:theme}}),{p}=a,at=lang+' '+width
 const fits=async n=>{assert.deepEqual(await p.evaluate(()=>{const w=document.getElementById('welw'),c=w.querySelector('.ced').getBoundingClientRect(),bad=[]
   if(c.left<-1||c.right>innerWidth+1||c.top<-1||c.bottom>innerHeight+1)bad.push('nicht im Bild');if(!w.contains(document.activeElement))bad.push('Fokus');if(/\b(wel|li|start)\.[a-z.]+\b/.test(w.innerText))bad.push('Schlüssel')
   for(const b of w.querySelectorAll('button')){b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();if(r.height<43.5||r.right>innerWidth+1||b.scrollWidth>b.clientWidth+1)bad.push('Knopf '+b.textContent)}
   return bad}),[],n+' bei '+at);if(out)await p.screenshot({path:path.join(out,`willkommen-${n}-${width}-${theme}.jpg`),quality:84})}
 try{await a.win();assert.equal(await p.locator('#welw [data-from]').count(),4);assert.equal(await p.evaluate(()=>document.activeElement.id),'welw-t');await fits('frage')
  for(const k of ['lichess','chesscom','other']){await p.locator(`[data-from=${k}]`).click();await fits(k);assert.equal(await p.locator('#welw .btn.pri').count(),1);await p.locator('#welw [data-wel="0"]').click()}
  assert.equal(await p.locator('#welw [data-from]').count(),4,'Zurück zeigt wieder die Auswahl');await a.end()
 }catch(e){e.message=at+': '+e.message;throw e}
}
async function chesscom(browser){
 const a=await open(browser),{p}=a;await a.win();await p.locator('[data-from=chesscom]').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'welName')
 assert(await p.evaluate(()=>document.querySelector('#welw').innerText.includes(T('find.free'))),'Hinweis: gehört nicht zu Chess.com')
 assert.equal(await p.evaluate(()=>document.querySelector('#glset').parentElement.querySelector('[data-i18n="find.free"]').textContent),await p.evaluate(()=>T('find.free')),'Derselbe Hinweis bei den Spielkonten')
 await p.keyboard.press('Enter');assert.deepEqual(a.names,{},'Ohne Namen passiert nichts')
 await p.locator('#welName').fill('falsch');await p.keyboard.press('Enter');await p.waitForFunction(()=>/falsch/.test(document.querySelector('#welw [role=alert]').textContent));assert.deepEqual(a.names,{},'Unbekannter Name wird nicht gespeichert')
 await p.locator('#welName').fill('Springerfan');await p.locator('#welw .btn.pri').click();await p.waitForFunction(()=>/: 3/.test(document.querySelector('#welGames')?.textContent));assert.match(await p.locator('.welRate').innerText(),/Springerfan.*1420/s);assert.deepEqual([a.names,a.saved],[{chesscom:'Springerfan'},[3]])
 await p.locator('#welw .btn.pri').click();await a.probe();assert.deepEqual(await a.stand(),['chesscom',true,1420,0])
 // Neu laden: weder das Fenster noch Gustavs Anfang kommen wieder.
 await p.waitForFunction(()=>true);await p.waitForTimeout(900);assert.equal(a.hero().from,'chesscom');await p.evaluate(()=>goTab('heute'));await p.reload();await p.locator('#tdLos').waitFor();await p.waitForTimeout(700);assert.equal(await p.locator('#welw,#hjpro').count(),0);await a.end()
 // Wenige Partien: keine Wertung übernehmen. „Später“ führt nach „Heute“, nicht zu Gustav.
 const b=await open(browser,{wins:4});await b.win();await b.p.locator('[data-from=chesscom]').click();await b.p.locator('#welName').fill('Springerfan');await b.p.keyboard.press('Enter');await b.p.locator('.welRate').waitFor();assert.doesNotMatch(await b.p.locator('.welRate').innerText(),/1420/)
 await b.p.locator('#welw [data-wel="0"]').click();await b.p.waitForTimeout(300);assert.deepEqual(await b.stand(),['chesscom',true,800,0]);assert.equal(await b.p.evaluate(()=>view),'heute');await b.end()
}
async function duolingo(browser){
 const a=await open(browser);await a.win();await a.p.locator('[data-from=other]').click();await a.p.locator('#welw .btn.pri').click();await a.probe();assert.deepEqual((await a.stand()).filter((x,i)=>i!==2),['other',true,0]);await a.end()
}
// Kreuz und Escape heißen: von vorn. Der Prolog beginnt, das Fenster kommt nicht wieder.
async function closed(browser){
 for(const how of ['Escape','x']){const a=await open(browser),{p}=a;await a.win();if(how==='x')await p.locator('#welw [data-x]').click();else await p.keyboard.press('Escape');await p.locator('#hjpnext').waitFor();assert.equal(await p.evaluate(()=>HJ.s.from),'new');assert.equal(await p.locator('#welw:not(.hide)').count(),0);await a.end()}
}
async function lichess(browser){
 const wait={verifier:'v',state:'li-abc',uid:'',to:'start'}
 // Zurück mit Freigabe: Das Fenster geht mit der Wertung weiter.
 const a=await open(browser,{q:'?code=c&state=li-abc',ini:wait});await a.p.locator('.welRate').waitFor();assert.match(await a.p.locator('.welRate').innerText(),/Turmfan.*1650/s);assert.equal(a.names.lichess,'Turmfan');assert.equal(await a.p.evaluate(()=>view),'heute');await a.p.locator('#welw .btn.pri').click();await a.probe();assert.deepEqual(await a.stand(),['lichess',true,1650,0]);await a.end()
 // Antwortet Lichess Unsinn, geht es ohne Wertung weiter.
 const d=await open(browser,{q:'?code=c&state=li-abc',ini:wait,broken:true});await d.p.locator('.welRate').waitFor();assert.doesNotMatch(await d.p.locator('.welRate').innerText(),/1650/);await d.end()
 // Abgebrochen: Man steht wieder an derselben Stelle, mit Hinweis, und kann etwas anderes wählen.
 const b=await open(browser,{q:'?error=access_denied&state=li-abc',ini:wait});await b.p.waitForFunction(()=>document.querySelector('#welw [role=alert]')?.textContent===T('li.cancelled'));await b.p.locator('#welw [data-wel="0"]').click();assert.equal(await b.p.locator('#welw [data-from]').count(),4);await b.end()
 // Der Knopf nimmt sich den Rückweg ins Fenster vor.
 const c=await open(browser);await c.win();await c.p.evaluate(()=>{liTop=()=>({location:{assign:u=>{window.went=u}}})});await c.p.locator('[data-from=lichess]').click();await c.p.locator('#welw .btn.pri').click();await c.p.waitForFunction(()=>window.went);assert.equal(await c.p.evaluate(()=>JSON.parse(sessionStorage.getItem('ot-lichess-wait')).to),'start');await c.end()
}
// „Fortschritt zurücksetzen“: Partien und Konten bleiben, trotzdem beginnt alles von vorn. Das Fenster kommt wieder, ohne neue Anmeldung.
async function again(browser){
 const games=[{id:1,played_at:Date.now()/1000-9e4,result:'1-0',mot:{}}],old={xp:400,done:{dorf1:1},pro:1,stgV:1,stg:6,elo:900,eloN:9,eloH:[],from:'new',news:{'s-x':1}}
 const a=await open(browser,{hero:old,games,names:{lichess:'Turmfan',chesscom:'Springerfan'}}),{p}=a;await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced);await p.waitForTimeout(400);assert.equal(await p.locator('#welw').count(),0,'vorher nicht')
 await p.evaluate(()=>stgResetAsk());await p.locator('#askw [data-yes]').click();await a.win();assert.deepEqual([a.hero().xp||0,a.hero().from],[0,undefined])
 await p.locator('[data-from=chesscom]').click();assert.equal(await p.locator('#welName').inputValue(),'Springerfan');await p.locator('#welw [data-wel="0"]').click()
 await p.locator('[data-from=lichess]').click();await p.locator('.welRate').waitFor();assert.match(await p.locator('.welRate').innerText(),/Turmfan.*1650/s);await p.locator('#welw .btn.pri').click();await a.probe();assert.deepEqual(await a.stand(),['lichess',true,1650,0]);await a.end()
}
// Erst das Profil, dann das Konto: Die Elo folgt der Wertung, solange hier noch keine Partie gewertet ist. Danach nie mehr.
async function elo(browser){
 for(const [n,want] of [[0,1420],[3,900]]){const a=await open(browser,{hero:{xp:40,done:{dorf1:1},pro:1,stgV:1,stg:1,...(n?{elo:900,eloN:n,eloH:[{e:900}]}:{})}}),{p}=a;await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced);await p.evaluate(()=>goTab('trainer'));await p.waitForFunction(e=>HJ.s.elo===e,n?900:800);await p.evaluate(()=>accSave({chesscom:'Springerfan'}));await p.waitForFunction(()=>TV.rt?.cc?.rapid?.r===1420);await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>HJ.s.elo),want);await a.end()}
}
