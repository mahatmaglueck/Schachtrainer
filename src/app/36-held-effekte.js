/* ================= Schlag-Effekte und Gegner-Szenen ================= */
const FX_ID=['lotte','ben','mira','kai','vera','turm','frost'];
const FX_EMO=['mut','schreck','matt','jubel'];
const FX_V={p:1,n:3,b:3,r:5,q:9,k:0};
function fxLevel(){let v=ls.get('ot-fx','voll');if(!['voll','dezent','aus'].includes(v))v='voll';try{if(v=='voll'&&matchMedia('(prefers-reduced-motion: reduce)').matches)v='dezent'}catch(e){stErr(e)}return v}
{const st=document.createElement('style');st.textContent=`
.fxl{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:visible}
.fxp{position:absolute;pointer-events:none}
.fxp .pc{position:absolute;inset:3%}
.fxsh{position:absolute;inset:0;background:var(--art-black);border-radius:var(--r-m);opacity:0}
.fxsc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--sp-3);pointer-events:auto;cursor:pointer}
.fxpo{width:min(52%,230px);aspect-ratio:1;border-radius:50%;overflow:hidden;border:4px solid var(--art-gold);background:var(--art-amber90) center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:min(22cqw,90px);line-height:1}
.fxbu{position:relative;max-width:82%;background:var(--art-white);color:var(--art-grey17);border-radius:var(--r-m);padding:calc(var(--sp-1) * 2.5) calc(var(--sp-1) * 3.5);font-size:var(--fs-m);line-height:1.45;text-align:center;opacity:0}
.fxbu:before{content:"";position:absolute;top:-8px;left:50%;margin-left:calc(var(--sp-1) * -2);border:8px solid transparent;border-top:0;border-bottom-color:var(--art-white)}
.fxbu b{display:block;font-weight:var(--fw-b);font-size:var(--fs-xs);color:var(--art-amber28);margin-bottom:calc(var(--sp-1) * 0.5)}
.fxmini{position:absolute;top:4%;right:4%;width:24%;aspect-ratio:1;border-radius:50%;overflow:hidden;border:3px solid var(--art-gold);background:var(--art-amber90) center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:9cqw}
`;document.head.appendChild(st)}
function fxBoard(){for(const id of['zboard','board']){const b=$(id);if(b&&b.offsetParent&&b.offsetWidth>0&&b.__cg)return b}return null}
function fxLayer(bd){const b=bd||fxBoard();if(!b||!b.offsetParent)return null;const p=b.parentElement;let l=p.querySelector(':scope>.fxl');if(!l){l=document.createElement('div');l.className='fxl';p.appendChild(l)}l.style.containerType='inline-size';return{b,l}}
function fxRect(b,l,sq){if(!b||!b.__cg||!sq)return null;const r=b.getBoundingClientRect(),o=l.getBoundingClientRect(),w=r.width/8,f=sq.charCodeAt(0)-97,k=+sq[1]-1,fl=b.__cgFlip,x=fl?7-f:f,y=fl?k:7-k;return{x:r.left-o.left+x*w,y:r.top-o.top+y*w,w}}
function fxEl(l,css,cls){const e=document.createElement('div');e.className=cls||'fxp';Object.assign(e.style,css);l.appendChild(e);return e}
function fxGhost(l,R,col,t){const g=fxEl(l,{left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.w+'px'});g.innerHTML=`<span class="pc ${col} p${t}"></span>`;return g}
const fxA=(e,k,o)=>{let a=null;try{a=e.animate(k,Object.assign({fill:'forwards'},o))}catch(x){}if(o&&o.rm){const rm=()=>{try{e.remove()}catch(x){}};if(a)a.onfinish=rm;setTimeout(rm,(o.duration||600)+(o.delay||0)+120)}return a};
function fxTheme(){const id=(curChar()||{}).id;return id=='kai'?'storm':id=='frost'?'ice':id=='schatten'?'shadow':''}
function fxShards(l,cx,cy,n,col,dist,size){for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.4,d=dist*(.6+Math.random()*.6),p=fxEl(l,{left:cx-size/2+'px',top:cy-size/2+'px',width:size+'px',height:size+'px',background:col,clipPath:'polygon(50% 0,100% 100%,0 70%)'});
 fxA(p,[{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${360+Math.random()*360}deg)`,opacity:0}],{duration:900,easing:'cubic-bezier(.2,.7,.3,1)',rm:1})}}
function fxStars(l,cx,cy,n,dist){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=dist*(.5+Math.random()*.7),s=fxEl(l,{left:cx-7+'px',top:cy-7+'px',width:'14px',height:'14px',background:ART.amber55bb,clipPath:'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'});
 fxA(s,[{transform:'scale(0)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(1.4)`,opacity:0}],{duration:1100,delay:100,rm:1})}}
