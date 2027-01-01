/* ================= Vorlesen =================
   Spielt die fertigen Aufnahmen einer Szene Absatz für Absatz (stimmen/, aufgenommen mit tools/stimmen/).
   VL_FILES sagt, welche es gibt, geliefert vom PageController: Absatz → Prüfsumme. Nicht Teil des gebauten
   Codes, damit neue Aufnahmen keinen anderen Pull-Request stören. src/build.py streicht veraltete Einträge.
   Jede Sprache hat eigene Aufnahmen (VL_LANG sagt, zu welcher diese gehören). Der Knopf erscheint nur, wenn die ganze Szene aufgenommen ist. Startet nie von selbst.
   Abschnitte tragen data-vl, der Knopf data-vlplay. Wird die Karte neu gezeichnet, läuft der Ton weiter. */
const VL_LANG = window.__NC?.voiceLang || 'de',
  VL_FILES = (VL_LANG === LANG && window.__NC?.voices) || {};
// Aufnahmen nachgeladener Geschichten liegen bei ihrer Geschichte: Absatz → Ordner
const VL_DIR = {};
const vlSrc = id =>
  (VL_DIR[id] || window.__NC.audio) + id + '.mp3?v=' + VL_FILES[id] + (LANG === 'de' || VL_DIR[id] ? '' : '&l=' + LANG);
