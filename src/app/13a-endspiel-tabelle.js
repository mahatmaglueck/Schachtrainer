/* ================= Endspiele: vollständig ausgerechnet =================
   Dame, Turm oder Bauer gegen den König sind klein genug, um jede Stellung zu kennen. Rückwärts vom Ziel aus:
   Matt oder sichere Umwandlung sind null Züge entfernt, davor alles, was dorthin führt. So stimmt der Tipp auf jedem Gerät,
   auch wenn Stockfish wenig Zeit bekommt. Bei zwei Türmen bleibt der eigene König stehen, das Treppenmatt braucht ihn nicht.
   Weiß hat immer die Figuren. Felder 0 bis 63, a1 ist 0. */
const ET_RAY = {
  R: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
  Q: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
};
const ET_NEAR = Array.from({ length: 64 }, (_, s) =>
  ET_RAY.Q.map(([x, y]) => [(s & 7) + x, (s >> 3) + y])
    .filter(([x, y]) => x >= 0 && x < 8 && y >= 0 && y < 8)
    .map(([x, y]) => y * 8 + x),
);
const ET_LINE = Object.fromEntries(
  ['R', 'Q'].map(t => [
    t,
    Array.from({ length: 64 }, (_, s) =>
      ET_RAY[t].map(([x, y]) => {
        const out = [];
        for (let a = (s & 7) + x, b = (s >> 3) + y; a >= 0 && a < 8 && b >= 0 && b < 8; a += x, b += y)
          out.push(b * 8 + a);
        return out;
      }),
    ),
  ]),
);
const etClose = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3))) <= 1;
// Greift die Figur auf s das Feld t an? K und o verstellen die Linie, der schwarze König nicht: Er weicht ja gerade.
function etHits(type, s, t, K, o) {
  const dx = (t & 7) - (s & 7),
    dy = (t >> 3) - (s >> 3);
  if (type === 'P') return dy === 1 && (dx === 1 || dx === -1);
  if (s === t || (dx && dy && (type === 'R' || (dx !== dy && dx !== -dy)))) return false;
  const step = Math.sign(dy) * 8 + Math.sign(dx);
  for (let x = s + step; x !== t; x += step) if (x === K || x === o) return false;
  return true;
}
/* win: Züge von Weiß bis zum Ziel, wenn Weiß zieht. lose: dasselbe, wenn Schwarz zieht. 255 heißt kein Gewinn. */
function etBuild(kind, fixed) {
  const two = kind === 'RR',
    type = kind[0],
    win = new Uint8Array(262144).fill(255),
    lose = new Uint8Array(262144).fill(255);
  // Eine Zahl je Stellung: eigener König (bei zwei Türmen der erste Turm), schwarzer König, Figur.
  const hit = (t, K, a, b) => etHits(type, a, t, K, b) || (two && etHits(type, b, t, K, a));
  const apart = (K, k, a, b) =>
    k !== K &&
    !etClose(K, k) &&
    a !== K &&
    a !== k &&
    (!two || (b !== a && b !== K && b !== k)) &&
    (type !== 'P' || (a > 7 && a < 56));
  const split = (p, f) => {
      const x = p >> 12,
        k = (p >> 6) & 63,
        y = p & 63;
      return two ? f(fixed, k, x, y) : f(x, k, y, -1);
    },
    id = (K, k, a, b) => (two ? (a << 12) | (k << 6) | b : (K << 12) | (k << 6) | a);
  // Verliert Schwarz am Zug? Jeder Königszug muss in eine gewonnene Stellung führen, Schlagen rettet immer.
  // Patt kommt hier nicht vor: Gefragt wird nur bei Schach oder wenn es einen Zug gibt.
  const lost = (K, k, a, b) => {
    for (const t of ET_NEAR[k]) {
      if (etClose(t, K)) continue;
      // Schon gewonnen heißt: Das Feld ist nicht angegriffen und nicht besetzt. Sonst muss es angegriffen sein.
      if (win[id(K, t, a, b)] !== 255) continue;
      if (!hit(t, K, a, b)) return false;
    }
    return true;
  };
  let list = [];
  for (let p = 0; p < 262144; p++)
    split(p, (K, k, a, b) => {
      if (!apart(K, k, a, b)) return;
      if (type === 'P') {
        const q = a + 8;
        if (a < 48 || q === K || q === k || hit(k, K, a, b) || (etClose(k, q) && !etClose(K, q))) return;
        // Setzt die Dame patt, gewinnt an dieser Stelle der Turm. Sicher umgewandelt ist beides.
        win[p] = 1;
        list.push(p);
        return;
      }
      if (hit(k, K, a, b) && lost(K, k, a, b)) {
        lose[p] = 0;
        list.push(p);
      }
    });
  const black = (from, n) => {
    const out = [];
    for (const p of from)
      split(p, (K, k, a, b) => {
        for (const x of ET_NEAR[k]) {
          const q = id(K, x, a, b);
          if (lose[q] === 255 && apart(K, x, a, b) && lost(K, x, a, b)) {
            lose[q] = n;
            out.push(q);
          }
        }
      });
    return out;
  };
  const white = (from, n) => {
    const out = [];
    const put = (K, k, a, b) => {
      const q = id(K, k, a, b);
      if (win[q] === 255 && apart(K, k, a, b) && !hit(k, K, a, b)) {
        win[q] = n;
        out.push(q);
      }
    };
    for (const p of from)
      split(p, (K, k, a, b) => {
        if (!two) for (const x of ET_NEAR[K]) if (x !== a) put(x, k, a, b);
        if (type === 'P') {
          const x = a - 8;
          if (x > 7 && x !== K && x !== k) {
            put(K, k, x, b);
            if (a >> 3 === 3 && x - 8 !== K && x - 8 !== k) put(K, k, x - 8, b);
          }
          return;
        }
        for (const line of ET_LINE[type][a])
          for (const x of line) {
            if (x === K || x === k || x === b) break;
            put(K, k, x, b);
          }
        if (two)
          for (const line of ET_LINE.R[b])
            for (const x of line) {
              if (x === K || x === k || x === a) break;
              put(K, k, a, x);
            }
      });
    return out;
  };
  let n = type === 'P' ? 1 : 0;
  if (n) list = black(list, 1);
  while (list.length) {
    n++;
    list = black(white(list, n), n);
  }
  return { id, win, lose };
}
const ET = {};
/* Stellung nachschlagen. {n} zählt die Züge von Weiß bis zum Ziel, {n:null} heißt Remis, null heißt nicht ausgerechnet. */
function etLook(fen) {
  const [board, turn] = fen.split(' '),
    men = [];
  board.split('/').forEach((row, y) => {
    let x = 0;
    for (const c of row)
      if (+c) x += +c;
      else men.push([c, (7 - y) * 8 + x++]);
  });
  const at = c => men.filter(m => m[0] === c).map(m => m[1]),
    kind = men
      .map(m => m[0])
      .filter(c => !/k/i.test(c))
      .join('');
  if (!['Q', 'R', 'P', 'RR'].includes(kind)) return null;
  const [K] = at('K'),
    [k] = at('k'),
    [a, b = -1] = at(kind[0]),
    key = kind === 'RR' ? 'RR' : kind;
  if (!ET[key] || (kind === 'RR' && ET[key].K !== K)) ET[key] = { K, ...etBuild(kind, K) };
  const t = ET[key],
    n = (turn === 'w' ? t.win : t.lose)[t.id(K, k, a, b)];
  // Steht der König bei zwei Türmen im Weg, sagt die Tabelle nichts.
  return n === 255 ? (kind === 'RR' ? null : { n: null }) : { n };
}
