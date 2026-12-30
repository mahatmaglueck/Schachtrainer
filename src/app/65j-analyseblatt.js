/* ================= Analyse eines Dozenten: Züge, Kommentare, PGN =================
   Hier steht nur, wie eine Analyse aufgebaut ist und wie sie als PGN aussieht. Die Seite dazu ist 65k-analyseseite.js, gespeichert wird in Sheets.php.
   Ein Zug: {i, u, san, fen, z, t, m, k, v}
     u: „g1f3“, z: Zeichen (!!, !, !?, ?!, ?, ??), t: Kommentar, m: Felder und Pfeile, k: was danach kommt, v: der Zug davor
     k[0] ist die Fortsetzung, alles Weitere in k sind Varianten. Der erste Eintrag des Baums ist kein Zug, sondern der Anfang.
   Kommentar: **fett**, *kursiv* und Zeilen mit „- “ als Liste. Felder und Pfeile wie im PGN: „Gf7 Gg5f7“, G grün, R rot, Y gelb, B blau. */
const DA_ZEICHEN = ['!!', '!', '!?', '?!', '?', '??'],
  // So heißen die Zeichen im PGN.
  DA_NAG = { '!': 1, '?': 2, '!!': 3, '??': 4, '!?': 5, '?!': 6 },
  DA_ZUEGE = 2999,
  DA_TEXT = 4000,
  DA_MARKEN = 64,
  DA_MARKE = /^[GRYB][a-h][1-8]([a-h][1-8])?$/;
let daNr = 0;
const daKnoten = (v, u, san, fen) => ({ i: ++daNr, u, san, fen, z: '', t: '', m: '', k: [], v });
const daNeu = fen => daKnoten(null, '', '', fen || new Chess().fen());
// Einen Zug spielen. Gibt es ihn dort schon, geht es zu ihm. Null, wenn er nicht möglich ist.
function daZug(p, u) {
  const da = p.k.find(n => n.u === u);
  if (da) return da;
  const g = new Chess(p.fen),
    m = mvUci(g, u);
  if (!m) return null;
  // Ohne Umwandlung kommt „e7e8q“ sonst nicht wieder als derselbe Zug an.
  const w = m.from + m.to + (m.promotion || ''),
    gleich = p.k.find(n => n.u === w);
  if (gleich) return gleich;
  const n = daKnoten(p, w, m.san, g.fen());
  p.k.push(n);
  return n;
}
// Alle Züge, jeder nach dem, zu dem er gehört, die Fortsetzung vor den Varianten
function daAlle(w) {
  const out = [],
    noch = [w];
  while (noch.length) {
    const n = noch.pop();
    out.push(n);
    for (let j = n.k.length; j--;) noch.push(n.k[j]);
  }
  return out;
}
const daHaupt = n => {
  for (; n.v; n = n.v) if (n.v.k[0] !== n) return false;
  return true;
};
function daHauptlinie(w) {
  const out = [];
  for (let n = w.k[0]; n; n = n.k[0]) out.push(n);
  return out;
}
const daVorn = n => {
  const out = [];
  for (; n.v; n = n.v) out.unshift(n);
  return out;
};
// Der erste Zug der Variante, in der man gerade ist, sonst null
function daAst(n) {
  for (; n.v; n = n.v) if (n.v.k[0] !== n) return n;
  return null;
}
function daWeg(n) {
  n.v.k = n.v.k.filter(x => x !== n);
  return n.v;
}
function daNachVorn(n) {
  const p = n.v;
  p.k = [n, ...p.k.filter(x => x !== n)];
}

/* ---------- Speichern: eine flache Liste ---------- */
function daFlach(w) {
  const L = daAlle(w),
    nr = new Map(L.map((n, j) => [n, j]));
  return L.map(n => [n.v ? nr.get(n.v) : -1, n.u, n.z, n.t, n.m]);
}
function daBaum(fen, L) {
  const w = daNeu(fen),
    da = [w];
  L.forEach(([von, u, z, t, m], j) => {
    const n = j ? da[von] && daZug(da[von], u) : w;
    if (j) da.push(n);
    if (n) Object.assign(n, { z: z || '', t: t || '', m: m || '' });
  });
  return w;
}

