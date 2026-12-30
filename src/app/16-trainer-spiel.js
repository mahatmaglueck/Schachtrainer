/* ---------- Trainer beim Spielen ---------- */
const COACHES = [
  {
    id: 'gustav',
    rv: 'Na, dann schauen wir mal, was ich so erkennen kann.',
    intro: 'Also, {n} … soweit ich das erkennen kann:',
    qz: 'Was macht {n} hier? Rat einfach mal.',
    rp: 'Na los, du bist dran.',
    ask: 'Frag ruhig, ich hör zu.',
    off: 'Hm? Ich hör grad nix – die KI der Nextcloud schweigt.',
    prep: 'Ich glaube, gegen {n} wurde hier das hier gespielt:',
    e: '🕶️',
    n: 'Der blinde Gustav',
    lv: 'Kreisklasse',
    d: 'Der blinde Dorfmeister von Bauernhain. Hört nur die ganz groben Patzer – und lobt fast alles.',
    crit: 0.45,
    pd: 0.15,
    pp: 0.9,
    best: false,
    hints: 99,
    take: true,
    lob: 95,
    krit: 10,
    q: '„Hervorragend! Ich hab zwar nicht alles gesehen, aber das sah prima aus!“',
    pr: [
      'Hervorragend! Ich hab zwar nicht alles gesehen, aber das sah prima aus!',
      'Bravo! So spielt ein echter Meister!',
      'Wunderbar gezogen – glaube ich jedenfalls!',
      'Oh, das gefällt mir! Weiter so!',
      'Großartig! Da bekommt der Gegner aber Angst.',
      'Sehr schön! Ich bin ganz begeistert.',
    ],
    cr: [
      'Hoppla – selbst ich sehe, dass da was schiefging!',
      'Oh weh, das war wohl nichts. Sogar mir fällt das auf!',
      'Huch! Da hängt doch etwas … das merke sogar ich.',
    ],
    hi: ['Ich glaube, ich würde {best} spielen. Ganz sicher bin ich mir aber nie.'],
    end: ['Was für eine tolle Partie! Ich bin stolz auf dich.'],
  },
  {
    id: 'erna',
    rv: 'Na Kind, lass uns mal schauen, wo du stehst.',
    intro: 'Ich erzähl dir mal was über {n}, Kind.',
    qz: 'Na Kind, was spielt {n} hier wohl? Tipp den häufigsten Zug.',
    rp: 'Jetzt du, mein Schatz.',
    ask: 'Na, mein Schatz, was möchtest du wissen?',
    off: 'Ach Kind, ich hör dich gerade nicht – die KI der Nextcloud antwortet nicht.',
    prep: 'Gegen {n} hast du hier schon mal gespielt, Kind:',
    e: '👵',
    n: 'Oma Erna',
    lv: 'Kreisliga',
    d: 'Gustavs Schwester vom Dorfrand. Merkt, wenn eine Figur hängt, und lobt herzlich und oft.',
    crit: 0.3,
    pd: 0.1,
    pp: 0.7,
    best: false,
    hints: 99,
    take: true,
    lob: 75,
    krit: 30,
    q: '„Ach Kind, dein Läufer steht ja ganz allein da.“',
    pr: [
      'Fein gemacht, mein Schatz!',
      'Das hast du schön gespielt, Kind.',
      'Siehst du, so geht das! Ich bin stolz auf dich.',
      'Sehr ordentlich – da hätte Opa auch gestaunt.',
      'Gut so! Nimm dir ruhig noch einen Keks.',
    ],
    cr: [
      'Ach Kind, da steht jetzt etwas ganz allein und ungeschützt.',
      'Oje, oje – das kostet dich was. Schau nochmal genau hin.',
      'Na, na, na – das war nicht gut überlegt, mein Schatz.',
    ],
    hi: ['Probier doch mal {best}, Kind.'],
    end: ['Schön hast du gespielt! Komm bald wieder vorbei.'],
  },
  {
    id: 'theo',
    rv: 'Lass uns ehrlich draufschauen, wo du stehst.',
    intro: 'Kurz zu {n}:',
    qz: 'Was spielt {n} hier? Tippe den häufigsten Zug.',
    rp: 'Dein Zug.',
    ask: 'Was möchtest du wissen?',
    off: 'Ich komme gerade nicht durch – die KI der Nextcloud antwortet nicht.',
    prep: 'Gegen {n} wurde hier gespielt:',
    e: '🧑‍🏫',
    n: 'Trainer Theo',
    lv: 'Landesliga',
    d: 'Der Coach aus der Hütte am Donnerpass. Findet echte Fehler, lobt gute Züge – sachlich und ausgewogen.',
    crit: 0.2,
    pd: 0.05,
    pp: 0.45,
    best: false,
    hints: 3,
    take: true,
    lob: 50,
    krit: 50,
    q: '„Guter Zug. Aber achte auf die Fesselung auf der e-Linie.“',
    pr: [
      'Guter Zug.',
      'Sauber gespielt – genau so.',
      'Richtig erkannt, das ist der Plan.',
      'Stark. Du hast die Stellung verstanden.',
      'Ja, das passt.',
    ],
    cr: [
      'Das war ein Fehler – dein Vorteil schrumpft deutlich.',
      'Hier hast du etwas übersehen. Schau dir die Drohungen an.',
      'Nicht gut. Der Gegner kann das ausnutzen.',
    ],
    hi: ['Schau dir {best} an.'],
    end: ['Ordentliche Partie. Schau dir die Fehler in der Analyse an.'],
  },
  {
    id: 'fridolin',
    rv: 'Eine nüchterne Bestandsaufnahme, bitte sehr.',
    intro: 'Zu {n}, nüchtern betrachtet:',
    qz: 'Nun – welchen Zug bevorzugt {n} hier? Präzise, bitte.',
    rp: 'Ihr Zug. Bitte durchdacht.',
    ask: 'Ja? Eine präzise Frage, bitte.',
    off: 'Bedauerlich: Die KI der Nextcloud antwortet nicht.',
    prep: 'Gegen {n} gespielt – ob das jeweils das Beste war, sei dahingestellt:',
    e: '🧐',
    n: 'Der spitzfindige Fridolin',
    lv: 'Bundesliga',
    d: 'Der Prüfer aus der Bibliothek an der Höhle. Bemängelt jede Ungenauigkeit; Lob gibt es selten – und meist mit „aber“.',
    crit: 0.1,
    pd: 0,
    pp: 0.25,
    best: true,
    hints: 1,
    take: false,
    lob: 25,
    krit: 75,
    q: '„Hm. Spielbar. Sf3 wäre allerdings präziser gewesen.“',
    pr: [
      'Hm. Korrekt. Ausnahmsweise.',
      'Akzeptabel. Aber ruhen Sie sich nicht darauf aus.',
      'Das war der beste Zug. Ich hätte ihn schneller gefunden.',
      'Na also. Geht doch.',
    ],
    cr: [
      'Hm. Spielbar, aber unpräzise.',
      'Ungenau. Das geht besser.',
      'Das kostet Sie Vorteil. Unnötig.',
      'Nein, nein, nein. Das war nicht der Zug.',
    ],
    hi: ['Na gut, ein Hinweis: {best}. Mehr gibt es nicht.'],
    end: ['Viel Licht, mehr Schatten. Analysieren Sie das gründlich.'],
  },
  {
    id: 'irina',
    rv: 'Analyse deiner Leistung.',
    intro: '{n}. Kurzanalyse:',
    qz: '{n} am Zug. Welcher Zug?',
    rp: 'Zug.',
    ask: 'Frage.',
    off: 'Keine Verbindung zur KI. Später.',
    prep: 'Gespielt gegen {n}:',
    e: '👑',
    n: 'Die eiserne Irina',
    lv: 'Großmeisterin',
    d: 'Die Hüterin des Turms. Prüft jeden Zug auf einen Viertelbauern genau; Lob nur für Glanzzüge.',
    crit: 0.05,
    pd: 0,
    pp: 0.08,
    best: true,
    hints: 0,
    take: false,
    lob: 5,
    krit: 95,
    q: '„Schwach. Erneut.“',
    pr: ['… Respekt.', 'Gut.', 'Das war richtig.'],
    cr: ['Schwach.', 'Ungenau.', 'Falsch.', 'Das spielt kein Großmeister.'],
    hi: [],
    end: ['Du hast noch viel zu lernen. Morgen wieder.'],
  },
];
const CO = {
  chat: false,
  id: ls.get('ot-coach', 'erna'),
  on: ls.get('ot-coach-on', '1') == '1',
  pre: null,
  busy: false,
  wait: false,
  way: [], // Knöpfe, auf die eine angehaltene Partie wartet
  used: 0,
  arrows: [],
  stats: null,
  gen: 0,
  last: null,
};
// Der Mentor gilt nur für die gewählte Tagesaufgabe. Freies Spiel behält die Profilwahl.
let trainingCoach = null;
const coach = () =>
  trainingCoach ||
  COACHES.find(c => c.id == CO.id && !hjLocked(c.id)) ||
  COACHES.find(c => !hjLocked(c.id)) ||
  COACHES[0];
