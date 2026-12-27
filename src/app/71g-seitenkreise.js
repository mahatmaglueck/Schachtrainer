/* ================= Ein Brett, ein Menüband je Titel =================
   Wunsch von René, 27.12.2026: Jedes Brett ist gleich aufgebaut, nur das Band darunter richtet sich nach dem Titel.
   Feste Plätze vorn: Trainer, elektronisches Brett, Hilfe. Danach die Werkzeuge und das Eigene der Seite, sie rücken auf.
   Am Ende höchstens ein goldener Knopf mit Text. Darunter stehen nur noch Sprechblasen, Rückmeldung und die Aufgabe selbst.
   KS_BAND ist die eine Liste dafür. Ein Eintrag im Band:
   paar 1 und 2 sind zusammen ein Umschalter mit Wörtern.
   k Name, ic Zeichen oder bild, t Wort, an gewählt, n kleine Zahl, gold Hauptknopf, f was geschieht, attr weitere Merkmale.
   feld öffnet stattdessen ein Feld unter der Reihe (33c-brettfeld.js): eine Funktion mit HTML (dazu bind für ihre Knöpfe)
   oder die Kennung eines Bausteins aus dem Gerüst (.krHeim). Der wird hineingesetzt und kommt danach an seinen Platz zurück. */
