/* ================= Teilen =================
   Ein Feld unter dem Brett (bdPanel), überall dasselbe: Taktik, „Deine Fehler“, Tagesrätsel und Partieanalyse. Drei Wege:
   als Rätsel an jemanden aus der Nextcloud, die Stellung als FEN, die Partie als PGN.
   Solange eine Aufgabe offen ist, enthält alles nur die Stellung. Namen und Notizen kommen nur mit, wenn man es ankreuzt. */

/* PGN aus Stellung und Zügen. o: headers, san, fen (Anfang, leer bei der Grundstellung), names, notes */
function tlPgn(o) {
  const H = o.headers || {},
    san = o.san || [],
    fen = o.fen && o.fen !== new Chess().fen() ? o.fen : '',
    rein = x =>
      String(x)
        .replace(/[[\]{}\r\n]/g, ' ')
        .trim()
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"'),
    ende = (san.length && H.Result) || '*',
    tags = {
      Event: (o.names && H.Event) || 'Schachtrainer',
      Site: '?',
      Date: H.Date || '????.??.??',
      Round: '-',
      White: (o.names && H.White) || '?',
      Black: (o.names && H.Black) || '?',
      Result: ende,
      ...(o.names && H.WhiteElo ? { WhiteElo: H.WhiteElo } : {}),
      ...(o.names && H.BlackElo ? { BlackElo: H.BlackElo } : {}),
      ...(fen ? { SetUp: '1', FEN: fen } : {}),
    },
    [, dran, , , , nr] = (fen || new Chess().fen()).split(' '),
    ab = dran === 'b' ? 1 : 0,
    zuege = san.map((m, i) => {
      const h = i + ab;
      return (h % 2 ? (i ? '' : +nr + '... ') : +nr + h / 2 + '. ') + m;
    });
  const text =
    Object.entries(tags)
      .map(([k, v]) => `[${k} "${rein(v)}"]`)
      .join('\n') +
    '\n\n' +
    [...zuege, ende].join(' ') +
    '\n';
  return o.notes ? lpWriteNotes(text, o.notes) : text;
}
const tlDatei = text => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/x-chess-pgn' }));
  a.download = 'Schachtrainer.pgn';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};

/* o: fen, pgn (Beschreibung für tlPgn oder ein Versprechen darauf), wort (Überschrift der PGN), raetsel (Versprechen auf {base, moves, sans} oder null),
   partie: die ganze eigene Partie, dann kann man sie auch seinem Dozenten zeigen (65f-partie-besprechen.js) */