const coachOn = () => CO.on && view == 'spiel';
const coPick = l => (l && l.length ? l[Math.floor(Math.random() * l.length)] : '');
function coReset() {
  CO.qf = null;
  CO.pendingTip = null;
  CO.gen++;
  CO.pre = null;
  CO.busy = false;
  CO.wait = false;
  CO.used = 0;
  CO.arrows = [];
  CO.last = null;
  CO.stats = { blun: 0, mist: 0, inacc: 0, praise: 0, acc: [] };
  coSay('');
}
function coSay(t, kind, btns, o) {
  o = o || {}; // o.by: Wer spricht, wenn es nicht der gewählte Trainer ist
  // Sagt der Trainer etwas anderes oder schweigt, wartet niemand mehr auf die Antwort der KI.
  if (!o.force && TS.stop) {
    TS.stop();
    TS.stop = null;
    TS.busy = false;
  }
  const el = $('cobub');
  if (!(coachOn() || (o.force && (view == 'spiel' || view == 'gegner'))) || !t) {
    el.classList.add('hide');
    $('cobtns').innerHTML = '';
    $('coask').classList.add('hide');
    CO.chat = false;
    return;
  }
  const c = o.by || coach();
  // Solange die Partie wartet, bleibt die Blase groß und über der Navigation, auch mit einer Frage darin.
  el.className = 'cobub ' + (kind || '') + (o.force ? (CO.wait ? ' wait' : ' chat') : '');
  el.dataset.voice = c.id;
  $('coav').textContent = c.e;
  try {
    hjAvEl($('coav'), c.id);
  } catch (x) {}
  $('coname').textContent = c.n;
  $('cotext').textContent = t;
  $('cotext').classList.remove('open');
  $('coqline').textContent = o.q ? 'Du: ' + o.q : '';
  $('coqline').classList.toggle('hide', !o.q);
  $('coask').classList.toggle('hide', !o.ask || !SAMPLE);
  CO.chat = !!o.force;
  // Aus jeder Frage führt ein Weg zurück. Hält die Partie nach einem Fehler an, sind es dieselben Knöpfe wie vorher.
  btns = (btns || []).concat(o.force ? coBackBtns() : []);
  $('cobtns').innerHTML = btns
    .map((b, i) => `<button class="btn${b.pri ? ' pri' : ''}" data-cb="${i}">${esc(b.t)}</button>`)
    .join('');
  $('cobtns')
    .querySelectorAll('[data-cb]')
    .forEach(x => (x.onclick = () => btns[+x.dataset.cb].f()));
}
function coBackBtns() {
  if (CO.wait) return CO.way;
  if (view !== 'spiel' && view !== 'gegner') return [];
  return [
    {
      t: view === 'spiel' ? 'Zurück zum Spiel' : 'Schließen',
      f: () => {
        coClose();
      },
    },
  ];
}
// Das kleine Kreuz und „Zurück zum Spiel“. Wartet die Partie nach einem Fehler, geht sie weiter wie mit „Weiterspielen“.
function coClose() {
  if (CO.wait) return CO.way.at(-1).f();
  // Eine Antwort, die erst danach kommt, öffnet die Blase nicht wieder.
  TS.quiet = game || PR.g ? tKey() : '';
  coSay('');
  draw();
}
/* Jede Sprechblase an einem Brett hat oben rechts ihr ✕ (Wunsch von René, 26.12.2026). Viele Ansichten zeichnen ihre Blasen
   selbst, deshalb kommt es hier an einer Stelle dazu. Eine geschlossene Blase bleibt beim Neuzeichnen zu, bis sie etwas
   Neues sagt oder die nächste Aufgabe kommt. Beim Gegner bleibt stehen, wer am Zug ist. */
