(function(){
 const NC=window.__NC||{};
 /* Was die App im Browser merkt, gehört zu einem Konto. Ist inzwischen ein anderes angemeldet, fängt sie leer an und holt dessen Stand vom Server.
    Schlüssel mit Doppelpunkt nennen ihr Konto selbst (Lernkarten, Kalender, noch nicht gespeicherte Partien) und bleiben liegen. */
 try{
  const s=localStorage,was=s.getItem('ot-konto');
  if(NC.uid&&was!==NC.uid){
   if(was)for(const k of Object.keys(s))if(/^ot-[^:]*$/.test(k))s.removeItem(k);
   s.setItem('ot-konto',NC.uid)}
 }catch(e){}
 // Jede Anfrage an die eigene App trägt das Nextcloud-Sicherheitstoken (Schutz vor CSRF)
 const _fetch=window.fetch.bind(window);
 window.fetch=function(u,o){
  const s=typeof u=='string'?u:(u&&u.url)||'';
  if(!/^[a-z]+:\/\//i.test(s)||s.startsWith(location.origin)){o=Object.assign({},o||{});o.headers=Object.assign({},o.headers||{},{requesttoken:NC.rt||''})}
  return _fetch(u,o)};
})();
