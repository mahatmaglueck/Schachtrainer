/* ================= Brett und Figuren =================
   Eine Seite im Profil. Die Vorschau erbt Farben und Bilder über data-pieces, ganz ohne eigene Regeln. */
function lookStrip(id){
 const cells=[...'kqrbnp'].flatMap((k,i)=>[0,1].map(row=>[row,i,k])).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 return `<div class="mb" data-pieces="${id}" aria-hidden="true">${cells.map(([row,i,k])=>`<i class="${(row+i)%2?'d':'l'}"><b class="${row?'w':'b'} p${k}"></b></i>`).join('')}</div>`
}
function lookSet(id){
 ls.set('ot-pieces',id)
 document.documentElement.dataset.pieces=lookId()
 lookRow()
}
function lookRow(){
 const b=$('lookb')
 b.querySelector('b').textContent=T('look.title')
 b.querySelector('small').textContent=T('look.'+lookId())
}
function lookOpen(){
 const w=hjPage('lookw',esc(T('look.title')),`<fieldset class="lookSet"><legend class="vh">${esc(T('look.title'))}</legend>${LOOKS.map(id=>`<label class="lookOpt">${lookStrip(id)}<span><input type="radio" name="look" value="${id}"${id===lookId()?' checked':''}><b>${esc(T('look.'+id))}</b><small>${esc(T('look.'+id+'.about'))}</small></span></label>`).join('')}</fieldset>
 <label class="cochk"><input type="checkbox" id="lookSound"${tonOn()?' checked':''}><span>${esc(T('sound.board'))}</span></label>`)
 w.querySelectorAll('[name=look]').forEach(r=>r.onchange=()=>{lookSet(r.value);ton('zug')})
 $('lookSound').onchange=e=>{ls.set('ot-sound',e.target.checked?'1':'0');tonWake();ton('zug')}
}
$('lookb').onclick=lookOpen
lookRow()
