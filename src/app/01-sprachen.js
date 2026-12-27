/* ---------- Sprachen: alle Texte kommen aus der Tabelle l10n/texts.csv ---------- */
const L10N = __L10N__;
/* iPhone-Safari: die Adressleiste schwebt unten über der Seite – dort Platz lassen (nicht als Web-App vom Home-Bildschirm) */
try {
  if (
    /iPhone|iPod/.test(navigator.userAgent) &&
    !navigator.standalone &&
    !matchMedia('(display-mode: standalone)').matches
  )
    document.documentElement.classList.add('iosbar');
} catch (e) {
  stErr(e);
}
const LANG = (() => {
  const u = ls.get('ot-lang', '');
  if (u && L10N.langs.includes(u)) return u;
  const n = String((window.__NC && window.__NC.lang) || navigator.language || 'de')
    .slice(0, 2)
    .toLowerCase();
  return L10N.langs.includes(n) ? n : 'en';
})();
let L10O = {};
try {
  L10O = JSON.parse(ls.get('ot-l10o', '{}')) || {};
} catch (e) {
  stErr(e);
}
/* Texte der eigenen Sprache: eine Datei lang-<lang>.js (Texte + Wörterbuch), Deutsch steckt im Programm.
   In der Nextcloud lädt die Seite die Datei schon parallel zum Programm (window.ST_LANGD), sonst holt sie sie hier. */
