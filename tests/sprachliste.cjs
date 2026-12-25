/* Sprechlisten der anderen Sprachen: node tests/sprachliste.cjs en fr … (ohne Angabe alle)   schreibt stimmen/<Sprache>/reise/texte.txt und …/brett/texte.txt
   Texte und Übersetzungen kommen aus der laufenden App. Wer in der Reise spricht, sagt die deutsche Sprechliste: Dieselben Anführungszeichen,
   dieselben Rollen. Für Sätze mit Zügen, Zahlen und Namen steht in gesprochen.csv, was die Stimme sagt. */
const fs=require('node:fs'),path=require('node:path'),B=require('./brettsaetze.cjs'),R=path.join(__dirname,'../tools/stimmen'),ZIEL=path.join(__dirname,'../stimmen')
const SPRACHEN=['en','es','fr','pt','zh','ru','nl','it','pl','ja']
function csv(p){let rows=[[]],f='',q=false;const s=fs.readFileSync(p,'utf8');for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c!=='"')f+=c;else if(s[i+1]==='"'){f+=c;i++}else q=false}else if(c==='"')q=true;else if(c===','){rows.at(-1).push(f);f=''}else if(c==='\n'){rows.at(-1).push(f);f='';rows.push([])}else f+=c}return rows.filter(r=>r.length>1)}
const TAFEL=csv(path.join(R,'gesprochen.csv')),wort=(l,k)=>TAFEL.find(r=>r[0]===k)?.[TAFEL[0].indexOf(l)]
// Felder: „C6“ als Buchstabe und Zahlwort. Russisch und Japanisch schreiben auch den Buchstaben aus, das englische A wäre sonst der Artikel.
const BUCHSTABE={ru:'а бэ цэ дэ е эф же аш'.split(' '),ja:'エー ビー シー ディー イー エフ ジー エイチ'.split(' '),en:'Ay B C D E F G H'.split(' ')}
function sprecher(l){
 const W=k=>{const w=wort(l,k);if(!w)throw Error(l+': fehlt in gesprochen.csv: '+k);return w},Z=W('~Ziffern').split(' '),eng=l==='zh'||l==='ja'
 const feld=f=>{const i='abcdefgh'.indexOf(f[0].toLowerCase());return(BUCHSTABE[l]?.[i]||f[0].toUpperCase())+(eng?'':' ')+Z[f[1]-1]},NAME={K:'König',Q:'Dame',R:'Turm',B:'Läufer',N:'Springer'}
 return{feld,
  teil:t=>/^[A-H][1-8]$/.test(t)?feld(t)+(eng?'。':'.'):W('~'+t)+(/^(Schach|Matt|Kurze|Lange|wird)/.test(t)?eng?'。':'.':eng?'、':','),
  // „23. Nxg7+“ → „Knight takes G seven“, „d1–h5“ → „D one to H five“. PL sind die Figurenbuchstaben dieser Sprache.
  text:(t,PL)=>{
   const L='(?:'+Object.values(PL).sort((a,b)=>b.length-a.length).join('|')+')',art=Object.fromEntries(Object.entries(PL).map(([k,v])=>[v,NAME[k]]))
   return t.replace(/<[^>]+>/g,'').replace(new RegExp(`(?<!\\w)(?:\\d+ ?(?:\\.{3}|[.…]) ?|…|\\.{3})?(?:O-O(-O)?|(${L})?[a-h]?[1-8]?(x)?([a-h][1-8])(?:=${L})?)[+#]?(?!\\w)`,'g'),(m,lang,p,x,f)=>
     /O-O/.test(m)?W(lang?'~Lange Rochade':'~Kurze Rochade'):x?W('~'+(p?art[p]:'Bauer')+' schlägt')+(eng?'':' ')+feld(f):(p?W('~'+art[p])+(eng?'':' '):'')+'\u0001'+f+'\u0002')
    .replace(/(?:\u0001..\u0002–){2,}\u0001..\u0002/g,m=>m.replaceAll('–',eng?'、':', ')).replace(/\u0001([a-h])([1-8])\u0002–\u0001([a-h])([1-8])\u0002/g,(_,a,b,c,d)=>feld(a+b)+(a===c?eng?'、':', ':eng?W('~bis'):' '+W('~bis')+' ')+feld(c+d)).replace(/\u0001(..)\u0002/g,(_,f)=>feld(f)).replace(/ {2,}/g,' ')
  }}
}
// Läuft im Browser: alle Absätze der Reise, dazu Lob, Kritik und Schlusswort der Trainer
// du: Sätze, in denen der Name des Spielers nicht nur Anrede ist. Dort sagt die Stimme „du“.
function reise(du){
 const o={},put=(k,t)=>{if(t!=null&&t!=='')o[k]=String(t)}
 for(const s of HSTEPS){HL(s,'story').forEach((t,i)=>put(s.k+'-'+(i+1),t));for(const e in VL_END)if(s[e])put(s.k+'-'+VL_END[e],HL(s,e));put(s.k+'-say',HL(s.task,'say'))}
 const S=hjProScenes();for(const k in VL_PRO)for(let i=0;i<VL_PRO[k];i++)put(k+'-'+(i+1),S[k.slice(3)-1].p[i])
 for(const k in MG){const m=MG[k];if(m.line&&(!m.na||m.na.solo))put(k+'-1',mgT(m.line));m.story.forEach((t,i)=>o[vlMini(k,i+2)]=mgT(t));put(k+'-say',mgT(m.task))}
 for(const c of COACHES)for(const x of ['pr','cr','end'])c[x].forEach((t,i)=>put(c.id+'-'+x+(i+1),trS(t)||t))
 for(const k in du){const [a,z]=du[k].split('|'),L=o[k].trim().split(/(?<=[.!?。！？])/),neu=(i,t)=>L[i]=/^\s*/.exec(L[i])[0]+t;L.forEach((x,i)=>x.includes('{n}')&&neu(i,a));if(z)neu(L.length-1,z);o[k]=L.join('')}
 for(const k in o)o[k]=vlOhne(o[k],'{n}')
 return{o,PL}
}
/* Wer sagt was auf Deutsch: die fest eingebauten Geschichten (Abschrift aus src/build.py) und die festen Trainersätze */
const sprechtexte=()=>['reise/texte.txt','brett/trainer.txt'].map(f=>fs.readFileSync(path.join(ZIEL,'de',f),'utf8').split('\n# Ab hier: ')[0]).join('\n')
/* Eine Sprechliste auf die beiden Ordner verteilen, so wie teil() in tools/stimmen/liste.py */
function teile(t){
 const [kopf,...abs]=t.trimEnd().split(/\n\n(?=\[)/),brett=x=>/^\[[a-z]+-(k[0-9a-f]{8}|(pr|cr|end)\d+)\]/.test(x)
 return{reise:[kopf,...abs.filter(x=>!brett(x))].join('\n\n')+'\n',brett:[kopf,...abs.filter(brett)].join('\n\n')+'\n'}
}
/* Die gespeicherte Sprechliste einer Sprache */
const gespeichert=l=>['reise','brett'].map(d=>fs.readFileSync(path.join(ZIEL,l,d,'texte.txt'),'utf8')).join('\n')
function deutsch(){const o={};let id;for(const z of sprechtexte().split('\n')){const h=/^\[(\w+-\w+)\]$/.exec(z),t=/^([a-z]+): (?:\[([a-z ,]+)\] )?(.+)/.exec(z);if(h)o[id=h[1]]=[];else if(t)o[id].push({wer:t[1],ton:t[2]||'',t:t[3]})}return o}
const ZITAT=/„[^“”]+[“”]|“[^”]+”|«[^»]+»|「[^」]+」|『[^』]+』|"[^"]+"|‘[^‘]+?’(?!\p{L})/gu,glatt=t=>t.replace(/<[^>]+>|\[[a-z ,]+\]|[\s„“”«»]/g,'').toLowerCase()
/* Einen Absatz auf die Rollen verteilen. Findet sich die Rede nicht wieder, liest der Erzähler alles. */
function rollen(id,de,dt,t){
 const teile=dt[id],einer=new Set(teile.map(x=>x.wer)).size===1
 if(einer)return[{wer:teile[0].wer,ton:teile[0].ton,t:teile[0].wer==='erzaehler'?t:t.replace(/^[„“«「"]\s?(.+?)\s?[“”»」"]$/s,'$1')}]
 t=t.replace(/«([^»]+)»/g,(m,x)=>{const y=/^(.*?[,.!?…])\s[–—]\s(\p{Ll}[^–—]*[.,:;])\s[–—]\s(.+)$/su.exec(x);return y?`«${y[1]}» ${y[2]} «${y[3]}»`:m})
 const wer=(de.match(ZITAT)||[]).map(z=>teile.find(x=>x.wer!=='erzaehler'&&glatt(x.t).replace(/[,.]$/,'').includes(glatt(z).replace(/[,.]$/,'').slice(0,40)))),Z=[...t.matchAll(ZITAT)]
 if(Z.length!==wer.length)return null
 const out=[],put=(wer,ton,t)=>{const v=out.at(-1);if(v?.wer===wer)v.t+=t;else out.push({wer,ton,t})};let at=0
 Z.forEach((z,i)=>{if(z.index>at)put('erzaehler','',t.slice(at,z.index));if(wer[i])put(wer[i].wer,wer[i].ton,z[0].slice(1,-1).trim()+' ');else put('erzaehler','',z[0]);at=z.index+z[0].length})
 if(at<t.length)put('erzaehler','',t.slice(at))
 // Satzzeichen, die nach der Rede übrig bleiben, gehören zu ihr.
 const r=[];for(const x of out){x.t=x.t.trim();const m=/^[,，、.。:：;；!?！？\s–—-]+/.exec(x.t);if(m&&x.wer==='erzaehler'&&r.length)x.t=x.t.slice(m[0].length);if(/[\p{L}\p{N}]/u.test(x.t))r.push(x)}
 const E=teile.filter(x=>x.wer==='erzaehler'),e=r.filter(x=>x.wer==='erzaehler');if(E.length===e.length)e.forEach((x,i)=>x.ton=E[i].ton)
 return r
}
function liste(l,saetze,{o,PL},de,melde=()=>{}){
 const S=sprecher(l),dt=deutsch(),satz=k=>k[0]==='@'?k.slice(1,k.indexOf('=')):k.replace(/\.sie$/,''),sag=(t)=>S.text(t,PL)
 const out=['# Sprechliste '+l+'. Erzeugt von: node tests/sprachliste.cjs '+l,'# „zeigt“ ist der Text auf dem Bildschirm, wenn die Stimme etwas anderes sagt.']
 for(const id in o){if(!dt[id]){melde(l,id,'steht nicht in der deutschen Liste');continue}
  let r=rollen(id,de[id],dt,o[id]);if(!r){melde(l,id,o[id]);r=[{wer:'erzaehler',ton:'',t:o[id]}]}
  out.push('','['+id+']',...r.map(x=>x.wer+': '+(x.ton?'['+x.ton+'] ':'')+sag(x.t).replace(/\s+/g,' ').trim()))}
 for(const id in dt)if(!o[id]&&!id.endsWith('-ton'))melde(l,id,'fehlt')
 for(const [id,who,art,,t,k] of saetze){
  if(!B.spricht(who,art))continue
  const say=k[0]==='~'&&k!=='~zug'&&k!=='~name'?S.teil(k.slice(1)):k&&(k[0]==='@'||B.GESPROCHEN[k])?wort(l,satz(k)):sag(t),ton=B.ton(who,art)
  if(!say||say.includes('#')){melde(l,id,'ohne Sprechtext: '+k+' | '+t);continue}
  out.push('','['+id+']',...(say===t?[]:['zeigt: '+t]),who+': '+(ton?'['+ton+'] ':'')+say)
 }
 return out.join('\n')+'\n'
}
async function sammle(browser,port,sprachen){
 const eine=async l=>{const p=await browser.newPage({locale:'de-DE'});await p.addInitScript(l=>localStorage.setItem('ot-lang',l),l);await p.goto('http://127.0.0.1:'+port+'/frame');await p.waitForFunction(()=>typeof vlKey==='function'&&HJ.synced);const r={reise:await p.evaluate(reise,l==='de'?{}:Object.fromEntries(TAFEL.filter(r=>/^dorf\d-/.test(r[0])).map(r=>[r[0],wort(l,r[0])]))),brett:l==='de'?null:await p.evaluate(B.sammeln)};await p.close();return r}
 const [de,...L]=await Promise.all(['de',...sprachen].map(eine));return{de:de.reise.o,L:Object.fromEntries(sprachen.map((l,i)=>[l,L[i]]))}
}
module.exports={SPRACHEN,ZIEL,liste,sammle,sprecher,rollen,sprechtexte,gespeichert,teile}
if(require.main===module){
 const {chromium}=require('playwright-core'),{server,seed}=require('./browser-fixture.cjs'),sprachen=process.argv.slice(2).length?process.argv.slice(2):SPRACHEN
 server.listen(0,'127.0.0.1',async()=>{
  seed({state:{lm:{},endg:{}},hero:{pro:true}});const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH}),{de,L}=await sammle(b,server.address().port,sprachen)
  for(const l of sprachen){let n=0;const t=liste(l,L[l].brett,L[l].reise,de,(...x)=>{n++;console.log(x.join(' | ').slice(0,300))});for(const [d,x] of Object.entries(teile(t))){fs.mkdirSync(path.join(ZIEL,l,d),{recursive:true});fs.writeFileSync(path.join(ZIEL,l,d,'texte.txt'),x)};console.log(l,t.split('\n[').length-1,'Absätze,',n,'offene Stellen')}
  await b.close();process.exit()
 })
}
