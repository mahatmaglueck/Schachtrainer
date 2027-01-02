/* ================= Partien besprechen =================
   Lernende zeigen ihrem Dozenten eine eigene Partie, er schreibt zu einzelnen Zügen etwas dazu. Ohne diesen Schritt sieht er keine (Talks.php).
   Zeigen: Partieanalyse, Mehr, Teilen. Lesen: „Heute“, an der Stelle in der Partieanalyse und unter „Was sieht mein Dozent?“.
   x: {id, game (Nummer der eigenen Partie), white, black, event, date, result, side, moves, fen, notes:[[Halbzug, Text]], from oder by:{uid, name}}
   Halbzug 0 meint die ganze Partie. */

// Die Partie vom Analysebrett. Die eigene Seite heißt wie man selbst, gespeichert steht dort oft nur „Ich“.
function pbAus(g) {
  const H = g.headers,
    rein = k => (/^[?.\s]*$/.test(H[k] || '') ? '' : H[k]),
    name = c => (g.myKnown && g.my === c ? hjName() : rein(c === 'w' ? 'White' : 'Black'));
  return {
    game: g.srvId,
    white: name('w'),
    black: name('b'),
    event: '',
    date: rein('Date').replace(/\.\?\?/g, ''),
    result: rein('Result').replace('*', ''),
    side: g.my === 'b' ? 'b' : 'w',
    moves: g.uci.join(' '),
    notes: [],
    ...(g.fens[0] === new Chess().fen() ? {} : { fen: g.fens[0] }),
  };
}
const pbSagt = (von, text) =>
  `<div class="dzfSagt"><span class="cprav">${ncBild(von.uid, von.name, 64)}</span><p>${esc(text)}</p></div>`;
const pbText = (x, at) => x.notes.find(([k]) => k === at)?.[1] || '';
// Auf der Kachel ist wenig Platz: Von der eigenen Seite reicht der Vorname, der Gegner bleibt lesbar.
const pbKurz = x =>
  dzfTitel({ ...x, [x.side === 'b' ? 'black' : 'white']: dzVor(x[x.side === 'b' ? 'black' : 'white']) });
const pbWann = x => [gmWhen(x.date), x.result.replace(/1\/2/g, '½').replace('-', ':')].filter(Boolean).join(' · ');

// Eine gezeigte Partie: die Stelle der ersten Anmerkung, sonst der Schluss
function pbArt(x) {
  const U = x.moves.split(' '),
    L = U.slice(0, x.notes.find(([at]) => at)?.[0] ?? U.length);
  return { fen: tdFen(x.fen, L), last: L.at(-1).slice(0, 4), flip: x.side === 'b' };
}
// Neue Anmerkungen auf „Heute“ (dzCards)
const pbCards = () =>
  (SO.talks || []).map(x => ({
    id: 'pb-' + x.id,
    dz: true,
    nc: x.from,
    ic: 'users',
    rang: 0.4,
    pic: 'dorf3',
    art: pbArt(x),
    line: x.from.name,
    t: dzfTitel(x),
    p: T('pb.wrote', { n: dzVor(x.from.name) }),
    main: T('pb.read'),
    go: () => pbLesen(x),
  }));

/* ---------- In der Partieanalyse ---------- */
// Nur wer einen Dozenten hat, fragt nach Anmerkungen.
async function pbHolen(id) {
  if (!window.__SERVER) return;
  try {
    if (!SO.teachers) await dzLoad();
    if (!SO.teachers?.length) return;
    const L = (await api('/api/talks')).talks.filter(x => x.game === +id);
    if (+GV.srvId !== +id) return;
    GV.talks = L;
    renderZen();
  } catch (e) {
    stErr(e);
  }
}
// Unter der Erklärung zum Zug steht, was der Dozent dazu geschrieben hat. Im Überblick führt ein Knopf zu allen Anmerkungen.
function pbZug() {
  if (Z.mode !== 'analysis' || Z.weg || ZV || Z.st === 'try') return;
  const el = $('zpb'),
    L = GV.talks.filter(x => x.notes.length);
  if (!zOverview())
    return void (el.innerHTML = L.filter(x => pbText(x, Z.i))
      .map(x => pbSagt(x.from, pbText(x, Z.i)))
      .join(''));
  el.innerHTML = L.map(
    x =>
      `<button type="button" class="btn" data-pbx="${x.id}">${icon('message')} ${esc(T('pb.all.by', { n: dzVor(x.from.name) }))}</button>`,
  ).join('');
  el.querySelectorAll('[data-pbx]').forEach(b => (b.onclick = () => pbLesen(L.find(x => x.id === +b.dataset.pbx))));
}
// Oben im Feld „Teilen“
async function pbTeilen(el, partie) {
  try {
    if (!SO.teachers) await dzLoad();
    if (SO.teachers?.length && !GV.talks) await pbHolen(partie.game);
  } catch (e) {
    stErr(e);
  }
  if (!SO.teachers?.length || !el.isConnected) return;
  const da = t => GV.talks?.find(x => x.from.uid === t.uid);
  el.innerHTML = `<section class="tlWeg" aria-labelledby="tlPb-t"><b id="tlPb-t">${esc(T('pb.talk'))}</b><div class="tlBtns">${SO.teachers
    .map(
      (t, i) =>
        `<button type="button" class="btn" data-pbt="${i}">${icon(da(t) ? 'check' : 'eye')} ${esc(T(da(t) ? 'pb.sees' : 'pb.show', { n: dzVor(t.name) }))}</button>`,
    )
    .join('')}</div></section>`;
  el.querySelectorAll('[data-pbt]').forEach(
    b =>
      (b.onclick = () => {
        const t = SO.teachers[+b.dataset.pbt];
        pbLesen(
          da(t) || { ...partie, from: { uid: t.uid, name: t.name } },
          () => el.isConnected && pbTeilen(el, partie),
        );
      }),
  );
}

