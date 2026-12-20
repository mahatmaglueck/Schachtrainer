// Die fertig gebaute Turnierseite mit getrennten Aufrufen für Leitung und Gäste.
const {JSDOM, VirtualConsole}=require('jsdom');
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../templates/turnier.html','utf8');
const errors=[], logs=new VirtualConsole().on('jsdomError',e=>errors.push(e));
const room='a'.repeat(32),join='b'.repeat(48),ticket='c'.repeat(48);
const path='/nextcloud/index.php/apps/schachtrainer/turnier';
function create(guest,url,lang){
 const config={guest,join:path+'/gast',api:path+(guest?'/spiel':'/leitung'),rt:guest?'':'test',img:'/scene.jpg',home:'/nextcloud/'};
 const calls=[];let away=false;
 const dom=new JSDOM(html.replace('__CONFIG__',JSON.stringify(config)),{url,runScripts:'dangerously',virtualConsole:logs,beforeParse(w){
  Object.defineProperty(w.navigator,'language',{value:lang});
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.fetch=async (target,o)=>{
   assert.equal(target,config.api);
   assert.equal(o.credentials,guest?'omit':'same-origin');
   assert.equal(o.headers.requesttoken,guest?undefined:'test');
   const body=JSON.parse(o.body);calls.push(body);
   if(body.op==='away')away=body.away;
   const state={players:[{id:1,name:'<Anna>',elo:1200,away},{id:2,name:'Ben',elo:1000}],mode:'fair',boards:0,v:1,
     rounds:[[{gid:'abc',w:1,b:2,r:null,p:{}}]],expires:Date.now()+3600000,join:guest?undefined:join};
   const data=body.op==='clock'?{clock:{w:600000,b:600000,preset:'10+0',turn:'w',v:0,running:false}}:
      {state,room,pid:guest?1:null,role:guest?'player':'admin',ticket:guest?ticket:null};
   return {ok:true,json:async()=>data};
  };
 }});
 return {dom,calls};
}
const wait=()=>new Promise(r=>setImmediate(r));
(async()=>{
 for(const lang of ['de','en','fr','es','pt','ru','nl','it','pl','ja','zh']){
  const {dom,calls}=create(false,'https://cloud.example'+path,lang);
  const w=dom.window,d=w.document;
  try{
   await wait();assert.deepEqual(errors,[]);
   assert.equal(calls[0].op,'sync');
   assert.ok(d.querySelector('.code svg'));
   assert.ok(!d.querySelector('anna'));
   assert.match(d.body.textContent,/<Anna>/);
   const attendance=()=>d.querySelector('table [data-op=away][data-key="1"]');
   assert.ok(attendance());
   attendance().click();await wait();
   assert.equal(calls.at(-1).away,true);
   assert.ok(d.querySelector('tr.absent .awayNote'));
   assert.ok(d.querySelector('[data-op=draw]').disabled);
   for(const pairs of ['pairFair(calc().S)','pairSwiss(calc().S)','pairRR()']){
    assert.ok(w.eval(pairs+'.every(g=>g.w!==1&&g.b!==1)'));
   }
   attendance().click();await wait();
   assert.equal(calls.at(-1).away,false);
   assert.equal(d.querySelector('tr.absent'),null);
   d.querySelector('[data-op=code][data-key=join]').click();
   const target=d.querySelector('#modal input').value;
   assert.equal(target,'https://cloud.example'+path+'/gast#room='+room+'&join='+join);
   assert.equal(w.eval('Object.values(words).every(v=>!!v[lang])'),true);
   assert.equal(w.eval('pairFair(calc().S).length'),1);
   assert.equal(w.eval('pairSwiss(calc().S).length'),1);
   assert.equal(w.eval('pairRR().length'),1);
   if(lang==='de'){
    const g=create(true,target,'de'),gd=g.dom.window.document;
    try{
     assert.equal(g.calls.length,0);
     gd.querySelector('input[name=name]').value='Anna';
     gd.querySelector('#signup').requestSubmit();await wait();
     assert.equal(g.calls[0].token,join);
     assert.equal(gd.querySelector('[data-op=draw]'),null);
     assert.equal(gd.querySelector('[data-op=away]'),null);
     gd.querySelector('[data-op=clock]').click();await wait();
     assert.equal(g.calls[1].token,ticket);
     assert.equal(gd.querySelector('#tw').textContent,'10:00');
     assert.equal(gd.querySelector('#tb').textContent,'10:00');
    }finally{g.dom.window.close()}
   }
  }finally{w.close()}
 }
 const local=create(false,'http://localhost:8100'+path,'de');
 await wait();assert.equal(local.dom.window.document.querySelector('.code svg'),null);local.dom.window.close();
 assert.deepEqual(errors,[]);

 // 1.83.0: Funktionen aus dem eigenständigen Schachturnier
 function make({guest=false,role='admin',pid=null,state,lang='de',hash='',setup=()=>{}}){
  const config={guest,join:path+'/gast',api:path+(guest?'/spiel':'/leitung'),rt:guest?'':'test',img:'/scene.jpg',home:'/nextcloud/',
   ...(guest?{}:{archive:path+'/ablage',files:'/nextcloud/index.php/apps/files/'})};
  const calls=[],saved=[];
  const dom=new JSDOM(html.replace('__CONFIG__',JSON.stringify(config)),{url:'https://cloud.example'+path+(guest?'/gast':'')+hash,runScripts:'dangerously',virtualConsole:logs,beforeParse(w){
   Object.defineProperty(w.navigator,'language',{value:lang});
   w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
   w.HTMLDialogElement.prototype.close=function(){this.open=false};
   setup(w);w.confirm=q=>{(w.asked=w.asked||[]).push(q);return w.answer??true};w.print=()=>{w.printed=true};
   // Zeichenfläche für die Urkunden: jsdom zeichnet nicht, das PDF entsteht trotzdem aus den Seitenbildern.
   w.HTMLCanvasElement.prototype.getContext=function(){const c=this;c.texts=[];return new Proxy({},{get:(o,k)=>k==='measureText'?(x=>({width:x.length*10})):k==='fillText'?(x=>c.texts.push(x)):(o[k]??(()=>{})),set:(o,k,v)=>(o[k]=v,true)})};
   w.HTMLCanvasElement.prototype.toBlob=function(cb){(w.canvases=w.canvases||[]).push(this.texts);cb(new w.Blob([new Uint8Array([0xff,0xd8,1,2,3,0xff,0xd9])],{type:'image/jpeg'}))};
   w.fetch=async (target,o)=>{
    if(target.startsWith(path+'/ablage')){
     const file=decodeURIComponent(target.split('file=')[1]);
     const text=typeof o.body==='string'?o.body:Buffer.from(await new Promise(ok=>{const r=new w.FileReader();r.onload=()=>ok(r.result);r.readAsArrayBuffer(o.body)})).toString('latin1');
     saved.push({file,text,headers:o.headers});
     if(w.failArchive)return {ok:false,json:async()=>({error:'invalid'})};
     return {ok:true,json:async()=>({path:'Schachtrainer/Turniere/2026-12-20_09_20_Familienabend_Dokumente'})};
    }
    const body=JSON.parse(o.body);calls.push(body);
    if(role==='player'&&body.op==='relogin'&&w.badLogin)return {ok:false,json:async()=>({error:'expired'}),status:403};
    return {ok:true,json:async()=>({state:JSON.parse(JSON.stringify(state)),room,pid,role,ticket:body.op==='relogin'?ticket:null,...(body.op==='login'?{code:'d'.repeat(48)}:{})})}};
  }});
  return {dom,calls,saved,w:dom.window,d:dom.window.document};
 }
 const P=(id,name,elo)=>({id,name,elo});
 const base={players:[P(1,'Anna',1250),P(2,'Ben',1000),P(3,'Cleo',null),P(4,'Dana',1600),P(5,'Emil',900)],mode:'fair',boards:2,total:5,start:1200,k:32,v:3,
  scoring:'bonus',title:'Familienabend',finished:false,tally:[],voters:0,expires:Date.now()+3600000,
  rounds:[[{gid:'a',w:2,b:1,r:'1',p:{}},{gid:'b',w:4,b:3,r:'h',p:{}},{gid:'c',w:5,b:null,r:'watch',p:{}}],
          [{gid:'d',w:1,b:4,r:null,p:{1:'0',4:'0'}},{gid:'e',w:3,b:5,r:null,p:{3:'1',5:'1'}},{gid:'f',w:2,b:null,r:'watch',p:{}}]]};
 {
  // Leitung: Mut-Bonus, Rangliste, Gewinnchance, Zuschauer, Sammelbestätigung, Einstellungen, Spielerliste
  const {w,d,calls}=make({state:base});
  try{
   await wait();assert.deepEqual(errors,[]);
   const S=w.eval('calc().S');
   assert.equal(S[2].tp,4,'Ben (1000) schlägt Anna (1250): 2 + 2 Mut-Bonus');
   assert.equal(S[1].tp,0);assert.equal(S[3].tp,1+1.5,'Cleo (Standard 1200) remis gegen Dana (1600): 1 + 1½');
   assert.equal(Math.round(S[3].elo*1000)/1000,Math.round((1200+32*(.5-1/(1+10**(400/400))))*1000)/1000,'Standard-Elo und K aus den Einstellungen');
   assert.equal(w.eval("T.scoring='classic';calc().S[2].tp"),1);w.eval("T.scoring='bonus'");
   assert.equal(w.eval("T.k=10;Math.round(calc().S[2].delta)"),Math.round(10*(1-1/(1+10**(250/400)))));w.eval('T.k=32');
   assert.deepEqual(JSON.parse(w.eval('JSON.stringify(calc().list.map(p=>p.name).slice(0,2))')),['Ben','Cleo'],'Rangliste nach Wertungspunkten');
   assert.equal(d.querySelector('header h1').textContent,'Familienabend');
   const heads=[...d.querySelectorAll('.grid table th')].map(x=>x.textContent);
   assert.deepEqual(heads,['#','Spieler','Elo','±','Punkte','1 / ½ / 0','Partien']);
   assert.equal(d.querySelectorAll('.odds').length,2);
   assert.match(d.querySelector('.odds small').textContent,/Gewinnchance Weiß \d+ % · (spannend|offen|klarer Favorit)/);
   assert.equal(d.querySelector('.chance').getAttribute('style'),'--ui-width:'+w.eval("chance(T.rounds[1][0],1,calc().snaps,calc().S).pc")+'%');
   assert.equal(d.querySelector('.watchers').textContent,'Schauen diese Runde zu: Ben');
   assert.equal(d.querySelector('.pend span').textContent,'Warten auf Bestätigung: 2');
   d.querySelector('[data-op=confirmAll]').click();await wait();assert.equal(calls.at(-1).op,'confirmAll');
   assert.equal(d.querySelector('[data-op=finish]'),null,'Siegerehrung erst ohne offene Partien');
   assert.equal(d.querySelectorAll('details.legend').length,2);
   const f=d.querySelector('#scoring');f.elements.scoring.value='classic';f.elements.k.value='40';f.elements.start.value='1000';f.elements.title.value='Sommerfest';
   f.requestSubmit();await wait();
   assert.deepEqual(calls.at(-1),{op:'settings',v:3,room,token:null,scoring:'classic',k:40,start:1000,title:'Sommerfest'});
   const nm=d.querySelector('.prow[data-id="3"] input[data-f=name]');assert.equal(d.querySelector('.prow[data-id="3"] input[data-f=elo]').value,'');
   nm.value='Cleopatra';nm.dispatchEvent(new w.Event('change',{bubbles:true}));await wait();
   assert.deepEqual([calls.at(-1).op,calls.at(-1).id,calls.at(-1).name],['edit',3,'Cleopatra']);
   const el=d.querySelector('.prow[data-id="3"] input[data-f=elo]');el.value='50';el.dispatchEvent(new w.Event('change',{bubbles:true}));await wait();
   assert.equal(calls.at(-1).op,'edit','ungültige Elo wird nicht gesendet');assert.equal(calls.at(-1).name,'Cleopatra');
   el.value='';el.dispatchEvent(new w.Event('change',{bubbles:true}));await wait();
   assert.deepEqual([calls.at(-1).op,calls.at(-1).elo],['edit',null]);
   assert.equal(d.querySelector('[data-op=remove][data-key="5"]'),null,'wer gespielt hat, wird nicht entfernt');
   w.eval("T.players.push({id:6,name:'Neu',elo:null});T.rounds[1].push({gid:'h',w:6,b:null,r:'watch',p:{}});render()");
   d.querySelector('[data-op=remove][data-key="6"]').click();await wait();assert.deepEqual([calls.at(-1).op,calls.at(-1).id],['remove',6],'nur zugeschaut zählt nicht');
   const sf=d.querySelector('#signup');sf.elements.name.value='Fritz';sf.elements.lvl.value='800';sf.requestSubmit();await wait();
   assert.deepEqual([calls.at(-1).op,calls.at(-1).elo],['add',800],'geschätzte Spielstärke');
   {const sf=d.querySelector('#signup');sf.elements.name.value='Gabi';sf.elements.elo.value='1500';sf.elements.lvl.value='800';sf.requestSubmit();await wait();}
   assert.equal(calls.at(-1).elo,1500,'bekannte Elo hat Vorrang');
   assert.equal(d.querySelectorAll('select[name=lvl] option').length,8);
   d.querySelector('[data-op=zen]').click();
   assert.ok(d.body.classList.contains('zenmode'));assert.match(d.querySelector('.zen .lead').textContent,/Die meisten Siege: Ben – 1/);
   assert.equal(d.querySelector('.zen h1').textContent,'Runde 2');assert.equal(d.querySelector('.zs table th:last-child').textContent,'Punkte');
   d.querySelector('[data-op=zen]').click();assert.ok(!d.body.classList.contains('zenmode'));
  }finally{w.close()}
 }
 {
  // Schweizer System: Buchholz sichtbar, klassische Punkte
  const st=JSON.parse(JSON.stringify(base));st.mode='swiss';st.rounds[1].forEach(g=>{if(g.b){g.r='1';g.p={}}});st.rounds.forEach(r=>r.forEach(g=>{if(g.r==='watch')g.r='bye'}));
  const {w,d}=make({state:st});
  try{
   await wait();
   assert.deepEqual([...d.querySelectorAll('.grid table th')].map(x=>x.textContent),['#','Spieler','Punkte','Bhz','Elo','±','1 / ½ / 0']);
   assert.match(d.querySelector('.rankhint').textContent,/Punkte · Buchholz · Elo/);
   assert.ok(d.querySelector('[data-op=finish]'),'Siegerehrung, sobald alles eingetragen ist');
   assert.equal(d.querySelectorAll('.odds').length,0,'keine Chance bei fertigen Partien');
  }finally{w.close()}
 }
 {
  // Siegerehrung: Podest, Partie des Abends, Urkunden
  const st=JSON.parse(JSON.stringify(base));st.rounds[1].forEach(g=>{if(g.b){g.r='1';g.p={}}});st.finished=true;st.tally={'0-0':2,'1-1':1};st.voters=3;
  const {w,d,calls}=make({state:st});
  try{
   await wait();
   assert.equal(d.querySelector('[data-op=draw]'),null);assert.equal(d.querySelector('[data-op=undo]'),null);
   assert.equal(d.querySelectorAll('.podium div').length,3);assert.equal(d.querySelector('.podium .p1 span').textContent,w.eval('calc().list[0].name'));
   assert.match(d.querySelector('.potn li span').textContent,/Runde 1: Ben – Anna/);assert.equal(d.querySelector('.potn small').textContent,'Stimmen: 3');
   d.querySelector('[data-op=certs]').click();
   assert.equal(d.querySelectorAll('#certs .cert').length,5);assert.ok(!d.querySelector('#certs').hidden);
   assert.match(d.querySelector('#certs').textContent,/Familienabend/);
   const ben=[...d.querySelectorAll('.cert')].find(c=>c.querySelector('.nm').textContent==='Ben');
   assert.match(ben.textContent,/Schönster Sieg: gegen Anna/);assert.match(ben.textContent,/Elo 1000 → 10\d\d \(\+\d+\)/);assert.match(ben.textContent,/Partie des Abends: gegen Anna/);
   d.querySelector('[data-op=print]').click();assert.ok(w.printed);
   d.querySelector('[data-op=certsClose]').click();assert.ok(d.querySelector('#certs').hidden);
   d.querySelector('[data-op=finish]').click();await wait();assert.deepEqual([calls.at(-1).op,calls.at(-1).on],['finish',false]);
  }finally{w.close()}
 }
 {
  // Spieleransicht: Tabs, eigene Partie mit Farbe, Rangliste, Verlauf, Abstimmung
  const {w,d,calls}=make({guest:true,role:'player',pid:1,state:base,hash:'#room='+room});
  try{
   w.localStorage.setItem('schachtrainer.tour.'+room,ticket);
   await w.eval("act('sync')");await wait();
   assert.deepEqual([...d.querySelectorAll('[role=tab]')].map(x=>x.textContent),['Mein Spiel','Rangliste','Meine Partien']);
   assert.match(d.querySelector('.vsline').textContent,/Du spielst Weiß · gegen Dana · Brett 1/);
   assert.match(d.querySelector('header').textContent,/Platz \d von 5/);
   d.querySelector('[data-key=stand]').click();assert.ok(d.querySelector('.tabbody tr.me'));assert.equal(d.querySelector('[data-key=stand]').getAttribute('aria-selected'),'true');
   d.querySelector('[data-key=games]').click();assert.match(d.querySelector('.mine').textContent,/Ben/);assert.equal(w.sessionStorage.getItem('schachtrainer.tour.'+room+'.tab'),'games');
   d.querySelector('[data-key=game]').click();
  }finally{w.close()}
  const st=JSON.parse(JSON.stringify(base));st.rounds[1].forEach(g=>{if(g.b){g.r='1';g.p={}}});st.finished=true;st.myVote='0-1';
  const v=make({guest:true,role:'player',pid:1,state:st,hash:'#room='+room});
  try{
   v.w.localStorage.setItem('schachtrainer.tour.'+room,ticket);await v.w.eval("act('sync')");await wait();
   const btns=[...v.d.querySelectorAll('[data-op=vote]')];
   assert.equal(btns.length,4);assert.ok(btns[0].disabled,'eigene Partie');assert.equal(btns[1].getAttribute('aria-pressed'),'true');
   assert.match(v.d.body.textContent,/Danke für deine Stimme!/);assert.match(v.d.querySelector('.myplace').textContent,/Du bist \d\. geworden/);
   btns[0].click();await wait();assert.notEqual(v.calls.at(-1).op,'vote');
   btns[1].click();await wait();assert.deepEqual([v.calls.at(-1).op,v.calls.at(-1).key],['vote',null],'Stimme zurücknehmen');
   assert.ok(v.d.querySelectorAll('[data-op=vote]')[2].disabled);v.d.querySelectorAll('[data-op=vote]')[3].click();await wait();assert.deepEqual([v.calls.at(-1).op,v.calls.at(-1).key],['vote','1-1']);
  }finally{v.w.close()}
 }
 {
  // Fernseher: Zen-Ansicht mit Gong
  const {w,d}=make({guest:true,role:'tv',state:base,hash:'#room='+room+'&tv='+ticket});
  try{
   await wait();
   assert.ok(d.body.classList.contains('zenmode'));assert.equal(d.querySelectorAll('.zg').length,2);
   assert.equal(d.querySelector('[data-op=zen]'),null);assert.equal(d.querySelector('[data-op=result]'),null);
   d.querySelector('[data-op=gong]').click();assert.equal(d.querySelector('[data-op=gong]').getAttribute('aria-pressed'),'true');
   w.eval("T.rounds.push([{gid:'g',w:1,b:2,r:null,p:{}}]);render()");
   assert.equal(d.querySelector('.zen h1').textContent,'Runde 3');assert.ok(d.querySelector('.zg.fresh'),'neue Runde wird eingeblendet');
  }finally{w.close()}
 }

 {
  // Persönlicher QR-Login und Rauswerfen
  const st=JSON.parse(JSON.stringify(base));st.online=[1,4];
  const {w,d,calls}=make({state:st});
  try{
   await wait();
   assert.ok(d.querySelector('.prow[data-id="1"] .online'));assert.equal(d.querySelector('.prow[data-id="2"] .online'),null);
   assert.ok(d.querySelector('[data-op=kick][data-key="1"]'));assert.equal(d.querySelector('[data-op=kick][data-key="2"]'),null,'Rauswerfen nur für Angemeldete');
   d.querySelector('[data-op=login][data-key="3"]').click();await wait();
   assert.deepEqual([calls.at(-1).op,calls.at(-1).id],['login',3]);
   assert.ok(d.querySelector('#modal').open);assert.equal(d.querySelector('#modal h2').textContent,'Persönlicher QR für Cleo');
   assert.equal(d.querySelector('#modal input').value,'https://cloud.example'+path+'/gast#room='+room+'&login='+'d'.repeat(48));
   assert.ok(d.querySelector('#modal .big svg'));assert.match(d.querySelector('#modal small').textContent,/Gilt einmal und 24 Stunden/);
   w.eval("act('sync')");await wait();assert.ok(d.querySelector('#modal').open,'Code bleibt beim Abgleich sichtbar');
   assert.ok(!JSON.stringify(w.eval('T')).includes('d'.repeat(48)),'Code nicht im Turnierstand');
   w.answer=false;d.querySelector('[data-op=kick][data-key="1"]').click();await wait();assert.notEqual(calls.at(-1).op,'kick');
   assert.equal(w.asked.at(-1),'Anna abmelden? Zurück nur mit dem persönlichen QR.');
   w.answer=true;d.querySelector('[data-op=kick][data-key="1"]').click();await wait();assert.deepEqual([calls.at(-1).op,calls.at(-1).id],['kick',1]);
   assert.ok(d.querySelector('table [data-op=away][data-key="1"]'),'Abwesend melden bleibt getrennt vom Rauswerfen');
  }finally{w.close()}
  // Gast kommt mit dem persönlichen QR zurück, auch wenn auf dem Gerät noch eine alte Karte liegt
  const g=make({guest:true,role:'player',pid:3,state:base,hash:'#room='+room+'&login='+'d'.repeat(48)});
  try{
   await wait();await wait();
   assert.equal(g.calls[0].op,'relogin');assert.equal(g.calls[0].token,'d'.repeat(48));
   assert.equal(g.w.localStorage.getItem('schachtrainer.tour.'+room),ticket);assert.equal(g.w.location.hash,'#room='+room,'Code verschwindet aus der Adresse');
   assert.match(g.d.querySelector('header h1').textContent,/Cleo/);
   g.w.answer=false;g.d.querySelector('[data-op=leave]').click();
   assert.equal(g.w.asked.at(-1),'Abmelden? Zurück kommst du nur mit deinem persönlichen QR der Turnierleitung.');
   assert.equal(g.w.localStorage.getItem('schachtrainer.tour.'+room),ticket,'Abbrechen behält die Anmeldung');
  }finally{g.w.close()}
  const bad=make({guest:true,role:'player',pid:3,state:base,hash:'#room='+room+'&login='+'e'.repeat(48),setup:w=>{w.badLogin=true}});
  try{
   await wait();await wait();
   assert.equal(bad.d.querySelector('#status').textContent,'Dieser QR wurde schon benutzt oder ist abgelaufen. Bitte die Turnierleitung um einen neuen.');
   assert.equal(bad.w.location.hash,'#room='+room);
  }finally{bad.w.close()}
 }
 {
  // Ablage in Nextcloud: Zusammenfassung, Rangliste, Urkunden-PDF
  const st=JSON.parse(JSON.stringify(base));st.rounds[1].forEach(g=>{if(g.b){g.r='1';g.p={}}});st.started=Date.UTC(2026,11,20,8,20);st.tally={'0-0':2};st.voters=2;
  const {w,d,calls,saved}=make({state:st});
  try{
   await wait();
   d.querySelector('[data-op=save]').click();await new Promise(r=>setTimeout(r,150));
   assert.deepEqual(saved.map(x=>x.file),['Zusammenfassung.md','Rangliste.csv','Urkunden.pdf']);
   assert.ok(saved.every(x=>x.headers.requesttoken==='test'&&x.headers['X-Tournament']==='1'));
   const sum=saved[0].text;
   assert.match(sum,/^# Familienabend\n/);assert.match(sum,/Turnierzusammenfassung · 20\. Dezember 2026 um 09:20/);
   assert.match(sum,/\| 1 \| Anna \| 5 \| 1 \/ 0 \/ 1 \| 1253 \| \+3 \|/);assert.match(sum,/## Partie des Abends\n\nRunde 1: Ben – Anna 1 – 0 · Stimmen: 2/);
   assert.match(sum,/## Runde 2\n\n- Brett 1: Anna – Dana 1 – 0/);assert.match(sum,/- Emil · Wartesaal/);
   assert.match(saved[1].text,/^Familienabend\n#;Spieler;Punkte;/);
   const pdf=saved[2].text;
   assert.ok(pdf.startsWith('%PDF-1.4'));assert.match(pdf,/\/Count 5 >>/);assert.equal((pdf.match(/\/Subtype \/Image/g)||[]).length,5);
   const xref=+pdf.match(/startxref\n(\d+)/)[1];assert.ok(pdf.slice(xref).startsWith('xref\n0 18\n'));
   pdf.slice(xref).split('\n').slice(3,20).forEach((line,i)=>assert.ok(pdf.slice(+line.slice(0,10)).startsWith(`${i+1} 0 obj`),'Versatz Objekt '+(i+1)));
   assert.ok(w.canvases[0].includes('Urkunde')&&w.canvases[0].includes('Familienabend'));
   assert.ok(w.canvases.find(c=>c.includes('Ben')).includes('★ Partie des Abends: gegen Anna ★'));
   assert.equal(d.querySelector('#status').textContent,'Gesichert in Nextcloud: Schachtrainer/Turniere/2026-12-20_09_20_Familienabend_Dokumente · Ordner öffnen');
   assert.equal(d.querySelector('#status a').getAttribute('href'),'/nextcloud/index.php/apps/files/?dir='+encodeURIComponent('/Schachtrainer/Turniere/2026-12-20_09_20_Familienabend_Dokumente'));
   // Löschen sichert vorher; scheitert das Sichern, fragt die Leitung nach
   saved.length=0;w.failArchive=true;w.answer=true;w.asked=[];w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){w.downloaded=this.download};
   d.querySelector('#settings [data-op=end]').click();await new Promise(r=>setTimeout(r,150));
   assert.equal(saved[0].file,'Zusammenfassung.md');assert.deepEqual(w.asked,['Turnierdaten löschen und neu starten?','Sichern fehlgeschlagen. Turnier trotzdem löschen?']);
   assert.equal(calls.at(-1).op,'end');assert.equal(w.downloaded,'Schachturnier.txt');
   const before=calls.length;w.asked=[];w.answer=undefined;let n=0;w.confirm=q=>{w.asked.push(q);return n++===0};
   d.querySelector('#settings [data-op=end]').click();await new Promise(r=>setTimeout(r,150));
   assert.equal(calls.length,before,'ohne Sicherung kein Löschen ohne Zustimmung');
  }finally{w.close()}
  // Siegerehrung sichert automatisch
  const open=JSON.parse(JSON.stringify(st));open.finished=false;
  const f=make({state:open});
  try{
   await wait();f.calls.length=0;
   f.w.fetch=(orig=>async(target,o)=>{const r=await orig(target,o);if(!target.includes('ablage')){const d=await r.json();d.state.finished=JSON.parse(o.body).on===true;return {ok:true,json:async()=>d}}return r})(f.w.fetch);
   f.d.querySelector('[data-op=finish]').click();for(let i=0;i<12;i++)await f.w.eval('new Promise(r=>setTimeout(r,0))');
   assert.deepEqual(f.saved.map(x=>x.file),['Zusammenfassung.md','Rangliste.csv','Urkunden.pdf']);
  }finally{f.w.close()}
  // Ohne Nextcloud-Leitung (Gast) gibt es keine Ablage
  const gp=make({guest:true,role:'player',pid:1,state:st,hash:'#room='+room});
  try{gp.w.localStorage.setItem('schachtrainer.tour.'+room,ticket);await gp.w.eval("act('sync')");await wait();assert.equal(gp.d.querySelector('[data-op=save]'),null)}finally{gp.w.close()}
 }
 assert.deepEqual(errors,[]);
 console.log('OK: 11 Sprachen, QR mit Unterordner, Gastformular, Uhr, Paarungen, kein localhost-QR, Mut-Bonus, Rangliste, Gewinnchance, Sammelbestätigung, Spielerliste, Spielstärke, Zen-Modus, Siegerehrung, Urkunden, Spieleransicht, Abstimmung, Fernseher, persönlicher QR-Login, Rauswerfen, Ablage in Nextcloud mit PDF');
})().catch(err=>{console.error(err);process.exit(1)});
