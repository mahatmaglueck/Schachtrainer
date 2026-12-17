/* ================= Brett-Layout ab 700 px (Designentscheidung 09) =================
   Unter 700 px bleibt alles wie bisher. 700–959: eine Spalte, Brettkante aus verfügbarer Höhe.
   Ab 960 (wenn Brett ≥ 384 und rechts ≥ 344 passen): links Brett und Zugnavigation, rechts im Seitenbereich #bside
   Zugrecht/Aufgabe (#ocard), Aktionen, Wertung und Spielzeilen, darunter #info. Dieselben Knoten werden verschoben,
   nie kopiert. Gemessen wird nur bei Ansichts-, Modus-, Größen- oder Sprachwechsel – nicht beim Zug oder Uhrtick. */
const BL={ids:['ocard','preprow','colrow','drillrow','corow','playrow','promo','msg','stat','trace'],mode:'',raf:0};
function blActive(){const g=$('grid');return!!g&&!g.classList.contains('hide')&&!document.body.classList.contains('spsel')&&!!document.querySelector('.bwrap .bbox')}
function blWide(){return window.matchMedia&&matchMedia('(min-width:700px)').matches}
function blTwoFits(){const m=document.querySelector('main');if(!m)return false;const cs=getComputedStyle(m),w=Math.min(1088,window.innerWidth-48);return window.matchMedia('(min-width:960px)').matches&&w-24-344>=384}
function blPlace(two){const nav=$('nav');if(!nav)return;const bw=nav.parentElement;let side=$('bside');
 if(two){if(!side){side=document.createElement('div');side.id='bside';side.className='bside'}if(side.parentElement!==$('grid'))$('grid').insertBefore(side,$('info'));
  BL.ids.forEach(id=>{const e=$(id);if(e&&e.parentElement!==side)side.appendChild(e)});return}
 let ref=nav;BL.ids.forEach(id=>{const e=$(id);if(!e)return;if(e.parentElement!==bw||e.previousElementSibling!==ref)ref.after(e);ref=e});if(side)side.remove()}
function blMeasure(two){const box=document.querySelector('.bwrap .bbox');if(!box)return;
 const m=document.querySelector('main'),H=(window.visualViewport&&window.visualViewport.height)||window.innerHeight;
 const inner=Math.min(1088,window.innerWidth-48);
 const W=two?inner-24-344:Math.min(inner,(m?m.clientWidth:window.innerWidth)-32);
 const Y=box.getBoundingClientRect().top+window.scrollY;
 // U: notwendige Elemente unter dem Brett im linken Stapel (zwei Spalten: nur Zugnavigation)
 let U=0;for(let e=box.nextElementSibling;e;e=e.nextElementSibling){if(!e.getClientRects().length)continue;const cs=getComputedStyle(e);U+=e.offsetHeight+parseFloat(cs.marginTop||0)+parseFloat(cs.marginBottom||0)+8}
 let k=8*Math.floor(Math.min(640,W,H-Y-U-24)/8);
 if(k<384)k=Math.min(384,8*Math.floor(W/8));
 document.body.style.setProperty('--bk',k+'px')}
function blLayout(){BL.raf=0;
 const on=blActive()&&blWide(),two=on&&blTwoFits(),mode=on?(two?'2':'1'):'';
 document.body.classList.toggle('brett1',mode==='1');document.body.classList.toggle('brett2',mode==='2');
 if(mode!==BL.mode){blPlace(mode==='2');BL.mode=mode}
 if(!on){document.body.style.removeProperty('--bk');return}
 blMeasure(two);
 try{const b=$('board');if(b&&b.__cg)b.__cg.redrawAll()}catch(e){stErr(e)}
 try{syncTopAction()}catch(e){stErr(e)}}
function blQueue(){if(BL.raf)return;BL.raf=requestAnimationFrame(()=>{try{blLayout()}catch(e){stErr(e,'Brett-Layout')}})}
window.addEventListener('resize',blQueue);
try{window.visualViewport&&window.visualViewport.addEventListener('resize',blQueue)}catch(e){stErr(e)}
{const v0=setView0;setView0=function(){const r=v0.apply(this,arguments);blQueue();return r}}
{const s0=setMode;setMode=function(){const r=s0.apply(this,arguments);blQueue();return r}}
{const e0=extEnter;extEnter=function(){const r=e0.apply(this,arguments);blQueue();return r}}
blQueue();