const SAYX = {};
const sayText = e =>
  [
    mode,
    mode === 'tactic' ? TC.p?.id : mode === 'study' ? STUDY.i : '',
    ...(e.closest('#zen') ? [Z.i, Z.k, Z.mode] : []),
    e.textContent,
  ].join('|');
function sayMalen() {
  for (const e of document.querySelectorAll(
    '#otext .cobub>.cotx,#otext .obub>.obtx,#zcob>.cotx,#ocob>.cotx,#olBlase>.cotx',
  )) {
    const k = e.parentElement.id || e.classList[0];
    if (!e.querySelector(':scope>.sayx') && (e.parentElement.id || e.querySelector('p,.thinkQ')))
      e.insertAdjacentHTML(
        'afterbegin',
        `<button type="button" class="sayx" data-sayx="blase" aria-label="${esc(trRaw('Schließen'))}">${icon('x')}</button>`,
      );
    const zu = SAYX[k] === sayText(e);
    if (!zu) SAYX[k] = '';
    e.parentElement.classList.toggle('sayZu', zu);
  }
}
function sayZu(b) {
  const e = b.parentElement;
  SAYX[e.parentElement.id || e.classList[0]] = sayText(e);
  sayMalen();
  [...document.querySelectorAll('.krMehr')].find(b => b.offsetParent)?.focus({ preventScroll: true });
}
for (const e of [$('otext'), $('ztext')])
  new MutationObserver(sayMalen).observe(e, { childList: true, subtree: true, characterData: true });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sayx]');
  if (!b) return;
  if (b.dataset.sayx === 'coach') return coClose();
  if (b.dataset.sayx === 'blase') return sayZu(b);
  SP.say = '';
  draw();
});
function coUi() {
  coMenu();
  const on = coachOn(),
    c = coach(),
    my = game && !game.game_over() && game.turn() == side && !thinking && !CO.busy;
  const prepV = view == 'gegner' && mode == 'prep',
    r = coPlace();
  // Zu sehen ist nur sein Kreis unter dem Brett (71b-partiekreise.js), die Zeile bleibt als Schalter dahinter.
  r.classList.add('hide');
  krPaint();
  $('coon').checked = CO.on;
  if (CO.on) {
    let a = '';
    try {
      a = hjAv(c.id);
    } catch (x) {}
    $('colbl').innerHTML = `Trainer: <span class="tabav"${a}>${c.e}</span> ${esc(c.n)}`;
  } else $('colbl').textContent = 'Trainer schaut über die Schulter';
  $('cochg').classList.toggle('hide', !CO.on);
  const left = c.hints >= 99 ? '' : ` (${Math.max(0, c.hints - CO.used)})`;
  const tools = view === 'spiel' && mode === 'play' && game && !PG.over && !game.game_over();
  $('cohint').classList.toggle('hide', !tools && (!on || c.hints <= 0));
  $('cohint').title = trRaw('Tipp') + left;
  $('cohint').setAttribute('aria-label', $('cohint').title);
  $('cohint').querySelector('.hintCount').textContent = left ? String(Math.max(0, c.hints - CO.used)) : '';
  $('cohint').disabled = !on || !my || (CO.used >= c.hints && !botTipReady()) || CO.wait || vwOk();
  if (tools && (!on || c.hints <= 0)) $('cohint').querySelector('.hintCount').textContent = '';
  if (tools && CK.tc !== 'off') $('undo').disabled = true;
  if (on && !c.take) $('undo').disabled = true;
  if ((!on && !CO.chat) || (view == 'gegner' && !CO.chat)) $('cobub').classList.add('hide');
}
function coPrefetch() {
  if (!coachOn() || !game || game.game_over() || game.turn() != side) return;
  const f = game.fen();
  if (CO.pre && CO.pre.fen == f) return;
  CO.pre = { fen: f, p: evalPos(f, 400) };
}
const coWin = e => (side == 'w' ? WC(e) : -WC(e));
/* ================= Trainer kommt zum Feld =================
   Bei besonderen Zügen gleitet der Trainer mit passendem Gesicht und einer kurzen Blase aus seiner
   Sprechblase zum Zielfeld und nach ~1,5 s zurück. Ziehen bricht sofort ab. Bilder: p-<trainer>-<stimmung>.jpg,
   fehlt eins, wird das normale Porträt genommen. */
