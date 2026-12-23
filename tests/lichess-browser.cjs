/* Mit Lichess verbinden: voller Ablauf im Rahmen wie in der Nextcloud. Lichess ist nachgestellt, es geht keine Anfrage nach außen.
   Geprüft: PKCE, saubere Adresse, Freigabe nur im Browser und nur für dieses Konto, Abbruch, fremder Rückruf, Trennen. */
const assert=require('node:assert/strict'),path=require('node:path'),{createHash}=require('node:crypto')
const {server,seed}=require('./browser-fixture.cjs')
const TOKEN='lio_geheim123',CODE='liu_einmal456'
module.exports=async function lichess(browser,out){
 const runs=[[320,568,'dark','ru'],[390,844,'light','de'],[768,1024,'dark','de'],[1280,800,'light','de']].filter(r=>!process.env.NUR||r[0]===+process.env.NUR)
 await Promise.all(runs.map(async([width,height,theme,lang])=>{
  seed({state:{lm:{},endg:{}},hero:{xp:40,done:{dorf1:1},pro:true,stgV:1,stg:99}})
  const home='http://127.0.0.1:'+server.address().port+'/',full=width===390
  const ctx=await browser.newContext({viewport:{width,height},colorScheme:theme,reducedMotion:'reduce',locale:'de-DE'}),p=await ctx.newPage(),errors=[],asked=[],local=[]
  p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.stack||e.message))
  p.on('request',r=>{if(r.url().startsWith(home))local.push(r.url()+' '+(r.postData()||''))})
  let answer='ok',down=false,auth=null
  await p.route(home,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><iframe id="f" src="/frame" style="border:0;width:100vw;height:100vh;display:block"></iframe>'}))
  await p.route(home+'?**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><iframe id="f" src="/frame" style="border:0;width:100vw;height:100vh;display:block"></iframe>'}))
  await p.route('https://lichess.org/**',r=>{
   const q=r.request(),u=new URL(q.url()),cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS'}
   if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:cors})
   asked.push({m:q.method(),p:u.pathname,b:q.postData()||'',a:q.headers().authorization||''})
   if(u.pathname==='/oauth'){
    auth=u.searchParams
    const back=new URL(auth.get('redirect_uri'));back.searchParams.set('state',answer==='fremd'?'li-fremd':auth.get('state'))
    if(answer==='nein')back.searchParams.set('error','access_denied');else back.searchParams.set('code',CODE)
    return r.fulfill({contentType:'text/html',body:'<script>location.replace('+JSON.stringify(back.href)+')</script>'})
   }
   if(down)return r.abort()
   if(u.pathname==='/api/token')return q.method()==='DELETE'?r.fulfill({status:204,headers:cors}):r.fulfill({headers:cors,json:{token_type:'Bearer',access_token:TOKEN,expires_in:31536000}})
   if(u.pathname==='/api/account')return r.fulfill({headers:cors,json:{id:'mahatma',username:'Mahatma'}})
   return r.fulfill({status:404,headers:cors,json:{}})
  })
  const f=()=>p.frame({url:/\/frame/}),el=s=>p.frameLocator('#f').locator(s)
  const ready=()=>el('#sw').waitFor()
  const accounts=async()=>{await f().evaluate(()=>{goPartien();gTab('acc')});await el('#liBox button').waitFor()}
  const signIn=async kind=>{answer=kind;await el('#liOn').click();await p.waitForURL(u=>u.href===home);await el('#liMsg').filter({hasText:/\S/}).waitFor()}
  const stored=()=>f().evaluate(()=>localStorage.getItem('ot-lichess'))
  const fits=async what=>assert.deepEqual(await f().evaluate(()=>[document.documentElement.scrollWidth<=innerWidth+1,...[...document.querySelectorAll('#liBox button,#liLink')].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect().height>=44&&b.scrollWidth<=b.clientWidth+1)].every(Boolean)),true,what+' passt bei '+width)
  const shot=n=>out&&p.screenshot({path:path.join(out,'lichess-'+n+'-'+width+'-'+theme+'.jpg'),quality:84})
  try{
   await ctx.addInitScript(l=>{for(const [k,v] of Object.entries({stgall:'1',hjlock:'0',lang:l,view:'heute',fx:'aus'}))localStorage.setItem('ot-'+k,v)},lang)
   await p.goto(home);await ready();await accounts();await fits('Vor der Anmeldung');await shot('aus')
   assert.equal(asked.length,0,'Ohne Klick keine Anfrage')
   // Erfolgreich: Rückkehr auf dieselbe Seite, verbunden, Adresse sauber
   await signIn('ok');await el('#liOff').waitFor()
   const post=new URLSearchParams(asked.find(x=>x.m==='POST').b)
   assert.equal(createHash('sha256').update(post.get('code_verifier')).digest('base64url'),auth.get('code_challenge'),'PKCE passt zusammen')
   assert.deepEqual([auth.get('response_type'),auth.get('code_challenge_method'),auth.get('redirect_uri'),post.get('redirect_uri'),post.get('code')],['code','S256',home,home,CODE])
   assert.equal(auth.get('scope'),null,'Keine Rechte, die niemand nutzt');assert.ok(!auth.toString().includes(post.get('code_verifier')),'Das Geheimnis steht in keiner Adresse')
   assert.equal(p.url(),home,'Der Einmalcode ist aus der Adresse');assert.match(await el('#liBox').innerText(),/Mahatma/);await fits('Verbunden');await shot('an')
   assert.doesNotMatch(await el('#liBox').innerText(),/\bli\.[a-z]|\{\w\}|undefined|Invalid/)
   await f().waitForFunction(()=>$('gli').value==='Mahatma')
   assert.ok(local.some(x=>/api\/settings/.test(x)&&/Mahatma/.test(x)),'Der bestätigte Name füllt das leere Feld')
   // Die Freigabe verlässt den Browser nur in Richtung Lichess und steht nicht im Protokoll
   assert.ok(JSON.parse(await stored()).t===TOKEN);assert.ok(!local.some(x=>x.includes(TOKEN)),'Keine Freigabe an die Nextcloud')
   assert.ok(!(await f().evaluate(()=>JSON.stringify([LOG,STERR]))).includes(TOKEN))
   // Ein anderes Nextcloud-Konto im selben Browser ist nicht verbunden, eine abgelaufene Freigabe gilt nicht
   assert.deepEqual(await f().evaluate(()=>{const u=window.__NC.uid,was=!!liAcc();window.__NC.uid='andere';const other=!!liAcc();window.__NC.uid=u;const a=JSON.parse(ls.get(LI_KEY));ls.set(LI_KEY,JSON.stringify({...a,exp:Date.now()-1}));const old=!!liAcc();ls.set(LI_KEY,JSON.stringify(a));return[was,other,old]}),[true,false,false])
   // Neu geladen bleibt es dabei, Trennen löscht hier und bei Lichess
   await p.reload();await ready();await accounts();await el('#liOff').click();await el('#liOn').waitFor()
   assert.equal(await stored(),null);assert.deepEqual(asked.filter(x=>x.m==='DELETE').map(x=>[x.p,x.a]),[['/api/token','Bearer '+TOKEN]])
   assert.equal(await f().evaluate(()=>document.activeElement.id),'liOn');assert.equal(await el('#liLink').isVisible(),false)
   if(full){
    const posts=()=>asked.filter(x=>x.m==='POST').length,n=posts()
    // Abbruch und fremder Rückruf: verständlicher Satz, kein Code wird eingelöst
    await signIn('nein');assert.match(await el('#liMsg').innerText(),/abgebrochen/);await shot('abbruch')
    await signIn('fremd');assert.match(await el('#liMsg').innerText(),/abgelaufen/)
    await p.goto(home+'?code='+CODE+'&state=li-untergeschoben');await el('#liMsg').filter({hasText:/abgelaufen/}).waitFor();assert.equal(p.url(),home)
    assert.equal(posts(),n,'Nur die selbst begonnene Anmeldung löst einen Code ein');assert.equal(await stored(),null)
    // Fremde Parameter gehen uns nichts an
    await p.goto(home+'?code=x&state=andere-app');await ready();assert.ok(p.url().includes('andere-app'));assert.equal(await f().evaluate(()=>view),'heute')
    // Lichess nicht erreichbar: beim Anmelden nichts gespeichert, beim Trennen ein ehrlicher Hinweis
    await p.goto(home);await ready();await accounts();down=true;await signIn('ok');await el('#liMsg').filter({hasText:/nicht geklappt/}).waitFor();assert.equal(await stored(),null)
    down=false;await signIn('ok');await el('#liOff').waitFor();down=true;await el('#liOff').click();await el('#liLink').waitFor();assert.equal(await stored(),null);assert.match(await el('#liMsg').innerText(),/auch dort/);await fits('Getrennt');await shot('offline')
    // Ein eigener Name bleibt stehen
    down=false;await el('#gli').fill('Anderer');await f().evaluate(()=>liName('Mahatma'));assert.equal(await el('#gli').inputValue(),'Anderer')
    // Ohne sichere Adresse kein Versuch
    await f().evaluate(()=>{Object.defineProperty(window.crypto,'subtle',{value:undefined,configurable:true});return liStart()});assert.match(await el('#liMsg').innerText(),/https/);assert.equal(p.url(),home)
   }
   assert.deepEqual(errors,[])
  }finally{await ctx.close()}
 }))
 console.log('PASS: Mit Lichess verbinden und trennen, Abbruch und fremder Rückruf, vier Breiten')
}
