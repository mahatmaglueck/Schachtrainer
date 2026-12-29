// Reale App mit lokalen Testdaten, nur an die Loopback-Adresse binden.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');let state={lm:{},endg:{}},hero=null,requests=[],calendar=null;const calendarPuts=[];
// Nachgeladene Mustergeschichte, so wie lib/Service/Stories.php sie der App gibt
const PACK_PICS={'muster/muster1.jpg':'img/hero/nz1.jpg','muster/muster2.jpg':'img/hero/ny2.jpg','muster/p-probus.jpg':'inhalte/figuren/paul/portrait.jpg'}
const packs=()=>[{...JSON.parse(fs.readFileSync(path.join(root,'tests/geschichten/muster/geschichte.json'),'utf8')),files:Object.fromEntries(Object.keys(PACK_PICS).map(k=>[k.split('/')[1],'ab12']))}]
const W=require('./stimmen-waechter.cjs')
// Was es auf Deutsch gibt: Absatz → Prüfsumme, so wie lib/Service/Voices.php es der App gibt, wenn beide Teile geladen sind
let stimmenDe
const stimmen=()=>stimmenDe??=Object.fromEntries(['reise','brett'].flatMap(d=>Object.entries(JSON.parse(fs.readFileSync(path.join(root,'stimmen/de',d,'aufnahmen.json'),'utf8')).index).map(([k,e])=>[k,e[2]])))
/* Jede Testseite hat ihren eigenen Spielstand, erkannt an einem Cookie. Viele Tests öffnen mehrere Seiten zugleich. Teilten sie sich einen,
   hielte die App die Nachbarseite für ein zweites Gerät und übernähme deren neueren Stand. Zwei echte Geräte prüft geraete-browser.cjs. */