const LDE = () => LANG == 'de' || !LANG;
const L2 = (d, e) => (LDE() ? d : trRaw(e));
const COF_TX_DE = {
  stolz: ['Gut gemacht!', 'Genau so.', 'Stark!'],
  begeistert: ['Wunderbar!', 'Was für ein Zug!', 'Großartig!'],
  nachdenklich: ['Hm … schau nochmal.', 'Gab es Besseres?', 'Hm …'],
  besorgt: ['Oh je …', 'Vorsicht!', 'Das tut weh …'],
};
const COF_TX_EN = {
  stolz: ['Well done!', 'Exactly.', 'Strong!'],
  begeistert: ['Wonderful!', 'What a move!', 'Brilliant!'],
  nachdenklich: ['Hmm … look again.', 'Was there better?', 'Hmm …'],
  besorgt: ['Oh dear …', 'Careful!', 'That hurts …'],
};
const COF = { el: null, t: 0 };
function cofCancel() {
  clearTimeout(COF.t);
  clearTimeout(COF.t2);
  if (COF.el) {
    COF.el.remove();
    COF.el = null;
  }
}
function coFly(mood, sq, o) {
  o = o || {};
  try {
    const lv = typeof fxLevel == 'function' ? fxLevel() : 'voll';
    if (lv == 'aus' || !sq) return;
    cofCancel();
    const c = coach(),
      id = c.id,
      bw = o.board || $('board'),
      host = bw && bw.parentElement;
    if (!host || !bw.offsetParent) return;
    const tc = String((typeof CK != 'undefined' && CK.tc) || 'off'),
      blitz = tc != 'off' && parseInt(tc) < 5,
      quiet = mood == 'stolz' || blitz;
    const eigen = tnWahl('pa.flug.' + mood + '.' + id, sq),
      pool = (eigen && [eigen]) || (LDE() ? COF_TX_DE[mood] : trRaw(COF_TX_EN[mood])) || [''],
      tx = o.noText
        ? ''
        : o.text != null
          ? blitz
            ? ''
            : o.text
          : quiet
            ? ''
            : (SV.flug = pool[Math.floor(Math.random() * pool.length)]); // noText: bei gelösten Aufgaben keine Sprechblase über der Stellung – das Lob steht unter dem Brett
    const br = bw.getBoundingClientRect(),
      hr = host.getBoundingClientRect(),
      [x, y] =
        o.flip != null
          ? (() => {
              const f = sq.charCodeAt(0) - 97,
                r = +sq[1] - 1;
              return [(o.flip ? 7 - f : f) + 0.5, (o.flip ? r : 7 - r) + 0.5];
            })()
          : xy(sq),
      u = br.width / 8;
    const left = x > 4,
      top = y < 1.6; // neben das Feld zur Brettmitte hin, damit die gezogene Figur sichtbar bleibt
    const ox = Math.max(0.45, Math.min(7.55, x + (left ? -0.95 : 0.95))),
      oy = Math.max(0.45, Math.min(7.55, y + (top ? 0.85 : -0.75)));
    const cx = br.left - hr.left + ox * u,
      cy = br.top - hr.top + oy * u;
    const el = document.createElement('div');
    el.className = 'cofly' + (ox > 4 ? ' l' : '') + (top ? ' t' : '') + (lv == 'dezent' || REDUCED ? ' still' : '');
    el.innerHTML = `<span class="cofav"></span>${tx ? `<span class="cofbub">${esc(tx)}</span>` : ''}`;
    el.style.left = cx + 'px';
    el.style.top = cy + 'px';
    // Platz bis zum Rand der Ansicht. Längere Texte brechen um, statt abgeschnitten zu werden.
    const mid = hr.left + cx,
      room = (ox > 4 ? mid : document.documentElement.clientWidth - mid) - 40;
    el.style.setProperty('--room', Math.max(96, Math.floor(room)) + 'px');
    const av = el.querySelector('.cofav'),
      base = `${HJ_IMG}p-${id}`,
      im = new Image();
    av.style.backgroundImage = `url(${base}.jpg)`;
    im.onload = () => {
      av.style.backgroundImage = `url(${base}-${mood}.jpg)`;
    };
    im.src = `${base}-${mood}.jpg`;
    // Start dort, wo der Trainer in seiner Blase sitzt
    const src = document.querySelector('#ocard .coav, #ocard [data-av]');
    let dx = 0,
      dy = 0;
    if (src && src.offsetParent && !el.classList.contains('still')) {
      const r = src.getBoundingClientRect();
      dx = r.left + r.width / 2 - (hr.left + cx);
      dy = r.top + r.height / 2 - (hr.top + cy);
    }
    el.style.setProperty('--dx', dx + 'px');
    el.style.setProperty('--dy', dy + 'px');
    host.appendChild(el);
    COF.el = el;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    COF.t = setTimeout(
      () => {
        el.classList.remove('in');
        el.classList.add('out');
        COF.t2 = setTimeout(() => {
          if (COF.el === el) cofCancel();
        }, 420);
      },
      o.ms || (tx ? Math.max(1700, 700 + tx.length * 45) : 1100),
    );
  } catch (e) {
    stErr(e, 'Trainer am Feld');
  }
}
/* Frage direkt auf dem Brett, nur wenn die Stellung dafür nicht gebraucht wird: Umwandlung und Partieende.
   Die Warnung vor einem Fehler (coReview) legt 73h-modi.js über das Brett, ein Auge zeigt die Stellung. */
