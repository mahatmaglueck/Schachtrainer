/* Rechnet die Stellungen aus docs/schachwissen.md mit Stockfish nach. Aufruf: node tools/schachwissen.cjs [Nummer …]
   Gewinn und Verlust heißen klar entschieden, Remis heißt ausgeglichen. Der richtige Zug hält das Ergebnis, der falsche verschlechtert es. */
const fs = require('node:fs'),
  path = require('node:path'),
  { spawn } = require('node:child_process'),
  { Chess } = require('../src/vendor/chess.js');
const DATEI = path.join(__dirname, '../docs/schachwissen.md'),
  ERGEBNIS = ['Verlust', 'Remis', 'Gewinn'];
// Themen mit Feldern und Stellungen. Eine Zeile, die nicht passt, ist ein Fehler und wird nicht übergangen.
function lies(text = fs.readFileSync(DATEI, 'utf8')) {
  return text
    .split(/^### /m)
    .slice(1)
    .map(t => {
      const [kopf, ...zeilen] = t.split(/^## /m)[0].split('\n'),
        feld = {},
        stellungen = [];
      for (const z of zeilen.filter(z => z.startsWith('- '))) {
        const [, name, wert] = /^- \*\*(.+?):\*\* (.+)$/.exec(z) || [];
        if (!name) throw Error(`${kopf}: ${z}`);
        if (name !== 'Stellung') feld[name] = wert;
        else {
          const m = /^`([^`]+)`(?: richtig (\S+), falsch (\S+),)? Ergebnis (Gewinn|Remis|Verlust)$/.exec(wert);
          if (!m) throw Error(`${kopf}: ${wert}`);
          stellungen.push({ fen: m[1], richtig: m[2], falsch: m[3], ergebnis: m[4] });
        }
      }
      return { nr: +kopf.split(' ')[0], titel: kopf.replace(/^\d+ · /, ''), feld, stellungen };
    });
}
async function rechne(themen) {
  const kind = spawn(process.execPath, [path.join(__dirname, '../js/stockfish-19-lite-single.js')]),
    zeilen = require('node:readline').createInterface({ input: kind.stdout });
  let wert = 0,
    fertig = null;
  zeilen.on('line', l => {
    const m = / score (cp|mate) (-?\d+)/.exec(l);
    if (m) wert = m[1] === 'mate' ? Math.sign(+m[2] || -1) * 9999 : +m[2];
    if (l.startsWith('bestmove')) fertig();
  });
  // Was die Seite am Zug erreicht: 0 Verlust, 1 Remis, 2 Gewinn, -1 unklar
  const stand = async fen => {
    const g = new Chess(fen);
    if (g.in_checkmate()) return 0;
    if (g.game_over()) return 1;
    await new Promise(r => {
      fertig = r;
      kind.stdin.write(`ucinewgame\nposition fen ${fen}\ngo movetime 1500\n`);
    });
    return wert > 300 ? 2 : wert < -300 ? 0 : Math.abs(wert) < 120 ? 1 : -1;
  };
  const nach = (fen, san) => {
    const g = new Chess(fen);
    if (!g.move(san)) throw Error(`${san} geht nicht in ${fen}`);
    return g.fen();
  };
  let rot = 0;
  for (const t of themen)
    for (const s of t.stellungen) {
      const soll = ERGEBNIS.indexOf(s.ergebnis),
        ist = await stand(s.fen),
        r = s.richtig ? 2 - (await stand(nach(s.fen, s.richtig))) : soll,
        f = s.falsch ? 2 - (await stand(nach(s.fen, s.falsch))) : -1,
        ok = ist === soll && r === soll && f < soll;
      if (!ok) rot++;
      console.log(`${ok ? 'gut' : 'ROT'}  ${t.nr} ${s.fen}  ${s.ergebnis}${s.richtig ? `, ${s.richtig} hält, ${s.falsch} wird ${ERGEBNIS[f] || 'unklar'}` : ''}${ok ? '' : ` (gerechnet ${ist}/${r}/${f})`}`);
    }
  kind.kill();
  return rot;
}
module.exports = { lies };
if (require.main === module) {
  const nur = process.argv.slice(2).map(Number);
  rechne(lies().filter(t => !nur.length || nur.includes(t.nr))).then(rot => {
    console.log(rot ? `${rot} Stellungen stimmen nicht` : 'Alle Stellungen stimmen');
    process.exitCode = rot ? 1 : 0;
  });
}
