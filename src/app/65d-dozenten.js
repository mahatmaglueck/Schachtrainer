/* ================= Dozenten-Bereich =================
   Zugang im Kopf des eigenen Profils, nur für Gruppenadministration in Nextcloud. Der Server prüft das bei jeder Abfrage noch einmal
   (GroupController). Bisher steht hier die Übersicht der eigenen Gruppen mit ihren Mitgliedern. */
const dzKnopf = () =>
  window.__NC?.teach
    ? `<button type="button" class="tdStreak" id="prDozent" title="${esc(T('dz.title'))}">${icon('users')}<span>${esc(T('dz.title'))}</span></button>`
    : '';
function dzGruppe(g) {
  const n = g.members.length;
  return `<section class="dzGruppe"><h3 class="gl-h">${esc(g.name)}</h3><p class="hint">${esc(T('dz.count', { n: g.more ? n + '+' : n }))}</p>${
    n
      ? `<ul class="dzListe">${g.members.map(m => `<li><span class="cprav">${ncBild(m.uid, m.name, 64)}</span><span>${esc(m.name)}</span></li>`).join('')}</ul>`
      : ''
  }</section>`;
}
async function dzOpen() {
  const w = hjPage('dozw', esc(T('dz.title')), `<p class="hint" role="status">${esc(T('dz.load'))}</p>`),
    box = w.querySelector('.ced-b');
  try {
    const { groups } = await api('/api/groups');
    box.innerHTML = groups.map(dzGruppe).join('');
  } catch (e) {
    box.innerHTML = `<p class="hint" role="alert">${esc(T('dz.fail'))}</p>`;
  }
}
