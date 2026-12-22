/* ================= Nebenabenteuer: eine Liste für Kalenderblätter, Jahreszeit, Rivalen und Minispiele =================
   Karte und Kapitel zeigen unter ihrem Hauptinhalt dieselbe Liste genau einmal (nbItems → nbList).
   Ein geöffnetes Kapitel zeigt nur seine eigenen freigegebenen Minispiele. Reihenfolge:
   Nur kurz (kürzeste Restzeit) → Jahreszeit → Rivale (Reiseabfolge) → Minispiel (Kapitelfolge) → Bald verfügbar (frühester Beginn).
   Fortschritt bleibt, wo er war: HJ.s.done, HJ.s.mg (Sterne, Lesestatus seen). Kein zweiter Speicher. */
const NB_ORDER=['short','season','rival','mini','soon'];
const NB_KIND={short:['cal',['Nur kurz','Only briefly']],season:['snow',['Jahreszeit','Season']],rival:['swords',['Rivale','Rival']],
 mini:['puzzle',['Minispiel','Mini game']],soon:['cal',['Bald verfügbar','Coming soon']]};
function nbItems(chId,now){
 now=now||new Date();const out=[]
 if(!chId){
  HNAR.forEach((c,i)=>{
   if(narOpenAt(c,now))out.push({kind:'short',c,sort:narLeft(c,now),i})
   else{const s=narSoon(c,now);if(s)out.push({kind:'soon',c,start:s,sort:s.getTime(),i})}})
  HSIDE.forEach((c,i)=>{if(!c.nar&&HJ_SEASON())out.push({kind:'season',c,sort:0,i})})
  const bots=new Set()
  hjRevs().forEach((s,i)=>{if(bots.has(s.task.bot))return;bots.add(s.task.bot);out.push({kind:'rival',s,sort:HSTEPS.indexOf(s),i})})
 }
 MG_IDS.forEach((id,i)=>{if(mgOpen(id)&&(!chId||MG[id].ch===chId))out.push({kind:'mini',id,sort:mgChIdx(id),i})})
 return out.sort((a,b)=>NB_ORDER.indexOf(a.kind)-NB_ORDER.indexOf(b.kind)||a.sort-b.sort||a.i-b.i)
}
function nbDate(d){try{return d.toLocaleDateString(LANG||'de',{day:'numeric',month:'short'})}catch(e){return d.getDate()+'.'+(d.getMonth()+1)+'.'}}
function nbSeen(id){return!!(HJ.s.mg&&HJ.s.mg[id])}
function nbStars(n){
 const lbl=stT(['{n} von 3 Sternen','{n} of 3 stars']).replace('{n}',n)
 return`<span class="mgst" role="img" aria-label="${esc(lbl)}">${'★'.repeat(n)}<span>${'☆'.repeat(3-n)}</span></span>`
}
function nbTile(e){
 const [ic,lbl]=NB_KIND[e.kind]
 let img,title,status,attr,stars='',dis=''
 if(e.kind==='mini'){
  const d=MG[e.id],ch=HCH[mgChIdx(e.id)],opp=CHARS.find(c=>c.id===d.opp)
  img=hjImg('p-'+(d.opp==='schatten'?'held':d.opp),icon(d.ico),ch?ch.g:[ART.sky62,ART.sky29],'sm')
  title=esc(mgT(d.t));status=esc((opp?opp.n:d.opp)+' · '+mgT(d.place));attr=`data-mg="${e.id}"`;stars=`<small class="nbAim">${esc(T('mini.'+e.id))}</small>`+nbStars(mgStars(e.id))
  // Der Schatten schweigt: seine Zeile ist Erzählung, kein Zitat.
  if(d.line)stars=(d.opp==='schatten'?`<span class="nbLine">${esc(mgT(d.line))}</span>`:`<q class="nbLine">${esc(mgT(d.line))}</q>`)+stars
 }else if(e.kind==='rival'){
  const s=e.s,c=CHARS.find(x=>x.id===s.task.bot)||{n:s.task.bot},ch=HCH.find(x=>x.id===s.ch)
  img=hjImg('p-'+(s.task.bot==='schatten'?'held':s.task.bot),icon('swords'),ch?ch.g:[ART.sky62,ART.sky29],'sm')
  title=esc(c.n+' · +'+(100+150*(HJ.s.ngp||0))+' Elo');status=esc(stT(['Revanche','Rematch']));attr=`data-hjrev="${s.k}"`
 }else{
  const c=e.c;title=esc(HL(c,'t'));img=hjImg(c.steps[0].k,icx(c.ico),c.g,'sm');attr=`data-hjch="${c.id}"`
  if(e.kind==='short'){const n=narLeft(c);status=esc(n>1?stT(['noch {n} Tage','{n} days left']).replace('{n}',n):stT(['nur heute','today only']))}
  else if(e.kind==='season')status=esc(hjTaskLabel(c))
  else{
   attr=`data-nbsoon="${c.id}"`;dis=' disabled'
   img=`<span class="hjimg sm nbsoon" aria-hidden="true">${icon('cal')}</span>`
   status=`${icon('lock')} <span>${esc(stT(['Gesperrt · ab {d}','Locked · from {d}']).replace('{d}',nbDate(e.start)))}</span>`
  }
 }
 return`<button type="button" class="hjch nb nb-${e.kind}" ${attr}${dis}>${img}<span class="hjcht"><small class="nbkind">${icon(ic)}<span>${esc(stT(lbl))}</span></small><b>${title}</b><small>${status}</small>${stars}</span></button>`
}
/* Liste unter Karte bzw. Kapitel. chId: nur die Abenteuer dieses Kapitels */
function nbList(el,chId){
 const items=nbItems(chId).filter(e=>e.kind!=='season')
 const box=document.createElement('section')
 box.className='nbList'
 box.innerHTML=`<h3 class="gl-h" id="nbHead" tabindex="-1">${icon('sparkle')} <span>${esc(T('journey.side'))}</span></h3><div class="jrExtra">${items.map(nbTile).join('')}</div>`
 const list=box.querySelector('.jrExtra')
 mobileDetails(list,'nbChoices',box.querySelector('h3'))
 lessonSide(list)
 el.appendChild(box)
 hjImgs(box)
 box.querySelectorAll('[data-hjch]').forEach(b=>b.onclick=()=>{HJ.open=b.dataset.hjch;HJ.read=null;hjRender();window.scrollTo({top:0,behavior:'smooth'})})
 box.querySelectorAll('[data-hjrev]').forEach(b=>b.onclick=()=>hjDuel(hjStep(b.dataset.hjrev),true))
 box.querySelectorAll('[data-mg]').forEach(b=>b.onclick=()=>nbMini(b.dataset.mg))
}
/* Minispiel öffnen: beim ersten Mal die Geschichte, danach direkt ans Hauptbrett */
function nbMini(id){
 if(!MG[id])return
 if(!mgOpen(id)||nbSeen(id)){mgStart(id);return}
 HJ.mgIntro=id;hjRender();window.scrollTo({top:0})
 document.querySelector('#hview .hjtitle')?.focus({preventScroll:true})
}
function nbIntro(el,id){
 const d=MG[id],ch=HCH[mgChIdx(id)]
 el.innerHTML=`<article class="nbIntro" id="mgIntro"><button type="button" class="btn hjback" id="hjback">${esc(HJT('back'))}</button>
 <p class="hjact nbkind">${icon('puzzle')}<span>${esc(stT(['Minispiel','Mini game']))}</span> · <span>${esc(mgT(d.place))}</span></p>
 <h2 class="hjtitle" tabindex="-1">${esc(mgT(d.t))}</h2>${hjImg(ch?ch.steps[0].k:null,icon(d.ico),ch?ch.g:[ART.sky62,ART.sky29],'big')}
 ${d.line?`<p class="hjp nbLineD">${d.opp==='schatten'?esc(mgT(d.line)):`<q>${esc(mgT(d.line))}</q>`}</p>`:''}
 ${d.story.map(p=>`<p class="hjp">${hjNm(esc(mgT(p)))}</p>`).join('')}
 <p class="hjp nbTask"><b>${esc(stT(['Deine Aufgabe','Your task']))}</b><span>${hjNm(esc(mgT(d.task)))}</span></p>
 <div class="nbGo"><button type="button" class="btn" id="mgGo">${esc(stT(['Ans Brett','To the board']))}</button></div></article>`
 hjImgs(el)
 /* Zurück vor dem Start verbraucht die Geschichte nicht */
 $('hjback').onclick=()=>{HJ.mgIntro=null;hjRender();document.querySelector('#hview [data-mg="'+id+'"]')?.focus({preventScroll:true})}
 $('mgGo').onclick=()=>{
  HJ.mgIntro=null
  mgStart(id)
  if(mode==='mini'&&MGS.id===id){HJ.s.mg=HJ.s.mg||{};HJ.s.mg[id]=Object.assign(HJ.s.mg[id]||{w:0,st:0,best:0},{seen:1});hjSave()}
  else hjRender()
 }
}