function fxBolt(l,cx,cy,w){const z=fxEl(l,{left:cx-w*.35+'px',top:cy-w*1.6+'px',width:w*.7+'px',height:w*1.6+'px',background:ART.amber55bb,clipPath:'polygon(60% 0,20% 55%,48% 55%,30% 100%,85% 38%,55% 38%,75% 0)'});fxA(z,[{opacity:0},{opacity:1,offset:.15},{opacity:.3,offset:.3},{opacity:1,offset:.45},{opacity:0}],{duration:600,rm:1})}
/* r: Ergebnis von game.move (verbose), by: 'me' | 'bot' */
function fxMove(r,by,bd,q){fxCap(r,by,bd,q)}
function fxShake(b){(b.parentElement||b).animate([{transform:'none'},{transform:'translate(-5px,2px)'},{transform:'translate(5px,-2px)'},{transform:'translate(-3px,1px)'},{transform:'none'}],{duration:400})}
function fxImg(id,emo){if(!id)return null;const base=id=='schatten'?null:id;if(!base||!FX_ID.includes(base))return HJ_PORT.includes(base)?HJ_IMG+'p-'+base+'.jpg':null;return HJ_IMG+'p-'+base+'-'+emo+'.jpg'}
function fxPort(el,c,emo){const id=c&&c.id,u=fxImg(id,emo),fb=id&&HJ_PORT.includes(id)?HJ_IMG+'p-'+id+'.jpg':null;
 const set=x=>{el.style.backgroundImage=`url(${x})`;el.textContent=''};
 if(id=='schatten'){el.style.backgroundImage=`url(${HJ_IMG}p-held.jpg)`;el.style.filter='grayscale(1) brightness(.4) contrast(1.2)';return}
 if(!u){el.textContent=(c&&c.e)||'♟';return}
 el.textContent=(c&&c.e)||'';const i=new Image();i.onload=()=>set(u);i.onerror=()=>{if(fb&&fb!=u){const j=new Image();j.onload=()=>set(fb);j.src=fb}};i.src=u}