/* ---------- Lernende: zeigen, lesen, zurücknehmen ----------
   Solange die Partie nicht gezeigt ist (ohne id), steht unten der Knopf dafür. Danach liest man hier die Anmerkungen. */
function pbLesen(x, zu) {
  const N = dzfNamen(x),
    n = dzVor(x.from.name),
    s = hjPage(
      'pbw',
      esc(dzfTitel(x)),
      dzfTafel('<div id="pbSagt" aria-live="polite"></div><div id="pbTun"></div>'),
      () => zu?.(),
    ),
    stellen = () => x.notes.map(([k]) => k);
  let at = x.notes.length ? stellen().find(Boolean) || 0 : N.length;
  const geh = (i, fokus) => {
      at = Math.max(0, Math.min(N.length, i));
      dzfTafelMal(x, N, at);
      const t = pbText(x, at);
      $('pbSagt').innerHTML = t ? pbSagt(x.from, t) : '';
      if (fokus) s.querySelector(fokus)?.focus({ preventScroll: true });
    },
    merk = () => {
      if (+GV.srvId === x.game && GV.talks)
        GV.talks = [...GV.talks.filter(y => y.from.uid !== x.from.uid), ...(x.id ? [x] : [])];
      if (Z.open) renderZen();
    },
    mal = () => {
      pbPunkte(x);
      $('pbTun').innerHTML = !x.id
        ? `<p class="hint">${esc(T('pb.show.x', { n }))}</p><p class="hint" id="pbMsg" role="alert"></p><button type="button" class="btn pri" id="pbZeig">${esc(T('pb.show', { n }))}</button>`
        : `${x.notes.length ? '' : `<p class="hint" role="status">${esc(T('pb.wait', { n }))}</p>`}${x.notes.length > 1 ? `<button type="button" class="btn pri" id="pbWeiter">${esc(T('pb.next'))}</button>` : ''}<button type="button" class="btn" id="pbWeg">${esc(T('pb.hide'))}</button>`;
      if ($('pbWeiter')) $('pbWeiter').onclick = () => geh(stellen().find(k => k > at) ?? stellen()[0]);
      if ($('pbZeig'))
        $('pbZeig').onclick = async e => {
          const b = e.currentTarget,
            { game, from, notes, ...partie } = x;
          b.disabled = true;
          try {
            Object.assign(
              x,
              await api('/api/talks', {
                method: 'POST',
                body: JSON.stringify({ id: game, to: from.uid, game: partie }),
              }),
            );
            merk();
            mal();
            geh(at);
            $('pbWeg').focus({ preventScroll: true });
          } catch (err) {
            stErr(err);
            b.disabled = false;
            $('pbMsg').textContent = T('rn.fail');
          }
        };
      if ($('pbWeg'))
        $('pbWeg').onclick = async () => {
          const ok = await askBox(T('pb.hide') + '?', {
            text: T(x.notes.length ? 'pb.hide.notes' : 'pb.hide.x', { n }),
            yes: T('pb.hide'),
            danger: true,
            run: () => api('/api/talks/' + x.id, { method: 'DELETE' }),
          });
          if (!ok) return;
          x.id = 0;
          merk();
          s.__close();
        };
    };
  dzfTafelAn(x, N, () => at, geh);
  mal();
  geh(at);
  // Gelesen: Die Zeile auf „Heute“ bekommt ihren Haken.
  if (x.id && SO.talks?.some(y => y.id === x.id)) {
    tdHak([{ i: 'pb-' + x.id, t: dzfTitel(x), a: pbArt(x) }]);
    SO.talks = SO.talks.filter(y => y.id !== x.id);
    nrPost('/api/talks/' + x.id + '/seen', {}).catch(stErr);
    if (view === 'heute') tdListPaint();
  }
}
const pbPunkte = x =>
  $('dzfZ')
    .querySelectorAll('[data-dzfat]')
    .forEach(b => b.classList.toggle('pbDa', !!pbText(x, +b.dataset.dzfat)));
