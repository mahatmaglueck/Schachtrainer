/* ================= Eröffnungs-Auswahl (Katalog → Weiß-Eröffnungen / Schwarz-Verteidigungen) ================= */
const LINES = DATA.flatMap(d => d.lines.map(l => ({ l, g: d.label })));
const nmF = x => l => l.name.includes(x),
  grpF = k => (l, g) => g == k;
const PREFS = {
  w: [
    ['Italienisch', nmF('Italienisch')],
    ['Spanisch', nmF('Spanisch')],
    ['Schottisch', nmF('Schottisch')],
    ['Vierspringerspiel', nmF('Vierspringer')],
    ['Königsgambit', nmF('Königsgambit')],
    ['Wiener Partie', nmF('Wiener')],
    [
      'Damengambit',
      (l, g) => g == '1.d4' && l.uci[1] && l.uci[1].startsWith('d7d5') && l.uci[2] && l.uci[2].startsWith('c2c4'),
    ],
    ['Katalanisch', nmF('Katalanisch')],
    ['London-System', nmF('London')],
    ['Trompowsky', nmF('Trompowsky')],
    ['Königsbauer (1.e4) allgemein', grpF('1.e4')],
    ['Damenbauer (1.d4) allgemein', grpF('1.d4')],
    ['Réti (1.Sf3)', grpF('1.Sf3')],
    ['Englisch (1.c4)', grpF('1.c4')],
    ['Königsfianchetto (1.g3)', grpF('1.g3')],
    ['Larsen (1.b3)', grpF('1.b3')],
    ['Bird (1.f4)', grpF('1.f4')],
    ['Van-Geet (1.Sc3)', grpF('1.Sc3')],
    ['Polnisch (1.b4)', grpF('1.b4')],
    ['Grob (1.g4)', grpF('1.g4')],
  ],
  b: [
    ['Sizilianisch', nmF('Sizilianisch (')],
    ['Französisch', nmF('Französisch (')],
    ['Caro-Kann', nmF('Caro-Kann')],
    ['Skandinavisch', nmF('Skandinavisch')],
    ['Pirc', nmF('Pirc')],
    ['Modern', l => l.name == 'Modern' || l.name == 'Modern gegen d4'],
    ['Aljechin', nmF('Aljechin')],
    ['Nimzowitsch-Verteidigung', nmF('Nimzowitsch')],
    ['Owen-Verteidigung', nmF('Owen')],
    ['Philidor', nmF('Philidor')],
    ['Russisch (Petrow)', nmF('Russisch')],
    ['Offene Spiele (1…e5)', (l, g) => g == '1.e4' && l.uci[1].startsWith('e7e5')],
    ['Nimzo-Indisch', nmF('Nimzo-Indisch')],
    ['Damenindisch', nmF('Damenindisch')],
    ['Königsindisch', l => l.name == 'Königsindisch'],
    ['Grünfeld', nmF('Grünfeld')],
    ['Benoni', l => l.name == 'Benoni' || l.name == 'Altbenoni'],
    ['Benko-Gambit', nmF('Benko')],
    ['Damengambit abgelehnt', nmF('Damengambit abgelehnt')],
    ['Damengambit angenommen', nmF('Damengambit angenommen')],
    ['Slawisch', nmF('Slawisch')],
    ['Albin-Gegengambit', nmF('Albin')],
    ['Tschigorin', nmF('Tschigorin')],
    ['Holländisch', nmF('Holländisch (')],
    ['Altindisch', nmF('Altindisch')],
    ['Englund-Gambit', nmF('Englund')],
    ['From-Gambit', nmF('From-Gambit')],
  ],
};
const PREF_ALL = [...PREFS.w, ...PREFS.b];
function normPref(p) {
  if (PREF_ALL.some(([k]) => k == p)) return p;
  const k = PREF_ALL.find(([k]) => k.startsWith(p) || p.startsWith(k.split(' ')[0]));
  return k ? k[0] : p;
}
function prefLines(prefs) {
  const out = new Set();
  (prefs || []).forEach(p => {
    const e = PREF_ALL.find(([k]) => k == normPref(p));
    LINES.forEach(({ l, g }) => {
      if (e ? e[1](l, g) : l.name.includes(p)) out.add(l);
    });
  });
  return [...out];
}
function renderPrefChips(id, col, sel) {
  const set = new Set((sel || []).map(normPref)),
    list = PREFS[col].map(([k]) => k);
  const extra = [...set].filter(x => !list.includes(x));
  $(id).innerHTML = [...list, ...extra]
    .map(
      k =>
        `<button type="button" class="chip pch${set.has(k) ? ' on' : ''}" aria-pressed="${set.has(k)}" data-p="${esc(k)}">${esc(k)}</button>`,
    )
    .join('');
  $(id)
    .querySelectorAll('.pch')
    .forEach(b => (b.onclick = () => b.setAttribute('aria-pressed', String(b.classList.toggle('on')))));
}
function prefChipsVal(id) {
  return [...$(id).querySelectorAll('.pch.on')].map(b => b.dataset.p);
}
/* Lieblingsvarianten der eingebauten Gegner auf die Auswahlnamen umstellen */
CHARS.forEach(c => {
  c.ow = (c.ow || []).map(normPref);
  c.ob = (c.ob || []).map(normPref);
});
function charBook(c) {
  const own = c.wc && wcBook(c.wc);
  if (own) return own;
  const h = game.history({ verbose: true }).map(m => m.from + m.to),
    prefs = side == 'w' ? c.ob : c.ow,
    cands = [];
  prefLines(prefs).forEach(l => {
    if (l.uci.length <= h.length) return;
    if (h.every((u, i) => l.uci[i].slice(0, 4) == u)) cands.push(l);
  });
  if (!cands.length) return null;
  const l = cands[Math.floor(Math.random() * cands.length)];
  return { u: l.uci[h.length], l };
}

