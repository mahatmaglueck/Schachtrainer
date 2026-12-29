/* ---------- Tippen aufs Brett ---------- */
function tap(n, B) {
  if (vwOk()) {
    VW.k = null;
    sel = null;
    draw();
    return;
  }
  if (EXTM.includes(mode)) {
    extTap(n);
    return;
  }
  if (mode == 'game') {
    gameTap(n);
    return;
  }
  if (mode == 'play') {
    playTap(n);
    return;
  }
  if (!myDrill() || busy) return;
  const mv = line.uci[ply],
    p = B[n],
    mine = p && (p == p.toUpperCase()) == (side == 'w');
  if (!sel) {
    if (!mine) return;
    sel = n;
    errSq = null;
    draw();
    return;
  }
  if (sel == n) {
    sel = null;
    draw();
    return;
  }
  if (mine) {
    sel = n;
    draw();
    return;
  }
  // Ein Tipp auf ein Feld, auf das die Figur nicht kann, wählt sie nur ab.
  if (
    sel + n != mv.slice(0, 4) &&
    HAS_CHESS &&
    !new Chess(lineFullFen(line, ply)).moves({ square: sel, verbose: true }).some(m => m.to == n)
  ) {
    sel = null;
    draw();
    return;
  }
  const frei = olActive()?.frei;
  if (sel + n == mv.slice(0, 4)) {
    if (olActive()) OTRAIN.solved.add(ply);
    boardClear();
    ply++;
    if (frei) olFreiGut(OTRAIN);
    drillGut();
    msg('Richtig: ' + de(line.san[ply - 1]), 'ok');
    draw();
    boardOk($('board'), n);
    busy = true;
    setTimeout(
      (id => () => {
        if (reqId !== id || mode !== 'drill') return;
        busy = false;
        autoDrill();
      })(reqId),
      550,
    );
  } else if (frei) {
    olFreiFalsch(OTRAIN, sel, n);
    errSq = n;
    sel = null;
    draw();
    boardNo($('board'), n);
  } else {
    errs++;
    if (olActive()) OTRAIN.mistakes[ply] = (OTRAIN.mistakes[ply] || 0) + 1;
    drillFalsch(sel, n);
    errSq = n;
    sel = null;
    msg(
      line && line.name ? T('err.rep', { v: trRaw(line.name) }) : 'Nicht die Hauptvariante – versuch es nochmal.',
      'bad',
    );
    draw();
    boardNo($('board'), n);
    coFly('nachdenklich', n, { text: L2('Nicht die Hauptvariante – nochmal!', 'Not the main line – try again!') });
  }
}

/* ---------- PGN ---------- */
function pgn() {
  if (mode === 'discuss') return '';
  if (mode === 'gm') return GMR.d.pgn;
  const t = new Date(),
    dt = t.getFullYear() + '.' + String(t.getMonth() + 1).padStart(2, '0') + '.' + String(t.getDate()).padStart(2, '0'),
    c = x => x.replace(/<[^>]+>/g, '').replace(/[{}]/g, '');
  if (mode === 'play' && game && view === 'spiel') return trainerPgn();
  if (mode == 'play' && game) {
    const hu = side == 'w';
    let res = '*';
    if (game.in_checkmate()) res = game.turn() == 'w' ? '0-1' : '1-0';
    else if (game.in_draw() || game.in_stalemate()) res = '1/2-1/2';
    return `[Event "Testpartie: ${line.name}"]\n[Site "Schachtrainer"]\n[Date "${dt}"]\n[Round "-"]\n[White "${hu ? 'Ich' : 'Computer'}"]\n[Black "${hu ? 'Computer' : 'Ich'}"]\n[Result "${res}"]\n[Opening "${line.name}"]\n\n${game
      .pgn()
      .replace(/\[.*\]\n?/g, '')
      .trim()} ${res}\n`;
  }
  return pgnLine(line, dt);
}

function shapes(l, i) {
  if (!l.ann || !l.ann[i]) return '';
  const C = { a: 'R', p: 'G', l: 'B' };
  const cal = l.ann[i].filter(x => x[0] != 'k').map(x => C[x[0]] + x[1]),
    csl = l.ann[i].filter(x => x[0] == 'k').map(x => 'Y' + x[1]);
  return (cal.length ? `[%cal ${cal.join(',')}]` : '') + (csl.length ? `[%csl ${csl.join(',')}]` : '');
}
function pgnLine(l, dt) {
  const c = x => x.replace(/<[^>]+>/g, '').replace(/[{}]/g, ''),
    d = DATA.find(d => d.lines.includes(l));
  let mv = '';
  l.san.forEach((s, i) => {
    if (i % 2 == 0) mv += i / 2 + 1 + '. ';
    else mv += Math.floor(i / 2) + 1 + '... ';
    mv += s + ' ';
    mv += '{' + (shapes(l, i) + ' ' + c(zugText(l, i))).trim() + '} ';
  });
  const wn = l.vs ? l.vs[0] : 'Weiß',
    bn = l.vs ? l.vs[1] : l.name;
  const intro = l.ch ? c(l.ch.intro) : 'Strategie: ' + c(l.strat);
  const outro =
    `Weiß achtet auf: ${c(l.w)} Schwarz achtet auf: ${c(l.b)}` +
    (l.ch ? ' Merksätze: ' + l.ch.merk.map(c).join(' | ') : '') +
    (l.nm ? ' Namen: ' + l.nm.map(c).join(' ') : '');
  return `[Event "Eröffnungstraining: ${l.name}"]\n[Site "Schachtrainer"]\n[Date "${dt}"]\n[Round "-"]\n[White "${wn}"]\n[Black "${bn}"]\n[Result "*"]\n[Opening "${l.name}"]\n\n{${c(l.name)} (${d.label} ${d.name}). ${intro}} ${mv}{${outro}} *\n`;
}
function today() {
  const t = new Date();
  return t.getFullYear() + '.' + String(t.getMonth() + 1).padStart(2, '0') + '.' + String(t.getDate()).padStart(2, '0');
}
// Ohne eigene Seite: „PGN kopieren“ ist ein Kreis am Brett (ksEroeffnung), die Lichess-Studie steht bei „Deine Eröffnungen“ (lwPage).
async function pgnKopie(text, wort, sag = t => hjToast(t, '', true)) {
  let ok = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const t = document.createElement('textarea');
    t.value = text;
    document.body.append(t);
    t.select();
    ok = document.execCommand('copy');
    t.remove();
  }
  sag(ok ? wort : T('bg.nocopy'));
}
const pgnStudie = () =>
  pgnKopie(REP.map(r => pgnLine(r.line, today())).join('\n'), trRaw('Kopiert ✓ – jetzt in Lichess einfügen'));
