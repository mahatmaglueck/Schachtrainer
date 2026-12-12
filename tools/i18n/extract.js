const acorn=require('acorn'),walk=require('acorn-walk'),fs=require('fs');
const root=process.argv[2];
const html=fs.readFileSync(root+'/src/trainer.html','utf8');
const lines=html.split('\n');
const s0=lines.findIndex(l=>l==='<script>'&&true);
// main script: from line 831 (index 830) to the closing </script> before body end
const start=lines.indexOf('<script>',829);
const end=lines.lastIndexOf('</script></body></html>');
let js=lines.slice(start+1,end).join('\n');
js=js.replace(/__L10N__|__DATA__|__NCCFG__/g,'null');
const APP=fs.readdirSync(root+'/src/app').filter(f=>f.endsWith('.js')).sort();js=js.replace('/*__APP__*/',()=>APP.filter(f=>!/held/.test(f)).map(f=>fs.readFileSync(root+'/src/app/'+f,'utf8')).join('')).replace(/__L10N__|__DATA__|__NCCFG__/g,'null');
const hero=APP.filter(f=>/held/.test(f)).map(f=>fs.readFileSync(root+'/src/app/'+f,'utf8')).join('');
const GER=/[äöüßÄÖÜ„“]|\b(der|die|das|und|nicht|ist|du|dich|dir|dein|deine|deinen|ein|eine|einen|mit|auf|für|noch|zu|von|im|den|dem|wird|kein|keine|Zug|Züge|Partie|Partien|Gegner|Weiß|Schwarz|Brett|Figur|Figuren|Eröffnung|Aufgabe|Aufgaben|Zurück|Weiter|Fertig|Nochmal|Lösung|Tipp|Hinweis|Spielen|Neu|Alle|Bauer|Bauern|Dame|König|Turm|Läufer|Springer|Matt|Remis|Sieg|gewonnen|verloren|Sekunden|Stufe|Speichern|Abbrechen|Löschen|Schließen|Einstellungen|Erklärung|Variante|Varianten|Taktik|Endspiel|Endspiele|Spiel|Ziehe|Zieh|Üben|Lernen|Gegen|aus|an|bei|nach|wie|was|wer|oder|aber|jetzt|hier|schon|mehr|nur|sich|sind|hat|kann|Uhr|Stellung|Hilfe|Start|Ende)\b/;
const out=new Map();
function add(s,src){s=s.replace(/\s+/g,' ');
  // split by tags
  for(let f of s.split(/<[^>]*>/)){const t=f.trim(); if(!t||!GER.test(t))continue; if(/^[\w$.\-#:\/]+$/.test(t)&&!/[äöüß]/.test(t)&&!GER.test(t))continue; if(!out.has(t))out.set(t,src)}}
function scan(code,name,skipLoc){
  const ast=acorn.parse(code,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true,locations:true});
  const skip=new Set();
  walk.fullAncestor(ast,(node,anc)=>{
    if(node.type==='Property'){const k=node.key.name||node.key.value;
      if(k==='en')skip.add(node.value);
      if(/_en$/.test(k||''))skip.add(node.value);
      {const p=anc[anc.length-2];if(p&&p.properties&&p.properties.some(q=>(q.key&&(q.key.name||q.key.value))===k+'_en'))skip.add(node.value)}
      if(k==='de'){const p=anc[anc.length-2];if(p&&p.properties&&p.properties.some(q=>(q.key&&(q.key.name||q.key.value))==='en'))skip.add(node.value)}}
    if(node.type==='CallExpression'&&node.callee.name==='L2')skip.add(node);
    if(node.type==='ConditionalExpression'&&/LANG|LDE|HJ_DE|L2/.test(code.slice(node.test.start,node.test.end)))skip.add(node);
    if(node.type==='Property'&&/_EN$/.test(node.key.name||''))skip.add(node);
    if(node.type==='VariableDeclarator'&&/_EN$|^HJT_$|^COF_TX_EN$/.test(node.id.name||''))skip.add(node);
  });
  walk.fullAncestor(ast,(node,anc)=>{
    if(anc.some(a=>skip.has(a)))return;
    const ln=name+':'+node.loc.start.line;
    if(node.type==='Literal'&&typeof node.value==='string')add(node.value,ln);
    if(node.type==='TemplateLiteral'){let s='';node.quasis.forEach((q,i)=>{s+=q.value.cooked;if(i<node.expressions.length)s+='{'+i+'}'});add(s,ln)}
  });
}
scan(js,'trainer');scan(hero,'hero');for(const f of ['server_list.js','nc_shim.js','server_shim.js','nc_head.js']){try{scan(fs.readFileSync(root+'/src/'+f,'utf8'),f)}catch(e){console.error(f,e.message)}}
// static html outside scripts
const pre=lines.slice(0,start).join('\n').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script[\s\S]*?<\/script>/g,'');
for(const m of pre.matchAll(/>([^<]+)</g))add(m[1],'html');
for(const m of pre.matchAll(/(?:title|placeholder|aria-label)="([^"]+)"/g))add(m[1],'html');
// openings
const D=JSON.parse(fs.readFileSync(root+'/src/openings.json','utf8'));
const OK=new Set(['name','desc','strat','w','b','intro','m','merk','vs','nm','label']);
(function w(x,k){if(typeof x==='string'){if(OK.has(k))add(x,'open')}else if(Array.isArray(x))x.forEach(i=>w(i,k));else if(x&&typeof x==='object')for(const kk in x){if(['san','uci','fen','ann'].includes(kk))continue;w(x[kk],kk)}})(D,'');
const arr=[...out].map(([k,v])=>({k,v}));
fs.writeFileSync('/tmp/i18n/strings.json',JSON.stringify(arr,null,0));
console.log(arr.length, arr.reduce((a,b)=>a+b.k.length,0));
