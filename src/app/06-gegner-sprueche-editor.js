/* ================= Sprüche, eigene Gegner, Vorbereitung ================= */
const PIECE_DE = { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' };
const SAY_KEYS = [
  ['start', 'Spielbeginn'],
  ['win', 'Er gewinnt'],
  ['lose', 'Er verliert'],
  ['draw', 'Remis'],
  ['check', 'Er gibt Schach'],
  ['checked', 'Er bekommt Schach'],
  ['castle', 'Er rochiert'],
  ['promo', 'Er wandelt um'],
];
const SAY_GEN = {
  start: ['Viel Glück – du wirst es brauchen.', 'Auf ein gutes Spiel!', 'Na dann, zeig mal, was du kannst.'],
  win: ['Matt! Gut gespielt – aber nicht gut genug.', "Das war's. Revanche?"],
  lose: ['Glückwunsch, das hast du dir verdient.', 'Okay, du warst heute besser.'],
  draw: ['Remis – fair ist fair.', 'Unentschieden. Nächstes Mal gewinne ich.'],
  check: ['Schach!', 'Pass auf deinen König auf.', 'Schach – und jetzt?'],
  checked: ['Hm, das war frech.', 'Kein Problem, mein König läuft gern.'],
  castle: ['Erst mal in Sicherheit bringen.', 'Rochade – mein König macht Urlaub.'],
  promo: ['Neue Dame! Wer hat die bestellt?', 'Aus Bauer wird Dame.'],
  capture: {
    p: ['Ein Bauer mehr – kleine Dinge zählen.'],
    n: ['Danke für den Springer!'],
    b: ['Den Läufer nehme ich gern.'],
    r: ['Ein ganzer Turm? Sehr großzügig!'],
    q: ['Deine Dame? Danke, die nehme ich!'],
  },
  lost: {
    p: ['Ach, nur ein Bauer.'],
    n: ['Mein Springer! Das tut weh.'],
    b: ['Mein schöner Läufer …'],
    r: ['Autsch, mein Turm!'],
    q: ['Meine Dame?! Das hab ich nicht kommen sehen.'],
  },
  piece: {
    n: ['Springer springen, wo andere nicht hinkommen.'],
    q: ['Die Dame regelt das.'],
    k: ['Mein König macht einen kleinen Spaziergang.'],
  },
  move: {
    'Dh5': ['Die Dame so früh? Mutig!'],
    'e4': ['Der Klassiker.'],
    'd4': ['Damenbauer – solide.'],
    'f4': ['Oha, gleich auf Angriff?'],
  },
};
const SAY_CHAR = {
  lotte: {
    start: [
      'Juhu, Schach! Ich hab gestern erst gelernt, wie das Pferdchen hüpft.',
      'Ich spiele heute mit der Dame. Die kann ja alles!',
    ],
    win: ['Ich hab gewonnen?! Echt jetzt? JUHU!'],
    lose: ['Oh, schon vorbei? Nochmal, nochmal!'],
    check: ['Schach! Das wollte ich schon immer mal sagen.'],
    checked: ['Huch! Wo kommt der denn her?'],
    piece: { q: ['Die Dame darf alles, oder?', 'Los, Dame, hol sie dir!'], n: ['Hopp, hopp, Pferdchen!'] },
    lost: { q: ['Oh nein, meine Königin!'], n: ['Mein Pferdchen!'], r: ['Der Turm war doch so schön.'] },
    capture: { q: ['Ich hab deine Dame! Ich hab deine Dame!'], p: ['Mampf!'] },
  },
  ben: {
    start: ['Ich greife an. Immer.', 'Verteidigung ist was für Leute ohne Mut.'],
    win: ['Angriff gewinnt Partien. Merk dir das.'],
    lose: ['Mist. Nächstes Mal opfere ich zwei Figuren mehr.'],
    check: ['Schach! Und gleich noch eins.', 'Dein König zittert schon.'],
    checked: ['Ha, das kitzelt nur.'],
    capture: { p: ['Weg damit!'], n: ['Pferd weg, Weg frei!'], q: ['Die Dame ist gefallen – Angriff!'] },
    lost: { p: ['Ein Opfer! Mit Absicht. Glaub ich.'], n: ['Ein Springeropfer – für die Initiative!'] },
    move: { 'f4': ['Königsgambit-Feeling!'], 'Lc4': ['Der Läufer zielt auf f7. Schon gemerkt?'] },
  },
  mira: {
    start: ['Ganz ruhig. Fehler machst du schon selbst.', 'Ich warte. Ich habe Zeit.'],
    win: ['Geduld zahlt sich aus.'],
    lose: ['Sauber gespielt. Kein Fehler, den ich nutzen konnte.'],
    castle: ['König in Sicherheit, alles nach Plan.'],
    capture: { n: ['Tauschen vereinfacht.'], b: ['Ein Tausch weniger, ein Problem weniger.'] },
    checked: ['Das ändert nichts.'],
  },
  kai: {
    start: ['Riechst du das? Taktik liegt in der Luft.', 'Ich liebe Chaos auf dem Brett.'],
    win: ['Kombination! So macht Schach Spaß.'],
    lose: ['Respekt, du hast meine Fallen gesehen.'],
    check: ['Schach – und da kommt noch was.'],
    capture: { q: ['Dame weg! Hast du die Gabel gesehen?'], r: ['Turm eingesammelt.'] },
    piece: { n: ['Mein Springer sucht eine Gabel …'] },
  },
  vera: {
    start: ['Ein kleiner Vorteil reicht mir.', 'Wir spielen langsam. Ich mag das.'],
    win: ['Kleine Vorteile summieren sich.'],
    lose: ['Gut positioniert. Das gefällt mir.'],
    piece: { p: ['Bauern sind die Seele des Schachs.'] },
    castle: ['Erst die Struktur, dann der Plan.'],
  },
  turm: {
    start: ['Interessant. Fangen wir an.'],
    win: ['Erwartbar.'],
    lose: ['Beeindruckend. Wirklich.'],
    draw: ['Remis. Akzeptabel.'],
    check: ['Schach.'],
    checked: ['Notiert.'],
    capture: { q: ['Danke.'] },
    lost: { q: ['Hm. Gut gesehen.'] },
  },
};
let CUST = {};
try {
  CUST = JSON.parse(ls.get('ot-chars', '{}')) || {};
} catch (e) {
  CUST = {};
}
let custSaveT = null;
function saveCust() {
  ls.set('ot-chars', JSON.stringify(CUST));
  if (window.__SERVER && typeof api == 'function') {
    clearTimeout(custSaveT);
    custSaveT = setTimeout(
      () =>
        api('/api/chars', { method: 'PUT', body: JSON.stringify(CUST) }).catch(e =>
          log('Gegner', 'Speichern fehlgeschlagen: ' + e.message),
        ),
      500,
    );
  }
}
async function loadCust() {
  if (!window.__SERVER || typeof api != 'function') return;
  try {
    const j = await api('/api/chars');
    if (j && Object.keys(j).length) {
      CUST = j;
      ls.set('ot-chars', JSON.stringify(CUST));
    } else if (Object.keys(CUST).length) saveCust();
  } catch (e) {
    stErr(e);
  }
  if (view == 'spiel') {
    renderChars();
    draw();
  }
}
function mergeChar(base) {
  const m = mergeChar0(base);
  try {
    const b = hjBoost(base.id);
    if (b && !base.bot) {
      m.elo = (m.elo || base.elo) + b;
      m.bl = undefined;
      m.ms = undefined;
      m.sf = m.elo >= 1800 ? Math.max(0, Math.min(20, Math.round((m.elo - 1500) / 45))) : undefined;
    }
  } catch (e) {
    stErr(e);
  }
  return m;
}
function mergeChar0(base) {
  const o = CUST[base.id];
  if (!o) return Object.assign({}, base, { say: SAY_CHAR[base.id] || null });
  const m = Object.assign({}, base, o);
  if (o.elo && o.elo != base.elo && !base.bot) {
    m.bl = undefined;
    m.ms = undefined;
    m.sf = o.elo >= 1800 ? Math.max(0, Math.min(20, Math.round((o.elo - 1500) / 45))) : undefined;
  }
  if (!o.say) m.say = SAY_CHAR[base.id] || null;
  return m;
}
function customChars() {
  return Object.entries(CUST)
    .filter(([id, o]) => o && o.custom)
    .map(([id, o]) => Object.assign({ id, e: '🙂', n: 'Eigener Gegner', elo: 1200, d: '', ow: [], ob: [] }, o));
}
function sayList(c, k, sub) {
  try {
    const v = hjSay(c, k, sub);
    if (v && v.length) return v;
  } catch (e) {
    stErr(e);
  }
  return sayList0(c, k, sub);
}
function sayList0(c, k, sub) {
  const s = c.say || {};
  let v = sub ? s[k] && s[k][sub] : s[k];
  if (v && v.length) return v;
  v = sub ? SAY_GEN[k] && SAY_GEN[k][sub] : SAY_GEN[k];
  return v || [];
}
function pickOne(list) {
  if (!list || !list.length) return '';
  const c = list.filter(x => x != SP.lastSay);
  const l = c.length ? c : list;
  return l[Math.floor(Math.random() * l.length)];
}
function fillSay(t, c, ev) {
  return t
    .replace(/\{name\}/g, c.n)
    .replace(/\{zug\}/g, ev && ev.san ? de(ev.san) : '')
    .replace(/\{figur\}/g, ev && ev.fig ? PIECE_DE[ev.fig] : '');
}
/* ev: Ergebnis von game.move(); by: 'bot' | 'me' */
function pickSay(c, r, by) {
  if (!r) return '';
  const san = r.san.replace(/[+#]/g, ''),
    mv = (c.say && c.say.move) || {},
    gen = SAY_GEN.move,
    R = Math.random();
  const sp = mv[de(san)] || mv[san] || (!(c.say && c.say.move) && (gen[de(san)] || gen[san]));
  let t = '',
    fig = null;
  if (sp && sp.length && ((c.say && c.say.move) || R < 0.5)) t = pickOne(sp);
  else if (by == 'bot') {
    if (r.flags.includes('p') && R < 0.9) t = pickOne(sayList(c, 'promo'));
    else if (r.captured && R < (r.captured == 'q' || r.captured == 'r' ? 0.9 : 0.45)) {
      fig = r.captured;
      t = pickOne(sayList(c, 'capture', r.captured));
    } else if (r.san.includes('+') && R < 0.5) t = pickOne(sayList(c, 'check'));
    else if ((r.flags.includes('k') || r.flags.includes('q')) && R < 0.45) t = pickOne(sayList(c, 'castle'));
    else if (R < 0.18) {
      fig = r.piece;
      t = pickOne(sayList(c, 'piece', r.piece));
    }
  } else {
    if (r.captured && R < (r.captured == 'q' || r.captured == 'r' ? 0.9 : 0.45)) {
      fig = r.captured;
      t = pickOne(sayList(c, 'lost', r.captured));
    } else if (r.san.includes('+') && R < 0.5) t = pickOne(sayList(c, 'checked'));
  }
  if (t) SP.lastSay = t;
  return t ? fillSay(t, c, { san: r.san, fig: fig || r.piece }) : '';
}
function endSay(c) {
  if (!game || !game.game_over()) return '';
  const t = game.in_checkmate()
    ? game.turn() == side
      ? pickOne(sayList(c, 'win'))
      : pickOne(sayList(c, 'lose'))
    : pickOne(sayList(c, 'draw'));
  return fillSay(t, c, null);
}

/* ---------- Editor ---------- */
function sayToText(list) {
  return (list || []).join('\n');
}
function textToSay(t) {
  return t
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean)
    .slice(0, 30)
    .map(x => x.slice(0, 200));
}
function openEditor(id, opener = document.activeElement, done) {
  const isNew = !id,
    base = isNew ? null : allOpp().find(c => c.id == id);
  const c = isNew
    ? { id: 'c' + Date.now().toString(36), e: '🙂', n: '', elo: 1200, d: '', ow: [], ob: [], custom: true }
    : base;
  SP.edit = c.id;
  $('cedtitle').textContent = isNew ? 'Eigenen Gegner anlegen' : `${c.n} bearbeiten`;
  $('cede').value = c.e || '';
  $('cedn').value = c.n || '';
  $('cedelo').value = c.elo || 1200;
  $('cedd').value = c.d || '';
  renderPrefChips('cedow', 'w', c.ow || []);
  renderPrefChips('cedob', 'b', c.ob || []);
  $('cedops').classList.toggle('hide', !!c.bot);
  $('cedbotinfo').classList.toggle('hide', !c.bot);
  if (c.bot)
    $('cedbotinfo').textContent =
      `Nachgebaut aus ${c.site == 'lichess' ? 'Lichess' : 'Chess.com'} (${c.n}). Eröffnungen kommen aus seinen echten Partien. Änderst du die Elo, spielt er nach dieser Stärke.`;
  const s = c.say || {},
    g = k => (s[k] && s[k].length ? s[k] : null);
  let h = '';
  SAY_KEYS.forEach(([k, lab]) => {
    h += `<label>${lab}<textarea data-sk="${k}" rows="2" placeholder="${esc((SAY_GEN[k] || [])[0] || '')}">${esc(sayToText(g(k)))}</textarea></label>`;
  });
  const grp = (k, lab, keys) => {
    h +=
      `<details><summary>${lab}</summary>` +
      keys
        .map(
          p =>
            `<label>${PIECE_DE[p]}<textarea data-sk="${k}.${p}" rows="2" placeholder="${esc(((SAY_GEN[k] || {})[p] || [])[0] || '')}">${esc(sayToText(s[k] && s[k][p]))}</textarea></label>`,
        )
        .join('') +
      '</details>';
  };
  grp('capture', 'Er schlägt …', ['p', 'n', 'b', 'r', 'q']);
  grp('lost', 'Er verliert …', ['p', 'n', 'b', 'r', 'q']);
  grp('piece', 'Er zieht mit …', ['p', 'n', 'b', 'r', 'q', 'k']);
  const mv = s.move || {};
  h += `<details open><summary>Bestimmte Züge</summary><p class="hint">Eine Zeile pro Spruch: <b>Zug: Spruch</b>, z. B. „Dh5: Die Dame so früh?“ (deutsche Notation, gilt für beide Seiten).</p><textarea data-sk="move" rows="4" placeholder="Dh5: Die Dame so früh? Mutig!">${esc(
    Object.entries(mv)
      .flatMap(([z, l]) => l.map(x => z + ': ' + x))
      .join('\n'),
  )}</textarea></details>`;
  $('cedsay').innerHTML = h;
  $('ceddel').textContent = c.custom ? 'Löschen' : 'Zurücksetzen';
  $('ceddel').classList.toggle('hide', isNew || (!c.custom && !CUST[c.id]));
  $('cedmsg').textContent = '';
  pgBind(
    $('ced'),
    opener,
    quiet => {
      SP.edit = null;
      if (!quiet) done?.();
    },
    $('cedx'),
  );
  $('cedn').focus({ preventScroll: true });
}
function closeEditor() {
  $('ced').__close?.();
}
function saveEditor() {
  const id = SP.edit,
    base = allOpp().find(c => c.id == id),
    isCustom = !base || base.custom;
  const n = $('cedn').value.trim().slice(0, 30),
    elo = Math.round(+$('cedelo').value);
  if (!n) {
    $('cedmsg').textContent = 'Bitte einen Namen eingeben.';
    $('cedn').focus();
    return;
  }
  if (!(elo >= 400 && elo <= 2800)) {
    $('cedmsg').textContent = 'Elo bitte zwischen 400 und 2800.';
    $('cedelo').focus();
    return;
  }
  const say = {};
  $('cedsay')
    .querySelectorAll('[data-sk]')
    .forEach(t => {
      const k = t.dataset.sk;
      if (k == 'move') {
        const m = {};
        t.value.split('\n').forEach(l => {
          const i = l.indexOf(':');
          if (i < 1) return;
          const z = l.slice(0, i).trim().replace(/[+#]/g, ''),
            x = l.slice(i + 1).trim();
          if (z && x) (m[z] = m[z] || []).push(x.slice(0, 200));
        });
        if (Object.keys(m).length) say.move = m;
        return;
      }
      const v = textToSay(t.value);
      if (!v.length) return;
      if (k.includes('.')) {
        const [a, b] = k.split('.');
        (say[a] = say[a] || {})[b] = v;
      } else say[k] = v;
    });
  const o = { e: ($('cede').value.trim() || '🙂').slice(0, 4), n, elo, d: $('cedd').value.trim().slice(0, 300), say };
  if (!base || !base.bot) {
    o.ow = prefChipsVal('cedow').slice(0, 10);
    o.ob = prefChipsVal('cedob').slice(0, 10);
  }
  if (isCustom) o.custom = true;
  CUST[id] = o;
  saveCust();
  const select = $('ced').__done && view === 'spiel' && SPV.d && SPV.grp === 'spezial';
  if (select) {
    SPV.d.c = id;
    SPV.last.spezial = id;
  }
  closeEditor();
  renderChars();
  if (select)
    $('spsetup')
      .querySelector('[data-spc="' + id + '"]')
      ?.focus();
  if (view == 'gegner') {
    if (PR.c && PR.c.id == id) openPrep(id);
    else renderGegner();
  }
  if (SP.c == id) {
    draw();
  }
  log('Gegner', `${n} gespeichert`);
}
function resetEditor() {
  const id = SP.edit;
  if (!id) return;
  const b = $('ceddel');
  if (b.dataset.sure != '1') {
    b.dataset.sure = '1';
    b.textContent = CUST[id] && CUST[id].custom ? 'Wirklich löschen?' : 'Wirklich zurücksetzen?';
    return;
  }
  b.dataset.sure = '';
  delete CUST[id];
  saveCust();
  if (SP.c == id) {
    SP.c = '';
    ls.set('ot-char', '');
  }
  FAVS.delete(id);
  ls.set('ot-favs', JSON.stringify([...FAVS]));
  closeEditor();
  renderChars();
}