const seiten=new Map
function eigen(req){
 const id=/(?:^|; )testseite=(\w+)/.exec(req.headers.cookie||'')?.[1]
 if(!id)return null
 if(!seiten.has(id))seiten.set(id,JSON.parse(JSON.stringify({hero,state})))
 return seiten.get(id)
}
const server=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://localhost');let body='';for await(const c of req)body+=c;
 if(u.pathname.startsWith('/api/')){requests.push(req.url);let out={};const p=u.pathname;
  if(p==='/api/state'){const s=eigen(req)||{state};if(req.method==='PUT'){const j=JSON.parse(body);s.state[j.k]=j.v}out=s.state}
  else if(p==='/api/hero'){const s=eigen(req);if(req.method==='PUT'){if(s)s.hero=JSON.parse(body);else hero=JSON.parse(body)}out={me:{id:'tester',name:'René'},hero:s?s.hero:hero}}
  else if(p==='/api/calendar'){if(req.method==='PUT'){calendarPuts.push(JSON.parse(body));out={ok:true}}else out={cal:calendar}}
  else if(p==='/api/me')out={user:{name:'tester'},claude:{enabled:false,used:0,limit:0},engine:{remote:false}};
  else if(p==='/api/insights')out={games:[],tac:{n:0,themes:{}},srv:{backend:'none'}};
  else if(p==='/api/bots')out={bots:[],engines:{}};
  else if(p==='/api/matches')out=[];
  else if(p==='/api/games')out={games:[],total:0};
  else if(p==='/api/hero/board')out={list:[]};
  else if(p==='/api/tactics/status')out={count:1,job:{running:false},themes:{fork:'Gabel',pin:'Fesselung'},levels:['leicht','mittel','stark','profi'],me:{rating:1000,n:0}};
  else if(p==='/api/tactics/next')out={id:'fixture',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',moves:'e2e4 e7e5',rating:1000,themes:u.searchParams.get('theme')||'fork',themes_de:['Gabel']};
  res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(out));return;
 }
 if(u.pathname==='/__waechter'){if(req.method==='POST'){try{W.melden(JSON.parse(body))}catch(e){console.error('Wächter: '+e)}res.writeHead(204);res.end();return}res.writeHead(200,{'Content-Type':'application/javascript'});res.end(W.SEITE);return}
 if(u.pathname==='/frame'){let html=fs.readFileSync(path.join(root,'templates/frame.html'),'utf8').replaceAll('__NCCFG__',JSON.stringify({rt:'test',name:'René',lang:'de',img:'/img/hero/',audio:'/audio/de/',voiceLang:u.searchParams.get('stimme')||'de',...(u.searchParams.get('konto')?{uid:u.searchParams.get('konto')}:{}),voices:stimmen(),sf:'/js/stockfish-19-lite-single.js',...(u.searchParams.get('packs')?{packs:packs(),pack:'/pack/',settings:'/settings/user/schachtrainer',manage:'/settings/admin/schachtrainer'}:{}),ui:{planMinutes:u.searchParams.get('zeit')||'10',...JSON.parse(u.searchParams.get('ui')||'{}')}})).replaceAll('__NONCE__','test').replaceAll('__STLEARNING__','/js/learning.js').replaceAll('__STJS__','/js/st-app.js').replaceAll('__STCSS__','/css/st-frame.css');html+='<script defer src="/__waechter"></script>'
  // Die Tests greifen sofort auf das ganze Programm zu. Der zweite Teil steht deshalb fest in der Seite, nur nachladen-browser.cjs lädt ihn wie im Betrieb (?mehr=spaet).
  if(u.searchParams.get('mehr')!=='spaet')html=html.replace(/ data-mehr="\w+"><\/script>/,'></script><script src="/js/st-mehr.js"></script>');
  res.writeHead(200,{'Content-Type':'text/html',...(/testseite=/.test(req.headers.cookie||'')?{}:{'Set-Cookie':'testseite='+Math.random().toString(36).slice(2)+'; Path=/'})});res.end(html);return}
 if(u.pathname.startsWith('/pack/')){const pic=PACK_PICS[u.pathname.slice(6)];res.writeHead(pic?200:404,{'Content-Type':'image/jpeg'});res.end(pic?fs.readFileSync(path.join(root,pic)):'');return}
 const f=path.join(root,decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':f.endsWith('.wasm')?'application/wasm':f.endsWith('.js')?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.jpg')?'image/jpeg':'application/octet-stream'});fs.createReadStream(f).pipe(res);
});
// Passt der goldene Knopf am Brett nur als Kreis neben die anderen, klappt ihn der erste Tipp auf, der zweite geht los (krPlatz)
const los=async l=>{if(await l.evaluate(b=>{const r=b.closest('#spKreise,#zkreise');return!!r?.classList.contains('krEng')&&!r.classList.contains('krVoll')}))await l.click();await l.click()}
// Unter dem Brett stehen höchstens drei Knöpfe, der Rest ist eine Zeile im Menü „Mehr“ (71h-mehr.js). Drückt den Knopf dort, wo man ihn findet.
// Verteilt sich die Reihe gerade neu, schließt das Menü oder der Knopf steht wieder offen da: dann noch einmal hinsehen.
const tippe=async l=>{const p=l.page()
 for(let i=0;;i++){
  if(!await l.evaluate(b=>b.classList.contains('krIm')))return l.click()
  const m=p.locator('#'+await l.evaluate(b=>b.closest('#spKreise,#zkreise').id)+' [data-krmehr]');if(await m.getAttribute('aria-expanded')!=='true')await m.click()
  const km=await l.evaluate(b=>KM.row?kmListe(KM.row).indexOf(b):-1)
  if(km>=0)return p.locator(`#krMenue [data-km="${km}"]`).click()
  if(i===5)throw Error('Der Knopf fehlt im Menü „Mehr“: '+await l.evaluate(b=>{const r=b.closest('#spKreise,#zkreise');return JSON.stringify({offen:!!KM.row,knopf:b.id+' '+b.className,sichtbar:getComputedStyle(b).display,in:b.parentElement.id+' '+b.parentElement.className,view,mode,menue:$('krMenue').className,liste:kmListe(r).map(x=>x.id||x.ariaLabel),mehr:kmKnopf(r).className+' '+kmKnopf(r).ariaExpanded})}))
  await p.waitForTimeout(100)
 }}
/* „Alle Übungen“: am Handy hinter der Zeile, am Rechner (ab 851 px) stehen sie ohne Zeile offen da. */
const alleUebungen=async p=>{const b=p.locator('#trAll');await b.waitFor({state:'attached'});if(p.viewportSize().width<=850)await b.click();else if(await b.isVisible())throw Error('Am Rechner gibt es die Zeile nicht');await p.locator('#trainingFree').waitFor()}
module.exports={los,tippe,alleUebungen,server,requests,calendarPuts,seed(data){seiten.clear();hero=data.hero;state=data.state;calendar=data.calendar??null;calendarPuts.length=0}};