const VL_END = { out: 'out', outLose: 'lose', outOther: 'other' };
const VL = { au: null, k: null, id: null, wach: null };
function vlOutcome(s, result) {
  return s.outOther && ['loss', 'draw'].includes(result)
    ? 'outOther'
    : s.task.need === 'face' && result === 'loss'
      ? 'outLose'
      : 'out';
}
// Prolog: Seite → erzählte Absätze. Der Rundgang durch die App ist nicht aufgenommen.
const VL_PRO = { pro1: 2, pro2: 1, pro5: 1, pro6: 2 };
// Mehrere Minispiele erzählen dieselbe Geschichte. Sie ist einmal aufgenommen, unter dem ersten von ihnen.
// Mit seiner ersten Zeile begrüßt der Gegner dich auch am Brett, die Aufnahme gibt es also schon dort.
function vlMini(k, x) {
  const d = MG[k];
  if (x === 1 && d.na && !d.na.solo) return vlKey(vlWho(d.opp), mgT(d.line));
  return (
    (x > 1 ? Object.keys(MG).find(j => MG[j].story[x - 2] && mgT(MG[j].story[x - 2]) === mgT(d.story[x - 2])) : k) +
    '-' +
    x
  );
}
function vlButton(k) {
  const s = hjStep(k),
    ids = MG[k]
      ? [...(MG[k].line ? [1] : []), ...MG[k].story.map((_, i) => i + 2), 'say'].map(x => vlMini(k, x))
      : VL_PRO[k]
        ? Array.from({ length: VL_PRO[k] }, (_, i) => k + '-' + (i + 1))
        : s
          ? [
              ...s.story.map((_, i) => i + 1),
              ...Object.keys(VL_END)
                .filter(e => s[e])
                .map(e => VL_END[e]),
              'say',
            ].map(x => k + '-' + x)
          : [];
  if (VL_LANG !== LANG || !window.__NC?.audio || !ids.length) return '';
  if (ids.every(id => VL_FILES[id])) return `<button type="button" class="btn vlBtn" data-vlplay="${k}"></button>`;
  // Aufnahmen noch nicht auf dem Server: Der Verwaltung sagen, wo man sie lädt. Andere können nichts tun und sehen keinen Knopf.
  const state = s?.pack ? 'none' : window.__NC.stories;
  return ['missing', 'failed'].includes(state) && window.__NC.manage
    ? `<a class="btn vlBtn" href="${esc(window.__NC.manage)}" target="_top">${icon('sound')}<span>${esc(T('voice.get'))}</span></a>`
    : state === 'loading'
      ? `<p class="hint">${esc(T('voice.wait'))}</p>`
      : '';
}
// Beim Vorlesen tippt niemand, das Display bleibt an (00c-wach.js). Zwischen zwei Absätzen steht der Ton kurz, das zählt nicht.
const vlLaeuft = () => !!VL.k && (!VL.au.paused || VL.au.ended);
WACH.gruende.vorlesen = vlLaeuft;
const vlSeen = k => [...document.querySelectorAll(`[data-vlplay="${k}"]`)].find(b => b.getClientRects().length);
function vlPaint() {
  wachJetzt();
  document.querySelectorAll('[data-vlplay]').forEach(b => {
    const mine = VL.k === b.dataset.vlplay,
      on = mine && !VL.au.paused,
      html =
        (on ? icon('pause') : icon('sound')) +
        `<span>${esc(T(on ? 'voice.pause' : mine ? 'voice.go' : 'voice.play'))}</span>`;
    if (b.__vl !== html) b.innerHTML = b.__vl = html;
  });
  document.querySelectorAll('[data-vl]').forEach(p => {
    const an = !!VL.id && p.dataset.vl === VL.id,
      hier = p.querySelector('.vlHier');
    p.classList.toggle('vlOn', an);
    // Das Zeichen steht an dem Absatz, der gerade zu hören ist.
    if (!an) return hier?.remove();
    if (!hier) p.insertAdjacentHTML('beforeend', '<span class="vlHier" data-still aria-hidden="true"></span>');
    p.querySelector('.vlHier').innerHTML = icon(VL.au.paused ? 'pause' : 'sound');
  });
}
function vlStop() {
  const au = VL.au;
  VL.k = VL.id = VL.say = VLB.role = null;
  VLB.q = [];
  if (au) {
    au.pause();
    au.removeAttribute('src');
  }
  vlPaint();
}
function vlTo(p) {
  VL.say = VLB.role = null;
  VLB.q = [];
  VL.au.muted = false;
  vlRun(p.dataset.vl);
  mlFolgen(p);
}
function vlRun(id) {
  VL.id = id;
  VL.au.src = vlSrc(id);
  VL.au.play().catch(e => {
    if (VL.k && e.name !== 'AbortError') vlFail();
  });
  vlPaint();
}
function vlFail() {
  if (!VL.k) return;
  vlStop();
  hjToast(T('voice.fail'));
}
// Absätze der sichtbaren Szene, in der Reihenfolge auf dem Bildschirm
const vlList = b => [...b.parentElement.querySelectorAll('[data-vl]')].filter(p => VL_FILES[p.dataset.vl]);
function vlNext() {
  const b = vlSeen(VL.k),
    list = b ? vlList(b) : [],
    p = list[list.findIndex(x => x.dataset.vl === VL.id) + 1];
  if (p) vlTo(p);
  else vlStop();
}
function vlInit() {
  if (VL.au) return;
  // Ein einziges Audio-Element: iOS lässt nur das angetippte Element weiterspielen.
  VL.au = new Audio();
  VL.au.onended = () => {
    if (VL.k) vlNext();
    else vlGo();
  };
  VL.au.onerror = vlFail;
  VL.au.onplay = VL.au.onpause = vlPaint;
  // Szene oder Partie verlassen: Ton aus
  VL.au.ontimeupdate = () => {
    if (VL.k ? !vlSeen(VL.k) : VL.say && !vlTalking()) vlStop();
  };
}
const VLB_BLASEN = '#openingLesson [data-voice],#otext [data-voice],#cobub[data-voice],';
// Am Brett darf ausgeredet werden, solange jemand zu sehen ist.
const vlTalking = () =>
  view === 'spiel' || [...document.querySelectorAll(VLB_BLASEN + VLB_CARD)].some(e => e.getClientRects().length);
