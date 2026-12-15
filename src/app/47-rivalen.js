/* ================= Rivalen kehren zurück =================
   Wen du in der Geschichte besiegt hast, der übt weiter: 7 Tage nach deinem Sieg kommt er zurück –
   jedes Mal 200 Elo stärker (höchstens dreimal). Schlägst du ihn, kommt er nach weiteren 7 Tagen wieder.
   Zustand: HJ.s.riv[id] = {lv: Stufe, next: Zeitpunkt der Rückkehr}. */
const RV_IDS=['lotte','ben','mira','kai','vera'],RV_DAY=864e5,RV_WAIT=7,RV_MAX=3;
const RV={active:null,t:0};
const RV_SAY={lotte:['Ich habe geübt! Diesmal hängt bei mir nichts mehr.','I’ve been practising! Nothing of mine is hanging this time.'],
 ben:['Neue Brücke, neue Gambits. Diesmal falle ich nicht selbst hinein.','New bridge, new gambits. This time I won’t fall into them myself.'],
 mira:['Ich hatte Zeit. Viel Zeit. Meine Festung hat jetzt eine zweite Mauer.','I had time. Lots of time. My fortress has a second wall now.'],
 kai:['Der Blitz schlägt zweimal ein. Bist du bereit?','Lightning strikes twice. Are you ready?'],
 vera:['Ich bin den Weg noch einmal gegangen – langsamer, genauer.','I walked the road once more – slower, more precisely.']};
function rvState(){const S=HJ.s||{};S.riv=S.riv||{};return S.riv}
function rvWins(id){const o=((HJ.s||{}).opp||{})[id];return o?(typeof o.w=='number'?o.w:(o.w?1:0)):0}
/* Wer ist gerade zurück? */
function rvDue(){const R=rvState(),now=Date.now();
 RV_IDS.forEach(id=>{if(!R[id]&&rvWins(id)>0&&!hjLocked(id))R[id]={lv:0,next:now+RV_WAIT*RV_DAY}});
 return RV_IDS.filter(id=>{const r=R[id];return r&&r.lv<RV_MAX&&now>=r.next&&!hjLocked(id)})}
/* Stärke: +200 je Rückkehr, nur wenn die Herausforderung angenommen wurde */
{const b0=hjBoost;hjBoost=function(id){const b=b0.apply(this,arguments);try{if(RV.active==id){const r=rvState()[id];return b+200*((r?r.lv:0)+1)}}catch(e){stErr(e)}return b}}
function rvChallenge(id){const c=allOpp().find(x=>x.id==id);if(!c)return;RV.active=id;RV.t=Date.now();newBotGame(curChar().id==id?curChar():Object.assign({},c))}
{const s0=setMode;setMode=function(m){const r=s0.apply(this,arguments);try{if(RV.active&&(m!='play'||view!='spiel'||Date.now()-RV.t>120000||!game||curChar().id!=RV.active)){if(m=='play'&&view=='spiel'&&curChar().id!=RV.active)RV.active=null}
  else if(RV.active&&m=='play'){SP.say=stT(RV_SAY[RV.active]);draw()}}catch(e){stErr(e)}return r}}
{const ce=coEnd;coEnd=function(){const r=ce.apply(this,arguments);try{rvAfter()}catch(e){stErr(e)}return r}}
function rvAfter(){
 const id=RV.active;if(!id||view!='spiel'||!game)return;const c=curChar();if(c.id!=id)return;const res=hjEloRes();if(!res)return;RV.active=null;
 if(res==(side=='w'?'1-0':'0-1')){const r=rvState()[id];r.lv++;r.next=Date.now()+RV_WAIT*RV_DAY;HJ.s.xp=(HJ.s.xp||0)+25;hjSave();
  try{hjToast(r.lv<RV_MAX?stT(['Rivale geschlagen! {n} übt weiter und kommt in 7 Tagen zurück.','Rival beaten! {n} keeps practising and returns in 7 days.']).replace('{n}',c.n):stT(['{n} ist endgültig geschlagen – Respekt!','{n} is beaten for good – respect!']).replace('{n}',c.n),25)}catch(e){stErr(e)}
  try{renderChars()}catch(e){stErr(e)}}}
/* Karte oben in „Spielen → Bots“ und Hinweis einmal je Rückkehr */
{const r0=renderChars;renderChars=function(){const r=r0.apply(this,arguments);try{rvCard()}catch(e){stErr(e)}return r}}
function rvCard(){
 const host=$('so-list');if(!host)return;const old=host.querySelector('.rvbox');if(old)old.remove();const due=rvDue();if(!due.length)return;
 const R=rvState(),L=allOpp();
 const h=`<div class="gcard rvbox"><div class="gplayers">${icon('swords')} ${esc(stT(['Rivalen sind zurück','Rivals are back']))}</div>`+due.map(id=>{const c=L.find(x=>x.id==id);if(!c)return'';const lv=(R[id].lv||0)+1;
  return`<div class="ocur sm"><span class="oav"${hjAv(id)}>${esc(c.e)}</span><div class="rvtx"><b>${esc(c.n)}</b> <span class="elo">≈ ${c.elo+200*lv}</span><div class="hint">${esc(stT(RV_SAY[id]))}</div></div><button class="btn sm" data-rv="${id}">${esc(stT(['Herausfordern','Challenge']))}</button></div>`}).join('')+`</div>`;
 host.insertAdjacentHTML('afterbegin',h);host.querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>rvChallenge(b.dataset.rv));
 const A=(HJ.s.rivAnn=HJ.s.rivAnn||{});due.forEach(id=>{const k=id+':'+R[id].lv;if(A[k])return;A[k]=1;const c=L.find(x=>x.id==id);if(c)try{hjToast(stT(['{n} ist zurück und will Revanche – unter Spielen.','{n} is back and wants a rematch – under Play.']).replace('{n}',c.n))}catch(e){stErr(e)}})}
