/* Der Stimmen-Wächter: Zeigt ein Trainer oder Gegner am Brett einen Satz ohne Aufnahme, fällt das auf.
   Die App schweigt in so einem Fall einfach. Deshalb hört hier jede Seite mit, die ein Browser-Test öffnet
   (browser-fixture.cjs hängt SEITE an). Am Ende nennt design-browser.cjs mit warnen() jede stumme Stelle, die nicht mit Grund
   in tools/stimmen/stumm.txt steht. Es bleibt bei der Warnung: Die Prüfung wird davon nie rot. */
const fs=require('node:fs'),path=require('node:path'),R=path.join(__dirname,'..'),LISTE=path.join(R,'tools/stimmen/stumm.txt')
// Läuft in der Seite, nach der App.
function lauschen(){
 if(typeof vlFind!=='function'||!window.__NC?.audio)return
 const seen=new Set,put=x=>{const k=JSON.stringify(x);if(!seen.has(k)){seen.add(k);navigator.sendBeacon('/__waechter',k)}}
 // Lob, Warnung und Schlusswort spricht vlPick direkt, den Satz zum Duell hjCoachStart.
 const direct=new Set(COACHES.flatMap(c=>['pr','cr','end'].flatMap(a=>(c[a]||[]).filter((t,i)=>VL_FILES[c.id+'-'+a+(i+1)]))))
 const said=t=>direct.has(t)||HCH.some(c=>c.steps.some(s=>s.task?.say&&VL_FILES[s.k+'-say']&&hjNm(HL(s.task,'say'))===t))
 const look=()=>{
  if(!HJ_DE())return
  for(const el of document.querySelectorAll('[data-voice],.cobub,.geCo')){
   if(!el.getClientRects().length||el.parentElement.closest('[data-voice],.cobub,.geCo'))continue
   const spot=el.closest('#otext,#cobub,#zen .zcard')
   if(!spot||!el.dataset.voice){const p=el.closest('[id]');put({ort:(p?'#'+p.id:'')+' .'+[...el.classList].join('.'),text:el.textContent.replace(/\s+/g,' ').trim().match(/^.{0,160}/u)[0]});continue}
   // Der Text tippt sich ein. Halbe Sätze zählen nicht, die App nimmt data-typing weg, sobald er ganz da steht.
   if(el.querySelector('[data-typing]'))continue
   const text=vlRead(el),wer=vlWho(el.dataset.voice),miss=[];if(!text||said(text))continue
   vlFind(wer,text,miss)
   if(!miss.length)continue
   // Wird das Eintippen selbst unterbrochen, steht kurz ein halber Satz ohne Markierung da. Wächst er gleich weiter, war er keiner.
   const modus=view==='spiel'?'spiel':TC.p?.lp?.strategy?'strategie':mode
   setTimeout(()=>{const jetzt=el.isConnected?vlRead(el):'';if(jetzt===text||!el.querySelector('[data-typing]')&&!jetzt.startsWith(text))for(const satz of miss)put({wer,modus,satz})},150)
  }
 }
 let due=0
 new MutationObserver(()=>{if(!due)due=requestAnimationFrame(()=>{due=0;try{look()}catch(e){console.error('Wächter',e)}})}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','data-voice','data-typing','open']})
}
const gemeldet=new Map
const melden=x=>gemeldet.set(JSON.stringify(x),x)

/* tools/stimmen/stumm.txt: Abschnitte „[bewusst] Grund“ oder „[fehlt] Was fehlt“, darunter je Zeile
     satz: genauer Satz, # steht für Züge, Zahlen und Namen      text: Schlüssel aus l10n/texts.csv, auch motif.*
     modus: ein ganzer Bereich des Bretts (endg, learn …)         ort: Trainertext außerhalb des Bretts, Anfang genügt */
const saetze=t=>t.replace(/<br>/g,'\n').replace(/<[^>]+>/g,'').split(/(?<=[.!?…])\s+|\n/).map(x=>x.trim()).filter(Boolean)
const ZUG=String.raw`(?:\d+[.…]\s?)?(?:O-O(?:-O)?|[KDTLS]?[a-h]?[1-8]?x?[a-h][1-8](?:=[DTLS])?)[+#]?`
// Ein # allein steht nur für Züge, sonst dürfte jeder Satz stumm sein.
const muster=t=>t==='#'||t==='Du: #'?new RegExp('^'+t.replace('#',`${ZUG}(?: ${ZUG})*`)+'$','u'):new RegExp('^'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/#|\\\{\w+\\\}/g,'.+?')+'$','u')
function texte(){
 const T={};let rows=[[]],f='',q=false;const s=fs.readFileSync(path.join(R,'l10n/texts.csv'),'utf8')
 for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c!=='"')f+=c;else if(s[i+1]==='"'){f+=c;i++}else q=false}else if(c==='"')q=true;else if(c===','){rows.at(-1).push(f);f=''}else if(c==='\n'){rows.at(-1).push(f.replace(/\r$/,''));f='';rows.push([])}else f+=c}
 for(const r of rows)if(r.length>1)T[r[0]]=r[1]
 return T
}
function lesen(quelle=fs.readFileSync(LISTE,'utf8')){
 const T=texte(),out=[];let at=null
 for(const [n,z] of quelle.split('\n').entries()){
  if(!z.trim()||z[0]==='#')continue
  const kopf=/^\[(bewusst|fehlt)\] (.{10,})$/.exec(z),m=/^(satz|text|modus|ort): (.+)$/.exec(z),wo='stumm.txt Zeile '+(n+1)+': '
  if(kopf){out.push(at={art:kopf[1],grund:kopf[2],regeln:[]});continue}
  if(!m||!at)throw Error(wo+'„[bewusst] Grund“, „[fehlt] Was“ oder „satz|text|modus|ort: …“ erwartet')
  const [,was,wert]=m,r={was,wert,zeile:n+1}
  if(was==='satz')r.re=[muster(wert)]
  if(was==='text'){
   const k=Object.keys(T).filter(k=>wert.endsWith('*')?k.startsWith(wert.slice(0,-1)):k===wert)
   if(!k.length)throw Error(wo+'Diesen Text gibt es nicht: '+wert)
   // Ein Satz, der fast nur aus Platzhaltern besteht, würde alles erlauben.
   r.saetze=k.flatMap(k=>saetze(T[k])).flatMap(s=>s.split(' · ')).filter(s=>!/\{\w+\}/.test(s)||s.replace(/\{\w+\}/g,'').replace(/[^\p{L}]/gu,'').length>=5);r.re=r.saetze.map(muster)
  }
  at.regeln.push(r)
 }
 return out
}
const passt=(r,x)=>x.ort!=null?r.was==='ort'&&x.ort.startsWith(r.wert):r.was==='modus'?x.modus===r.wert:!!r.re?.some(e=>e.test(x.satz))
// „Du: 41… Sxe4 · Mit Schlagen.“ sind zwei Angaben, jede muss eingetragen sein.
const teile=x=>x.ort!=null?[x]:x.satz.split('·').map(t=>t.trim()).filter(t=>/[\p{L}\d]/u.test(t)).map(satz=>({...x,satz}))
// Alles, was stumm blieb und nirgends eingetragen ist. Leer heißt: in Ordnung.
function urteil(funde=[...gemeldet.values()],liste=lesen()){
 const neu=funde.filter(x=>!teile(x).every(y=>liste.some(a=>a.regeln.some(r=>passt(r,y)))))
 return neu.map(x=>x.ort!=null?`Trainertext ohne Stimme bei ${x.ort}: „${x.text}“`:`${x.wer} bleibt stumm (${x.modus}): „${x.satz}“`)
}
// Auf GitHub steht die Warnung gelb über dem Prüflauf und in dessen Zusammenfassung. Der Lauf bleibt grün, auch wenn die Liste einen Tippfehler hat.
function warnen(stumm,sag=console.log,env=process.env){
 try{stumm??=urteil()}catch(e){stumm=['Liste nicht lesbar: '+e.message]}
 if(!stumm.length)return stumm
 const kopf=`Stimmen-Wächter: ${stumm.length} stumme Stelle${stumm.length>1?'n':''}. Aufnehmen oder mit Grund in tools/stimmen/stumm.txt eintragen.`
 // GitHub kappt Meldungen nach 4096 Zeichen, auch mitten in einem Emoji, und dann bricht der ganze Lauf ab. Deshalb nur ganze Zeilen, alle stehen in der Zusammenfassung.
 const kurz=[kopf];let n=kopf.length;for(const x of stumm){if((n+=x.length+3)>3000)break;kurz.push(x)}
 if(kurz.length<=stumm.length)kurz.push(`… und ${stumm.length+1-kurz.length} weitere, alle in der Zusammenfassung.`)
 sag(env.GITHUB_ACTIONS?'::warning title=Stimmen-Wächter::'+kurz.join('\n').replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A'):'WARNUNG '+[kopf,...stumm].join('\n  '))
 if(env.GITHUB_STEP_SUMMARY)fs.appendFileSync(env.GITHUB_STEP_SUMMARY,`### ⚠️ ${kopf}\n\n${stumm.map(x=>'- '+x).join('\n')}\n`)
 return stumm
}
module.exports={SEITE:'('+lauschen+')()',LISTE,melden,gemeldet,lesen,urteil,warnen,passt}
