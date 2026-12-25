/* ================= Vorgabe-Treppe und Lernpartie gegen starke Gegner =================
   Ist ein Gegner deutlich stärker (≥ 150 über deiner Elo), erscheint die Treppe unter „Trainieren“ → „Frei üben“:
   er spielt ohne Springer → ohne zwei Bauern → ohne f-Bauern → voll. Jede gewonnene Stufe wird gemerkt (HJ.s.odds).
   Vorgabe-Partien zählen nicht für die Elo. Lernpartie: Der Trainer bietet nach Fehlern das Zurücknehmen an;
   je öfter du sie gegen diesen Gegner spielst, desto seltener (nur noch größere Fehler). */
const ODDS = [
  { k: 'n', sq: ['b1', 'b8'], t: ['ohne Springer', 'without a knight'] },
  { k: 'pp', sq: ['c2', 'f2', 'c7', 'f7'], t: ['ohne zwei Bauern', 'without two pawns'] },
  { k: 'p', sq: ['f2', 'f7'], t: ['ohne f-Bauern', 'without the f-pawn'] },
];
const oddsOf = k => ODDS.find(o => o.k == k);
function oddsFen(k, bot) {
  const o = oddsOf(k),
    g = new Chess();
  o.sq.forEach(q => {
    const p = g.get(q);
    if (p && p.color == bot) g.remove(q);
  });
  const f = g.fen().split(' ');
  if (k == 'n') {
    /* Rochade bleibt erlaubt */
  }
  return f.join(' ');
}
const oddsDone = id => ((HJ.s && HJ.s.odds) || {})[id] || 0; /* Anzahl geschaffter Stufen von oben (0…3) */
const oddsShow = c =>
  !!c && !c.bot && !String(c.id).startsWith('ex_') && (c.elo || 0) >= ((HJ.s && HJ.s.elo) || 800) + 150;
const VG = { lp: null };
// Karten der Reihe „Frei üben“ auf Trainieren. Das Bild zeigt die Startstellung mit der Vorgabe.
function vgCards() {
  const c = chosen() && curChar();
  if (!oddsShow(c)) return [];
  const valid = () => view === 'training' && chosen() && curChar().id === c.id && oddsShow(curChar());
  const start = (k, name) => {
    if (!valid()) return;
    const why = stT([
      '{n} gibt dir eine Vorgabe. Gewinn eine Stufe, dann nimm die nächste. Diese Partien zählen nicht für die Elo.',
      '{n} gives you odds. Win a step, then take the next one. These games don’t count for Elo.',
    ]).replace('{n}', c.n);
    ngOpen({
      title: T('ng.vs', { n: c.n }),
      hint: k === 'learn' ? name : name + ' · ' + why,
      go: (col, choice) => {
        if (!valid()) return;
        spGuard(() => {
          if (!valid() || !HAS_CHESS) return;
          setView('spiel');
          spStart(c, choice || col, CK.tc, k);
        });
      },
    });
  };
  const done = oddsDone(c.id),
    learn = stT(['Lernpartie', 'Learning game']);
  return ODDS.map((o, i) => ({
    id: 'vg-' + o.k,
    art: { fen: oddsFen(o.k, 'b') },
    done: i < done,
    t: stT(o.t),
    r: T('journey.stage', { n: i + 1 }) + ' · ' + c.n,
    go: () => start(o.k, stT(o.t)),
  })).concat({ id: 'vg-learn', art: spArt(c), t: learn, r: c.n, go: () => start('learn', learn) });
}
// Die Variante steht vor dem ersten Computerzug fest.
function vgApply(k, c) {
  if (oddsOf(k)) {
    const f = oddsFen(k, side === 'w' ? 'b' : 'w');
    game.load(f);
    game.__start = f;
    game.__odds = k;
    game.__elo = 1;
    game.__archive = null;
    prevKey = null;
    SP.say = stT([
      'Heute spiele ich {o}. Zeig mir, dass du den Vorteil nutzen kannst.',
      'Today I’m playing {o}. Show me you can use the advantage.',
    ]).replace('{o}', stT(oddsOf(k).t));
  }
  if (k === 'learn') {
    const S = HJ.s;
    S.lp = S.lp || {};
    const n = S.lp[c.id] || 0,
      co = coach();
    VG.lp = { id: co.id, take: co.take, crit: co.crit, on: CO.on };
    co.take = true;
    co.crit = [0.12, 0.2, 0.3][Math.min(n, 2)];
    CO.on = true;
    game.__learn = 1;
    game.__elo = 1;
    coSay(
      stT([
        'Lernpartie: Wenn dir ein Fehler passiert, halte ich an und du darfst zurücknehmen.',
        'Learning game: if you make a mistake, I’ll stop and you may take it back.',
      ]),
      '',
      [],
      { force: true },
    );
  }
}
function vgRestore() {
  const L = VG.lp;
  if (!L) return;
  const co = COACHES.find(x => x.id == L.id);
  if (co) {
    co.take = L.take;
    co.crit = L.crit;
  }
  CO.on = L.on;
  VG.lp = null;
}
/* Ergebnis merken */
{
  const ce = coEnd;
  coEnd = function () {
    const g = game,
      r = ce.apply(this, arguments);
    try {
      vgAfter(g);
    } catch (e) {
      stErr(e);
    }
    return r;
  };
}
function vgAfter(g) {
  if (!g || view != 'spiel') return;
  const c = curChar(),
    res = hjEloRes();
  if (!res) return;
  const won = res == (side == 'w' ? '1-0' : '0-1');
  if (g.__learn) {
    HJ.s.lp = HJ.s.lp || {};
    HJ.s.lp[c.id] = (HJ.s.lp[c.id] || 0) + 1;
    vgRestore();
    hjSave();
  }
  if (g.__odds && won) {
    const i = ODDS.findIndex(o => o.k == g.__odds),
      S = HJ.s;
    S.odds = S.odds || {};
    if (i + 1 > (S.odds[c.id] || 0)) {
      S.odds[c.id] = i + 1;
      S.xp = (S.xp || 0) + 15;
      hjSave();
      const nx = ODDS[i + 1];
      try {
        hjToast(
          nx
            ? stT(['Stufe geschafft! Nächste: {n} {o}.', 'Step done! Next: {n} {o}.'])
                .replace('{n}', c.n)
                .replace('{o}', stT(nx.t))
            : stT(['Treppe geschafft! Jetzt {n} ohne Vorgabe.', 'Staircase done! Now {n} without odds.']).replace(
                '{n}',
                c.n,
              ),
          15,
        );
      } catch (e) {
        stErr(e);
      }
      try {
        renderChars();
      } catch (e) {
        stErr(e);
      }
    }
  }
}
