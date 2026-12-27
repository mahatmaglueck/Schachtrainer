/* ================= Menschlichkeit =================
   Der Server prüft die Partien leise im Hintergrund (lib/Service/Humanness.php). Hier steht nur, was dabei herauskam:
   eine Prozentzahl je Spieler und Bot am Profilbild, für alle dieselbe, der Orden bei vollen 100 und die Karte mit dem Verlauf bei dir und den Bots.
   In der App steht nur die Zahl, keine Erklärung (René, 27.12.2026). Wie sie entsteht, steht in docs/menschlichkeit.md. */
let HM = null,
  hmAt = 0,
  hmWait = null;
// Holt den Stand, wenn ein Profil aufgeht. Was schon da ist, bleibt fünf Minuten gültig.
function hmLoad(done) {
  if (!window.__SERVER || typeof api !== 'function') return;
  // Läuft die Anfrage schon, zeichnet sich auch das zweite Profil nach.
  if (hmWait) {
    hmWait.add(done);
    return;
  }
  if (Date.now() - hmAt < 3e5) return;
  hmAt = Date.now();
  const wait = (hmWait = new Set([done]));
  api('/api/human')
    .then(d => {
      if (!d?.me) return;
      HM = d;
      hmWait = null;
      wait.forEach(f => f());
    })
    .catch(stErr)
    .finally(() => {
      if (hmWait === wait) hmWait = null;
    });
}
const hmBot = c => HM?.bots?.[spKey(c).toLowerCase()];
const hmMedal = pct => (pct === 100 ? [['human', T('hm.medal')]] : []);
// Prozent eines Spielers dieser Nextcloud: aus den eigenen Partien oder aus der Rangliste
const hmOf = uid => (uid ? (HM?.people?.[uid] ?? HJ.board?.list?.find(r => r.uid === uid)?.human) : undefined);
const hmMine = () => HM?.me?.now ?? HJ.board?.list?.find(r => r.me)?.human ?? hmOf(window.__NC?.uid);
const hmPct = pct =>
  pct == null
    ? ''
    : `<span class="hmPct" role="img" aria-label="${esc(T('hm.title') + ' ' + pct + ' %')}" title="${esc(T('hm.title'))}">${pct} %</span>`;
// Streifen im Profilbild: bei allen, gegen die man hier spielen kann. Ohne genug Partien steht dort „–“ wie bei der Elo.
const hmStrip = pct =>
  pct === undefined
    ? ''
    : hmPct(pct) ||
      `<span class="hmPct" role="img" aria-label="${esc(T('hm.title') + ' –')}" title="${esc(T('hm.title'))}">– %</span>`;
// Bild eines Mitspielers mit seiner Prozentzahl, für Partieliste und Brettkopf
const hmFace = uid => `<span class="hmFace">${tchBild(uid)}${hmPct(hmOf(uid))}</span>`;
/* Verlauf auf fester Höhe von 0 bis 100 %. So sieht ein kleiner Knick auch klein aus. */
function hmChart(line) {
  if (line.length < 2) return '';
  const W = 300,
    y = v => (4 + (100 - v) * 0.72).toFixed(1),
    x = i => ((i / (line.length - 1)) * W).toFixed(1),
    pts = line.map((v, i) => x(i) + ',' + y(v)).join(' ');
  return `<div class="hmChart" role="img" aria-label="${esc(T('hm.title') + ': ' + line.map(v => v + ' %').join(', '))}"><span class="hmY" aria-hidden="true"><i>100 %</i><i>50 %</i><i>0 %</i></span><svg viewBox="0 0 ${W} 80" preserveAspectRatio="none" aria-hidden="true">${[100, 50, 0].map(v => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}"/>`).join('')}<polyline points="${pts}" vector-effect="non-scaling-stroke"/></svg><span class="hmX" aria-hidden="true"><i>${esc(T('hm.first'))}</i><i>${esc(T('hm.last'))}</i></span></div>`;
}
/* Karte im Profil: Zahl und Verlauf, sonst nichts. Einen Bot, der wie ein Mensch spielt, lobt die App.
   Ohne geprüfte Partie entfällt die Karte. Reicht es noch nicht, sagt sie, wie viele Partien fehlen. */
function hmCard(d, bot) {
  if (!d?.games) return [];
  const wait = d.now == null,
    left = T('hm.wait', { n: Math.max(1, ((bot ? HM.needBot : HM.need) || 6) - d.games) });
  return [
    [
      'human',
      T('hm.title'),
      (bot && d.now >= 90 ? `<p class="hmSay">${esc(T('hm.bot.hi', { n: bot }))}</p>` : '') +
        (wait ? `<p>${esc(left)}</p>` : hmChart(d.line) || prRow(T('hm.title'), d.now + ' %', d.now)),
      wait ? left : T('pr.lastn', { n: Math.min(10, d.games) }),
      { ic: 'user', n: wait ? '' : d.now + ' %' },
    ],
  ];
}