/* ---------- Kommentare ---------- */
function daHtml(t) {
  const art = s =>
    esc(s)
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/\*([^*]+)\*/g, '<i>$1</i>');
  let out = '',
    liste = false;
  for (const z of String(t).split('\n')) {
    const p = /^- /.test(z);
    if (p !== liste) out += p ? '<ul>' : '</ul>';
    else if (!p && out) out += '<br>';
    out += p ? `<li>${art(z.slice(2))}</li>` : art(z);
    liste = p;
  }
  return out + (liste ? '</ul>' : '');
}
// Aus dem Textfeld zurück. Was dort sonst noch hineinkopiert wurde, bleibt als einfacher Text.
function daAusHtml(el) {
  let out = '';
  const zeile = () => {
      if (out && !out.endsWith('\n')) out += '\n';
    },
    gehe = (n, fett, kursiv) => {
      if (n.nodeType === 3) {
        const s = n.data.replace(/[\s\u00a0]+/g, ' ').replace(/\*/g, ''),
          kern = s.trim();
        if (!kern) return void (out += out.endsWith('\n') || !out ? '' : s);
        const mark = (fett ? '**' : '') + (kursiv && !fett ? '*' : '');
        const [, vorn, , hinten] = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
        out += (out.endsWith('\n') || !out ? '' : vorn) + mark + kern + mark + hinten;
        return;
      }
      if (n.nodeType !== 1) return;
      const T = n.tagName;
      if (T === 'BR') return void (out += '\n');
      const block = /^(DIV|P|LI|UL|OL|H\d)$/.test(T);
      if (block) zeile();
      if (T === 'LI') out += '- ';
      const st = n.style || {};
      n.childNodes.forEach(c =>
        gehe(
          c,
          fett || /^(B|STRONG)$/.test(T) || +st.fontWeight >= 600 || st.fontWeight === 'bold',
          kursiv || /^(I|EM)$/.test(T) || st.fontStyle === 'italic',
        ),
      );
      if (block) zeile();
    };
  el.childNodes.forEach(n => gehe(n, false, false));
  return out
    .replace(/\*\*(\s?)\*\*/g, '$1')
    .split('\n')
    .map(z => z.trimEnd())
    .filter(z => z !== '-')
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, DA_TEXT);
}
// Andere Programme kennen weder Fett noch Listen. Geschweifte Klammern beenden im PGN den Kommentar.
const daRein = t =>
  String(t)
    .replace(/\*+/g, '')
    .replace(/^- /gm, '– ')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/\s+/g, ' ')
    .trim();

/* ---------- PGN schreiben ---------- */
function daSchreiben(info, w) {
  const start = w.fen !== new Chess().fen(),
    kopf = (k, v) => `[${k} "${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]`,
    res = info.result || '*',
    out = [],
    sag = n => {
      const f = n.m.split(' ').filter(x => x.length === 3),
        p = n.m.split(' ').filter(x => x.length === 5),
        m = (f.length ? `[%csl ${f.join(',')}]` : '') + (p.length ? `[%cal ${p.join(',')}]` : ''),
        t = [m, daRein(n.t)].filter(Boolean).join(' ');
      if (t) out.push(`{${t}}`);
      return !!t;
    },
    // zahl: Nach einem Kommentar oder einer Variante steht auch vor Schwarz eine Zahl.
    zug = (n, zahl) => {
      const f = n.v.fen.split(' ');
      if (f[1] === 'w' || zahl) out.push(f[5] + (f[1] === 'w' ? '.' : '...'));
      out.push(n.san);
      if (n.z) out.push('$' + DA_NAG[n.z]);
      return sag(n);
    },
    linie = (n, zahl) => {
      for (; n; n = n.k[0]) {
        const erste = n.v.k[0] === n;
        zahl = zug(n, zahl);
        if (erste)
          for (const x of n.v.k.slice(1)) {
            out.push('(');
            linie(x, true);
            out.push(')');
            zahl = true;
          }
      }
    };
  sag(w);
  linie(w.k[0], true);
  // Klammern stehen ohne Abstand, keine Zeile wird länger als 80 Zeichen.
  const text = [...out, res].join(' ').replace(/\( /g, '(').replace(/ \)/g, ')'),
    zeilen = [''];
  for (const x of text.split(' '))
    if (zeilen.at(-1) && zeilen.at(-1).length + x.length >= 80) zeilen.push(x);
    else zeilen[zeilen.length - 1] += (zeilen.at(-1) ? ' ' : '') + x;
  return `${[
    kopf('Event', info.event || '?'),
    kopf('Site', '?'),
    kopf('Date', /^\d{4}/.test(info.date) ? info.date.concat('.??.??').slice(0, 10) : '????.??.??'),
    kopf('Round', '?'),
    kopf('White', info.white || '?'),
    kopf('Black', info.black || '?'),
    kopf('Result', res),
    ...(start ? [kopf('SetUp', '1'), kopf('FEN', w.fen)] : []),
  ].join('\n')}\n\n${zeilen.join('\n')}\n`;
}

/* ---------- PGN lesen ----------
   Ein Text kann mehrere Partien enthalten: daPartien teilt ihn, daLesen liest eine. */
