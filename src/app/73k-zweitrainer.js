/* ================= Zwei Trainer (Wunsch von René, 30.12.2026, Ticket 249) =================
   Beim Lernen zu zweit hat jede Person ihren eigenen Trainer. Er spricht nur mit ihr, in seinem Ton. Was beiden gilt, der Anfang und
   das Ende, sagt einer von ihnen für beide. Neben seinem Namen steht, wen er meint.
   An einem Gerät wählt man den Trainer der anderen Person aus denen, die das angemeldete Konto freigeschaltet hat. Über Nextcloud hat
   jeder den aus dem eigenen Konto, der Server reicht nur dessen Kennung weiter (Notiz „c“).

   Die Neckereien stehen in einer Tabelle (Idee von René): Trainer 1, Trainer 2, Anlass, Satz, Antwort. Die Texte liegen in
   l10n/texts.csv unter zc.<Anlass>.<Trainer 1> für alle Gegenüber und zc.paar.<Trainer 1>.<Trainer 2> für genau diese beiden.
   Wann eine kommt, folgt aus Übung, Durchgang und Zugzahl. So sehen beide Geräte dieselbe. */
const ZC_ALLE = ['gustav', 'erna', 'theo', 'fridolin', 'irina'];
// Was am Brett passiert ist. Die erste passende Zeile gilt.
const ZC_ANLASS = [
  ['schach', m => /[+#]/.test(m.san)],
  ['rochade', m => /[kq]/.test(m.flags)],
  ['schlag', m => !!m.captured],
  ['feld', m => /^[de][45]$/.test(m.to)],
];
// Je Paar beginnt immer derselbe, der andere antwortet (zc.paar.….a).
const ZC_PAARE = [
  'gustav.erna',
  'theo.gustav',
  'gustav.fridolin',
  'irina.gustav',
  'erna.theo',
  'fridolin.erna',
  'erna.irina',
  'fridolin.theo',
  'theo.irina',
  'irina.fridolin',
];
// Sein Ton beim Lernen, aus den Sätzen, die er in Partien sagt. Hier zählen nur solche, die nichts über die Stellung behaupten.
const ZC_TON = { gustav: [3, 0], erna: [0, 2], theo: [0], fridolin: [3, 1], irina: [1, 1] };

/* ---------- Wer trainiert wen? ---------- */
const zcFrei = () => COACHES.filter(c => ZC_ALLE.includes(c.id) && !hjLocked(c.id));
// Der Trainer der Person, die am selben Gerät mitspielt. Ohne eigene Wahl ein anderer als der eigene.
function zcGast() {
  const F = zcFrei(),
    ich = coach();
  return F.find(c => c.id === ls.get('ot-duo-co')) || F.find(c => c.id !== ich.id) || ich;
}
const zcEigen = () => (coOnL() ? coach().id : '');
function zcTrainer(c) {
  if (c === ZZ.ich) return coach();
  return ZZ.fern ? COACHES.find(x => x.id === ZZ.fern.d.coach?.[1]) : zcGast();
}
function zcZwei() {
  const b = mode === 'duo' && ZZ.lern && coOnL() && zcTrainer(zzAnders(ZZ.ich));
  return !!b && b.id !== coach().id;
}
const zcNach = n => (n % 2 ? 'w' : 'b'); // Wer den letzten von n Zügen gemacht hat
/* Wer gerade spricht: {c: Trainer, wen}. person: wem der Satz gilt, ohne Angabe beiden. Am eigenen Gerät spricht immer der eigene. */
function zcSpricht(person, n = zzZahl()) {
  if (!zcZwei()) return { c: coach(), wen: '' };
  const f = ZZ.fern ? ZZ.ich : person || (n ? zcNach(n) : 'w');
  return { c: zcTrainer(f), wen: person ? T('zc.fuer', { n: zzName(f) }) : T('zc.alle') };
}
// Der Satz in der Blase: ein Hinweis gilt der Person am Zug, die Erklärung der, die eben gezogen hat, Anfang und Ende gelten beiden.
function zcBlase(bis, wort) {
  const L = ZZ.lern;
  return zcSpricht(
    wort ? (L.fertig || wort === L.start || (L.l.meister && !msOffen(L)) ? '' : ZZ.g.turn()) : zcNach(bis),
    bis,
  );
}
const zcName = r => esc(r.c.n) + (r.wen ? ` <small class="zcWen">${esc(r.wen)}</small>` : '');
const zcTon = (c, k) => (ZC_TON[c.id]?.[k] == null ? '' : trRaw(c[k ? 'cr' : 'pr'][ZC_TON[c.id][k]]));
// Allein gefunden: jedes zweite Mal ein kurzes Lob
function zcLob(L, i, wer) {
  L.lob = null;
  if (!zcZwei() || (ZZ.fern && wer !== ZZ.ich) || L.st !== 'guide' || L.fehl[i] || L.tipps.has(i) || i % 4 > 1) return;
  L.lob = { n: i + 1, t: zcTon(zcTrainer(wer), 0) };
}
const zcTadel = () => (zcZwei() && (!ZZ.fern || zfDran()) ? zcTon(zcTrainer(ZZ.g.turn()), 1) : '');

/* ---------- Neckereien ---------- */
const zcKurz = id => T('kz.co.' + id);
// Was nach n Zügen anlag, als Schlüssel der Tabelle
function zcAnlass(n) {
  const m = ZZ.g.history({ verbose: true })[n - 1];
  return ZC_ANLASS.find(([, ja]) => ja(m))?.[0] || 'eroeffnung';
}
// Beginnt nach n Zügen eine Neckerei? Zweimal je Durchgang: zuerst zu Zug, Feld oder Eröffnung, später zwischen genau diesen beiden.
function zcBeginnt(n) {
  const L = ZZ.lern,
    s = ZZ.fern ? ZZ.fern.id * 7 + ZZ.fern.run : L.los,
    eins = 3 + (s % 3),
    zwei = eins + 4 + (s % 2),
    von = zcTrainer(zcNach(n)).id,
    an = zcTrainer(zzAnders(zcNach(n))).id,
    paar = `${von}.${an}`;
  if (n === eins) return { von, an, k: `zc.${zcAnlass(n)}.${von}`, a: `zc.antwort.${an}.${(s % 2) + 1}` };
  // Beginnt in diesem Paar der andere, wartet die Neckerei einen Zug.
  return (n === zwei || n === zwei + 1) && ZC_PAARE.includes(paar)
    ? { von, an, k: 'zc.paar.' + paar, a: `zc.paar.${paar}.a` }
    : null;
}
// Was jetzt dasteht: {c, t}
function zcNeckt(n, bis) {
  const L = ZZ.lern;
  if (bis !== n || !n || L.versuch || L.l.falle || L.l.meister || emStand()?.offen || !zcZwei()) return null;
  let von, an, k;
  if (L.fertig) {
    // Das Schlusswort hat einer für beide gesagt, das letzte hat der andere.
    von = zcTrainer(ZZ.fern ? zzAnders(ZZ.ich) : zzAnders(zcNach(n))).id;
    an = zcTrainer(ZZ.fern ? ZZ.ich : zcNach(n)).id;
    k = 'zc.ende.' + von;
  } else {
    // Nach einer Abweichung vom Weg der Variante schweigen beide.
    if (gaZuege().some((u, i) => u !== L.l.uci[i])) return null;
    const jetzt = zcBeginnt(n),
      eben = !jetzt && n > 1 && zcBeginnt(n - 1);
    if (!jetzt && !eben) return null;
    von = jetzt ? jetzt.von : eben.an;
    an = jetzt ? jetzt.an : eben.von;
    k = jetzt ? jetzt.k : eben.a;
  }
  const f = ZZ.g.history({ verbose: true })[n - 1].to;
  return {
    c: COACHES.find(c => c.id === von),
    // Wen er meint, sagt schon der Satz.
    t: T(k, { n: zcKurz(an), f, e: tdKurz(trRaw(L.l.name)) }),
  };
}
const zcNeckHTML = r =>
  r
    ? `<div class="obub mini zcNeck"><span class="obav" aria-hidden="true"${hjAv(r.c.id)}></span><div class="obtx"><b>${esc(r.c.n)}</b><p>${esc(r.t)}</p></div></div>`
    : '';

/* ---------- Wahl auf der Startseite ---------- */
// Nur an einem Gerät, und nur, wenn es etwas zu wählen gibt. Ohne data-cp, sonst öffnete ein Tipp aufs Gesicht das Profil.
const zcFelder = () =>
  coOnL() && zcFrei().length > 1
    ? `<div class="zzTeil" id="zcWahl"><p class="ngl" id="zcH"></p><div class="zcReihe" role="group" aria-labelledby="zcH">${zcFrei()
        .map(
          c =>
            `<button type="button" class="kr" data-co2="${c.id}" aria-label="${esc(exCo(c.id).n)}" title="${esc(exCo(c.id).n)}"><span class="coav" aria-hidden="true"${hjAv(c.id).replace(/ data-cp="[^"]*"/, '')}></span></button>`,
        )
        .join('')}</div></div>`
    : '';
function zcMalen(p, zeigen, n) {
  const el = p.querySelector('#zcWahl');
  if (!el) return;
  const c = zcGast();
  el.classList.toggle('hide', !zeigen);
  $('zcH').textContent = T('zc.wahl', { n, t: zcKurz(c.id) });
  el.querySelectorAll('[data-co2]').forEach(b => {
    b.classList.toggle('on', b.dataset.co2 === c.id);
    b.setAttribute('aria-pressed', b.dataset.co2 === c.id);
  });
}