const KS = { L: [] };
const KS_BAND = [
  [() => document.body.classList.contains('gameEnd') && game?.__schritte, () => game.__schritte],
  [() => ['auto', 'man'].includes(view) && ['learn', 'drill', 'play'].includes(mode), () => ksEroeffnung()],
  [() => view === 'gegner' && mode === 'prep' && PR.c, () => ksGegner()],
  [() => mode === 'endg' && !timedEnd, () => ksEndspiel()],
  [() => mode === 'gm' && GMR, () => GMR.taten || []],
  [() => mode === 'discuss' && RN, () => RN.taten || []],
  [() => mode === 'tactic', () => ksTaktik()],
];
const ksListe = () => KS_BAND.find(([wann]) => wann())?.[1]() || [];
const ksEndspiel = () => [
  { k: 'weg', ic: 'route', t: T('end.way'), feld: () => endWay(ENDG[EG.i]) },
  { k: 'liste', ic: 'rook', t: trRaw('Grundendspiele'), feld: 'endbody' },
];
// „Deine Fehler“ hat vier Arten. Fehlt der Aufgabenvorrat auf dem Server, lädt ihn der goldene Knopf.
function ksTaktik() {
  if (TC.p?.lp || epRun) return [];
  if (TC.own)
    return [
      { k: 'arten', ic: 'target', t: T('own.title') + ' · ' + ownFilter(TC.own.t), feld: ownHTML, bind: ownBind },
    ];
  return [
    TC.info &&
      !TC.info.count &&
      !TC.info.job.running && { k: 'laden', gold: true, ic: 'download', t: trRaw('Aufgaben laden'), f: tacLoad },
  ];
}
// In einer Lektion bleibt sie dabei bestehen: zurück geht es in die Stufe, aus der man kam.
function ksWechsel() {
  const o = olActive(),
    zu = mode === 'learn' ? 'drill' : 'learn';
  if (!o) return $('mode').querySelector(`[data-m=${zu}]`).click();
  const stage = zu === 'learn' ? 'see' : o.zurueck || (hjMis('line')?.task.count ? 'recall' : 'guide');
  olStart({ ...o, stage, zurueck: zu === 'learn' ? o.stage : undefined }, !!HJ.train);
}
function ksEroeffnung() {
  const selbst = mode !== 'learn',
    kurs = olActive(),
    pruefung = kurs?.stage === 'recall' && !kurs.done,
    neu = mode !== 'play' && !kurs && !$('olNext').classList.contains('hide'),
    farbe = c => trRaw(c === 'b' ? 'Schwarz' : 'Weiß');
  return [
    // Ziehen ⇄ Erklären: ein Umschalter. Genau einer der beiden ist an, ein Tipp irgendwo darauf wechselt.
    { k: 'selbst', paar: 1, ic: 'pawn', t: trRaw('Ziehen'), an: selbst, f: ksWechsel },
    { k: 'erklaert', paar: 2, ic: 'route', t: T('review.explain'), an: !selbst, f: ksWechsel },
    mode !== 'learn' &&
      !kurs && {
        k: 'farbe',
        html: `<span class="krFarbe ${side}" aria-hidden="true"></span>`,
        t: trRaw('Deine Farbe:') + ' ' + farbe(side),
        f: () =>
          $('col')
            .querySelector(`[data-c=${side === 'w' ? 'b' : 'w'}]`)
            .click(),
      },
    {
      k: 'rep',
      ic: 'book',
      t: T('sub.openings'),
      n: srsCount(),
      f: () =>
        lwPage(
          REP.findIndex(r => r.line === line),
          null,
        ),
    },
    // In der Prüfung zeigt das Brett keine Pfeile, und die PGN verriete die Lösung. Knöpfe ohne Wirkung gibt es nicht.
    !pruefung && line.ann && { k: 'pfeile', ic: 'pfeil', t: trRaw('Pfeile'), an: arrowsOn, f: pfeileUm },
    !pruefung && {
      k: 'pgn',
      ic: 'copy',
      t: trRaw('PGN kopieren'),
      f: () => pgnKopie(pgn(), trRaw('Kopiert ✓')),
    },
    view === 'man' && { k: 'katalog', ic: 'edit', t: trRaw('Individuell') + ' · ' + trRaw('Ändern'), feld: 'pickbody' },
    ...(kurs?.taten || []),
    neu && { k: 'weiter', gold: true, t: $('olNext').textContent, f: () => $('olNext').click() },
  ];
}
function ksGegner() {
  const c = PR.c,
    frei = PR.mode === 'explore' && !PR.drill && !PR.gtPlan,
    zug = frei && PR.data && PR.g.history().length,
    lernen = trRaw('Lernen') + ' · ' + trRaw('Üben');
  return [
    // Ein Gesicht führt überall in der App zum Profil.
    { k: 'profil', bild: c, t: T('pr.title') + ' · ' + c.n, f: () => cpOpen(c.id) },
    { k: 'wahl', ic: 'user', t: trRaw('Gegner wechseln'), f: () => openPicker('gegner') },
    { k: 'spiel', ic: 'swords', t: trRaw('Spielen'), f: () => newBotGame(c) },
    frei && !CO.on && { k: 'frage', ic: 'message', t: trRaw('Trainer fragen'), f: () => coChat() },
    !frei && {
      k: 'erkunden',
      ic: 'compass',
      t: trRaw('Erkunden'),
      f: () => {
        PR.gtPlan = false;
        prepExplore();
        renderGegner();
      },
    },
    { k: 'ueben', gold: frei && !zug, ic: 'target', t: lernen, feld: 'gtrain' },
    zug && { k: 'abhier', gold: true, ic: 'swords', t: trRaw('Spielen ab hier'), f: prepB },
  ];
}
function ksPaint() {
  KS.L = ksListe().filter(Boolean);
  krSetzen(
    $('krSeite'),
    KS.L.filter(x => !x.gold)
      .map(x => (x.paar === 1 ? '<span class="krPaar">' : '') + ksKnopf(x) + (x.paar === 2 ? '</span>' : ''))
      .join(''),
  );
  krSetzen(
    $('krGold'),
    KS.L.filter(x => x.gold)
      .map(ksKnopf)
      .join(''),
  );
}
function ksKnopf(x) {
  const zustand =
      (x.id ? ` id="${x.id}"` : '') +
      (x.ic ? ` data-ic="${x.ic}"` : '') +
      (x.attr ? ' ' + x.attr : '') +
      (x.feld ? ` aria-expanded="${BD.open?.id === 'ks-' + x.k}" aria-controls="bdTool"` : '') +
      ('an' in x ? ` aria-pressed="${!!x.an}"` : ''),
    wort = x.t + (x.n ? ` (${x.n})` : ''),
    bild =
      x.html ||
      (x.bild
        ? `<span class="krBild krWer"${hjAv(x.bild.id).replace(/ data-cp="[^"]*"/, '')}>${esc(x.bild.e)}</span>`
        : icon(x.ic));
  if (x.paar) return `<button type="button" class="krSeg" data-kr="${x.k}"${zustand}>${esc(x.t)}</button>`;
  if (x.gold)
    return `<button type="button" class="btn pri krText" data-kr="${x.k}"${zustand}>${esc(x.t)}<span class="krZei" aria-hidden="true">${icon(x.ic || 'forward')}</span></button>`;
  return `<button type="button" class="kr" data-kr="${x.k}"${zustand} aria-label="${esc(wort)}" title="${esc(wort)}">${bild}${x.n ? `<span class="krZahl" aria-hidden="true">${x.n}</span>` : ''}</button>`;
}
function ksTipp(k, el) {
  const x = KS.L.find(x => x.k === k);
  if (!x) return false;
  if (x.feld) ksFeld(x);
  else x.f(el);
  return true;
}
function ksFeld(x) {
  const id = 'ks-' + x.k;
  if (bdToggle(id)) return;
  const teil = typeof x.feld === 'string' ? $(x.feld) : null,
    heim = teil?.parentElement;
  const w = bdPanel(id, esc(x.t), teil ? '' : x.feld(), still => {
    if (teil) heim.append(teil);
    krPaint();
    if (!still && document.activeElement === document.body)
      krFokus(document.querySelector(`#spKreise [data-kr="${x.k}"]`));
  });
  if (teil) w.querySelector('.ced-b').append(teil);
  x.bind?.(w);
  krPaint();
  bdShow();
}
// Von außen öffnen, wenn der Knopf dafür gerade da ist und kein anderes Feld offen steht.
function ksAuf(k) {
  ksPaint();
  const x = !BD.open && KS.L.find(x => x.k === k);
  if (x) ksFeld(x);
}
// Etwas im Feld gewählt: Es hat seinen Dienst getan.
function ksZu() {
  if (BD.open?.id.startsWith('ks-')) BD.open.__close();
}
// Der Inhalt eines offenen Felds folgt dem Brett: der Weg im Endspiel, der Zug in der Nachbesprechung.
function ksNeu(k) {
  const x = BD.open?.id === 'ks-' + k && KS.L.find(x => x.k === k);
  if (!x || typeof x.feld !== 'function') return;
  BD.open.querySelector('.ced-b').innerHTML = x.feld();
  x.bind?.(BD.open);
}
{
  const k0 = krPaint;
  krPaint = function () {
    k0.apply(this, arguments);
    ksPaint();
  };
  for (const name of ['draw', 'olNextPaint', 'renderGegner']) {
    const f0 = { draw, olNextPaint, renderGegner }[name],
      f = function () {
        const r = f0.apply(this, arguments);
        ksPaint();
        return r;
      };
    if (name === 'draw') draw = f;
    else if (name === 'olNextPaint') olNextPaint = f;
    else renderGegner = f;
  }
}