function tlOpen(o) {
  if (bdToggle('sow')) return;
  const mehr = !!navigator.share,
    b = (id, k, ic) =>
      `<button type="button" class="btn" id="${id}">${icon(ic)} <span aria-live="polite">${esc(T(k))}</span></button>`,
    weg = (id, titel, body) =>
      `<section class="tlWeg" id="${id}" aria-labelledby="${id}-t"><b id="${id}-t">${titel}</b>${body}</section>`;
  const w = bdPanel(
    'sow',
    icon('link') + ' ' + esc(trRaw('Teilen')),
    '<div id="tlPb"></div>' +
      (o.raetsel ? weg('tlRaetsel', esc(T('tl.send')), tlRaetselHTML()) : '') +
      weg(
        'tlFen',
        esc(T('tl.fen')),
        `<div class="tlBtns">${b('tlFenCopy', 'tl.copy', 'copy')}${mehr ? b('tlFenMehr', 'tl.more', 'weiter') : ''}</div>`,
      ) +
      weg(
        'tlPgn',
        esc(T(o.wort)),
        `<div id="tlDabei"></div><div class="tlBtns">${b('tlPgnCopy', 'tl.copy', 'copy')}${b('tlPgnFile', 'tl.file', 'download')}${mehr ? b('tlPgnMehr', 'tl.more', 'weiter') : ''}</div>`,
      ),
    null,
    () => bdBoard() + (bdZen() ? zFen() : ''),
  );
  // „Kopiert“ steht kurz im Knopf selbst, eine Meldung läge auf dem Brett.
  const kopie = (id, text) =>
      pgnKopie(text, T('mx.copied'), t => {
        const s = $(id)?.querySelector('span');
        if (!s) return;
        s.textContent = t;
        setTimeout(() => (s.textContent = T('tl.copy')), 2000);
      }),
    geben = (id, text) =>
      navigator.share({ text }).catch(e => {
        if (e.name !== 'AbortError') kopie(id, text);
      });
  // Schon jetzt holen: Das Teilen-Menü des Handys öffnet sich nur unmittelbar nach dem Tipp.
  let daten = { fen: o.fen };
  const wort = k => (w.querySelector('#tlPgn-t').textContent = T(k)),
    knoepfe = w.querySelectorAll('#tlPgn button'),
    text = () => tlPgn({ ...daten, names: $('tlNamen')?.checked, notes: $('tlNotiz')?.checked ? daten.notes : null });
  if (o.pgn?.then) {
    knoepfe.forEach(x => (x.disabled = true));
    o.pgn
      .catch(() => null)
      .then(d => {
        if (!w.isConnected) return;
        // Ist die Partie gerade nicht zu bekommen, bleibt die Stellung, und das steht dann auch so da.
        if (d) daten = d;
        else wort('tl.pos');
        dabei();
        knoepfe.forEach(x => (x.disabled = false));
      });
  } else if (o.pgn) daten = o.pgn;
  function dabei() {
    const h = daten.headers || {},
      wahl = (id, k) => `<label class="mtCheck"><input type="checkbox" id="${id}">${esc(T(k))}</label>`;
    w.querySelector('#tlDabei').innerHTML =
      (h.White || h.Black ? wahl('tlNamen', 'tl.names') : '') +
      (Object.keys(daten.notes || {}).length ? wahl('tlNotiz', 'mx.include') : '');
  }
  dabei();
  $('tlFenCopy').onclick = () => kopie('tlFenCopy', o.fen);
  $('tlPgnCopy').onclick = () => kopie('tlPgnCopy', text());
  $('tlPgnFile').onclick = () => tlDatei(text());
  if (mehr) {
    $('tlFenMehr').onclick = () => geben('tlFenCopy', o.fen);
    $('tlPgnMehr').onclick = () => geben('tlPgnCopy', text());
  }
  if (o.raetsel) tlRaetsel(w, o.raetsel);
  if (o.partie) pbTeilen(w.querySelector('#tlPb'), o.partie);
}
const tlRaetselHTML = () =>
  `<p class="hide" id="soloes"></p><input type="text" id="soq" placeholder="${esc(T('tl.who'))}" aria-label="${esc(T('tl.who'))}" autocomplete="off"><div id="sores" class="chips"></div><div id="sosel" class="chips"></div><div class="hide" id="sorest"><input type="text" id="sonote" maxlength="200" placeholder="${esc(T('tl.note'))}" aria-label="${esc(T('tl.note'))}"><button type="button" class="btn pri" id="sogo">${esc(T('tl.go'))}</button></div><p class="hint" id="somsg" role="status"></p>`;
function tlRaetsel(w, raetsel) {
  const sel = new Map(),
    chips = (id, L, html, go) => {
      $(id).innerHTML = L.map(html).join('');
      [...$(id).children].forEach((x, i) => (x.onclick = () => go(L[i])));
    },
    paint = () => {
      chips(
        'sosel',
        [...sel],
        ([, n]) => `<button type="button" class="chip on">${esc(n)} ${icon('x')}</button>`,
        ([id]) => {
          sel.delete(id);
          paint();
        },
      );
      // Nachricht und „Verschicken“ erst, wenn feststeht, an wen
      $('sorest').classList.toggle('hide', !sel.size);
    };
  raetsel
    .catch(() => null)
    .then(r => {
      if (!w.isConnected) return;
      if (!r) return w.querySelector('#tlRaetsel').remove();
      if (r.sans) {
        $('soloes').textContent = T('tl.sol', { m: r.sans.join(' ') });
        $('soloes').classList.remove('hide');
      }
    });
  let qt = 0;
  $('soq').oninput = () => {
    clearTimeout(qt);
    qt = setTimeout(async () => {
      const q = $('soq')?.value.trim();
      let L = [];
      try {
        if (q?.length > 1) L = await api('/api/players?q=' + encodeURIComponent(q));
      } catch (e) {
        stErr(e);
      }
      if (!w.isConnected || $('soq').value.trim() !== q) return;
      chips(
        'sores',
        L.filter(u => !sel.has(u.id)),
        u => `<button type="button" class="chip">+ ${esc(u.name)}</button>`,
        u => {
          sel.set(u.id, u.name);
          $('soq').value = '';
          $('sores').innerHTML = '';
          paint();
          $('sonote').focus();
        },
      );
    }, 300);
  };
  $('sogo').onclick = async () => {
    $('sogo').disabled = true;
    try {
      const r = await raetsel;
      await api('/api/share', {
        method: 'POST',
        body: JSON.stringify({ to: [...sel.keys()], fen: r.base, moves: r.moves.join(' '), note: $('sonote').value }),
      });
      hjAcc('share');
      soLoad();
      if (!w.isConnected) return;
      sel.clear();
      paint();
      $('sonote').value = '';
      $('somsg').textContent = T('tl.sent');
    } catch (e) {
      if (w.isConnected) $('somsg').textContent = e.message || T('rn.fail');
    }
    if (w.isConnected) $('sogo').disabled = false;
  };
}

