/* Eigene Lernkarten müssen schachlich stimmen. Aufgaben aus der Lichess-Sammlung sind dort schon geprüft, die eigenen prüft dieser Test:
   Eröffnungskarten gegen gemessene Werte, Endspiele gegen die Endspieltabelle der App, alles andere am Brett. */
const test = require('node:test'),
  assert = require('node:assert/strict'),
  { Chess } = require('../src/vendor/chess.js');
const K = require('../tools/kartenpruefung.cjs'),
  deck = require('../data/learning-deck.json'),
  werte = require('../data/karten-pruefung.json');
const eigene = id => deck[id].filter(r => /^(school|drill)-/.test(r[0]));
const ergebnis = row => {
  const g = K.nach(row),
    zuege = g.moves({ verbose: true });
  return { g, zuege, loesung: row[2].split(' ')[1], antworten: row[5] || [row[2].split(' ')[1]] };
};

test('Jede Karte ist spielbar, und die Lösung gehört zu den Antworten', () => {
  for (const id in deck)
    for (const row of deck[id]) {
      const g = new Chess(row[1]);
      for (const u of row[2].split(' '))
        assert.ok(g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }), row[0] + ' ' + u);
      assert.ok(!g.in_stalemate(), row[0] + ' endet patt');
      if (row[5]) assert.ok(row[5].includes(row[2].split(' ')[1]), row[0]);
    }
});

test('Eröffnungskarten verlangen nie einen Zug, der etwas verliert', () => {
  for (const id of [15, 39])
    for (const row of eigene(id)) {
      const fen = K.nach(row).fen();
      for (const u of row[5]) {
        const verlust = werte[K.ort(fen) + ' ' + u];
        assert.ok(verlust <= K.LIMIT, `${row[0]} ${u}: ${verlust ?? 'nicht gemessen'}`);
      }
    }
});

test('Schlägt der Bauer, kommt er danach auch durch', () => {
  for (const row of eigene(4)) assert.ok(K.gewinnt(K.danach(K.nach(row), K.zugVon(row))), row[0]);
});

test('Opposition: genau ein Zug ist richtig, und danach stehen sich die Könige gegenüber', () => {
  const arten = new Set();
  for (const row of eigene(31)) {
    const { g, zuege, loesung } = ergebnis(row);
    const bauer = g.SQUARES.map(s => g.get(s)).find(x => x?.type === 'p').color,
      soll = g.turn() === bauer;
    assert.equal(K.gewinnt(g.fen()), soll, row[0]);
    const gut = zuege.filter(m => K.gewinnt(K.danach(g, m)) === soll).map(K.uci);
    assert.deepEqual(gut, [loesung], row[0]);
    assert.ok(K.oppositionTreu(K.koenige(K.danach(g, K.zugVon(row)))), row[0]);
    arten.add(g.turn() + soll);
  }
  assert.equal(arten.size, 4, 'Gewinnen und Remis halten, mit Weiß und mit Schwarz');
});

test('Quadrat und Remis: Richtig sind genau die Züge, die Remis halten', () => {
  for (const id of [23, 47])
    for (const row of eigene(id)) {
      if (row[4] === 'hold') continue;
      const { g, zuege, antworten } = ergebnis(row);
      const gut = zuege.filter(m => !K.gewinnt(K.danach(g, m))).map(K.uci);
      assert.deepEqual([...antworten].sort(), gut.sort(), row[0]);
    }
});

test('Mattdrohung: Jede Abwehr zählt, nicht nur eine', () => {
  for (const row of eigene(21)) {
    const { g, zuege, antworten } = ergebnis(row);
    const matt = m => new Chess(K.danach(g, m)).moves().some(s => s.endsWith('#'));
    assert.ok(zuege.some(matt), row[0] + ' ohne Drohung');
    assert.deepEqual([...antworten].sort(), zuege.filter(m => !matt(m)).map(K.uci).sort(), row[0]);
  }
});