function coAsk(mood, sq, text, btns, who) {
  try {
    cofCancel();
    const c = who || coach(),
      id = c.id,
      bw = $('board'),
      host = bw && bw.parentElement;
    if (!host || !bw.offsetParent) return false;
    const br = bw.getBoundingClientRect(),
      hr = host.getBoundingClientRect(),
      [x, y] = xy(sq),
      u = br.width / 8,
      W = Math.min(text && text.length > 120 ? 330 : 260, br.width - 16);
    const bl = br.left - hr.left,
      bt = br.top - hr.top,
      above = y > 3.5;
    const el = document.createElement('div');
    el.className = 'cofask';
    el.innerHTML = `<div class="cofveil" data-ui="left top width height" style="--ui-left:${bl}px;--ui-top:${bt}px;--ui-width:${br.width}px;--ui-height:${br.height}px"></div><div class="cofpan${above ? ' up' : ''}"><span class="cofav"></span><div class="cofbx"><b>${esc(c.n)}</b><p${text.length > 120 ? ' class="long"' : ''}>${esc(text)}</p><div class="cofbt"></div></div></div>`;
    const pan = el.querySelector('.cofpan'),
      left = Math.max(bl + 8, Math.min(bl + br.width - W - 8, bl + x * u - W / 2));
    pan.style.width = W + 'px';
    pan.style.left = left + 'px';
    const av = el.querySelector('.cofav'),
      pid = id == 'schatten' ? 'held' : id,
      base = `${HJ_IMG}p-${pid}`,
      im = new Image();
    if (typeof HJ_PORT != 'undefined' && HJ_PORT.includes(pid)) {
      av.style.backgroundImage = `url(${base}.jpg)`;
      im.onload = () => {
        av.style.backgroundImage = `url(${base}-${mood}.jpg)`;
      };
      im.src = `${base}-${mood}.jpg`;
    } else {
      av.textContent = c.e || '♟';
      av.classList.add('emo');
    }
    if (id == 'schatten') av.style.filter = 'grayscale(1) brightness(.45) contrast(1.2)';
    const bx = el.querySelector('.cofbt');
    btns.forEach(b => {
      const e = document.createElement('button');
      e.type = 'button';
      e.className = 'btn' + (b.pri ? ' pri' : '') + (b.sm ? ' sm' : '');
      e.textContent = b.t;
      e.onclick = ev => {
        ev.stopPropagation();
        if (b.keep) {
          e.remove();
        } else cofCancel();
        b.f();
      };
      bx.appendChild(e);
    });
    host.appendChild(el);
    COF.el = el;
    {
      const ph = pan.offsetHeight,
        want = above ? bt + (y - 0.55) * u - ph : bt + (y + 0.55) * u;
      pan.style.top = Math.max(bt + 6, Math.min(bt + br.height - ph - 6, want)) + 'px';
    }
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    return true;
  } catch (e) {
    stErr(e, 'Trainer-Frage');
    return false;
  }
}
// Die Partie wartet auf eine Antwort: Sprechblase ins Bild holen, beim Tipp aufs Brett kurz wackeln.
function coWaitShow(nudge) {
  const el = $('cobub');
  el.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
  if (!nudge) return;
  el.classList.remove('nudge');
  void el.offsetWidth;
  el.classList.add('nudge');
}
/* Lernen: Trainer reagiert am Feld (Eröffnung selbst ziehen, Taktik, Endspiele) */
function lastTo(g) {
  try {
    const h = g.history({ verbose: true });
    return h.length ? h[h.length - 1].to : null;
  } catch (e) {
    return null;
  }
}
/* Was der Trainer zu einem Fehler in der Partie sagt. Lässt sich zeigen, was der Zug kostet (Matt, eine Figur, ein verpasstes Matt),
   sagt er genau das. Sonst bleibt er allgemein. Sätze, die etwas behaupten, kommen nur, wenn es stimmt (CR_NUR). */