function vlTap(b) {
  const k = b.dataset.vlplay;
  vlInit();
  if (VL.k === k) {
    if (VL.au.paused) VL.au.play().catch(vlFail);
    else VL.au.pause();
    vlPaint();
    return;
  }
  const p = vlList(b)[0];
  if (!p) return;
  VL.k = k;
  // Manche Szenen beginnen mit einem Geräusch (…-ton), danach folgt der erste Absatz (vlNext).
  if (!VL_FILES[k + '-ton']) return vlTo(p);
  VL.say = VLB.role = null;
  VLB.q = [];
  VL.au.muted = false;
  vlRun(k + '-ton');
}
function vlAb(p, b) {
  if (VL.k === b.dataset.vlplay && VL.id === p.dataset.vl) return vlTap(b);
  vlInit();
  VL.k = b.dataset.vlplay;
  vlTo(p);
}
function vlBind(el) {
  el.querySelectorAll('[data-vlplay]').forEach(b => (b.onclick = () => vlTap(b)));
  // Ein Tipp auf einen Absatz liest ab dort vor (Wunsch von René, 26.12.2026). Noch einmal darauf: Pause.
  el.querySelectorAll('[data-vl]').forEach(p => {
    const b = [...el.querySelectorAll('[data-vlplay]')].find(b => b.parentElement.contains(p)),
      kann = !!b && !!VL_FILES[p.dataset.vl];
    p.classList.toggle('vlKann', kann);
    if (kann) p.title = T('voice.from');
    p.onclick = e => {
      if (e.target.closest('a,button') || String(getSelection())) return;
      if (kann) vlAb(p, b);
      else if (ML.el?.contains(p)) mlTipp();
    };
  });
  vlPaint();
}
/* Trainer und Gegner sprechen am Brett. Lob, Kritik und Schlusswort des Trainers haben feste
   Nummern (vlPick). Alles andere erkennt die App am Text der Sprechblase: Figur und Satz ergeben den Namen der Aufnahme.
   Felder, Züge und Zahlen zählen dabei als Lücke „#“, der Name des Spielers fällt weg. Die Aufnahme sagt solche Sätze
   ohne Feld, zu lesen ist es weiterhin. Gibt es keine Aufnahme, bleibt der Satz Text. */
// In manchen Sprachen sind nicht alle Trainer aufgenommen. Wer keine Stimme hat, bleibt Text.
const vlVoiced = () => COACHES.find(c => VL_FILES[c.id + '-pr1']),
  vlCoachCan = () => VL_LANG === LANG && !!window.__NC?.audio && !!vlVoiced();
// Von Anfang an eingeschaltet, abschalten in den persönlichen Einstellungen oder am Brett unter „Mehr“ (ui.voices, 71k-stimme.js). Wer dort die Töne am Brett abgestellt und zu den
// Stimmen nichts gewählt hat, will Ruhe: Dann schweigen auch sie.
const vlCoachOn = () => {
  const v = window.__NC?.ui?.voices;
  return (v == null ? tonOn() : String(v) !== '0') && vlCoachCan();
};
// Die Prüfer sind die Trainer selbst, Turmalin heißt im Ordner „turmalin“.
const vlWho = id =>
  ({ turm: 'turmalin', frost: 'frostine', kasi: 'kasimir', kapt: 'krummbein' })[id] || id.replace(/^ex_/, '');
// Spielername und Gegnernamen kennt die Aufnahme nicht: Der eine fällt weg, die anderen sind eine Lücke.
const vlEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Figurenbuchstaben der eigenen Sprache, der längste zuerst („Кр“ vor „К“). PL steht in 01-sprachen.js.
const VL_L =
  '(?:' +
  Object.values(PL)
    .sort((a, b) => b.length - a.length)
    .join('|') +
  ')';
// Safari vor iOS 16.4 kennt keinen Rückblick in Suchmustern und startet damit die ganze App nicht. Was davorsteht, prüft deshalb der Code.
const VL_FELD = `${VL_L}?[a-h]?[1-8]?x?[a-h][1-8]`,
  VL_ZUG = new RegExp(`O-O(?:-O)?[+#]?|(${VL_FELD}(?:=${VL_L})?[+#]?)|\\d+`, 'g');
// Züge und Zahlen werden zur Lücke. Ein Zug mitten in einem Wort ist keiner, dort zählen nur die Ziffern.
function vlLuecken(t) {
  let out = '',
    at = 0,
    m;
  VL_ZUG.lastIndex = 0;
  while ((m = VL_ZUG.exec(t))) {
    let s = m[0];
    if (m[1] && /\w/.test(t[m.index - 1] || ' ')) s = /^\d*/.exec(t.slice(m.index))[0];
    if (!s) {
      VL_ZUG.lastIndex = m.index + 1;
      continue;
    }
    out += t.slice(at, m.index) + '#';
    at = VL_ZUG.lastIndex = m.index + s.length;
  }
  return out + t.slice(at);
}
// Chinesisch und Japanisch schreiben nach dem Punkt kein Leerzeichen.
const VL_ENG = LANG === 'zh' || LANG === 'ja',
  vlDicht = t => {
    t = t.replace(/[\s·]+/g, ' ').trim();
    return VL_ENG ? t.replace(/([。！？…]) /g, '$1') : t;
  };