function fxMini(emo){if(fxLevel()=='aus')return;const L=fxLayer();if(!L)return;const c=curChar();const m=fxEl(L.l,{},'fxmini');fxPort(m,c,emo);
 fxA(m,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.1) rotate(-5deg)',opacity:1,offset:.25},{transform:'rotate(5deg)',offset:.4},{transform:'none',opacity:1,offset:.85},{opacity:0}],{duration:2200,rm:1})}
function fxClear(){document.querySelectorAll('.fxl').forEach(l=>l.innerHTML='')}
/* kind: start | matt | jubel; Text nur beim Start in der Blase, sonst unter dem Brett */
function fxScene(kind,txt){
 const lv=fxLevel();if(lv=='aus'||view!='spiel')return;const c=curChar();if(!c)return;
 setTimeout(()=>{const L=fxLayer();if(!L)return;const{l}=L;l.querySelectorAll('.fxsh,.fxsc').forEach(e=>e.remove());
  const sh=fxEl(l,{},'fxsh'),sc=fxEl(l,{},'fxsc');
  sc.innerHTML=`<div class="fxpo"></div>${kind=='start'&&txt?`<div class="fxbu"><b>${esc(c.n)}</b><span></span></div>`:''}`;
  const po=sc.querySelector('.fxpo'),bu=sc.querySelector('.fxbu');fxPort(po,c,kind=='start'?'mut':kind);
  const close=()=>{fxA(sh,[{opacity:.5},{opacity:0}],{duration:300,rm:1});fxA(sc,[{opacity:1},{opacity:0}],{duration:300,rm:1})};
  sc.onclick=close;if(kind!='start')sc.style.pointerEvents='none';setTimeout(()=>{try{sh.remove();sc.remove()}catch(x){}},(kind=='start'?Math.min(9000,2600+(txt||'').length*45):3800)+900);
  const dim=lv=='voll'?.5:.35;fxA(sh,[{opacity:0},{opacity:dim}],{duration:400});
  const K=lv=='dezent'?[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}]:
   kind=='start'?[{transform:'translateY(-60%) scale(.6)',opacity:0},{transform:'translateY(4%) scale(1.05)',opacity:1,offset:.7},{transform:'none',opacity:1}]:
   kind=='matt'?[{transform:'translateX(-140%) rotate(-540deg) scale(.15)',opacity:0},{transform:'rotate(0) scale(1.12)',opacity:1,offset:.75},{transform:'none',opacity:1}]:
   [{transform:'scale(.3)',opacity:0},{transform:'scale(1.15) translateY(-6%)',opacity:1,offset:.5},{transform:'translateY(2%)',offset:.75},{transform:'none',opacity:1}];
  const dur=lv=='dezent'?400:kind=='matt'?1300:800;fxA(po,K,{duration:dur,easing:'cubic-bezier(.2,.8,.3,1)'});
  if(kind=='matt'&&lv=='voll')setTimeout(()=>{if(po.isConnected)po.animate([{transform:'none'},{transform:'rotate(-6deg)'},{transform:'rotate(6deg)'},{transform:'none'}],{duration:500,iterations:2})},dur+100);
  if(bu){setTimeout(async()=>{if(!bu.isConnected)return;fxA(bu,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300});const sp=bu.querySelector('span');for(let i=0;i<=txt.length&&sp.isConnected;i+=2){sp.textContent=txt.slice(0,i);await new Promise(r=>setTimeout(r,lv=='dezent'?5:24))}sp.textContent=txt},dur-100)}
  const stay=kind=='start'?Math.min(9000,2600+(txt||'').length*45):3800;setTimeout(()=>{if(sc.isConnected)close()},stay);
 },kind=='start'?120:350)}

/* Jedes Brett beobachten: erkennt einen einzelnen Schlagzug aus dem Vorher/Nachher der Felder (Lernen, Üben, Aufgaben, Analyse, Spiel) */
function fxSnap(b){const m={},B=(b&&b.__cgB)||{};for(const k in B){const p=B[k];m[k]=(p==p.toUpperCase()?'w':'b')+p.toLowerCase()}return m}
function fxDiff(a,b){if(!a)return null;const keys=new Set([...Object.keys(a),...Object.keys(b)]),emp=[],chg=[],fil=[];
 for(const k of keys){const x=a[k],y=b[k];if(x==y)continue;if(x&&!y)emp.push(k);else if(!x&&y)fil.push(k);else chg.push(k)}
 if(emp.length==1&&chg.length==1&&!fil.length){const f=emp[0],t=chg[0],m=a[f],v=a[t],n=b[t];if(m[0]!=v[0]&&n[0]==m[0]&&(n==m||m[1]=='p'))return{from:f,to:t,color:m[0],piece:m[1],captured:v[1],flags:''}}
 if(emp.length==2&&fil.length==1&&!chg.length){const t=fil[0],n=b[t];const f=emp.find(e=>a[e]==n),c=emp.find(e=>e!=f);if(f&&c&&n[1]=='p'&&a[c]==(n[0]=='w'?'b':'w')+'p')return{from:f,to:c,color:n[0],piece:'p',captured:'p',flags:'',ep:t}}
 return null}
function fxWatch(b){if(!b||b.__fx)return;b.__fx=1;b.__fxs=fxSnap(b);b.__fen=fxFen();
 b.__fxCb=(()=>{const nw=fxSnap(b),old=b.__fxs;if(JSON.stringify(nw)==JSON.stringify(old))return;const d=fxDiff(old,nw);b.__fxs=nw;
  const prevFen=b.__fen;b.__fen=fxFen();if(!b.offsetParent)return;
  try{if(!(view=='spiel'&&mode=='play')||game.turn()!=side)fxFinish(b)}catch(e){stErr(e)}
  if(!d){b.__lastCap=null;return}
  let by='me';try{if(view=='spiel'&&mode=='play'&&d.color!=side)by='bot'}catch(e){stErr(e)}
  d.konter=!!(b.__lastCap&&b.__lastCap==d.to);b.__lastCap=d.to;
  const run=()=>fxClassify(d,prevFen,b.__fen).then(q=>{if(b.__fxs!==nw)return;try{fxCap(d,by,b,q)}catch(e){stErr(e)}});setTimeout(run,REDUCED?0:210)});}
