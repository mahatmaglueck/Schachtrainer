/* ---------- Mini-Brett ---------- */
function miniBoard(fen,flip,last){
 const B=parse((fen||'8/8/8/8/8/8/8/8').split(' ')[0]);let h='';
 for(let rr=0;rr<8;rr++)for(let ff=0;ff<8;ff++){const r=flip?rr:7-rr,f=flip?7-ff:ff,n=sqn(f,r),p=B[n],lm=last&&(last.slice(0,2)==n||last.slice(2,4)==n);
  h+=`<i class="${(f+r)%2?'l':'d'}${lm?' lm':''}">${p?`<b class="${p==p.toUpperCase()?'w':'b'} p${p.toLowerCase()}">${G[p.toLowerCase()]+VS}</b>`:''}</i>`}
 return `<div class="mb">${h}</div>`;
}
function showPly(l){
 let def=1;DATA[W].lines.forEach(o=>{if(o===l)return;let p=0;while(p<o.uci.length&&p<l.uci.length&&o.uci[p]==l.uci[p])p++;def=Math.max(def,p+1)});
 return Math.min(l.uci.length,Math.max(def,6));
}
/* ---------- Katalog ---------- */
function renderWhite(){
 $('white').innerHTML=DATA.map((d,i)=>`<button class="chip ${i==W?'on':''}" data-i="${i}"><span class="wtop"><b>${d.label}</b><span class="wpct">${fmt(d.pct)}</span></span><small>${d.name}</small>${miniBoard(d.lines[0].fen[1],false,d.lines[0].uci[0])}</button>`).join('');
 $('white').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{W=+b.dataset.i;openG={};allB=false;renderWhite();renderBlack()});
 $('wdesc').textContent=DATA[W].desc;
}
function groups(){const gs=[];DATA[W].lines.forEach((l,i)=>{let g=gs.find(g=>g.first==l.first);if(!g){g={first:l.first,pct:l.pct,items:[]};gs.push(g)}g.items.push([l,i])});return gs.sort((a,b)=>b.pct-a.pct)}
const TOPB=3;let allB=false;
function renderBlack(){
 const gs=groups(),mx=Math.max(...gs.map(g=>g.pct));
 const curG=gs.findIndex(g=>g.items.some(([l])=>l===line));if(curG>=TOPB)allB=true;
 $('black').innerHTML=gs.map((g,gi)=>{if(gi>=TOPB&&!allB)return'';const op=!!openG[gi],n=g.items.length-1;
  return `<div class="grp ${op?'open':''}"><button class="gh" data-g="${gi}"><span class="ar">${n?'›':''}</span>${miniBoard(g.items[0][0].fen[2],false,g.items[0][0].uci[1])}<span class="mv">1…${de(g.first)}</span><span class="bar"><i data-ui="width" style="--ui-width:${g.pct/mx*100}%"></i></span><span class="pct">${fmt(g.pct)}</span></button>`+
  g.items.map(([l,i],k)=>{const sp=showPly(l);return `<button class="op ${k?'more':''} ${line===l?'on':''}" data-i="${i}">${miniBoard(l.fen[sp],false,l.uci[sp-1])}<span class="optx"><b>${l.name}</b><span>${l.desc}</span></span></button>`}).join('')+
  (n&&!op?`<button class="morelbl" data-g="${gi}">+ ${n} weitere</button>`:'')+`</div>`}).join('')+(gs.length>TOPB?`<button class="moreb" id="moreb">${allB?'Weniger Antworten zeigen':`Weitere Antworten von Schwarz (${gs.length-TOPB})`}</button>`:'');
 if($('moreb'))$('moreb').onclick=()=>{allB=!allB;renderBlack()};
 $('black').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=+b.dataset.g;openG[g]=!openG[g];renderBlack()});
 $('black').querySelectorAll('.op').forEach(b=>b.onclick=()=>guard(()=>{setLine(DATA[W].lines[+b.dataset.i]);ls.set('ot-pick',DATA[W].key+'|'+DATA[W].lines[+b.dataset.i].name);pickOpen(false);renderBlack();repLabel();window.scrollTo({top:0,behavior:'smooth'})}));
}
function repLabel(){renderRepList();const o=$('rep').querySelector('option[value=custom]');if(o)o.textContent=view=='man'?'Individuell: '+line.name:'Individuell – Eröffnung aus dem Katalog wählen'}
function pickOpen(o){
 repLabel();
 document.body.classList.toggle('picking',!!o);
 $('pickbody').classList.toggle('hide',!o);$('picksum').classList.toggle('hide',o);
 const d=DATA[W];$('picksumtx').textContent=`${d.label} ${d.name} → ${line.name}`;
}

/* ---------- Bestätigung (Mensch entscheidet) ---------- */
function showConfirm(){$('confirm').classList.remove('hide');setTimeout(()=>{const r=$('confirm').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)$('confirm').scrollIntoView({behavior:'smooth',block:'center'})},30)}
function askConfirm(text,fn){$('cfmsg').textContent=text;showConfirm();$('cfyes').onclick=()=>{$('confirm').classList.add('hide');fn()};$('cfno').onclick=()=>$('confirm').classList.add('hide')}
function guard(fn){
 if(false){
  $('cfmsg').textContent='Laufende Partie verwerfen?';showConfirm();
  $('cfyes').onclick=()=>{$('confirm').classList.add('hide');fn()};$('cfno').onclick=()=>$('confirm').classList.add('hide');return}
 fn();
}

/* ---------- Variante setzen ---------- */
function setLine(l){line=l;const r=REP.find(r=>r.line===l);if(r){side=r.side}info();setMode(mode,true)}
function info(){renderRepList();
 const d=DATA.find(d=>d.lines.includes(line));
 $('ttag').textContent=d.label+' '+d.name+' → 1…'+de(line.first);
 $('tname').textContent=line.name;$('tstrat').textContent=line.strat;$('tw').textContent=line.w;$('tb').textContent=line.b;
 $('dch').classList.toggle('hide',!line.ch);
 $('names').innerHTML=line.nm?line.nm.map(x=>`<p>${x}</p>`).join(''):'';
}