// Texte, in deren Lücken Wörter stehen: Figuren, Namen, Eröffnungen. Auf Deutsch stehen dafür feste Muster in vlNorm.
const VL_LUECKE =
  LANG === 'de'
    ? []
    : [
        'kn.suche.r',
        'kn.frieden.r',
        'kn.wache.r',
        'audit.lost',
        'why.fork',
        'ana.lost',
        'ana.fork',
        'ana.fork.fridolin',
        'na.bridge',
      ]
        .map(k => T(k).split(/ ?\{s\}/)[0])
        .concat(['Hier verlässt du die Hauptvariante {0}.', 'Finde den Theoriezug ({0}).'].map(trRaw))
        .map(t => {
          const a = t.split(/\{\w+\}/);
          return [new RegExp(a.map(vlEsc).join('.+?')), a.join('#')];
        });
function vlNorm(t) {
  if (VL_ENG) t = vlDicht(t);
  for (const [re, to] of VL_LUECKE) t = t.replace(re, () => to);
  // Ohne Leerzeichen lässt sich nicht erkennen, wo ein Name aufhört. Einzelne Zeichen sind dort zu häufig, um Namen zu sein.
  for (const n of CHARS.flatMap(c => [c.n, TRX.raw.get(c.n) || c.n]).sort((a, b) => b.length - a.length))
    if (!VL_ENG || n.length > 1)
      t = VL_ENG ? t.split(n).join('#') : t.replace(new RegExp('(^|\\P{L})' + vlEsc(n) + '(?!\\p{L})', 'gu'), '$1#');
  t = t
    .replace(
      /(Figuren (?:versteckt|auf)|Nicht mehr gedeckt ist|Damit greif(?:st du|en Sie)(?: gleich mehrere Figuren)? an|nicht mehr gedeckt): [^.]+\./,
      '$1: #.',
    )
    .replace(/(die Hauptvariante) [^.]+\./, '$1 #.')
    .replace(/(den Theoriezug) \([^)]+\)/, '$1 (#)');
  // Gegner aus eigenen Partien heißen beliebig
  t = t
    .replace(/(In der Partie gegen) .+? (hattest du|hatten Sie)/, '$1 # $2')
    .replace(/(Denk an deine Partie gegen|Denken Sie an Ihre Partie gegen) .+?\.(?=\s|$)/, '$1 #.');
  return vlDicht(
    vlLuecken(t)
      .replace(/[\s·]+/g, ' ')
      .replace(/#(?:\.|…) ?#/g, '#'),
  );
}
function vlKey(who, t) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(who + '|' + vlNorm(t))) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return who + '-k' + h.toString(16).padStart(8, '0');
}
/* Züge werden aus kurzen Aufnahmen zusammengesetzt: „23. Sxg7+“ → „Springer schlägt“, „G7“, „Schach“. Sie stehen im Text immer
   nach einem Doppelpunkt („Dein Fehler: 23. Sg7.“), so passt die Pause dazwischen. */
// Die Teile heißen in jeder Sprache gleich, gesprochen wird die eigene (tools/stimmen/gesprochen.csv).
const VL_NAME = { K: 'König', Q: 'Dame', R: 'Turm', B: 'Läufer', N: 'Springer' },
  VL_BAUER = 'Bauer',
  VL_PC = Object.fromEntries(Object.entries(PL).map(([k, l]) => [l, VL_NAME[k]]));
const VL_TEILE = [...Object.values(VL_NAME), VL_BAUER]
  .flatMap(x => [x, x + ' schlägt'])
  .concat(
    [...'QRBN'].map(x => 'wird ' + VL_NAME[x]),
    'Kurze Rochade',
    'Lange Rochade',
    'Schach',
    'Matt',
    [...'ABCDEFGH'].flatMap(f => [1, 2, 3, 4, 5, 6, 7, 8].map(r => f + r)),
  );
