/* Neue Geschichten und Rätsel ohne App-Update: eine Karte auf „Heute“, weggetippt kommt sie nicht wieder. */
const assert=require('node:assert/strict'),path=require('node:path')
const {server,seed}=require('./browser-fixture.cjs')
const NEWS={stories:[{id:'markt',title:'Der <b>Markt</b>',date:'05-01',ready:false,at:1},{id:'muster',title:'Der Mustertag',date:'04-23',ready:true,at:1}],puzzles:{stand:'2027-01',count:4000,fresh:2000,at:1}}
module.exports=async function news(browser,out){
 seed({state:{lm:{},endg:{}},hero:null})
 await Promise.all([[320,568,'dark','de'],[390,844,'light','de'],[1280,800,'light','ru']].map(r=>cards(browser,out,...r)))
 await quiet(browser)
 console.log('PASS: Neuigkeiten: Geschichte, geladene Geschichte, Rätsel, einmal, nicht für ganz Neue')
}
async function open(browser,o,lang,hero,news,manage='/settings/admin/schachtrainer'){
 const p=await browser.newPage({reducedMotion:'reduce',locale:'de-DE',...o}),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.stack||e.message));p.errors=errors
 const state={lm:{},endg:{}};await p.route('**/api/state',r=>{if(r.request().method()==='PUT'){const j=r.request().postDataJSON();state[j.k]=j.v}return r.fulfill({json:state}).catch(()=>{})})
 await p.route('**/api/hero',r=>{if(r.request().method()==='PUT')hero=r.request().postDataJSON();return r.fulfill({json:{me:{id:'tester',name:'René'},hero}}).catch(()=>{})})
 // So wie PageController die Neuigkeiten mitgibt
 await p.route('**/frame*',async r=>{const a=await r.fetch();return r.fulfill({response:a,body:(await a.text()).replace('window.__NC={',()=>'window.__NC={"settings":"/settings/user/schachtrainer","manage":'+JSON.stringify(manage)+',"news":'+JSON.stringify(news)+',')})})
 await p.addInitScript(l=>{for(const [k,v] of Object.entries({lang:l,view:'heute',fx:'aus',hjlock:'0'}))localStorage.setItem('ot-'+k,v)},lang)
 await p.goto('http://127.0.0.1:'+server.address().port+'/frame'+(lang==='de'?'':'?lang='+lang));await p.locator('#tdLos').waitFor();await p.waitForFunction(()=>HJ.synced&&TV.data);p.hero=()=>hero;return p
}
const old=()=>({xp:400,done:{dorf1:1},pro:1,stgV:1,stg:6,elo:900,eloN:9,eloH:[],news:{'s-uralt':1}})
async function cards(browser,out,width,height,theme,lang){
 const p=await open(browser,{viewport:{width,height},colorScheme:theme},lang,old(),NEWS),at=lang+' '+width,box=p.locator('[data-row="news"]'),T=(k,o)=>p.evaluate(([k,o])=>window.eval('T')(k,o),[k,o])
 const fits=async n=>{assert.equal(await box.count(),1,'höchstens eine Karte '+at);assert.deepEqual(await box.evaluate(b=>[...b.querySelectorAll('.tdCard')].filter(x=>{const r=x.getBoundingClientRect(),u=b,ende=u.getBoundingClientRect().left+u.scrollWidth-u.scrollLeft;return r.height<43.5&&x.getClientRects().length||r.right>ende+1||x.scrollWidth>x.clientWidth+1}).map(x=>x.textContent)),[],at);assert.doesNotMatch(await box.innerText(),/\bnews\.|\{\w\}/);if(out)await p.locator('[data-row="news"]').screenshot({path:path.join(out,`neuigkeiten-${n}-${width}-${theme}.jpg`),quality:84})}
 try{
  // 1 · Es gibt eine neue Geschichte: Der Weg zum Laden führt Administratoren in die Verwaltung. Der Titel ist Text, kein HTML.
  // Die Kachel nennt sie, ein Tipp öffnet die Seite mit allem Weiteren.
  const auf=async()=>{await box.locator('button').click();await p.locator('#tdFreshOk').waitFor()};await box.waitFor();assert.equal(await box.locator('.tdtx b').textContent(),await T('news.story',{t:'Der <b>Markt</b>'}));await fits('geschichte');await auf();assert.equal(await p.locator('#tdFreshGo').getAttribute('href'),'/settings/admin/schachtrainer#stp-packs');assert.equal(await p.locator('#tdFreshGo').getAttribute('target'),'_top')
  await p.locator('#tdFreshOk').click()
  // 2 · Schon geladen
  assert.equal(await box.locator('.tdtx b').textContent(),await T('news.story',{t:'Der Mustertag'}));await fits('geladen');await auf();if(lang==='de')assert.match(await p.locator('#tdZoom').innerText(),/schon da[\s\S]*23\. April/);await p.locator('#tdFreshOk').click()
  // 3 · Rätsel: Der Knopf führt zur Taktik und gilt als gelesen.
  assert.match(await box.locator('.tdtx b').textContent(),/2.?000/);await fits('raetsel');await auf();await p.locator('#tdFreshGo').click();await p.waitForFunction(()=>view!=='heute');await p.evaluate(()=>goTab('heute'));assert.equal(await box.count(),0)
  // Gemerkt wird es auf dem Server, Altes fällt heraus.
  await p.waitForTimeout(900);assert.deepEqual(Object.keys(p.hero().news).sort(),['r-2027-01','s-markt','s-muster-da']);await p.reload();await p.locator('#tdLos').waitFor();await p.waitForTimeout(400);assert.equal(await box.count(),0)
  // Lädt später jemand die gemeldete Geschichte, gibt es dazu noch eine Karte. Freischaltungen gehen vor.
  await p.evaluate(()=>{__NC.news.stories[0].ready=true;HJ.s.stgQ=[3];tdRender()});await box.locator('button').click();assert.equal(await p.locator('#stggo').count(),1);assert.equal(await p.locator('#tdFreshOk').count(),0);await p.evaluate(()=>{tdCloseCard();HJ.s.stgQ=[];tdRender()});assert.equal(await box.locator('.tdtx b').textContent(),await T('news.story',{t:'Der <b>Markt</b>'}))
  await auf();await p.locator('#tdFreshGo').click();await p.locator('.nargrid').waitFor();assert.equal(await p.evaluate(()=>!!HJ.s.news['s-markt-da']),true,'Zum Kalender')
  assert.deepEqual(p.errors,[],at)
 }catch(e){e.message=at+': '+e.message;throw e}finally{await p.close()}
}
async function quiet(browser){
 const o={viewport:{width:390,height:844}}
 // Ohne Adminrechte kommt keine Karte zu etwas, das man nicht laden kann. Ist die Geschichte da, erfahren es alle.
 {const p=await open(browser,o,'de',old(),NEWS,'');try{await p.locator('[data-row="news"]').waitFor();assert.match(await p.locator('[data-row="news"] .tdtx b').textContent(),/Der Mustertag/);await p.evaluate(()=>narAlbum());await p.locator('.nargrid').waitFor();assert.equal(await p.locator('a[href*="/settings/"]').count(),0,'Kein Weg in die Verwaltung');assert.deepEqual(p.errors,[])}finally{await p.close()}}
 // Ganz Neue haben anderes zu tun, Anfänger noch keine Taktik. Ohne Neuigkeiten bleibt alles, wie es war.
 for(const [name,hero,news] of [['Neu',null,NEWS],['Stufe 1',{...old(),stg:1},{stories:[],puzzles:NEWS.puzzles}],['Keine',old(),null],['Alter Server',old(),undefined]]){const p=await open(browser,o,'de',hero,news===undefined?null:news);try{await p.waitForTimeout(400);if(name==='Stufe 1')assert.equal(await p.evaluate(()=>{HJ.s.stg=1;HJ.s.stgQ=[];tdRender();return stgCur()}),1);assert.equal(await p.locator('#tdFreshOk,[data-row="news"]').count(),0,name);assert.deepEqual(p.errors,[])}finally{await p.close()}}
}