const L10D = (() => {
  if (LANG == 'de') return { t: {}, ui: null };
  const w = window.ST_LANGD;
  if (w && w.lang == LANG) return w;
  try {
    const b = window.__NC && window.__NC.sf ? window.__NC.sf.replace(/[^/]*$/, '') : '';
    const x = new XMLHttpRequest();
    x.open('GET', b + 'lang-' + LANG + '.js?v=__UIV__', false);
    x.send();
    if (x.status == 200) {
      const r = x.responseText;
      return JSON.parse(r.slice(r.indexOf('=') + 1, r.lastIndexOf(';')));
    }
  } catch (e) {
    stErr(e, 'lang-' + LANG);
  }
  return { t: {}, ui: null };
})();
function T(k, v) {
  const o = L10O[LANG];
  let s = (o && o[k]) || L10D.t[k] || L10N.de[k] || k;
  if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => (v[x] != null ? trName(v[x]) : m));
  return s;
}
const NF = v =>
  Number(v).toLocaleString(LANG == 'zh' ? 'zh-CN' : LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function applyT(root) {
  (root || document).querySelectorAll('[data-i18n]').forEach(e => {
    e.textContent = T(e.dataset.i18n);
  });
}
const PL = (() => {
  const a = T('piece.letters').split(/\s+/);
  return a.length == 5 ? { K: a[0], Q: a[1], R: a[2], B: a[3], N: a[4] } : { K: 'K', Q: 'D', R: 'T', B: 'L', N: 'S' };
})();
const de = s => s.replace(/[NBRQK]/g, c => PL[c]);
/* Übersetzung der übrigen deutschen Texte: Wörterbuch l10n/ui.csv (deutscher Text → Sprache), steckt in lang-<lang>.js.
   Wirkt nur auf das, was im Dokument steht (Textknoten, title/placeholder/aria-label) – die Programmlogik bleibt unberührt. */
const TRX = { ex: new Map(), raw: new Map(), pats: [], on: false };
(function () {
  if (LANG == 'de') return;
  const d = L10D.ui;
  if (!d) return;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const k in d) {
    const v = d[k];
    if (!v) continue;
    TRX.raw.set(k, v);
    if (!/\{\w+\}/.test(k)) {
      TRX.ex.set(k, v);
      continue;
    }
    const parts = k.split(/\{(\w+)\}/),
      names = [];
    let re = '^';
    parts.forEach((p, i) => {
      if (i % 2) {
        names.push(p);
        re += '([\\s\\S]*?)';
      } else re += esc(p);
    });
    const lits = parts.filter((p, i) => !(i % 2)),
      lit = lits.slice().sort((a, b) => b.length - a.length)[0];
    if (lit.trim().length < 4) continue;
    TRX.pats.push({ re: new RegExp(re + '$'), names, v, lit, w: lits.join('').length });
  }
  TRX.pats.sort((a, b) => b.w - a.w);
  TRX.on = true;
})();
/* Rohtext (mit Platzhaltern wie {n}) vor dem Einsetzen übersetzen – für Texte, die das Programm auf Englisch auswählt */
function trRaw(x) {
  if (!TRX.on || x == null) return x;
  if (Array.isArray(x)) return x.map(trRaw);
  if (typeof x != 'string') return x;
  const w = TRX.raw.get(x.trim());
  if (w != null) return x.replace(x.trim(), w);
  return x
    .split(/(<[^>]*>)/)
    .map(p => {
      if (p[0] == '<') return p;
      const t = p.trim();
      if (!t) return p;
      const v = TRX.raw.get(t);
      return v != null ? p.replace(t, v) : p;
    })
    .join('');
}
// Setzt ein Satz den Namen eines Trainers oder Gegners ein, steht er dort in der eigenen Sprache. Alle anderen Werte bleiben, wie sie sind.
function trName(x) {
  return TRX.on && TRX.raw.has(x) && [...COACHES, ...CHARS].some(c => c.n === x) ? trRaw(x) : x;
}
function trS(s) {
  if (!TRX.on || !s) return null;
  const t = s.trim();
  if (!t || t.length > 3000) return null;
  let r = TRX.ex.get(t);
  if (r == null)
    for (const p of TRX.pats) {
      if (!t.includes(p.lit)) continue;
      const m = p.re.exec(t);
      if (!m || m.slice(1).some(c => c.length > 60)) continue;
      const mp = {};
      p.names.forEach((n, i) => (mp[n] = m[i + 1]));
      r = p.v.replace(/\{(\w+)\}/g, (x, n) => {
        const c = mp[n];
        if (c == null) return x;
        const ct = c.trim(),
          tc = ct && (TRX.ex.get(ct) || trS(ct));
        return tc ? c.replace(ct, tc) : c;
      });
      break;
    }
  // „Oma Erna · Zieh auf dem Brett.“: Zusammengesetzte Zeilen Teil für Teil
  if (r == null && t.includes(' · '))
    r = t
      .split(' · ')
      .map(x => trS(x) || x)
      .join(' · ');
  return r == null || r === t ? null : s.replace(t, r);
}
const TRA = ['title', 'placeholder', 'aria-label'];
function trNode(n) {
  if (!TRX.on || !n) return;
  if (n.nodeType == 3) {
    const p = n.parentNode;
    if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
    const r = trS(n.data);
    if (r != null) n.data = r;
    return;
  }
  if (n.nodeType != 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.nodeName) || n.isContentEditable) return;
  // Namen bleiben stehen: „Alekhine“ ist hier ein Mensch, keine Eröffnung.
  if (n.getAttribute('translate') === 'no') return;
  for (const a of TRA) {
    const v = n.getAttribute(a);
    if (v) {
      const r = trS(v);
      if (r != null) n.setAttribute(a, r);
    }
  }
  for (let c = n.firstChild; c; c = c.nextSibling) trNode(c);
}
function trData() {
  if (!TRX.on) return;
  const f = s => (typeof s == 'string' ? trS(s) || s : s),
    fa = a =>
      Array.isArray(a)
        ? a.map(x =>
            typeof x == 'string'
              ? x
                  .split(/(<[^>]*>)/)
                  .map(p => (p[0] == '<' ? p : f(p)))
                  .join('')
              : x,
          )
        : a;
  DATA.forEach(g => {
    g.desc = f(g.desc);
    g.label = f(g.label);
    g.lines.forEach(l => {
      ['desc', 'strat', 'w', 'b'].forEach(k => {
        if (l[k]) l[k] = f(l[k]);
      });
      if (l.ch) {
        l.ch.intro = f(l.ch.intro);
        l.ch.m = fa(l.ch.m);
        l.ch.merk = fa(l.ch.merk);
      }
      if (l.nm) l.nm = fa(l.nm);
    });
  });
}
if (TRX.on) {
  try {
    trData();
  } catch (e) {
    stErr(e);
  }
  // Leeres bleibt unberührt: Es erneut zu setzen, löste den Beobachter endlos aus und fror die Seite ein.
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type == 'childList') m.addedNodes.forEach(trNode);
      else if (m.type == 'characterData') trNode(m.target);
      else if (m.type == 'attributes') {
        const v = m.target.getAttribute(m.attributeName),
          r = v ? trS(v) : null;
        if (r != null) m.target.setAttribute(m.attributeName, r);
      }
    }
  }).observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: TRA,
  });
  document.addEventListener('DOMContentLoaded', () => trNode(document.body));
  if (document.body) trNode(document.body);
  try {
    const t = trS(document.title);
    if (t) document.title = t;
  } catch (e) {}
}
const AILN = {
  en: 'Englisch',
  es: 'Spanisch',
  fr: 'Französisch',
  pt: 'Portugiesisch (Brasilien)',
  zh: 'Chinesisch',
  ru: 'Russisch',
  nl: 'Niederländisch',
  it: 'Italienisch',
  pl: 'Polnisch',
  ja: 'Japanisch',
};
function aiLang(p) {
  if (LANG == 'de') return p;
  const n = AILN[LANG] || 'Englisch';
  return (
    p
      .replace(/Antworte auf Deutsch/g, 'Antworte auf ' + n)
      .replace(
        /Verwende deutsche Figurennamen \([^)]*\)( und deutsche Zugnotation)?\./g,
        'Verwende die Figurennamen auf ' + n + ' und internationale Zugnotation (K, Q, R, B, N).',
      )
      .replace(
        /Schreib Züge in deutscher Notation \([^)]*\)\./g,
        'Schreib Züge in internationaler Notation (K, Q, R, B, N).',
      )
      .replace(
        /mit deutscher Notation \([^)]*\)/g,
        'mit internationaler Notation (K, Q, R, B, N, Bauernzüge ohne Buchstaben)',
      ) +
    ' Schreib die gesamte Antwort auf ' +
    n +
    '.'
  );
}
const HAS_CHESS = typeof Chess === 'function',
  HAS_ENG = typeof ENG === 'object';

