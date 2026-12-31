/* ================= Aufgaben drucken (#338) =================
   Aus einer Aufgabe im Dozenten-Bereich (65d-dozenten.js) wird ein Arbeitsblatt in A4, auch bevor man sie jemandem gibt.
   Zuerst sagt drBlatt, was darauf steht, dann legt drSetzen es auf Seiten, dann malt drMalen sie. Jede Seite ist ein Bild in einem PDF, so stimmt
   jede Schrift. Alles entsteht auf diesem Gerät. Namen und Antworten von Lernenden kommen nicht aufs Blatt.
   Ein Platz auf dem Blatt: {fen, flip, wort, frage, text, o, zeilen}. wort: wer am Zug ist, text: Züge davor, o: Antworten zum Ankreuzen */
const DR = { W: 1654, H: 2339, RAND: 118, bilder: null }; // A4 mit 200 Punkten je Zoll
const DR_ZAHL = [6, 12, 18],
  // Wie Puzzles::LEVELS
  DR_STUFE = { leicht: [400, 1200], mittel: [1200, 1700], stark: [1700, 2200] },
  DR_LUECKE = '________';
const drWort = fen => T(fen.split(' ')[1] === 'w' ? 'gl.w' : 'gl.b');
// Eine Stellung mit Lösung. Der erste Zug ist der des Gegners, wie überall in der App. recht: alle Züge, die gelten
function drStelle(fen, moves, recht) {
  const [erst, ...L] = moves.split(' '),
    vor = new Chess(fen),
    m = mvUci(vor, erst),
    f = vor.fen(),
    g = new Chess(f),
    zug = u => sanNum(f, [mvUci(new Chess(f), u).san]);
  return {
    fen: f,
    flip: f.split(' ')[1] === 'b',
    wort: drWort(f),
    // Schlagen en passant sieht man der Stellung nicht an.
    text: m.flags.includes('b') ? T('dr.last', { m: sanNum(fen, [m.san]) }) : '',
    zeilen: 1,
    los: recht
      ? recht.map(zug).join(' / ')
      : sanNum(
          f,
          L.map(u => mvUci(g, u).san),
        ),
  };
}
// Züge von a bis vor b, mit Lücken an den Stellen aus leer
function drZuege(l, a, b, leer) {
  const out = [];
  for (let i = a; i < b; i++) {
    const nr = Math.floor(i / 2) + 1,
      z = leer.has(i) ? DR_LUECKE : de(l[i]);
    out.push((i % 2 ? (i === a ? nr + '… ' : '') : nr + '. ') + z);
  }
  return out.join(' ');
}
/* Die gezogenen Aufgaben bleiben, solange die Seite offen ist. Wer nur die Lösungen weglässt, bekommt dieselben. */
async function drZiehen(t, D) {
  const gut = x => !D.topf.some(y => y.id === x.id) && D.topf.push(x);
  if (t.kind === 'card') {
    const [lo, hi] = DR_STUFE[D.stufe],
      weit = r => Math.max(lo - r[3], r[3] - hi, 0);
    LP_DECK[t.item]
      .filter(r => lpActive(+t.item, r))
      .map(r => [weit(r), Math.random(), r])
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .forEach(([, , r]) => {
        if (D.topf.length < D.zahl) gut({ id: r[0], fen: r[1], moves: r[2], elo: r[3], art: r[4], recht: r[5] });
      });
  } else
    for (let i = 0; i < 6 && D.topf.length < D.zahl; i++) {
      const n = D.topf.length,
        L = await Promise.all(
          Array.from({ length: Math.min(6, D.zahl - n) }, () =>
            api(`/api/tactics/next?theme=${encodeURIComponent(t.item)}&level=${D.stufe}`).catch(e => {
              // 404: Zu diesem Thema gibt es in dieser Stufe keine mehr.
              if (!n && e.status !== 404) D.fehler = e;
              return null;
            }),
          ),
        );
      L.forEach(p => p && gut({ id: p.id, fen: p.fen, moves: p.moves, elo: +p.rating }));
      if (D.topf.length === n && i > 1) break;
    }
  return D.topf.slice(0, D.zahl).sort((a, b) => a.elo - b.elo);
}
/* Was auf dem Blatt steht: {art, L, los}. art: raster (zwei nebeneinander), breit (Brett links, Text rechts), gross (ein Brett) */
async function drBlatt(t, D) {
  if (t.kind === 'pos') {
    const x = drStelle(t.fen, t.moves);
    return {
      art: 'gross',
      L: [{ ...x, wort: '', frage: T('own.find', { c: T(x.flip ? 'own.black' : 'own.white') }), zeilen: 4 }],
    };
  }
  if (t.kind === 'end') {
    const e = ENDG.find(e => e.id === t.item),
      ziel = trRaw({ mate: 'Setz matt', promote: 'Wandle den Bauern um' }[e.goal] || 'Halte Remis');
    return {
      art: 'raster',
      L: endList(e).map(fen => ({ fen, flip: fen.split(' ')[1] === 'b', wort: drWort(fen) + ' · ' + ziel, zeilen: 1 })),
      // Hier zählt der Weg, nicht der einzelne Zug.
      los: [0, 1, 2].map(i => endStepText(e.id, i)),
    };
  }
  if (t.kind === 'opening') {
    const { line, side } = REP[t.item],
      ab = side === 'w' ? 0 : 1,
      teil = ST_LEARNING.sections(line, side);
    return {
      art: 'breit',
      L: teil.map((bis, i) => {
        const von = i ? teil[i - 1] : 0,
          // Der Abschnitt beginnt mit der Antwort des Gegners auf den letzten eigenen Zug.
          a = i ? 2 * (von - 1) + ab + 1 : 0,
          b = 2 * (bis - 1) + ab + 1,
          fen = tdFen('', line.uci.slice(0, a)),
          eigen = new Set(Array.from({ length: bis - von }, (_, k) => 2 * (von + k) + ab));
        return {
          fen,
          flip: side === 'b',
          frage: T(side === 'w' ? 'dr.gap.w' : 'dr.gap.b'),
          luecken: drZuege(line.san, a, b, eigen),
          los: drZuege(line.san, a, b, new Set()),
        };
      }),
    };
  }
  if (t.kind === 'game') {
    const q = t.quiz,
      uci = q.moves.split(' '),
      g = new Chess(),
      san = uci.map(u => mvUci(g, u).san);
    return {
      art: 'breit',
      sub: dzfFakten(q),
      L: q.q.map((f, i) => {
        const vor = q.q[i - 1],
          fen = dzfFen(q, f.at),
          zug = u => sanNum(fen, [mvUci(new Chess(fen), u).san]),
          // Der gesuchte Zug der letzten Frage steht hier nicht schon da.
          leer = new Set(vor?.k === 'move' && vor.m.includes(uci[vor.at]) ? [vor.at] : []);
        return {
          fen,
          flip: false,
          text: drZuege(san, vor?.at || 0, f.at, leer),
          wort: drWort(fen),
          frage: f.t,
          o: f.k === 'pick' ? f.o.map(([x]) => x) : null,
          zeilen: f.k === 'text' ? 4 : f.k === 'move' ? 1 : 0,
          los:
            f.k === 'pick'
              ? f.o
                  .filter(([, ok]) => ok)
                  .map(([x]) => x)
                  .join(' · ')
              : f.k === 'move'
                ? f.m.map(zug).join(' / ')
                : T('dr.free'),
        };
      }),
    };
  }
  const frage = x =>
    x.art
      ? T({ take: 'lp.take', isolated: 'lp.isolated', hold: 'lp.hold', save: 'lp.save' }[x.art] || 'lp.central')
      : '';
  return {
    art: 'raster',
    L: (await drZiehen(t, D)).map(x => ({ ...drStelle(x.fen, x.moves, x.recht), frage: frage(x) })),
  };
}
/* ---------- Auf Seiten verteilen: Jede Seite ist eine Liste von Schritten, die drMalen ausführt ---------- */
const drSchrift = (n, fett, art = 'ui') =>
  `${fett ? '600 ' : ''}${n}px ${
    getComputedStyle(document.documentElement)
      .getPropertyValue('--font-' + art)
      .trim() || 'sans-serif'
  }`;