['board','zboard'].forEach(id=>{try{fxWatch($(id))}catch(e){stErr(e)}});

function hjSpark2(h,best){const v=h.map(x=>x.r),W=300,H=72,top=12,bot=4,mx=Math.max(best,...v),mn=Math.min(...v),sp=(mx-mn)||1,de=HJ_DE();
 const y=r=>(top+(mx-r)/sp*(H-top-bot)).toFixed(1),x=i=>(2+i/(v.length-1)*(W-8)).toFixed(1);
 const pts=v.map((r,i)=>x(i)+','+y(r)).join(' '),up=v[v.length-1]>=v[0],lx=x(v.length-1),ly=y(v[v.length-1]);
 return`<div class="hhchart ${up?'up':'down'}" title="${de?'Elo-Verlauf deiner letzten '+v.length+' Partien':'Elo trend of your last '+v.length+' games'}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${W}" y1="${y(best)}" y2="${y(best)}" class="hhbest"/><polygon points="${x(0)},${H} ${pts} ${lx},${H}" class="hhfill"/><polyline points="${pts}" class="hhline" vector-effect="non-scaling-stroke"/></svg><span class="hhdot" data-ui="left top" style="--ui-left:${(lx/W*100).toFixed(1)}%;--ui-top:${(ly/H*100).toFixed(1)}%"></span><span class="hhbl" data-ui="top" style="--ui-top:${(y(best)/H*100).toFixed(1)}%">Best ${best}</span><div class="hhax"><span>${de?'vor '+v.length+' Partien':v.length+' games ago'}</span><span>${de?'heute':'today'}</span></div></div>`}
