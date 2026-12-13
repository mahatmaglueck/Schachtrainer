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
 console.log('OK: 11 Sprachen, QR mit Unterordner, Gastformular, Uhr, Paarungen, kein localhost-QR');
})().catch(err=>{console.error(err);process.exit(1)});