// Umbrechen an Leerzeichen. Was allein zu lang ist oder keine kennt (Chinesisch, Japanisch), bricht zwischen den Zeichen um.
function drUmbruch(x, text, breite) {
  const out = [];
  for (const absatz of String(text).split('\n')) {
    let z = '';
    for (const w of absatz.split(/(\s+)/)) {
      if (x.measureText(z + w).width <= breite) {
        z += w;
        continue;
      }
      if (z.trim() && x.measureText(w).width <= breite) {
        out.push(z.trimEnd());
        z = w.trimStart();
        continue;
      }
      for (const c of w)
        if (z && x.measureText(z + c).width > breite) {
          out.push(z.trimEnd());
          z = c.trimStart();
        } else z += c;
    }
    out.push(z.trimEnd());
  }
  return out;
}
function drSetzen(blatt, kopf, mitLos) {
  const x = document.createElement('canvas').getContext('2d'),
    { W, H, RAND } = DR,
    B = W - 2 * RAND,
    UNTEN = H - RAND - 20,
    seiten = [];
  let S, y;
  const neu = () => {
      seiten.push((S = []));
      y = RAND;
    },
    platz = h => {
      if (y + h > UNTEN) neu();
    },
    // Setzt Text und gibt die Höhe zurück. nur: messen, nicht setzen
    text = (s, X, Y, breite, n, { fett, art, grau, nur } = {}) => {
      if (!s) return 0;
      const f = drSchrift(n, fett, art);
      x.font = f;
      const L = drUmbruch(x, s, breite),
        h = Math.round(n * 1.4);
      if (!nur) L.forEach((z, i) => S.push({ t: z, x: X, y: Y + i * h + n, f, grau }));
      return L.length * h;
    },
    linie = (X, Y, b) => S.push({ linie: [X, Y, b] }),
    linien = (n, X, Y, b) => {
      for (let i = 1; i <= n; i++) linie(X, Y + i * 64, b);
      return n * 64;
    },
    // Mit Zahlen und Buchstaben am Rand
    brett = (p, X, Y, q) => (S.push({ brett: p.fen, flip: p.flip, x: X + 34, y: Y, q }), 8 * q + 40);
  neu();
  y += text(kopf.titel, RAND, y, B, 62, { art: 'story' }) + 6;
  y += text([kopf.sub, blatt.sub].filter(Boolean).join('\n'), RAND, y, B, 30, { grau: true }) + 58;
  {
    const f = { fett: true },
      n = T('gg.name'),
      d = T('dz.date');
    text(n, RAND, y - 34, B, 30, f);
    const nb = x.measureText(n).width + 20,
      db = x.measureText(d).width + 20;
    linie(RAND + nb, y + 4, 860 - nb);
    text(d, RAND + 920, y - 34, B, 30, f);
    linie(RAND + 920 + db, y + 4, B - 920 - db);
    y += 56;
  }
  const { art, L } = blatt,
    nr = i => (L.length > 1 ? i + 1 + '. ' : '');
  if (art === 'gross') {
    const p = L[0];
    y += text([p.frage, p.text].filter(Boolean).join('\n'), RAND, y, B, 38, { fett: true }) + 24;
    y += brett(p, RAND + (B - 1034) / 2, y, 125) + 16;
    linien(p.zeilen, RAND, y, B);
  } else if (art === 'raster') {
    // Dieselbe Frage zu jedem Brett steht nur einmal, oben.
    const eine = L.length > 1 && L[0].frage && L.every(p => p.frage === L[0].frage) ? L[0].frage : '';
    if (eine) y += text(eine, RAND, y, B, 32) + 20;
    const b = 640,
      wort = (p, i, X, nur) => {
        const h = text(nr(i) + p.wort, X, y, b, 30, { fett: true, nur });
        return h + text([!eine && p.frage, p.text].filter(Boolean).join('\n'), X, y + h, b, 26, { nur }) + 10;
      };
    // Beide Bretter einer Zeile stehen auf gleicher Höhe.
    const hoch = i => Math.max(...L.slice(i, i + 2).map((p, k) => wort(p, i + k, 0, true)));
    // Sechs Bretter sollen auf die erste Seite passen. Dafür werden sie notfalls etwas kleiner.
    let q = 58;
    const drei = [0, 2, 4].filter(i => i < L.length),
      worte = drei.reduce((n, i) => n + hoch(i), 0);
    while (q > 45 && y + worte + drei.length * (8 * q + 126) - 22 > UNTEN) q--;
    // Mit langen Fragen geht das nicht. Dann lieber groß und auf mehr Seiten.
    if (q === 45) q = 58;
    for (let i = 0; i < L.length; i += 2) {
      const zwei = L.slice(i, i + 2),
        h = hoch(i);
      platz(h + 8 * q + 40 + 64);
      zwei.forEach((p, k) => {
        const X = RAND + k * (B - b);
        wort(p, i + k, X);
        brett(p, X, y + h, q);
        linie(X + 34, y + h + 8 * q + 40 + 48, 8 * q);
      });
      y += h + 8 * q + 40 + 86;
    }
  } else
    L.forEach((p, i) => {
      const q = 62,
        X = RAND + 8 * q + 34 + 44,
        b = W - RAND - X,
        rechts = nur => {
          let h = text(p.text, X, y, b, 28, { grau: true, nur });
          h += h ? 14 : 0;
          h += text(p.wort, X, y + h, b, 26, { nur });
          h += text(nr(i) + p.frage, X, y + h, b, 32, { fett: true, nur }) + 14;
          h += text(p.luecken, X, y + h, b, 34, { nur });
          for (const o of p.o || []) {
            if (!nur) S.push({ kasten: [X, y + h + 6, 28] });
            h += text(o, X + 46, y + h, b - 46, 30, { nur }) + 14;
          }
          if (!nur) linien(p.zeilen || 0, X, y + h, b);
          return h + (p.zeilen || 0) * 64;
        },
        h = Math.max(8 * q + 40, rechts(true));
      platz(h);
      brett(p, RAND, y, q);
      rechts();
      y += h + 48;
    });
  if (mitLos) {
    neu();
    y += text(T('dr.sols'), RAND, y, B, 62, { art: 'story' }) + 6;
    y += text(kopf.titel, RAND, y, B, 30, { grau: true }) + 40;
    // Der Weg im Endspiel gilt für alle Bretter und trägt deshalb keine Nummern.
    (blatt.los || L.map(p => p.los)).forEach((s, i, A) => {
      const n = blatt.los ? '–' : A.length > 1 ? i + 1 + '.' : '',
        X = RAND + (n ? 74 : 0),
        h = text(s, X, y, W - RAND - X, 32, { nur: true });
      platz(h);
      text(n, RAND, y, 74, 32, { fett: true });
      text(s, X, y, W - RAND - X, 32);
      y += h + 16;
    });
  }
  const f = drSchrift(24);
  seiten.forEach((s, i) =>
    s.push({
      t: T('dr.page', { n: i + 1, m: seiten.length }),
      x: W - RAND,
      y: H - RAND + 10,
      f,
      grau: true,
      ende: true,
    }),
  );
  return seiten;
}
/* ---------- Malen ---------- */
// Die klaren Figuren: Weiß mit dunklem Rand, Schwarz gefüllt. So bleiben sie auch ohne Farbe gut zu unterscheiden.
async function drFiguren() {
  if (DR.bilder) return DR.bilder;
  const e = document.createElement('i');
  e.dataset.pieces = 'klar';
  document.body.append(e);
  const st = getComputedStyle(e),
    out = {};
  try {
    await Promise.all(
      [...'wb'].flatMap(c =>
        [...'pnbrqk'].map(async f => {
          const img = new Image();
          // Ohne Breite und Höhe malt Firefox eine SVG nicht.
          img.src = st
            .getPropertyValue('--pc-' + c + f)
            .trim()
            .replace(/^url\(["']?|["']?\)$/g, '')
            .replace('viewBox=', 'width=%22200%22 height=%22200%22 viewBox=');
          await img.decode();
          out[c + f] = img;
        }),
      ),
    );
  } finally {
    e.remove();
  }
  return (DR.bilder = out);
}
function drMalen(c, schritte, F) {
  const x = c.getContext('2d');
  x.fillStyle = 'white';
  x.fillRect(0, 0, c.width, c.height);
  for (const s of schritte) {
    x.fillStyle = s.grau ? 'dimgray' : 'black';
    x.strokeStyle = 'black';
    x.textAlign = s.ende ? 'right' : 'left';
    if (s.t != null) {
      x.font = s.f;
      x.fillText(s.t, s.x, s.y);
    } else if (s.linie) {
      const [X, Y, b] = s.linie;
      x.fillStyle = 'gray';
      x.fillRect(X, Y, b, 2);
    } else if (s.kasten) {
      const [X, Y, b] = s.kasten;
      x.lineWidth = 3;
      x.strokeRect(X, Y, b, b);
    } else {
      const { q } = s,
        g = new Chess(s.brett);
      x.font = drSchrift(22);
      for (let i = 0; i < 64; i++) {
        const sp = i % 8,
          r = i >> 3,
          X = s.x + sp * q,
          Y = s.y + r * q,
          feld = 'abcdefgh'[s.flip ? 7 - sp : sp] + (s.flip ? r + 1 : 8 - r),
          p = g.get(feld);
        x.fillStyle = (sp + r) % 2 ? 'lightgray' : 'white';
        x.fillRect(X, Y, q, q);
        if (p) x.drawImage(F[p.color + p.type], X, Y, q, q);
        x.fillStyle = 'black';
        x.textAlign = 'center';
        if (!sp) x.fillText(feld[1], s.x - 18, Y + q / 2 + 8);
        if (r === 7) x.fillText(feld[0], X + q / 2, s.y + 8 * q + 28);
      }
      x.lineWidth = 2;
      x.strokeRect(s.x, s.y, 8 * q, 8 * q);
    }
  }
}
// Ein PDF aus fertigen Seitenbildern, hochkant, ohne fremde Bibliothek (wie die Urkunden in src/turnier/app.js)
function drPdf(bilder) {
  const enc = new TextEncoder(),
    teile = [],
    ab = [],
    mal = 'q 595 0 0 842 0 0 cm /Im0 Do Q';
  let len = 0;
  const push = v => {
      const b = typeof v === 'string' ? enc.encode(v) : v;
      teile.push(b);
      len += b.length;
    },
    obj = (n, ...L) => {
      ab[n] = len;
      push(n + ' 0 obj\n');
      L.forEach(push);
      push('\nendobj\n');
    };
  push('%PDF-1.4\n%\u00e2\u00e3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${bilder.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}] /Count ${bilder.length} >>`);
  bilder.forEach((jpg, i) => {
    const n = 3 + i * 3;
    obj(
      n,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 ${n + 1} 0 R >> >> /Contents ${n + 2} 0 R >>`,
    );
    obj(
      n + 1,
      `<< /Type /XObject /Subtype /Image /Width ${DR.W} /Height ${DR.H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,
      jpg,
      '\nendstream',
    );
    obj(n + 2, `<< /Length ${mal.length} >>\nstream\n${mal}\nendstream`);
  });
  const n = 3 + bilder.length * 3,
    xref = len;
  push(
    `xref\n0 ${n}\n0000000000 65535 f \n` +
      ab
        .slice(1)
        .map(o => String(o).padStart(10, '0') + ' 00000 n \n')
        .join('') +
      `trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(teile, { type: 'application/pdf' });
}
/* ---------- Die Seite „Drucken“ ---------- */
// t: eine Aufgabe, wie sie gespeichert ist, oder eine, die noch niemand hat. g: die Gruppe
function drOpen(g, t) {
  const viele = ['tac', 'card'].includes(t.kind),
    D = { zahl: DR_ZAHL[0], stufe: 'leicht', los: true, topf: [], lauf: 0, datei: null },
    titel = dzTitel(t),
    s = hjPage(
      'dzdr',
      esc(T('dr.t')),
      `<p class="hint">${esc(titel)}</p><div id="drWahl"></div><p class="hint" id="drMsg" role="status"></p>
<button type="button" class="btn pri" id="drSave">${icon('download')} ${esc(T('dr.save'))}</button><button type="button" class="btn hide" id="drShare">${icon('link')} ${esc(T('dr.share'))}</button><div id="drSeiten"></div>`,
    ),
    wahl = () => {
      $('drWahl').innerHTML =
        (viele
          ? dzKnoepfe(
              'drn',
              DR_ZAHL.map(n => [String(n), T('dz.goal', { n })]),
              String(D.zahl),
            ) +
            dzKnoepfe(
              'drl',
              Object.keys(DR_STUFE).map(k => [k, T('dr.' + k)]),
              D.stufe,
            )
          : '') +
        dzKnoepfe(
          'drs',
          [
            ['1', T('dr.with')],
            ['', T('dr.without')],
          ],
          D.los ? '1' : '',
        ) +
        (viele ? `<button type="button" class="btn" id="drNeu">${icon('wuerfel')} ${esc(T('dr.other'))}</button>` : '');
      const an = (k, f) =>
        s.querySelectorAll(`[data-${k}]`).forEach(
          b =>
            (b.onclick = () => {
              f(b.dataset[k]);
              wahl();
              s.querySelector(`[data-${k}="${b.dataset[k]}"]`).focus({ preventScroll: true });
              bau();
            }),
        );
      an('drn', v => (D.zahl = +v));
      an('drl', v => {
        D.stufe = v;
        D.topf = [];
      });
      an('drs', v => (D.los = !!v));
      if (viele)
        $('drNeu').onclick = () => {
          D.topf = [];
          bau();
        };
    };
  async function bau() {
    const lauf = ++D.lauf,
      weg = () => lauf !== D.lauf || !s.isConnected;
    D.datei = D.fehler = null;
    $('drSave').disabled = $('drShare').disabled = true;
    $('drMsg').textContent = T('dr.load');
    try {
      const [F, blatt] = await Promise.all([drFiguren(), drBlatt(t, D)]);
      if (weg()) return;
      if (!blatt.L.length) {
        if (D.fehler) throw D.fehler;
        $('drSeiten').replaceChildren();
        $('drMsg').textContent = T('dr.none');
        return;
      }
      const seiten = drSetzen(
          blatt,
          { titel, sub: [g.name, t.due && T('dz.until', { d: dzTag(t.due) })].filter(Boolean).join(' · ') },
          D.los,
        ),
        c = Object.assign(document.createElement('canvas'), { width: DR.W, height: DR.H }),
        bilder = [],
        klein = [];
      for (const [i, x] of seiten.entries()) {
        drMalen(c, x, F);
        const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.92));
        if (weg()) return;
        if (!b) throw new Error('Kein Bild');
        bilder.push(new Uint8Array(await b.arrayBuffer()));
        const k = Object.assign(document.createElement('canvas'), { width: DR.W / 2, height: Math.round(DR.H / 2) });
        k.setAttribute('role', 'img');
        k.setAttribute('aria-label', T('dr.page', { n: i + 1, m: seiten.length }));
        k.getContext('2d').drawImage(c, 0, 0, k.width, k.height);
        klein.push(k);
      }
      if (weg()) return;
      const name = titel.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'Schachtrainer';
      D.datei = new File([drPdf(bilder)], name + '.pdf', { type: 'application/pdf' });
      $('drSeiten').replaceChildren(...klein);
      $('drMsg').textContent = '';
      $('drSave').disabled = $('drShare').disabled = false;
      $('drShare').classList.toggle('hide', !navigator.canShare?.({ files: [D.datei] }));
    } catch (e) {
      stErr(e, 'Drucken');
      if (weg()) return;
      $('drSeiten').replaceChildren();
      $('drMsg').textContent = T('dr.fail');
    }
  }
  $('drSave').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(D.datei);
    a.download = D.datei.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  $('drShare').onclick = () =>
    navigator.share({ files: [D.datei] }).catch(e => {
      if (e.name !== 'AbortError') $('drSave').click();
    });
  wahl();
  return bau();
}
