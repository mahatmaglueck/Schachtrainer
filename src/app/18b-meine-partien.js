/* ===== Profil → Meine Partien: der einzige Ort für Spielkonten, Import und Partienliste =====
   Unterseite im Profil (#pview in #tview). Andere Bereiche verweisen nur hierher (data-pvgo, goPartien).
   Die Liste (#gld) und die Abruflogik stammen aus server_list.js (srvPv…), ohne Server bleibt der PGN-Weg. */
const PV={on:false,sel:null,y:0};
function goPartien(){
 PV.on=true
 if(view!=='coach')setView('coach');else pvApply()
 window.scrollTo(0,0)
 $('pvh')?.focus({preventScroll:true})
}
function pvApply(){
 const tv=$('tview');if(!tv)return
 tv.classList.toggle('pvon',PV.on)
 $('pview').classList.toggle('hide',!PV.on)
 if(PV.on)pvRender()
}
function pvBack(){PV.on=false;pvApply();window.scrollTo(0,0);$('tvgames')?.focus({preventScroll:true})}
function pvRender(){
 if(typeof srvPvRender==='function'){srvPvRender();return}
 $('pvnames').innerHTML=`<p class="hint">${esc(stT(['Partien speichern und von Lichess oder Chess.com holen geht mit deinem Server. Eine PGN kannst du trotzdem öffnen.','Saving games and fetching them from Lichess or Chess.com needs your server. You can still open a PGN.']))}</p>`
 $('pvgo').classList.add('hide');$('pvacct').classList.add('hide')
}
/* Profilzeile: immer sichtbar, direkt unter dem Profilkopf */
function tvGamesRow(){
 const b=$('tvgames'),g=$('tvgrid');if(!b)return
 if(g&&b.previousElementSibling!==g)g.after(b)
 const sub=typeof srvPvSub==='function'?srvPvSub():''
 b.innerHTML=`${icon('book')}<span class="tgh"><b>${esc(stT(['Meine Partien','My games']))}</b><small>${esc(stT(['Konten, Import und Analyse','Accounts, import and analysis']))}</small>${sub?`<small>${esc(sub)}</small>`:''}</span>${icon('chevron')}`
}
$('tvgames').onclick=goPartien
$('pvback').onclick=pvBack
$('pvacct').onclick=()=>gTab('acc')
$('pvpgn').onclick=()=>gTab('pgn')
document.addEventListener('click',e=>{const b=e.target.closest('[data-pvgo]');if(b){e.preventDefault();goPartien()}})
/* Der Reiter „Profil“ führt immer zur Profil-Übersicht zurück */
document.querySelector('#sw [data-v="trainer"]')?.addEventListener('click',()=>{if(PV.on){PV.on=false;setTimeout(pvApply,0)}},true)
