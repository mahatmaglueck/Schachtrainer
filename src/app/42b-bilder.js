/* ================= Gezeichnete Kachelbilder =================
   Benannte Übung (ihr Zeichen, dazu klein ein Puzzleteil), Kraftbauer (eigene Fehler), Naschspiele (Figur, dazu Kuchen oder Bärchen).
   Welche Kachel welches Bild bekommt, steht verbindlich in docs/design.md unter „Kachelbilder“, geprüft von tests/kacheln-browser.cjs. */
// Alle Kachelbilder sitzen im selben Kreis wie die übrigen Zeichen (.tdSign): feine Linien, nur die Farben der App.
// a.bild: Art der Kachel, ihr Merkmal steht klein am Kreis · figs: Figuren wie „wq“ · dir: Zugrichtung · ic: Zeichen aus icon()
const BI_MARK = { puzzle: 'puzzle', kuchen: 'kuchen', baer: 'baer', ziel: 'flag' };
function biArt(a) {
  const figs = (a.figs || []).map(f => `<span class="mb"><b class="${f[0]} p${f[1]}"></b></span>`).join('');
  const main =
      a.bild === 'kraft'
        ? icon('kraft')
        : figs
          ? figs + (a.dir ? icon(a.dir === 'u' ? 'zugu' : 'zugr') : '')
          : icon(a.ic),
    mark = a.bild === 'kraft' ? a.ic : BI_MARK[a.bild];
  return `<span class="tdArt tdBild tdBild-${a.bild}" aria-hidden="true"><span class="biK${(a.figs?.length || 0) + (a.dir ? 1 : 0) > 1 ? ' biTwo' : ''}">${main}</span>${mark ? `<span class="biM">${icon(mark)}</span>` : ''}</span>`;
}
const biPuzzle = (figs, o) => ({ bild: 'puzzle', figs, ...o });
// Endspiel: zuerst, was man selbst hat, dann der Gegner. Zwei eigene Figuren stehen zu zweit.
function biEnd(fen) {
  const [b, me] = fen.split(' '),
    all = b
      .replace(/[^a-z]/gi, '')
      .split('')
      .filter(c => c.toLowerCase() !== 'k')
      .map(c => (c < 'a' ? 'w' : 'b') + c.toLowerCase());
  const rank = f => 'qrbnp'.indexOf(f[1]),
    foe = me === 'w' ? 'b' : 'w',
    mine = all.filter(f => f[0] === me).sort((x, y) => rank(x) - rank(y)),
    his = all.filter(f => f[0] === foe).sort((x, y) => rank(x) - rank(y));
  return biPuzzle(mine.length ? [mine[0], mine[1] || his[0] || foe + 'k'] : [me + 'k', his[0] || foe + 'k']);
}
// Figur ziehen: die Figur mit ihrer Zugrichtung
const BI_MOVE = { 1: ['wr', 'r'], 2: ['wb', 'r'], 3: ['wn', 'r'], 4: ['wp', 'u'], 5: ['wq', 'r'], 6: ['wk', 'r'] };
// Sicherheitsübungen und eigene Fehler: je Art ein Zeichen
const BI_GOAL = { take: { ic: 'search' }, hold: { ic: 'swords' }, mate: { figs: ['bk'] } };
const biKraft = ic => ({ bild: 'kraft', ic });
const BI_MIST = { hang: 'shield', mate: 'crown', mated: 'warn', other: 'bolt' };