function vlTeil(who, x) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(who + '|Teil|' + x)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return who + '-k' + h.toString(16).padStart(8, '0');
}
// Zug, Feld oder „Turm auf e8, König auf g8“ in gesprochene Teile. null heißt: nichts davon.
const VL_AUF = [...'kqrbnp'].map(p => [
  new RegExp(
    '^' +
      T('at.' + p)
        .split('{s}')
        .map(vlEsc)
        .join('([a-h][1-8])') +
      '$',
  ),
  VL_NAME[p.toUpperCase()] || VL_BAUER,
]);
const VL_EINER = new RegExp(
  `^(\\d+[.…] ?)?(?:(O-O(?:-O)?)|(${VL_L})?[a-h]?[1-8]?(x)?([a-h][1-8])(?:=(${VL_L}))?)([+#])?$`,
);
function vlTeile(t) {
  const out = [];
  for (const x of t.split(', ')) {
    const at = VL_AUF.map(([re, n]) => [re.exec(x)?.[1], n]).find(a => a[0]),
      m = VL_EINER.exec(x);
    if (at) out.push(at[1], at[0].toUpperCase());
    else if (!m) return null;
    else {
      const [, nr, ro, pc, cap, sq, to, end] = m;
      if (ro) out.push(ro === 'O-O' ? 'Kurze Rochade' : 'Lange Rochade');
      else {
        if (nr || pc || cap || to) out.push((pc ? VL_PC[pc] : VL_BAUER) + (cap ? ' schlägt' : ''));
        out.push(sq.toUpperCase());
        if (to) out.push('wird ' + VL_PC[to]);
      }
      if (end) out.push(end === '#' ? 'Matt' : 'Schach');
    }
  }
  return out;
}
const VL_NUMMER = /(?:^|[\s：（])\d+[.…]$/,
  VL_NACHZUG = new RegExp(`^\\s+(?:O-O|${VL_FELD})`);
