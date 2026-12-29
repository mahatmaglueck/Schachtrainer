/* ================= Lernkarten nach Zugtiefe =================
   Idee von René, 28.12.2026: dasselbe Motiv in wachsender Tiefe. Gezählt werden die eigenen Züge bis zum Gewinn.
   LP_TIEFEN[Thema] hat eine Ziffer je Karte, LP_LEITER[Thema] die unterste und oberste Stufe (tools/zugtiefe.cjs). Themen ohne Eintrag
   haben keine Leiter: Dort zählt etwas anderes als die Länge der Zugfolge.
   Stand je Thema: skills[id].stufe = {n: Stufe, ok: allein gelöste Karten dieser Stufe, weg: wie oft in Folge daneben}.
   Drei verschiedene Karten allein gelöst: eine Stufe höher. Zweimal hintereinander daneben: eine zurück. */
const lpTiefe = (id, key) => +LP_TIEFEN[id]?.[LP_DECK[id].findIndex(r => r[0] === key)] || 0;
const ZT_AB = [800, 1200, 1600, 2000];
/* So weit rechnet jemand meist: die größte Zahl, bei der mindestens drei Aufgaben allein gelangen und öfter gelangen als nicht.
   Belege sammelt 10d-rechentiefe.js. Unter zehn Belegen heißt es 0, noch nicht bekannt. */
function rtWeite(L = HJ.s?.tief) {
  if (!Array.isArray(L) || L.length < 10) return 0;
  for (let n = 7; n; n--) {
    const ja = L.filter(x => x[1] && x[0] >= n).length;
    if (ja >= 3 && ja > L.filter(x => !x[1] && x[0] <= n).length) return n;
  }
  return 0;
}
// Der Anfang richtet sich danach, wie weit jemand rechnet, einen Zug darüber. Ist das noch nicht bekannt, zählt die Elo.
function lpStufe(s, id) {
  const l = LP_LEITER[id];
  if (!l) return 0;
  const n = s.skills[id]?.stufe?.n || (rtWeite() && rtWeite() + 1) || 1 + ZT_AB.filter(x => lpStart(s) >= x).length;
  return Math.max(l[0], Math.min(l[1], n));
}
// Wer die Zugzahl vorher nicht wissen will, schaltet sie in den Einstellungen ab.
const ztZeigen = () => ls.get('ot-zugtiefe', 'an') !== 'zu';
// Zahl und Wort bleiben in einer Zeile.
const ztZuege = n => (n === 1 ? T('zt.zug') : T('zt.zuege', { n })).replace(/ /g, '\u00a0');
function lpTitel(c) {
  const n = !c.probe && ztZeigen() ? lpTiefe(c.id, c.key) : 0;
  return T(LP_SKILLS[c.id - 1].label) + (n ? ' · ' + ztZuege(n) : '');
}
/* Nach jeder Karte: Stand fortschreiben. Ein Tipp zählt weder dafür noch dagegen. Zurück kommt, was der Trainer dazu sagt. */
function lpStufeNeu(s, id, key, outcome) {
  const l = LP_LEITER[id],
    d = lpTiefe(id, key);
  if (!l || !d) return '';
  const n = lpStufe(s, id),
    st = ((s.skills[id] ||= { attempts: [] }).stufe ||= { n, ok: [], weg: 0 });
  st.n = n;
  if (outcome === 'ok') {
    st.weg = 0;
    if (d < n || st.ok.includes(key)) return '';
    st.ok = [...st.ok, key].slice(-3);
    if (st.ok.length < 3) return '';
    if (n >= l[1]) return '';
    s.skills[id].stufe = { n: n + 1, ok: [], weg: 0 };
    return T('zt.hoch');
  }
  if (!['retry', 'shown'].includes(outcome) || d > n) return '';
  if (++st.weg < 2) return '';
  s.skills[id].stufe = { n: Math.max(l[0], n - 1), ok: [], weg: 0 };
  return n > l[0] ? T('zt.runter') : '';
}
/* Wiederholt wird mit einer anderen Stellung derselben Stufe, höchstens so schwer wie die alte. Sie übernimmt deren Termin (statt).
   Ist der Vorrat klein, bleibt er neuen Aufgaben vorbehalten, und die alte Karte kommt selbst wieder. */
const ZT_REST = 4;
function lpAndere(s, id, key, benutzt) {
  const d = lpTiefe(id, key);
  if (!d) return -1;
  const bis = Math.min(
      LP_DECK[id].find(r => r[0] === key)[3],
      Math.max(LP_EASY, s.skills[id]?.rating?.r || lpStart(s)),
    ),
    frei = LP_DECK[id]
      .map((r, i) => i)
      .filter(i => {
        const r = LP_DECK[id][i];
        return +LP_TIEFEN[id][i] === d && r[3] <= bis && !s.cards[r[0]] && !benutzt.has(r[0]) && lpActive(id, r);
      })
      .sort((a, b) => LP_DECK[id][b][3] - LP_DECK[id][a][3]);
  return frei.length > ZT_REST ? frei[0] : -1;
}