/* Aufgabe: geteilt wird die Stellung, mit der sie beginnt. Nach dem Lösen kommt bei „Deine Fehler“ die ganze Partie mit, sonst die Lösung. */
function soShareTac() {
  const p = TC.p;
  if (!p || p.lp?.privateCard) return;
  const offen = TC.state === 'try',
    moves = p.moves.split(' '),
    g = new Chess(TC.startFen),
    san = TC.sol
      .slice(1)
      .map(u => mvUci(g, u)?.san)
      .filter(Boolean),
    spiel = !offen && p.own?.game;
  tlOpen({
    fen: TC.startFen,
    wort: offen ? 'tl.pos' : spiel ? 'tl.game' : 'tl.task',
    pgn: spiel ? api('/api/games/' + spiel).then(r => tlPartie(r.pgn)) : { fen: TC.startFen, san: offen ? [] : san },
    raetsel: Promise.resolve({ base: p.fen, moves, sans: offen ? null : san.map(de) }),
  });
}
function tlPartie(pgn) {
  const d = parseGamePgn(pgn);
  if (typeof d === 'string') throw Error(d);
  return { headers: d.headers, san: d.san, fen: d.fens[0], notes: lpReadNotes(pgn) };
}

/* Aus der Partieanalyse: die Stellung auf dem Brett und die Partie dazu. Beim Üben nur die Stellung vor der Entscheidung. */
function soShareOpen() {
  if (!window.__SERVER) return hjToast(T('tl.server'), '');
  if (!Z.open && mode === 'tactic' && TC.p?.fen && TC.p.moves) return soShareTac();
  const puzzle = Z.mode === 'puzzle',
    offen = puzzle ? P.state === 'try' : Z.st === 'try',
    i = puzzle ? P.k : offen ? Z.k : Z.i,
    fen = ZV ? ZV.g.fen() : puzzle || offen ? GV.fens[i] : zFen(),
    base = GV.fens[i - 1],
    pre = GV.uci[i - 1];
  const raetsel = async () => {
    const buch = puzzle && isBook(i),
      known = buch ? GV.op.line.uci.slice(i) : GV.an[i]?.pv,
      e = known?.length ? GV.an[i] : await evalPos(fen, 1500),
      pv = known?.length ? known : e.pv || [],
      sol = pv.slice(0, !buch && e.mate > 0 && e.mate <= 3 ? 2 * e.mate - 1 : 1),
      sg = new Chess(fen);
    if (!sol.length) return null;
    const sans = sol.map(u => de(mvUci(sg, u).san));
    return { base, moves: [pre, ...sol], sans: offen ? null : sans };
  };
  tlOpen({
    fen,
    wort: offen ? 'tl.pos' : 'tl.game',
    pgn: offen ? { fen } : { headers: GV.headers, san: GV.san, fen: GV.fens[0], notes: GV.trainerNotes },
    partie: !offen && GV.srvId ? pbAus(GV) : null,
    raetsel: base && pre && fen === GV.fens[i] && !new Chess(fen).game_over() ? raetsel() : null,
  });
}