function daPartien(text) {
  const out = [];
  let teil = [],
    zuege = false,
    auf = false;
  for (const z of String(text)
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')) {
    // Eine neue Partie beginnt mit ihrem Kopf, aber nicht mitten in einem Kommentar.
    if (!auf && zuege && /^\s*\[\w+\s+"/.test(z)) {
      out.push(teil.join('\n'));
      teil = [];
      zuege = false;
    }
    teil.push(z);
    if (auf || !/^\s*(\[\w+\s+".*"\s*\])?\s*$/.test(z)) {
      zuege = true;
      for (const c of z)
        if (c === '{') auf = true;
        else if (c === '}') auf = false;
    }
  }
  if (teil.join('').trim()) out.push(teil.join('\n'));
  return out;
}
function daKopf(pgn) {
  const H = {};
  let rest = String(pgn);
  for (let m; (m = rest.match(/^\s*\[(\w+)\s+"((?:[^"\\]|\\.)*)"\s*\]/)); rest = rest.slice(m[0].length))
    H[m[1]] = m[2].replace(/\\(.)/g, '$1');
  const rein = k => (/^[?.\s*]*$/.test(H[k] || '') ? '' : H[k].trim());
  return {
    H,
    rest,
    info: {
      white: rein('White').slice(0, 80),
      black: rein('Black').slice(0, 80),
      event: rein('Event').slice(0, 120),
      date: rein('Date')
        .replace(/\.\?\?/g, '')
        .slice(0, 10),
      result: /^(1-0|0-1|1\/2-1\/2)$/.test(H.Result) ? H.Result : '',
    },
  };
}
// {info, w, fehlt}. fehlt: So viele Varianten endeten vorzeitig, weil ein Zug nicht ging. Geht es gar nicht, kommt ein Textschlüssel zurück.
function daLesen(pgn) {
  const { H, rest, info } = daKopf(pgn);
  if (H.Variant && !/^(standard|from position|chess)$/i.test(H.Variant)) return 'da.pgn.variant';
  if (H.FEN && !new Chess().load(H.FEN)) return 'da.pgn.bad';
  const w = daNeu(H.FEN && new Chess(H.FEN).fen()),
    stapel = [];
  let n = w,
    vor = '',
    zahl = 0,
    fehlt = 0,
    // In einer Variante ging ein Zug nicht: Bis zu ihrem Ende wird nichts mehr gelesen.
    aus = false,
    neuAst = false;
  const sag = (x, roh) => {
    const m = [];
    const t = roh
      .replace(/\[%(csl|cal)\s+([^\]]*)\]/g, (_, a, L) => {
        m.push(...L.split(',').map(y => y.trim()));
        return ' ';
      })
      .replace(/\[%[^\]]*\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    x.m = [...new Set([...x.m.split(' '), ...m])]
      .filter(y => DA_MARKE.test(y))
      .slice(0, DA_MARKEN)
      .join(' ');
    if (t) x.t = (x.t + (x.t ? ' ' : '') + t).slice(0, DA_TEXT);
  };
  const Z =
    /\{([^}]*)\}?|;([^\n]*)|(\()|(\))|\$(\d+)|(1-0|0-1|1\/2-1\/2|\*)(?=[\s)]|$)|(\d+\s*\.+(?:\s*\.+)?|\d+(?=\s))|([^\s(){};$]+)/g;
  for (const [, k, k2, auf, zu, nag, ende, nr, zug] of rest.matchAll(Z)) {
    if (nr || (ende && stapel.length)) continue;
    if (ende) break;
    if (auf) {
      stapel.push({ n, aus });
      // Eine Variante steht hinter dem Zug, den sie ersetzt.
      if (!aus && n.v) n = n.v;
      else aus = true;
      neuAst = true;
      vor = '';
    } else if (zu) {
      const s = stapel.pop();
      if (!s) continue;
      ({ n, aus } = s);
      neuAst = false;
      vor = '';
    } else if (aus) continue;
    else if (k !== undefined || k2 !== undefined) {
      if (neuAst) vor += ' ' + (k ?? k2);
      else sag(n, k ?? k2);
    } else if (nag) {
      const z = Object.keys(DA_NAG).find(z => DA_NAG[z] === +nag);
      if (z && n.v && !neuAst) n.z = z;
    } else {
      const [, san, z] = zug.match(/^(.*?)([!?]*)$/);
      if (!san) {
        if (n.v && DA_ZEICHEN.includes(z)) n.z = z;
        continue;
      }
      const g = new Chess(n.fen),
        m = g.move(
          san
            .replace(/0-0-0/, 'O-O-O')
            .replace(/0-0/, 'O-O')
            .replace(/e\.?p\.?$/, ''),
          { sloppy: true },
        );
      if (!m) {
        if (!stapel.length) return 'da.pgn.bad';
        fehlt++;
        aus = true;
        continue;
      }
      if (++zahl > DA_ZUEGE) return 'da.pgn.big';
      const u = m.from + m.to + (m.promotion || '');
      let x = n.k.find(y => y.u === u);
      if (!x) n.k.push((x = daKnoten(n, u, m.san, g.fen())));
      n = x;
      if (DA_ZEICHEN.includes(z)) n.z = z;
      if (vor) sag(n, vor);
      vor = '';
      neuAst = false;
    }
  }
  return w.k.length || w.t || H.FEN ? { info, w, fehlt } : 'da.pgn.none';
}