const CR_NUR = { gustav: { 2: 'allein' }, erna: { 0: 'allein' }, theo: { 0: 'vorteil' } };
function coKrit(c, fb, u, a) {
  let satz = '',
    fall = '';
  try {
    if (mateMissed(fb, u)) satz = c.take ? tnWahl('goal.mate1' + (c.id === 'theo' ? '' : '.' + c.id), fb) : '';
    else {
      const hit = replyExplain(fb, u);
      if (hit) {
        satz = tnWeh(fb, u, hit);
        fall = tnFall(fb, u, hit);
      }
    }
  } catch (e) {
    stErr(e);
  }
  const passt = i => {
    const nur = CR_NUR[c.id]?.[i];
    return !nur || (nur === 'allein' ? fall.startsWith('allein') : coWin(a) > 0.6);
  };
  if (!satz) return vlMix(c, 'cr', 'pa.krit', passt);
  // Gibt es zu dem Satz noch keine Aufnahme, ist davor einer zu hören, den es schon gibt.
  return vlCoachOn() && !vlFind(c.id, satz).length ? vlPick(c, 'cr', passt) + ' ' + satz : satz;
}
async function coReview(fb, r) {
  const c = coach(),
    gen = CO.gen,
    g0 = game;
  CO.busy = true;
  coSay(`${c.n} schaut hin …`, 'think');
  coUi();
  const a = await (CO.pre && CO.pre.fen == fb ? CO.pre.p : evalPos(fb, 400)),
    b = await evalPos(game.fen(), 400);
  CO.busy = false;
  if (gen != CO.gen || game !== g0 || !coachOn()) return false;
  let drop = coWin(a) - coWin(b);
  const u = r.from + r.to + (r.promotion || ''),
    isBest = !!a.best && a.best == u;
  if (isMateFor(a, side) && !isMateFor(b, side) && b.mate !== 0) drop = Math.max(drop, 0.5);
  if (isMateFor(b, side == 'w' ? 'b' : 'w')) drop = Math.max(drop, 0.5);
  if (isBest) drop = Math.min(drop, 0);
  const d = Math.max(0, drop) * 50;
  CO.stats.acc.push(Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * d) - 3.1669)));
  const bestSan = a.best ? de(uciSan(new Chess(fb), a.best)) : '';
  CO.last = { fb, a, b, san: de(r.san), best: a.best, bestSan, drop };
  if (drop >= c.crit && !isBest) {
    CO.stats[drop >= 0.3 ? 'blun' : drop >= 0.2 ? 'mist' : 'inacc']++;
    const mood = drop >= 0.3 ? 'besorgt' : 'nachdenklich';
    if (!c.take) coFly(mood, r.to);
    const btns = [];
    if (a.best)
      btns.push({
        t: 'Besserer Zug?',
        f: () => {
          CO.arrows = [
            ['b', a.best],
            ['a', u],
          ];
          coSay(
            tnOder('pa.besser', fb, `Besser war ${bestSan}.`, bestSan),
            CO.wait ? 'crit wait' : 'crit',
            btns.filter(x => x.t != 'Besserer Zug?'),
          );
          draw();
        },
      });
    if (SAMPLE)
      btns.push({
        t: 'Warum?',
        f: () => {
          coChat(`Warum war mein Zug ${de(r.san)} schlecht${bestSan ? ` und warum ist ${bestSan} besser` : ''}?`);
        },
      });
    if (c.take) {
      // Die Stellung bleibt frei. Zurücknehmen ist der lehrreiche Weg und steht deshalb vorn.
      btns.unshift({
        t: 'Zurücknehmen',
        pri: true,
        f: () => {
          CO.wait = false;
          CO.arrows = [];
          reqId++;
          game.undo();
          boardClear();
          coSay(tnOder('pa.nochmal', fb, 'Gut, versuch es nochmal.'), '');
          coPrefetch();
          draw();
        },
      });
      btns.push({
        t: 'Weiterspielen',
        f: () => {
          CO.wait = false;
          CO.arrows = [];
          coSay('');
          draw();
          computer();
        },
      });
      CO.wait = true;
      CO.way = btns.filter(x => ['Zurücknehmen', 'Weiterspielen'].includes(x.t));
      cofCancel();
      coSay(coKrit(c, fb, u, a), 'crit wait', btns);
      draw();
      coWaitShow();
      return true;
    }
    coSay(coKrit(c, fb, u, a), 'crit', btns);
    draw();
    return false;
  }
  if (isBest) {
    let brill = false;
    try {
      const t = new Chess(game.fen());
      brill =
        game.in_checkmate() ||
        (r.piece != 'p' && r.piece != 'k' && !r.captured && t.moves({ verbose: true }).some(m => m.to == r.to));
    } catch (e) {
      stErr(e);
    }
    coFly(brill ? 'begeistert' : 'stolz', r.to);
  }
  if ((c.best ? isBest : isBest || drop <= c.pd) && Math.random() < c.pp) {
    CO.stats.praise++;
    coSay(vlPick(c, 'pr'), 'praise');
    draw();
    return false;
  }
  coSay('');
  return false;
}
function coOnL() {
  try {
    return CO.on;
  } catch (e) {
    return false;
  }
}