// „Was sieht mein Dozent?“: die gezeigten Partien. Von hier aus nimmt man sie auch zurück.
async function pbReihe(el, from) {
  try {
    const L = (await api('/api/talks')).talks.filter(x => x.from.uid === from.uid);
    if (!el.isConnected) return;
    el.innerHTML = tdGroup(
      'pbM',
      T('pb.mine', { n: dzVor(from.name) }),
      L.map(x => ({ id: 'pb' + x.id, t: pbKurz(x), r: gmWhen(x.date), art: pbArt(x), attr: `data-pbm="${x.id}"` })),
      true,
    );
    el.querySelectorAll('[data-pbm]').forEach(
      b =>
        (b.onclick = () =>
          pbLesen(
            L.find(x => x.id === +b.dataset.pbm),
            () => pbReihe(el, from),
          )),
    );
  } catch (e) {
    stErr(e);
  }
}

/* ---------- Dozent: Anmerkungen schreiben ----------
   Angefangenes bleibt stehen, auch wenn man blättert oder die Seite schließt. Hinaus geht es erst mit dem goldenen Knopf. */
const PB_ENTWURF = new Map();
const pbKarte = x => ({
  id: 'pb' + x.id,
  t: pbKurz(x),
  r: x.notes.length ? T('pb.done') : T('pb.new', { n: dzVor(x.by.name) }),
  art: pbArt(x),
  done: !!x.notes.length,
  attr: `data-pbd="${x.id}"`,
});
function pbSchreiben(x, zu) {
  const N = dzfNamen(x),
    offen = x.id + ':',
    alt = JSON.stringify(x.notes),
    s = hjPage(
      'pbw',
      esc(dzfTitel(x)),
      `<p class="hint">${esc([T('pb.from', { n: x.by.name }), pbWann(x)].filter(Boolean).join(' · '))}</p>${dzfTafel(
        `<section class="dzfFrage"><div class="tdGroupH"><h3 id="pbZu"></h3><button type="button" class="kr" id="pbDel" aria-label="${esc(T('pb.del'))}">${icon('trash')}</button></div><div class="dzfKarte"><textarea id="pbT" rows="3" maxlength="1000" aria-labelledby="pbZu"></textarea></div><p class="hint" id="pbMsg" role="status"></p><button type="button" class="btn pri" id="pbSave">${esc(T('pb.save'))}</button></section>`,
      )}`,
      () => alt !== JSON.stringify(x.notes) && zu(),
    ),
    t = $('pbT');
  let at = x.notes.find(([k]) => k)?.[0] || 0,
    busy = false;
  const stand = () => {
      const da = pbText(x, at),
        neu = t.value.trim() !== da;
      if (neu) PB_ENTWURF.set(offen + at, t.value);
      else PB_ENTWURF.delete(offen + at);
      $('pbSave').disabled = busy || !neu || !t.value.trim();
      $('pbDel').classList.toggle('hide', !da);
      $('pbMsg').textContent = neu && t.value.trim() ? T('rn.draft') : '';
    },
    geh = (i, fokus) => {
      at = Math.max(0, Math.min(N.length, i));
      dzfTafelMal(x, N, at);
      $('pbZu').textContent = at ? T('pb.to', { m: N[at - 1] }) : T('pb.whole');
      t.value = PB_ENTWURF.get(offen + at) ?? pbText(x, at);
      stand();
      if (fokus) s.querySelector(fokus)?.focus({ preventScroll: true });
    },
    sende = async text => {
      const ply = at;
      busy = true;
      stand();
      try {
        x.notes = (
          await api('/api/groups/talks/' + x.id, { method: 'POST', body: JSON.stringify({ ply, text }) })
        ).notes;
        PB_ENTWURF.delete(offen + ply);
        busy = false;
        if (!s.isConnected) return;
        pbPunkte(x);
        if (at === ply) {
          // Wer inzwischen weitergeschrieben hat, behält das.
          if (!text) t.value = '';
          stand();
          if (text) $('pbMsg').textContent ||= T('rn.saved');
        }
      } catch (e) {
        stErr(e);
        busy = false;
        if (!s.isConnected) return;
        stand();
        $('pbMsg').textContent = T(e.status === 404 ? 'pb.gone' : 'rn.fail');
      }
    };
  t.oninput = stand;
  $('pbSave').onclick = () => sende(t.value.trim());
  $('pbDel').onclick = async () => {
    if (await askBox(T('pb.del') + '?', { yes: T('mk.del'), danger: true })) await sende('');
    t.focus({ preventScroll: true });
  };
  dzfTafelAn(x, N, () => at, geh);
  pbPunkte(x);
  geh(at);
}
