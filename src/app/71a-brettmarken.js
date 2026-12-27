/* ================= Weitere Brettmarken, nach Beschreibung gebaut (Wunsch von René, 26.12.2026) =================
   Keines davon stand schon auf dem Tisch. Deshalb fehlt ihnen geprueft, und die App nennt sie ungeprüft.
   Beide senden Zeichen statt fester Pakete, und Bluetooth zerschneidet sie beliebig. merk hält den Rest bis zur nächsten Meldung.

   Nicht dabei: DGT Pegasus verlangt einen Schlüssel von DGT, ChessUp führt seine eigene Partie und lässt sich nicht frei beleuchten,
   Certabo und Tabutronic brauchen ein Kabel. */

/* Millennium ChessLink: github.com/domschl/python-mchess (magic-board.md, MIT) und github.com/alstrup/chesslink (MIT).
   Jedes Zeichen trägt oben ein Prüfbit, die letzten zwei Zeichen sind die Prüfsumme. */
const mlUuid = x => `49535343-${x}`,
  ML_LANG = { s: 67, v: 7, w: 7, r: 7, l: 3, x: 3 };
const mlSumme = s =>
  [...s]
    .reduce((n, c) => n ^ c.charCodeAt(0), 0)
    .toString(16)
    .toUpperCase()
    .padStart(2, '0');
function mlBefehl(s) {
  return [...(s + mlSumme(s))].map(c => {
    const v = c.charCodeAt(0);
    let eins = 0;
    for (let i = 0; i < 7; i++) eins += (v >> i) & 1;
    return eins % 2 ? v : v | 128;
  });
}
function mlLesen(b, merk) {
  let t = (merk.rest || '') + [...b].map(v => String.fromCharCode(v & 127)).join('');
  const aus = [];
  while (t) {
    const n = ML_LANG[t[0]];
    if (n && t.length < n) break;
    const satz = t.slice(0, n || 1),
      gut = n && mlSumme(satz.slice(0, -2)) === satz.slice(-2);
    // Passt die Prüfsumme nicht, begann hier kein Satz. Ein Zeichen weiter noch einmal.
    t = t.slice(gut ? n : 1);
    if (!gut) continue;
    const s = satz.slice(1, 65);
    aus.push(satz[0] === 's' && /^[.kqrbnpKQRBNP]{64}$/.test(s) ? { stellung: s, roh: satz } : { roh: satz });
  }
  merk.rest = t;
  return aus;
}
// 81 Lämpchen sitzen auf den Ecken der Felder, von links oben (a8) spaltenweise nach unten. Ein Feld leuchtet an seinen vier Ecken.
function mlLicht(felder) {
  if (!felder.length) return mlBefehl('X');
  const L = Array(81).fill('00');
  for (const f of felder) {
    const i = 9 * 'abcdefgh'.indexOf(f[0]) + 8 - +f[1];
    for (const n of [i, i + 1, i + 9, i + 10]) L[n] = 'FF';
  }
  return mlBefehl('L0F' + L.join(''));
}

/* Square Off Pro und Kingdom Set: github.com/fianchettochess/BoardKit (MIT). Sätze wie 0#e2u*, das Brett kennt nur besetzt und leer.
   Die Befehle für den Motor bleiben weg: Was sie auf dem Brett auslösen, ist nirgends sicher beschrieben. */
const soUuid = n => `6e40000${n}-b5a3-f393-e0a9-e50e24dcca9e`,
  soBefehl = s => [...s].map(c => c.charCodeAt(0));
function soLesen(b, merk) {
  const teile = ((merk.rest || '') + String.fromCharCode(...b)).split('*'),
    aus = [];
  merk.rest = teile.pop().slice(-200);
  for (const satz of teile) {
    const [art, wert = ''] = satz.split('#'),
      m = { roh: satz + '*' };
    if (art === '30' && /^[01]{64}$/.test(wert)) {
      // Reihenfolge des Bretts: a1, a2 … a8, b1 … h8
      merk.felder = Array.from({ length: 64 }, (_, i) => (+wert[(i % 8) * 8 + 7 - (i >> 3)] ? '?' : '.'));
      m.stellung = merk.felder.join('');
    } else if (art === '0' && /^[a-h][1-8][ud]$/i.test(wert) && merk.felder) {
      const w = wert.toLowerCase();
      merk.felder['abcdefgh'.indexOf(w[0]) + (8 - +w[1]) * 8] = w[2] === 'd' ? '?' : '.';
      m.stellung = merk.felder.join('');
    }
    aus.push(m);
  }
  return aus;
}
BG_TREIBER.unshift(
  {
    id: 'squareoff',
    marke: 'Square Off',
    modelle: 'Pro, Kingdom Set',
    weg: 'ble',
    namen: ['Square Off', 'SquareOff', 'Squareoff', 'SQUARE OFF', 'square off'],
    funkt: ['d804b643-6ce7-4e81-9f8a-ce0f699085eb'],
    dienst: [soUuid(1)],
    passt: n => /square\s*off/i.test(n),
    hoert: [[soUuid(1), soUuid(3)]],
    sendet: [soUuid(1), soUuid(2)],
    pause: 150,
    // Der erste Befehl meldet eine neue Partie an. Nach einer Unterbrechung bleibt er weg, sonst vergisst das Brett die laufende.
    start: [soBefehl('14#1*'), soBefehl('30#R*')],
    wieder: [soBefehl('30#R*')],
    lesen: soLesen,
    licht: felder => soBefehl('25#' + felder.join('') + '*'),
  },
  {
    id: 'millennium',
    marke: 'Millennium',
    modelle: 'ChessLink, eONE',
    weg: 'ble',
    namen: ['MILLENNIUM CHESS', 'Millennium Chess'],
    dienst: [mlUuid('fe7d-4ae5-8fa9-9fafd205e455')],
    passt: n => /millennium/i.test(n),
    hoert: [[mlUuid('fe7d-4ae5-8fa9-9fafd205e455'), mlUuid('1e4d-4bd9-ba61-23c647249616')]],
    sendet: [mlUuid('fe7d-4ae5-8fa9-9fafd205e455'), mlUuid('8841-43f4-a8d4-ecbe34729bb3')],
    pause: 100,
    start: [mlBefehl('V'), mlBefehl('S')],
    lesen: mlLesen,
    licht: mlLicht,
  },
);
