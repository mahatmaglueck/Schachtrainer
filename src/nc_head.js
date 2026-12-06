(function(){
 const NC=window.__NC||{};
 // Jede Anfrage an die eigene App trägt das Nextcloud-Sicherheitstoken (Schutz vor CSRF)
 const _fetch=window.fetch.bind(window);
 window.fetch=function(u,o){
  const s=typeof u=='string'?u:(u&&u.url)||'';
  if(!/^[a-z]+:\/\//i.test(s)||s.startsWith(location.origin)){o=Object.assign({},o||{});o.headers=Object.assign({},o.headers||{},{requesttoken:NC.rt||''})}
  return _fetch(u,o)};
})();