let OTRAIN = null,
  openingHints = 0;
/* Repertoire */
const REP = [
  ['e4', 'Italienisch (Giuoco Piano)', 'w'],
  ['e4', 'Sizilianisch (Najdorf)', 'w'],
  ['e4', 'Spanisch (Ruy Lopez)', 'b'],
  ['d4', 'Damengambit abgelehnt', 'b'],
].map(([k, n, s]) => {
  const w = DATA.findIndex(d => d.key == k);
  const i = DATA[w].lines.findIndex(x => x.name == n);
  return { w, i, side: s, line: DATA[w].lines[i] };
});
$('rep').innerHTML =
  `<optgroup label="Mein Repertoire">` +
  REP.map(
    (r, i) => `<option value="${i}">${r.side == 'w' ? '♔' : '♚'} ${r.line.vs[0]} vs. ${r.line.vs[1]}</option>`,
  ).join('') +
  `</optgroup><option value="custom">Individuell – Eröffnung aus dem Katalog wählen</option>`;

/* Zustand */
let BOOT = true,
  W = 0,
  line = REP[0].line,
  ply = 0,
  flip = false,
  mode = 'learn',
  side = 'w',
  sel = null,
  errs = 0,
  hintSq = null,
  errSq = null,
  busy = false,
  openG = {},
  view = 'auto';
let game = null,
  book = true,
  thinking = false,
  pendingPromo = null,
  worker = null,
  reqId = 0;
