/* Zugänglichkeit einer Ansicht: Was ein Vorleser nennt, was die Tastatur erreicht und ob die Schrift genug Kontrast hat.
   Namen und Rollen kommen aus dem Baum, den der Browser selbst an Vorleser gibt. */
const BEDIENBAR=new Set(['button','link','textbox','searchbox','checkbox','switch','radio','combobox','listbox','slider','spinbutton','tab','menuitem','application'])
async function namen(page){
 const c=await page.context().newCDPSession(page),out=[]
 try{
  const {nodes}=await c.send('Accessibility.getFullAXTree')
  for(const n of nodes){
   const rolle=n.role?.value,name=(n.name?.value||'').trim()
   if(n.ignored||!(BEDIENBAR.has(rolle)||rolle==='image'||rolle==='dialog')||/[\p{L}\p{N}]/u.test(name))continue
   const {node}=await c.send('DOM.describeNode',{backendNodeId:n.backendDOMNodeId}).catch(()=>({}))
   if(!node)continue
   const a=Object.fromEntries((node.attributes||[]).reduce((l,x,i,all)=>i%2?l:[...l,[x,all[i+1]]],[]))
   out.push(`Ohne Namen: ${rolle} ${node.localName}${a.id?'#'+a.id:''}${a.class?'.'+a.class.trim().split(/\s+/).join('.'):''}${name?' „'+name+'“':''}`)
  }
 }finally{await c.detach().catch(()=>{})}
 return out
}
const imBild=()=>{
 // Abkürzungen für Finger und Maus, die es daneben auch als Knopf gibt: Die Zugleiste springt wie ihre Pfeile,
 // ein Tipp auf einen Absatz liest ab dort vor wie der Knopf darüber.
 const ABKUERZUNG='.cg-wrap,[aria-hidden=true],#ntrack,.vlKann'
 const out=new Set,wer=e=>e.localName+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,3).join('.'):'')
 const da=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&e.getClientRects().length
 // 1 · Was auf Tippen reagiert, muss auch die Tastatur erreichen.
 const F='a[href],button,input,select,textarea,summary,[tabindex],label,[contenteditable]'
 for(const e of document.body.querySelectorAll('*')){
  if(e.closest('svg')&&e.localName!=='svg'||!da(e))continue
  const cur=getComputedStyle(e).cursor==='pointer'&&getComputedStyle(e.parentElement).cursor!=='pointer'
  if((e.onclick||cur)&&!e.closest(F)&&!e.querySelector(F)&&!e.closest(ABKUERZUNG))out.add('Nur mit Finger oder Maus: '+wer(e))
 }
 // 2 · Kontrast der Schrift, soweit der Grund eine Farbe ist
 const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});cv.canvas.width=cv.canvas.height=1
 const memo=new Map,rgba=s=>{if(!memo.has(s)){cv.clearRect(0,0,1,1);cv.fillStyle=s;cv.fillRect(0,0,1,1);const d=cv.getImageData(0,0,1,1).data;memo.set(s,[d[0],d[1],d[2],d[3]/255])}return memo.get(s)}
 const auf=(o,u)=>[0,1,2].map(i=>o[i]*o[3]+u[i]*(1-o[3])),lum=c=>{const[r,g,b]=c.map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b}
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 for(let t;(t=w.nextNode());){
  const e=t.parentElement;if(!/[\p{L}\p{N}]/u.test(t.data)||!e||e.closest('script,style,svg,.vh,[aria-hidden=true],:disabled,[aria-disabled=true],.cg-wrap')||!da(e))continue
  const s=getComputedStyle(e);let lagen=[],bild=false,op=1,abs=false
  for(let p=e;p;p=p.parentElement){
   const c=getComputedStyle(p);op*=+c.opacity;if(c.backgroundImage!=='none'){bild=true;break}
   const b=rgba(c.backgroundColor);if(b[3])lagen.push(b);if(b[3]===1)break
   if(c.position==='absolute'||c.position==='fixed')abs=true
  }
  if(bild||abs)continue
  let grund=rgba(getComputedStyle(document.documentElement).backgroundColor);grund=grund[3]?grund.slice(0,3):[255,255,255]
  for(const l of lagen.reverse())grund=auf(l,grund)
  const v=rgba(s.color),vorn=auf([v[0],v[1],v[2],v[3]*op],grund),[a,b]=[lum(vorn),lum(grund)].sort((x,y)=>y-x),k=(a+.05)/(b+.05),px=parseFloat(s.fontSize),gross=px>=24||px>=18.66&&+s.fontWeight>=700
  if(k<(gross?3:4.5)-.05)out.add(`Kontrast ${k.toFixed(1)}: ${wer(e)} „${t.data.trim().slice(0,24)}“`)
 }
 return[...out]
}
module.exports=async page=>[...await namen(page),...await page.evaluate(imBild)]