function hjSpark(h){if(!h||h.length<3)return'';const v=h.map(x=>x.r),mn=Math.min(...v),mx=Math.max(...v),W=90,H=22,sp=mx-mn||1;
 const pts=v.map((r,i)=>`${(i/(v.length-1)*W).toFixed(1)},${(H-2-(r-mn)/sp*(H-4)).toFixed(1)}`).join(' ');
 return`<svg class="hjspark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
{const st=document.createElement('style');st.textContent=`.hjelo{display:flex;align-items:baseline;gap:var(--sp-1);margin:var(--sp-1) 0 calc(var(--sp-1) * 0.5)}.hjelo b{font-size:var(--fs-xl);line-height:1}.hjelo span{font-size:var(--fs-s);color:var(--mute)}.hjelo em{font-style:normal;font-weight:var(--fw-b);color:var(--art-pine36);font-size:var(--fs-s)}.hjelo em.neg,.hjtoast b.neg{color:var(--art-red60b)}.hjtoast b{color:var(--art-pine47)}.hjelo .hjspark{color:var(--mute)}.hhcard{background:var(--card);border:1px solid var(--line);border-radius:var(--r-l);padding:calc(var(--sp-1) * 3.5) var(--sp-4);margin-bottom:calc(var(--sp-1) * 2.5)}
.hhtop{display:flex;align-items:center;gap:var(--sp-3)}.hhav{position:relative;width:64px;height:64px;flex:none}.hhring{position:absolute;inset:0;width:64px;height:64px}.hhrb{fill:none;stroke:color-mix(in srgb,var(--mute) 25%,transparent);stroke-width:4}.hhrf{fill:none;stroke:var(--art-amber52);stroke-width:4;stroke-linecap:round}
.hhav .hjav{position:absolute;inset:6px;width:auto;height:auto;margin:0}.hhname{flex:1;min-width:0}.hhname b{display:block;font-size:var(--fs-l)}.hhname small{color:var(--mute);font-size:var(--fs-s)}
.hhstreak{display:flex;flex-direction:column;align-items:center;color:var(--art-amber55bbb);font-weight:var(--fw-x);font-size:var(--fs-m);line-height:1.1}.hhstreak small{font-size:var(--fs-xs);color:var(--mute);font-weight:var(--fw-m)}
.hhmid{display:flex;align-items:flex-end;gap:calc(var(--sp-1) * 3.5);margin-top:var(--sp-3)}.hhelo{flex:none}.hhelo b{font-size:var(--fs-3xl);line-height:1}.hhelo>span{font-size:var(--fs-s);color:var(--mute)}.hhelo small{display:block;font-size:var(--fs-s);margin-top:var(--sp-1);color:var(--mute)}.hhelo small.pos{color:var(--art-pine36)}.hhelo small.neg{color:var(--art-red60b)}
.hhchart{position:relative;flex:1;min-width:0;height:72px;margin-bottom:var(--sp-4);--c:var(--art-pine40)}.hhchart.down{--c:var(--art-red60b)}.hhchart svg{width:100%;height:100%;display:block;overflow:visible}.hhline{fill:none;stroke:var(--c);stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.hhfill{fill:var(--c);opacity:.13}.hhbest{stroke:var(--mute);stroke-dasharray:3 3;opacity:.6;vector-effect:non-scaling-stroke}
.hhdot{position:absolute;width:8px;height:8px;border-radius:50%;background:var(--c);transform:translate(-50%,-50%)}.hhbl{position:absolute;right:0;transform:translateY(-115%);font-size:var(--fs-xs);color:var(--mute)}.hhax{position:absolute;left:0;right:0;bottom:-16px;display:flex;justify-content:space-between;font-size:var(--fs-xs);color:var(--mute)}
.hhnochart{flex:1;font-size:var(--fs-xs);color:var(--mute);text-align:right;padding-bottom:var(--sp-1)}
.hhfoot{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--sp-3);border-top:1px solid var(--line);margin-top:var(--sp-3);padding-top:calc(var(--sp-1) * 2.5);font-size:var(--fs-xs);color:var(--mute)}.hhfoot>div{display:flex;flex-direction:column;gap:calc(var(--sp-1) * 1.25)}
.hhbar{display:block;height:6px;border-radius:var(--r-xs);background:color-mix(in srgb,var(--mute) 22%,transparent);overflow:hidden}.hhbar i{display:block;height:100%;background:var(--art-amber52);border-radius:var(--r-xs)}
.hhdots{display:flex;gap:var(--sp-1)}.hhdots i{flex:1;height:6px;border-radius:var(--r-xs);background:color-mix(in srgb,var(--mute) 22%,transparent)}.hhdots i.on{background:var(--art-amber52)}
.cobub.hjsay{flex-direction:row;margin-left:0}.cobub.hjsay .cotx{flex:1;border-radius:var(--r-xs) 16px 16px 16px}.cobub.hjsay .cobtns{justify-content:flex-end}.cobub.hjsay .cobtns .btn{width:auto;flex:none;padding:calc(var(--sp-1) * 1.75) calc(var(--sp-1) * 3.5);font-size:var(--fs-s)}
@media(min-width:700px){.hhcard{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);grid-template-areas:"top mid" "foot mid";column-gap:24px}.hhtop{grid-area:top}.hhmid{grid-area:mid;margin-top:0;align-items:center}.hhfoot{grid-area:foot}.hhchart{height:96px}}
.hjsparkw{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;align-self:center}.hjsparkw small{font-size:var(--fs-xs);color:var(--mute)}`;document.head.appendChild(st)}

/* Taktik-Aufgabe teilen: Ausgangsstellung + komplette Lösung aus der Aufgabe */
function soShareTac(){const de=HJ_DE(),mv=TC.p.moves.split(' '),g=new Chess(TC.p.fen),sans=[];
 mv.forEach((u,i)=>{const m=g.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||'q'});if(i>0&&m)sans.push(typeof de2s=='function'?de2s(m.san):m.san)});
 const w=hjModal('sow',icon('puzzle')+' '+(de?'Aufgabe als Rätsel schicken':'Send puzzle'),'');soShareDlg(w,TC.p.fen,mv,sans)}
function de2s(s){try{return de(s)}catch(x){return s}}