// Wo an Stelle q ein Satz endet: Länge der Lücke bis zum nächsten, sonst -1. „1. e4“ ist kein Satzende.
function vlEnde(t, q) {
  const vor = t[q - 1] || '',
    leer = /^\s*/.exec(t.slice(q))[0].length;
  if (leer && /[.!?…]/.test(vor) && !(VL_NUMMER.test(t.slice(0, q)) && VL_NACHZUG.test(t.slice(q)))) return leer;
  if (t[q] === '\n') return 1;
  if (/^\s·\s/.test(t.slice(q, q + 3))) return 3;
  if (!VL_ENG || !/[。！？]/.test(vor)) return -1;
  return /[」』）]/.test(t[q + leer] || '') ? leer - 1 : leer;
}
function vlSaetze(t) {
  const out = [];
  let von = 0;
  for (let q = 0; q < t.length;) {
    const n = vlEnde(t, q);
    if (n < 0 || q + n === von) q++;
    else {
      out.push(t.slice(von, q));
      von = q += n;
    }
  }
  return [...out, t.slice(von)];
}
// Den Namen des Spielers kennt keine Aufnahme, er fällt samt Komma weg. Anders als im Deutschen steht er oft am Satzanfang.
function vlOhne(t, name) {
  const n = vlEsc(name);
  if (LANG === 'de') return t.replace(new RegExp(',? ' + n + '(?!\\p{L})', 'gu'), '');
  return t
    .replace(new RegExp('(^|[.!?…。！？»”"] ?)' + n + '(?:[,，、] ?| (?=\\p{Lu}))', 'gu'), '$1')
    .replace(new RegExp('[,，、]? ?' + n + '(?!\\p{L})', 'gu'), '')
    .replace(/^\s?\p{Ll}/u, x => x.trim().toUpperCase());
}
// Unterscheiden sich zwei Sätze nur im Feld, gilt für den zweiten der genaue Wortlaut (vlGenau). Der wird deshalb zuerst gesucht.
const vlGenau = (who, t) => vlTeil(who, '=' + vlDicht(t));
const vlHas = (who, t) => [vlGenau(who, t), vlKey(who, t)].find(k => VL_FILES[k]) || '';
// Neue Sätze, zu denen es die Aufnahme noch nicht gibt: neu → der alte Satz mit demselben Sinn.
const VL_ALT = new Map();
function vlAlt(neu, alt, sie = zAnrede) {
  if (VL_ALT.size > 200) VL_ALT.clear();
  VL_ALT.set(sie(neu), sie(alt));
  return neu;
}
// Längste bekannte Stücke zuerst. Beim ersten unbekannten Satz ist Schluss, damit nichts Halbes mittendrin beginnt.
// Mit miss sammelt die Suche statt dessen alle Sätze ohne Aufnahme (tests/stimmen-waechter.cjs).
function vlFind(who, t, miss) {
  if (!miss) for (const [neu, alt] of VL_ALT) if (t.includes(neu) && !vlHas(who, neu)) t = t.replace(neu, () => alt);
  const me = hjName(),
    L = vlSaetze(t)
      .map(x => x.trim())
      .filter(Boolean),
    out = [];
  const anon = x => (me ? vlOhne(x, me) : x);
  for (let i = 0; i < L.length;) {
    let n = L.length,
      k = '';
    const z = /^([^:：]+?)\s?[:：]\s?(.+)[.。]$/.exec(L[i]),
      parts = z && vlTeile(z[2]),
      lead = parts && vlHas(who, L[i]);
    if (lead) {
      const ids = parts.map(x => vlTeil(who, x));
      if (!ids.every(id => VL_FILES[id])) {
        if (!miss) break;
        miss.push(L[i++]);
        continue;
      }
      out.push(lead, ...ids);
      i++;
      continue;
    }
    for (; n > i; n--) {
      const x = L.slice(i, n).join(' ');
      if ((k = vlHas(who, x) || vlHas(who, anon(x)))) break;
    }
    // Ein bloßer Zug wie „3. Sf3“ wird nicht gesprochen, danach geht es weiter.
    if (!k && /^[#.…\s]*$/.test(vlNorm(L[i]))) {
      i++;
      continue;
    }
    if (!k) {
      if (!miss) break;
      miss.push(L[i++]);
      continue;
    }
    out.push(k);
    i = n;
  }
  return out;
}
const VLB = { q: [], role: null, seen: {} };
// Eine neue Ansage ersetzt die alte derselben Person. Der andere darf ausreden.
function vlSpeak(ids, role) {
  VLB.wait = null;
  VLB.q = VLB.q.filter(x => x.role !== role);
  VLB.q.push(...ids.map(id => ({ id, role })));
  // Kurze Teile vorher holen, damit zwischen Figur und Feld keine Lücke entsteht.
  for (const id of ids.slice(1)) fetch(vlSrc(id)).catch(() => {});
  if (!VL.say || VLB.role === role) vlGo();
}
function vlGo() {
  const x = VLB.q.shift();
  if (!x) {
    VL.say = VLB.role = null;
    return;
  }
  vlInit();
  VL.say = x.id;
  VLB.role = x.role;
  VL.au.muted = false;
  VL.au.src = vlSrc(x.id);
  VL.au
    .play()
    .then(() => {
      VL.frei = true;
    })
    .catch(e => {
      if (e.name === 'AbortError') return;
      // Vor der ersten Berührung erlaubt der Browser keinen Ton. Der Satz wartet dann auf sie (vlFrei).
      const zuFrueh = e.name === 'NotAllowedError';
      VLB.wait = zuFrueh ? [x, ...VLB.q] : null;
      VLB.q = [];
      VL.say = VLB.role = null;
      if (!zuFrueh) stErr(e, 'Stimme am Brett');
    });
}
function vlSay(id) {
  // Wer gerade vorlesen lässt, wird nicht unterbrochen.
  if (!vlCoachOn() || !VL_FILES[id] || VL.k) return;
  vlSpeak([id], 'coach');
}
const VLB_TEXT = '.obtx>p,.cotx>p,.cotx .thinkQ,#cotext';
// Unter dem Analysebrett: die Sätze des Trainers, nicht die Zugfolge der Lösung und nichts Zugeklapptes.
const VLB_CARD = '#zen .zcard[data-voice]';
function vlRead(el) {
  let L = el.matches('q')
    ? [el]
    : [...el.querySelectorAll(el.matches('.zcard') ? '.zk,.zlehr,.zfolge,.zbt,.zw:not(.hide)' : VLB_TEXT)].filter(
        x => !x.matches('[data-still]'),
      );
  if (!L.length && el.matches('.zcard')) L = [$('ztext')];
  return L.map(x => {
    // Von der Lösung nur den ersten Zug: „Besser war: 23. Sf6+.“
    if (x.matches('.zbt')) {
      const a = x.firstChild.textContent,
        besser = a === (trS('Besser') || 'Besser'),
        m = /^(?:\d+[.…] )?\S+/.exec(x.lastChild.textContent.trim());
      if (!m || !(besser || a === (trS('Lösung') || 'Lösung'))) return '';
      const zug = { m: m[0] },
        alt = T('vl.besser', zug);
      return besser ? vlAlt(tnOder('pa.besser', zug.m, alt, zug.m), alt) : ana('loesung', zug);
    }
    const c = x.cloneNode(true);
    c.querySelectorAll('[data-still]').forEach(e => e.remove());
    c.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
    return c.textContent;
  })
    .filter(Boolean)
    .join('\n')
    .trim();
}
const vlRolle = el => (el.id === 'olBlase' ? 'lektion' : el.matches('.cobub,.zcard') ? 'coach' : 'foe');
function vlBoard() {
  const now = {},
    neu = {},
    satz = {},
    on = vlCoachOn() && !VL.k;
  for (const el of document.querySelectorAll(VLB_BLASEN + VLB_CARD)) {
    if (!el.getClientRects().length) continue;
    // Die Eröffnungslektion hat zwei Blasen desselben Trainers: Anfang und Ende stehen oben, der Zug darunter.
    const role = vlRolle(el),
      who = vlWho(el.dataset.voice),
      t = vlRead(el);
    now[role] = who + '|' + t;
    satz[role] = () => vlFind(who, t);
    neu[role] = on && !!t && now[role] !== VLB.seen[role];
  }
  if (neu.foe) sagen('foe', satz.foe());
  // Zum Anfang gehört der erste Satz darunter, das Schlusswort kommt nach dem letzten Zug. Eine Blase redet nach der anderen.
  const ende = olActive()?.done,
    zug = neu.coach || (neu.lektion && !ende && satz.coach) ? satz.coach() : [],
    lektion = neu.lektion ? satz.lektion() : [];
  sagen('coach', ende ? [...zug, ...lektion] : [...lektion, ...zug]);
  function sagen(role, ids) {
    if (ids.length) vlSpeak(ids, role);
  }
  VLB.seen = now;
}
{
  let due = 0;
  const watch = new MutationObserver(() => {
    if (!due)
      due = requestAnimationFrame(() => {
        due = 0;
        vlBoard();
      });
  });
  for (const el of [$('otext'), $('cobub'), $('openingLesson'), document.querySelector('#zen .zcard')])
    watch.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['class', 'data-voice'],
    });
}
// Zufälliger Satz des Trainers; gibt den Text zurück und spricht ihn.
function vlPick(c, kind, ok) {
  const da = c[kind].map((_, i) => i).filter(i => !ok || ok(i)),
    i = da[Math.floor(Math.random() * da.length)];
  vlSay(c.id + '-' + kind + (i + 1));
  return c[kind][i];
}
// Wie vlPick, dazu die neueren Sätze k.<Trainer>. Ist die Stimme an, kommen nur Sätze dran, die es als Aufnahme gibt.
function vlMix(c, kind, k, ok) {
  const neu = ['', '.2'].map(x => k + '.' + c.id + x).filter(x => T(x) !== x);
  const t = neu.map(x => T(x)).filter(x => !vlCoachOn() || vlFind(c.id, x).length),
    i = Math.floor(Math.random() * (t.length + c[kind].filter((_, i) => !ok || ok(i)).length));
  return t[i] || vlPick(c, kind, ok);
}
/* Handys geben den Ton erst nach einer Berührung frei. Einmal stumm anspielen, damit schon der erste Satz zu hören ist.
   iPhone und iPad zählen nur touchend und click, pointerup nicht. Ein touchend nach dem Wischen zählt auch nicht, deshalb
   bei jeder Berührung, bis zum ersten Mal wirklich jemand gesprochen hat. */
function vlFrei() {
  if (VL.frei) return ['pointerup', 'touchend', 'click'].forEach(t => document.removeEventListener(t, vlFrei, true));
  if (!vlCoachOn() || VL.k || VL.say) return;
  const wait = VLB.wait;
  VLB.wait = null;
  if (wait && vlTalking()) {
    VLB.q = wait;
    return vlGo();
  }
  vlInit();
  VL.au.muted = true;
  if (!VL.au.getAttribute('src')) VL.au.src = vlSrc(vlVoiced().id + '-pr1');
  VL.au
    .play()
    .then(() => {
      if (VL.au.muted) VL.au.pause();
    })
    .catch(() => {});
}
['pointerup', 'touchend', 'click'].forEach(t => document.addEventListener(t, vlFrei, true));