/* ================= Hauptreiter: Lernen | Üben | Spielen ================= */
/* Fünf Bereiche: Heute · Trainieren (Eröffnungen, Taktik, Endspiele, eigene Partien, Gegner) · Spielen · Reise · Profil */
const TABS = {
  heute: ['heute'],
  train: ['study', 'training', 'auto', 'man', 'taktik', 'endspiel', 'game', 'gegner'],
  spielen: ['spiel'],
  held: ['held', 'mini'],
  trainer: ['coach'],
};
const LVIEWS = ['auto', 'man', 'taktik', 'endspiel'],
  UVIEWS = ['game', 'gegner'];
const tabOf = v => Object.keys(TABS).find(t => TABS[t].includes(v)) || 'train';
const EXTM = ['study', 'prep', 'tactic', 'endg', 'match', 'discuss', 'gm', 'lichess'];
function extG() {
  if (mode === 'lichess') return LG.g;
  if (mode === 'gm') return GMR.g;
  if (mode === 'discuss') return RN.g;
  return mode === 'study'
    ? STUDY.g
    : mode == 'prep'
      ? PR.g
      : mode == 'tactic'
        ? TC.vg || TC.g
        : mode == 'endg'
          ? EG.g
          : mode == 'match'
            ? MT.g
            : null;
}
function subSel() {
  const k = view == 'auto' || view == 'man' ? 'open' : view;
  document.querySelectorAll('.tsub button').forEach(b => b.classList.toggle('on', (b.dataset.l || b.dataset.u) == k));
}
function goTab(t) {
  let v;
  pgClear();
  if (t == 'train') v = 'training';
  else if (t == 'heute') v = 'heute';
  else if (t == 'trainer') v = 'coach';
  else if (t == 'held') v = 'held';
  else if (t == 'lernen') {
    v = ls.get('ot-lsub', 'open');
    if (v == 'open') v = ls.get('ot-openmode', 'auto') == 'man' ? 'man' : 'auto';
  } else if (t == 'ueben') v = ls.get('ot-usub', 'game');
  else v = 'spiel';
  if (v != view) guard(() => setView(v));
}
document.querySelectorAll('.tsub button').forEach(
  b =>
    (b.onclick = () => {
      if (b.dataset.u) {
        const v = b.dataset.u;
        ls.set('ot-usub', v);
        if (v != view) guard(() => setView(v));
        return;
      }
      let v = b.dataset.l;
      if (v == 'taktik') {
        try {
          TC.own = null;
        } catch (e) {
          stErr(e);
        }
      }
      ls.set('ot-lsub', v);
      if (v == 'open') v = ls.get('ot-openmode', 'auto') == 'man' ? 'man' : 'auto';
      if (v != view) guard(() => setView(v));
    }),
);
function infoBlocks(v) {
  [...$('info').children].forEach(el => {
    const vw = (el.dataset.vw || 'auto man').split(' ');
    el.classList.toggle('hide', !vw.includes(v));
  });
}
// DOM-Reihenfolge ist auch die Tab-Reihenfolge. Bestehende Handler und Fokus bewahren.
const BOARD_TOOLS = {
  bot: ['cohint', 'undo', 'botShare', 'botNotes'],
  match: ['prepa', 'mtchatt', 'prepb', 'mtNotes'],
  review: ['zshow', 'zchatb', 'zshare', 'zgo'],
  tactic: ['prepa', 'tacChat', 'prepshare', 'prepb'],
};
function boardTools(row, kind) {
  row.classList.toggle('mtBar', !!kind);
  if (!kind) {
    delete row.dataset.tools;
    return;
  }
  row.dataset.tools = kind;
  for (const [i, id] of BOARD_TOOLS[kind].entries()) {
    const b = $(id);
    if (row.children[i] !== b) row.insertBefore(b, row.children[i] || null);
  }
}
function toolCaption(id, symbol, label, description = label) {
  const b = $(id);
  b.title = description;
  b.dataset.ic = symbol;
  b.dataset.wort = trRaw(label.replace(/ \(\d+\)$/, ''));
  b.classList.remove('krText');
  b.setAttribute('aria-label', description);
  // „Üben (1)“: Im Kreis bleibt die Zahl als kleine Marke stehen.
  const n = /\((\d+)\)$/.exec(label);
  b.innerHTML =
    icon(symbol) +
    '<span>' +
    esc(label) +
    '</span>' +
    (n ? `<span class="krZahl" aria-hidden="true">${n[1]}</span>` : '');
}
function clearTacticTools() {
  const r = $('preprow');
  if (r.dataset.tools !== 'tactic') return;
  boardTools(r, null);
  for (const id of ['tacChat', 'tacProbe', 'tacZweifel']) $(id).remove();
  for (const id of ['prepa', 'prepb']) {
    $(id).removeAttribute('aria-label');
    $(id).removeAttribute('title');
  }
  $('prepshare').classList.add('hide');
}
function extRow(a, b, primary = 'b') {
  if (mode !== 'tactic' || !TC.p || !['try', 'show', 'solved'].includes(TC.state)) clearTacticTools();
  $('prepb').classList.remove('hide');
  $('prepa').classList.remove('hide');
  for (const id of ['prepa', 'prepb']) $(id).classList.remove('mtDot');
  $('prepa').classList.toggle('pri', primary === 'a');
  $('prepb').classList.toggle('pri', primary === 'b');
  $('preprow').classList.remove('hide');
  krKnopf('prepa', a, primary === 'a');
  krKnopf('prepb', b, primary === 'b');
  krPaint();
  const sh = $('prepshare');
  if (sh) {
    sh.classList.toggle('hide', !(mode == 'tactic' && window.__SERVER));
    sh.onclick = () => {
      try {
        soShareOpen();
      } catch (e) {
        stErr(e);
      }
    };
  }
}
$('prepa').onclick = () => {
  if (mode === 'lichess') return lgA();
  if (mode === 'study') return studyA();
  if (mode == 'match' && rnMatch(MT.d)) return rnOpen('match-' + MT.id);
  if (mode == 'match' && mtHasBar()) mtPanel('end');
  else if (mode == 'match') mtResign();
  else if (mode == 'prep') prepA();
  else if (mode == 'tactic') tacA();
  else if (mode == 'endg') endA();
};
$('prepb').onclick = () => {
  if (mode === 'lichess') return lgB();
  if (mode === 'study') return studyNext();
  if (mode == 'match' && mtHasBar()) mtPanel('share');
  else if (mode == 'match') mtCopy();
  else if (mode == 'prep') prepB();
  else if (mode == 'tactic') tacB();
  else if (mode == 'endg') endB();
};
function extEnter(m) {
  clearTacticTools();
  if (m != 'tactic') $('tacrate').classList.add('hide');
  mode = m;
  reqId++;
  thinking = false;
  busy = false;
  game = null;
  boardClear();
  ['colrow', 'drillrow', 'playrow', 'promo', 'nav'].forEach(x => $(x).classList.add('hide'));
  $('confirm').classList.add('hide');
  msg('');
  trace('');
}
function extArrows() {
  return mode === 'gm'
    ? gmArrows()
    : mode == 'prep'
      ? prepArrows()
      : mode == 'tactic'
        ? tacArrows()
        : mode == 'endg'
          ? endArrows()
          : [];
}
function extTap(n) {
  if (mode === 'lichess') return lgTap(n);
  if (mode === 'gm') return gmTap(n);
  if (mode === 'study') return studyTap(n);
  if (mode == 'match') return mtTap(n);
  if (mode == 'prep') prepTap(n);
  else if (mode == 'tactic') tacTap(n);
  else if (mode == 'endg') endTap(n);
}
function extCard() {
  if (mode === 'lichess') {
    $('tacrate').classList.add('hide');
    return lgCard();
  }
  if (mode === 'gm') return gmCard();
  if (mode === 'discuss') return rnCard();
  if (mode === 'study') return studyCard();
  if (mode != 'tactic') $('tacrate').classList.add('hide');
  if (mode == 'match') return mtCard();
  if (mode == 'prep') prepCard();
  else if (mode == 'tactic') tacCard();
  else if (mode == 'endg') endCard();
}
// Bei einer Umwandlung fragt das Brett nach der Figur (bdPromo) und tippt danach mit ihr noch einmal auf dasselbe Feld.
// Schach960: Bei der Rochade tippt man den König und dann seinen Turm an. Das Feld, auf dem der König landet, geht auch.
const zugAuf = (g, von, n) => {
    const L = g.moves({ square: von, verbose: true }),
      M = L.filter(m => m.to == n);
    return M.length ? M : L.filter(m => m.frc?.[0] == n);
  },
  zugTurm = (g, von, n) => !!von && !!g.frc?.() && zugAuf(g, von, n).some(m => m.frc);
function extSel(n, g = extG()) {
  bdPromoEnd();
  const pro = BD.pro;
  BD.pro = null;
  const p = g.get(n);
  if (p && p.color == g.turn() && !zugTurm(g, sel, n)) {
    sel = sel == n ? null : n;
    draw();
    return null;
  }
  if (!sel) return null;
  const mv = zugAuf(g, sel, n).find(m => !pro || m.promotion === pro);
  if (!mv) {
    sel = null;
    draw();
    return null;
  }
  if (mv.promotion && !pro) {
    const from = sel;
    draw();
    bdPromo(n, g.turn(), k => {
      sel = from;
      BD.pro = k;
      try {
        extTap(n);
      } finally {
        BD.pro = null;
      }
    });
    return null;
  }
  const u = sel + n + (mv.promotion || '');
  sel = null;
  return { u, mv };
}
function weighted(list) {
  const tot = list.reduce((a, x) => a + x[1], 0);
  let r = Math.random() * tot;
  for (const [u, w] of list) {
    r -= w;
    if (r <= 0) return u;
  }
  return list[0][0];
}
function mvUci(g, u) {
  return g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
}
function uciSan(g, u) {
  const t = new Chess(g.fen());
  const m = mvUci(t, u);
  return m ? m.san : u;
}
