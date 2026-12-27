/* ================= Was eine Seite außer dem Brett anbietet =================
   Wunsch von René, 27.12.2026: Unter den Kreisen steht kein Menü mehr. Eröffnungen, Gegnervorbereitung, Endspiele und
   Nachspielen nennen hier ihre Kreise (#krSeite, vor den Werkzeugen) und ihren Hauptknopf (#krGold). Ein Eintrag:
   k Name, ic Zeichen oder bild, t Wort, an gewählt, n kleine Zahl, gold der eine Hauptknopf mit Text, f was geschieht.
   feld öffnet stattdessen ein Feld unter der Reihe (33c-brettfeld.js): eine Funktion mit HTML oder die Kennung eines Bausteins
   aus dem Gerüst (.krHeim). Der wird hineingesetzt und kommt danach an seinen Platz zurück, so bleibt jeder Knopf darin, wie er ist. */
const KS = { L: [] };
function ksListe() {
  if (['auto', 'man'].includes(view) && ['learn', 'drill', 'play'].includes(mode)) return ksEroeffnung();
  if (view === 'gegner' && mode === 'prep' && PR.c) return ksGegner();
  if (mode === 'endg' && !timedEnd) return [{ k: 'weg', ic: 'route', t: T('end.way'), feld: () => endWay(ENDG[EG.i]) }];
  if (mode === 'gm' && GMR) return GMR.taten || [];
  return [];
}
function ksEroeffnung() {
  const selbst = mode === 'drill',
    kurs = olActive(),
    neu = !kurs && !$('olNext').classList.contains('hide'),
    farbe = c => trRaw(c === 'b' ? 'Schwarz' : 'Weiß');
  return [
    {
      k: 'selbst',
      ic: 'pawn',
      t: trRaw('Selbst ziehen'),
      an: selbst,
      f: () =>
        $('mode')
          .querySelector(`[data-m=${selbst ? 'learn' : 'drill'}]`)
          .click(),
    },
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
    { k: 'rep', ic: 'book', t: T('train.repertoire'), n: srsCount(), feld: 'repFeld' },
    view === 'man' && {
      k: 'katalog',
      ic: 'edit',
      t: trRaw('Individuell') + ' · ' + trRaw('Ändern'),
      an: !$('pickbody').classList.contains('hide'),
      f: () => {
        const auf = $('pickbody').classList.contains('hide');
        pickOpen(auf);
        krPaint();
        if (auf) $('manbox').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
      },
    },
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
    zug && { k: 'abhier', gold: true, t: trRaw('Spielen ab hier'), f: prepB },
  ];
}
function ksPaint() {
  KS.L = ksListe().filter(Boolean);
  krSetzen(
    $('krSeite'),
    KS.L.filter(x => !x.gold)
      .map(ksKnopf)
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
      (x.feld ? ` aria-expanded="${BD.open?.id === 'ks-' + x.k}" aria-controls="bdTool"` : '') +
      ('an' in x ? ` aria-pressed="${!!x.an}"` : ''),
    wort = x.t + (x.n ? ` (${x.n})` : ''),
    bild =
      x.html ||
      (x.bild
        ? `<span class="krBild krWer"${hjAv(x.bild.id).replace(/ data-cp="[^"]*"/, '')}>${esc(x.bild.e)}</span>`
        : icon(x.ic));
  if (x.gold) return `<button type="button" class="btn pri krText" data-kr="${x.k}"${zustand}>${esc(x.t)}</button>`;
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
      document.querySelector(`#spKreise [data-kr="${x.k}"]`)?.focus({ preventScroll: true });
  });
  if (teil) w.querySelector('.ced-b').append(teil);
  krPaint();
  bdShow();
}
// Etwas im Feld gewählt: Es hat seinen Dienst getan.
function ksZu() {
  if (BD.open?.id.startsWith('ks-')) BD.open.__close();
}
// Der Weg im Endspiel zeigt nach jedem Zug den Schritt, der jetzt dran ist.
function ksNeu(k) {
  const x = BD.open?.id === 'ks-' + k && KS.L.find(x => x.k === k);
  if (x && typeof x.feld === 'function') BD.open.querySelector('.ced-b').innerHTML = x.feld();
}
{
  const k0 = krPaint;
  krPaint = function () {
    k0.apply(this, arguments);
    ksPaint();
  };
  for (const name of ['draw', 'renderRepList', 'renderGegner']) {
    const f0 = { draw, renderRepList, renderGegner }[name],
      f = function () {
        const r = f0.apply(this, arguments);
        ksPaint();
        return r;
      };
    if (name === 'draw') draw = f;
    else if (name === 'renderRepList') renderRepList = f;
    else renderGegner = f;
  }
}
