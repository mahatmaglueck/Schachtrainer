/* ================= Prolog „Der Brief“: kurzes Onboarding vor Kapitel 1 =================
   Beim allerersten Öffnen der App drei Szenen auf „Heute“: Brief → erster Zug → Angebot der Lernprobe (startCheck).
   Nach der Probe die letzte Szene mit Ergebnis und Kapitel 1. Wer vorher in die Reise geht, sieht sie dort.
   Alle sechs Szenen mit Rundgang und Konten: im Reisetagebuch nochmal ansehen, und beim ersten Öffnen der Reise für alle,
   die schon trainiert haben. Jederzeit überspringbar.
   HJ.s.pro0: Anfang gesehen, Schluss steht noch aus. HJ.s.pro: fertig oder übersprungen. */
const HJP = { i: 0, el: null, g: null, sel: null, run: 'all' };
function hjProT(de, en) {
  return HJ_DE() ? de : trRaw(en);
}
function hjProAll() {
  const n = esc(hjName());
  return [
    {
      img: 'prolog',
      t: hjProT('Der Brief', 'The letter'),
      p: [
        hjProT(
          `Es ist ein ganz gewöhnlicher Abend im „Schwarzen Springer“. Doch auf deinem Platz liegt ein Brief, versiegelt mit rotem Wachs. Darauf: ein Turm. Und dein Name – <b>${n}</b>.`,
          `An ordinary evening at the “Black Knight”. But on your seat lies a letter, sealed with red wax. On it: a tower. And your name – <b>${n}</b>.`,
        ),
        hjProT(
          '„Lies ihn ruhig später“, brummt der blinde Gustav. „Erst will ich sehen, wie du ziehst.“',
          '“Read it later,” grumbles blind Gustav. “First I want to see how you move.”',
        ),
      ],
      btn: hjProT('Zum Brett ›', 'To the board ›'),
    },
    {
      board: true,
      t: hjProT('Der erste Zug', 'The first move'),
      p: [
        hjProT(
          'Zieh deinen Königsbauern zwei Felder nach vorn – von <b>e2</b> nach <b>e4</b>. Tippe erst die Figur, dann das Zielfeld. Oder schieb sie mit dem Finger.',
          'Move your king’s pawn two squares – from <b>e2</b> to <b>e4</b>. Tap the piece, then the target square. Or slide it with your finger.',
        ),
      ],
      btn: hjProT('Weiter ›', 'Next ›'),
    },
    {
      spot: '#sw',
      t: hjProT('Der Weg durchs Dorf', 'The way through the village'),
      tour: [
        [
          'held',
          hjProT(
            '<strong>Reise</strong> – hier bist du. Kapitel für Kapitel, Gegner für Gegner.',
            '<strong>Journey</strong> – you are here. Chapter by chapter, opponent by opponent.',
          ) +
            ' ' +
            esc(T('journey.hint')),
        ],
        [
          'heute',
          hjProT(
            '<strong>Heute</strong> – dein Trainer sagt dir jeden Tag, was sich lohnt. Ein paar Minuten genügen.',
            '<strong>Today</strong> – your coach tells you every day what is worth doing. A few minutes are enough.',
          ),
        ],
        ['train', '<strong>' + esc(T('tab.train')) + '</strong> – ' + esc(T('train.tour'))],
        [
          'spielen',
          hjProT(
            '<strong>Spielen</strong> – richtige Partien gegen Gegner mit Charakter. Ein Trainer schaut dir über die Schulter.',
            '<strong>Play</strong> – real games against opponents with character. A coach watches over your shoulder.',
          ),
        ],
      ],
    },
    {
      spot: '#sw [data-v="trainer"]',
      t: esc(T('tab.profile')),
      p: [
        esc(
          (window.__NC
            ? [T('tab.profile'), trRaw('Meine Partien')]
            : [T('tab.profile'), trRaw('Einstellungen'), T('menu.lang')]
          ).join(' → '),
        ),
      ],
    },
    {
      acc: true,
      t: hjProT('Deine Spuren', 'Your tracks'),
      p: [
        hjProT(
          '„Hast du schon irgendwo gespielt?“ Gustav legt den Kopf schief. „Dann verrat mir deine Namen – ich lerne deine Partien kennen, und dein Schatten auch.“',
          '“Have you played anywhere before?” Gustav tilts his head. “Tell me your names – I’ll get to know your games, and so will your shadow.”',
        ),
        hjProT(
          'Du kannst deine Partien später im Profil unter „Meine Partien“ holen. Auch ohne Konto kannst du eine PGN einfügen oder eine Datei öffnen.',
          'You can fetch your games later in your profile under “My games”. Even without an account you can paste a PGN or open a file.',
        ),
      ],
      btn: hjProT('Weiter ›', 'Next ›'),
      later: hjProT('Später', 'Later'),
    },
    {
      img: 'dorf1',
      t: hjProT('Die Tür geht auf', 'The door opens'),
      p: [
        hjProT(
          'Gustav lächelt. „Du hast eine gute Hand. Und jetzt – Lotte wartet schon am Fenstertisch.“',
          'Gustav smiles. “You have a good hand. And now – Lotte is already waiting at the window table.”',
        ),
        hjProT(
          'Den Brief steckst du ein. Er wird dich noch weit führen.',
          'You pocket the letter. It will take you far.',
        ),
      ],
      btn: hjProT('Kapitel 1 beginnen ›', 'Begin chapter 1 ›'),
      fin: true,
    },
  ];
}
/* Welche Szenen laufen: 'all' alle, 'start' der erste Besuch, 'end' nach der Lernprobe, 'door' der Schluss in der Reise.
   vo ist die Nummer der Aufnahme und bleibt je Szene gleich. */
function hjProScenes() {
  const all = hjProAll().map((x, i) => ({ ...x, vo: 'pro' + (i + 1) }));
  if (HJP.run === 'start')
    return [
      all[0],
      all[1],
      {
        img: 'dorf2',
        t: T('start.title'),
        p: [esc(T('start.ask')), esc(T('start.calm'))],
        btn: T('start.go') + ' ›',
        later: hjProT('Später', 'Later'),
        go: () => {
          startSeen();
          lpProbeGo();
        },
        pass: () => {
          startSeen();
          if (view === 'held') hjRender();
          else tdGoPlan();
        },
      },
    ];
  if (HJP.run === 'door') return [all[5]];
  if (HJP.run === 'end') {
    const p = lpLoad().probe || {};
    return [
      {
        ...all[5],
        sum: (p.right || 0) > 1 ? T('start.result', { n: p.right, m: p.solved }) : T('start.easy'),
        later: T('start.plan'),
        pass: () => {
          hjProClose('fin');
          tdRender();
          tdGoPlan();
        },
      },
    ];
  }
  return all;
}
function hjProFin() {
  hjProClose('fin');
  HJ.open = HCH[0].id;
  HJ.read = null;
  if (view === 'held') hjRender();
  else goTab('held');
  window.scrollTo({ top: 0 });
}
/* ---------- Der erste Besuch ---------- */
const START_LINK = /(match|go|review)=/.test(location.hash);
// Neu ist nur, wer nirgends eine Spur hinterlassen hat: keine Reise, keine Partie, kein Trainingstag, keine Karte.
const startNew = () => {
  const s = HJ.s;
  return (
    !s.pro &&
    !s.pro0 &&
    !Object.keys(s.done || {}).length &&
    !s.xp &&
    !s.eloN &&
    !Object.keys(s.trainDays || {}).length &&
    lpFirst()
  );
};
// Erst wenn der Server den Spielstand geliefert hat. Sonst sähen alte Bekannte auf einem neuen Gerät den Brief noch einmal.
function startCheck() {
  if (
    WEL.hold ||
    !HJ.synced ||
    !TV.data ||
    view !== 'heute' ||
    SEITEN.stack.length ||
    document.body.classList.contains('modal-on') ||
    $('hjpro') ||
    $('hjpspot')
  )
    return;
  if (startDue()) return hjProlog(0, 'end');
  if (!START_LINK && startNew()) startGo();
}
// Neue fragt zuerst das Fenster „Woher kommst du?“ (31a-willkommen.js), dann beginnt Gustav.
const startGo = () => (welDue() ? welOpen(...(WEL.next || [])) : hjProlog(0, 'start'));
const startDue = () => !!HJ.s.pro0 && !HJ.s.pro && !!lpLoad().probe?.finished;
function startSeen() {
  HJ.s.pro0 = Date.now();
  hjProClose();
  hjSave();
}
/* Fokusführung für Prolog-Karten und Rundgang (wie hjModal): benannter Dialog, Anfangsfokus, Tab bleibt drin,
   Hintergrund inert, Escape = Überspringen. Pro Schritt genau eine aktive Sperre. */
function hjProTrap(el, first, onEsc) {
  hjProFree();
  const others = [...document.body.children].filter(x => x !== el && !x.inert);
  others.forEach(x => (x.inert = true));
  const key = e => {
    if (e.key == 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onEsc();
      return;
    }
    if (e.key != 'Tab') return;
    const f = [
      ...el.querySelectorAll('button:not([disabled]),[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'),
    ].filter(x => x.getClientRects().length);
    if (!f.length) return;
    const a = f[0],
      z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (!e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    } else if (!el.contains(document.activeElement)) {
      e.preventDefault();
      a.focus();
    }
  };
  document.addEventListener('keydown', key, true);
  HJP.free = () => {
    document.removeEventListener('keydown', key, true);
    others.forEach(x => (x.inert = false));
  };
  try {
    (first || el).focus({ preventScroll: false });
  } catch (e) {
    stErr(e);
  }
}
function hjProFree() {
  if (HJP.free) {
    const f = HJP.free;
    HJP.free = null;
    f();
  }
  if (HJP.off) {
    const f = HJP.off;
    HJP.off = null;
    f();
  }
}
function hjProClose(done) {
  hjProFree();
  try {
    const e = $('hjpro');
    if (e) e.remove();
    const sp = $('hjpspot');
    if (sp) sp.remove();
  } catch (e) {}
  setTimeout(() => {
    if ($('hjpro') || $('hjpspot')) return;
    if (view === 'heute') {
      $('tdgo')?.focus({ preventScroll: true });
      return;
    }
    const h = document.querySelector('#hview h1,#hview h2,#hview h3');
    if (h && view == 'held') {
      if (!h.hasAttribute('tabindex')) h.tabIndex = -1;
      try {
        h.focus({ preventScroll: true });
      } catch (e) {
        stErr(e);
      }
    }
  }, 0);
  if (done && !HJ.s.pro) {
    HJ.s.pro = Date.now();
    if (done == 'fin') HJ.s.xp = (HJ.s.xp || 0) + 25;
    hjSave();
  }
}
function hjProlog(i, run = 'all') {
  HJP.i = i || 0;
  HJP.run = run;
  hjProClose();
  hjProShow();
}
function hjProShow() {
  const S = hjProScenes(),
    sc = S[HJP.i];
  if (!sc) {
    hjProClose('fin');
    return;
  }
  const sp = $('hjpspot');
  if (sp) sp.remove();
  let ov = $('hjpro');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'hjpro';
    ov.className = 'hjpro';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-labelledby', 'hjpro-t');
    document.body.appendChild(ov);
  }
  if (sc.spot) {
    ov.classList.add('hide');
    hjProSpot(sc);
    return;
  }
  ov.classList.remove('hide');
  const dots =
    S.length < 2 ? '' : S.map((_, k) => `<i class="${k == HJP.i ? 'on' : k < HJP.i ? 'ok' : ''}"></i>`).join('');
  let h = `<div class="hjpcard"><button class="hjpskip" id="hjpskip">${hjProT('Überspringen', 'Skip')} ${icon('x')}</button>`;
  if (sc.img)
    h += `<div class="hjpimg" data-ui="background-image" style="--ui-background-image:url(${hjPic(sc.img)})"></div>`;
  h += `<div class="hjpbody"><small class="hjpact">${hjProT('Prolog', 'Prologue')}${S.length > 1 ? ` · ${HJP.i + 1}/${S.length}` : ''}</small><h2 id="hjpro-t" tabindex="-1">${esc(sc.t)}</h2>${sc.vo ? vlButton(sc.vo) : ''}${sc.sum ? `<p class="hjpsum">${icon('check')} <span>${esc(sc.sum)}</span></p>` : ''}${(sc.p || []).map((x, q) => `<p${sc.vo ? ` data-vl="${sc.vo}-${q + 1}"` : ''}>${x}</p>`).join('')}`;
  if (sc.board)
    h += `<div class="hjpbw"><div class="hjpboard board" id="hjpboard"></div></div><div class="cobub mini hjpsay hide" id="hjpsay"><span class="coav"${hjAv('gustav')}>🕶️</span><div class="cotx"><b>Gustav</b><p id="hjpsayt"></p></div></div>`;
  if (sc.acc)
    h += `<div class="hjpacc"><label>Chess.com<input id="hjpcc" maxlength="30" autocomplete="off" placeholder="${hjProT('Benutzername', 'username')}"></label></div><p class="hint">${window.__NC ? esc(T('li.later')) : ''}</p>`;
  h += `<div class="hjpbtns">${sc.later ? `<button class="btn" id="hjplater">${esc(sc.later)}</button>` : ''}${sc.btn ? `<button class="btn pri" id="hjpnext"${sc.board ? ' disabled' : ''}>${esc(sc.btn)}</button>` : ''}</div><div class="hjpdots">${dots}</div></div></div>`;
  ov.innerHTML = h;
  vlBind(ov);
  $('hjpskip').onclick = () => {
    hjProClose(true);
    if (view === 'held') hjRender();
  };
  {
    const nx0 = $('hjpnext');
    hjProTrap(ov, nx0 && !nx0.disabled ? nx0 : $('hjpro-t'), () => $('hjpskip').click());
  }
  const nx = $('hjpnext');
  if (nx)
    nx.onclick = () => {
      if (sc.go) return sc.go();
      if (sc.acc) hjProAcc();
      if (sc.fin) return hjProFin();
      HJP.i++;
      hjProShow();
    };
  const lt = $('hjplater');
  if (lt)
    lt.onclick = () => {
      if (sc.pass) return sc.pass();
      HJP.i++;
      hjProShow();
    };
  if (sc.board) hjProBoard();
  if (sc.acc) {
    try {
      $('hjpcc').value = $('gcc').value || '';
    } catch (e) {}
  }
}
function hjProAcc() {
  const cc = $('hjpcc').value.trim();
  if (!cc) return;
  try {
    $('gcc').value = cc;
    if (window.__SERVER && typeof api == 'function')
      accSave({ chesscom: cc })
        .then(() => {
          try {
            hjToast(
              stT([
                'Konto gespeichert. Deine Partien holst du unter Profil → Meine Partien.',
                'Account saved. Fetch your games under Profile → My games.',
              ]),
            );
          } catch (e) {
            stErr(e);
          }
        })
        .catch(e => {
          stErr(e, 'Prolog-Konten');
          try {
            hjToast(
              stT([
                'Konto nicht gespeichert. Später im Profil erneut versuchen.',
                'Account not saved. Try again later in your profile.',
              ]),
            );
          } catch (x) {
            stErr(x);
          }
        });
  } catch (e) {
    stErr(e);
  }
}
function hjProBoard() {
  HJP.g = new Chess();
  HJP.sel = null;
  const el = $('hjpboard');
  const R = () => {
    const h = HJP.g.history({ verbose: true }),
      l = h[h.length - 1];
    cgRender(el, { fen: HJP.g.fen(), flip: false, last: l ? [l.from, l.to] : null, sel: HJP.sel, onTap: tap });
  };
  const say = (t, mood) => {
    $('hjpsay').classList.remove('hide');
    $('hjpsayt').textContent = t;
    const av = $('hjpsay').querySelector('.coav');
    if (av && mood) {
      const im = new Image();
      im.onload = () => {
        av.style.backgroundImage = `url(${HJ_IMG}p-gustav-${mood}.jpg)`;
      };
      im.src = `${HJ_IMG}p-gustav-${mood}.jpg`;
    }
  };
  const tap = n => {
    if (HJP.g.history().length) return;
    const p = HJP.g.get(n);
    if (p && p.color == 'w') {
      HJP.sel = n;
      R();
      return;
    }
    if (!HJP.sel) return;
    const m = HJP.g.move({ from: HJP.sel, to: n, promotion: 'q' });
    HJP.sel = null;
    if (!m) {
      R();
      return;
    }
    R();
    if (m.from == 'e2' && m.to == 'e4')
      say(
        hjProT(
          '„Ha! Genau so. Mitte besetzen – das hätte mein Lehrer auch gesagt.“',
          '“Ha! Exactly. Take the centre – my teacher would have said the same.”',
        ),
        'begeistert',
      );
    else
      say(
        hjProT(
          `„${de(m.san)}? Auch ein Zug. Aber merk dir: Wer früh die Mitte nimmt, hat es später leichter.“`,
          `“${m.san}? A move too. But remember: whoever takes the centre early has it easier later.”`,
        ),
        'nachdenklich',
      );
    const next = $('hjpnext');
    next.disabled = false;
    // Auf kleinen Handys läge Gustavs Antwort sonst unter dem Rand.
    next.scrollIntoView({ block: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
  };
  R();
}
function hjProSpot(sc) {
  const steps = sc.tour || [[null, sc.p[0]]];
  let k = 0;
  // Hinweis dort, wo Platz ist: unter dem Ziel, bei Platzmangel oder unterer Navigation darüber; Position begrenzt,
  // Text bei Bedarf intern scrollbar, „Weiter“ und „Überspringen“ stets sichtbar. Neu bei Größenänderung und Schrittwechsel.
  const place = () => {
    const d = $('hjpspot');
    if (!d || !d.__tg) return;
    const tg = d.__tg,
      tip = d.querySelector('.hjptip'),
      hole = d.querySelector('.hjphole');
    const vv = window.visualViewport,
      vh = vv ? vv.height : innerHeight,
      top0 = vv ? vv.offsetTop : 0,
      m = 8,
      gap = 26,
      pad = 6,
      r = tg.getBoundingClientRect(),
      vw = document.documentElement.clientWidth;
    // Der Rahmen bleibt ganz im Bild, auch wenn der Knopf am unteren Rand sitzt.
    const x0 = Math.max(4, r.left - pad),
      y0 = Math.max(top0 + 4, r.top - pad),
      x1 = Math.min(vw - 4, r.right + pad),
      y1 = Math.min(top0 + vh - 4, r.bottom + pad);
    for (const [k, v] of [
      ['left', x0],
      ['top', y0],
      ['width', x1 - x0],
      ['height', y1 - y0],
    ])
      hole.style.setProperty('--ui-' + k, v + 'px');
    // Das Fenster rückt zum Knopf, der Pfeil zeigt genau auf ihn. Erst die Breite, dann die Höhe messen.
    const w = Math.min(520, vw - 24),
      cx = (r.left + r.right) / 2,
      x = Math.max(12, Math.min(cx - w / 2, vw - 12 - w));
    tip.style.setProperty('--ui-left', x + 'px');
    tip.style.setProperty('--hjp-x', Math.max(24, Math.min(cx - x, w - 24)) + 'px');
    tip.style.removeProperty('--hjp-max');
    const below = top0 + vh - m - (r.bottom + gap),
      above = r.top - gap - (top0 + m);
    let h = tip.offsetHeight;
    const up = (h > below && above > below) || r.top > top0 + vh / 2;
    const room = Math.max(120, up ? above : below);
    if (h > room) {
      tip.style.setProperty('--hjp-max', room + 'px');
      h = tip.offsetHeight;
    }
    let y = up ? r.top - gap - h : r.bottom + gap;
    y = Math.max(top0 + m, Math.min(y, top0 + vh - m - h));
    tip.style.setProperty('--ui-top', y + 'px');
    tip.classList.toggle('up', up);
  };
  const off = () => document.querySelector('.hjpOn')?.classList.remove('hjpOn');
  const show = () => {
    off();
    const old = $('hjpspot');
    if (old) old.remove();
    const [tab, txt] = steps[k];
    let tg = document.querySelector(sc.spot);
    if (tab) {
      const b = document.querySelector(`#sw [data-v="${tab}"]`);
      if (b) tg = b;
    }
    if (!tg || !tg.offsetParent) {
      hjProFree();
      HJP.i++;
      hjProShow();
      return;
    }
    tg.scrollIntoView({ block: 'nearest' });
    tg.classList.add('hjpOn');
    const d = document.createElement('div');
    d.id = 'hjpspot';
    d.className = 'hjpspot';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'hjpspot-t');
    d.__tg = tg;
    const last = k == steps.length - 1,
      S = hjProScenes();
    d.innerHTML = `<div class="hjphole" data-ui="left top width height"></div>
   <div class="hjptip" data-ui="left top"><div class="hjptb"><span class="hjptav"${hjAv('gustav')}></span><div class="hjpttx"><small id="hjpspot-t">${esc(sc.t)} · ${k + 1}/${steps.length}</small><div class="hjptxt" aria-live="polite"><p>${txt}</p></div>
   <div class="hjptbt"><button class="btn" id="hjpsk2">${hjProT('Überspringen', 'Skip')}</button><button class="btn pri" id="hjpn2">${last ? hjProT('Weiter ›', 'Next ›') : hjProT('Und weiter ›', 'Go on ›')}</button></div>
   <div class="hjpdots">${S.map((_, q) => `<i class="${q == HJP.i ? 'on' : q < HJP.i ? 'ok' : ''}"></i>`).join('')}</div></div></div></div>`;
    document.body.appendChild(d);
    place();
    // Hervorgehobenen Reiter sichtbar lassen (nicht inert), aber nicht bedienbar machen: Klicks gehen an die Überlagerung.
    $('hjpsk2').onclick = () => {
      hjProClose(true);
      hjRender();
    };
    $('hjpn2').onclick = () => {
      if (++k < steps.length) show();
      else {
        hjProFree();
        d.remove();
        HJP.i++;
        hjProShow();
      }
    };
    hjProTrap(d, $('hjpn2'), () => $('hjpsk2').click());
    const re = () => requestAnimationFrame(place);
    window.addEventListener('resize', re);
    try {
      window.visualViewport && visualViewport.addEventListener('resize', re);
    } catch (e) {
      stErr(e);
    }
    const prev = HJP.free;
    HJP.free = () => {
      off();
      window.removeEventListener('resize', re);
      try {
        window.visualViewport && visualViewport.removeEventListener('resize', re);
      } catch (e) {
        stErr(e);
      }
      if (prev) prev();
    };
  };
  show();
}

function hjRender() {
  // Vor dem Entfernen der Karte ablesen, sonst rutscht die Seite um ihre Höhe.
  const top = window.scrollY;
  JourneyAtlas.unmount();
  try {
    hjBackHide();
  } catch (e) {}
  // Auch hier erst, wenn der Spielstand da ist. hjOpen zeichnet danach neu.
  if (
    (HJ.synced || !window.__SERVER) &&
    view == 'held' &&
    !HJ.open &&
    !HJ.s.pro &&
    !Object.keys(HJ.s.done || {}).length &&
    !$('hjpro') &&
    !$('hjpspot')
  ) {
    setTimeout(() => {
      if (view != 'held' || HJ.s.pro || $('hjpro') || welOn() || WEL.hold) return;
      if (!HJ.s.pro0 && startNew()) startGo();
      else hjProlog(0, HJ.s.pro0 ? 'door' : 'all');
    }, 300);
  }
  const el = $('hview');
  if (!el) return;
  // Nachgeladene Daten zeichnen neu. Der Fokus bleibt auf derselben Karte.
  const td = el.querySelector('[data-td]:focus')?.dataset.td;
  const drawn = [HJ.mgIntro, HJ.open, !!HJ.diary].join(),
    y = JR.drawn === drawn ? top : 0;
  JR.drawn = drawn;
  const restore = () => {
    if (!jrRestore(el) && !SEITEN.stack.length) window.scrollTo(0, y);
    if (td && !el.contains(document.activeElement))
      el.querySelector(`[data-td="${CSS.escape(td)}"]`)?.focus({ preventScroll: true });
  };
  if (HJ.mgIntro && MG[HJ.mgIntro]) {
    nbIntro(el, HJ.mgIntro);
    return;
  }
  HJ.mgIntro = null;
  if (HJ.open) {
    const chapter =
      HCH.find(c => c.id == HJ.open) || (typeof HSIDE != 'undefined' ? HSIDE.find(c => c.id == HJ.open) : null);
    hjRenderCh(el, chapter);
    if (chapter) jrShelves(el, [['jrSide', T('jr.mini'), jrMinis(chapter.id)]]);
    restore();
    return;
  }
  hjOverview(el);
  restore();
}
function hjBind(el) {
  el.querySelectorAll('[data-hjch]').forEach(
    b =>
      (b.onclick = () => {
        HJ.open = b.dataset.hjch;
        HJ.read = null;
        hjRender();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }),
  );
  el.querySelectorAll('[data-hjrow]').forEach(
    b =>
      (b.onclick = () => {
        const i = +b.dataset.hjrow;
        HJ.det = HJ.det === i ? null : i;
        const x = $('hjboard');
        if (x) {
          x.innerHTML = hjBoardHTML();
          hjBind(x);
        }
      }),
  );
}
// Öffnet ein Kapitel genau bei der Szene, die dran ist. read: erledigte Szene zum Nachlesen.
function hjStory(id, read = null) {
  HJ.open = id;
  HJ.read = read;
  HJ.diary = false;
  if (view === 'held') hjRender();
  else goTab('held');
  const now = document.querySelector(read ? `#hview .hjsc:has([data-hjread="${read}"])` : '#hview .hjsc.cur');
  window.scrollTo(0, 0);
  if (now && now !== document.querySelector('#hview .hjsc')) now.scrollIntoView?.({ block: 'start' });
  (now || $('hview')).querySelector('.hjsct,h2')?.focus({ preventScroll: true });
}
function hjRenderCh(el, c) {
  if (!c) {
    HJ.open = null;
    hjRender();
    return;
  }
  const a = c.side ? hjSideActive(c) : hjActive();
  let h = `<button type="button" class="btn pgBack hjback" id="hjback">${icon('chevron', 'tdLeft')} <span>${esc(HJ.diary ? T('journey.diary') : T('tab.hero'))}</span></button>${hjImg(c.steps[0].k, c.ico, c.g, 'big')}<p class="hjact">${esc(HL(c, 'act'))} · ${c.side ? esc(hjSideLbl(c)) : HJT('chapter') + ' ' + (HCH.indexOf(c) + 1)}</p><h2 class="hjtitle">${esc(HL(c, 't'))}</h2>${hjChapterSkills(c)}`;
  c.steps.forEach(s => {
    const done = HJ.s.done[s.k],
      cur = a && a.k == s.k,
      show = cur || HJ.read == s.k,
      m = hjMentor(s.m);
    if (!done && !cur) {
      h += `<div class="hjsc lock"><b>${icon('lock')} ${esc(HL(s, 't'))}</b></div>`;
      return;
    }
    h += `<div class="hjsc${cur ? ' cur' : ''}"><button class="hjsct" data-hjread="${s.k}"><b>${done ? '✓ ' : ''}${esc(HL(s, 't'))}</b>${s.task.type == 'duel' && done ? hjStars(HJ.s.stars[s.k]) : ''}<span>${show ? '▴' : '▾'}</span></button>`;
    if (show) {
      if (s !== c.steps[0]) h += `<div class="hjscn"><img alt="" data-src="${hjPic(s.k)}"></div>`;
      h +=
        vlButton(s.k) +
        HL(s, 'story')
          .map((p, i) => `<p class="hjp" data-vl="${s.k}-${i + 1}">${hjNm(esc(p))}</p>`)
          .join('');
      if (done && HJ.s.way?.[s.k])
        h += `<p class="hjp hjout">${esc(T('way.out', { n: (CHARS.find(x => x.id == s.task.bot) || {}).n || '' }))}</p>`;
      if (done) {
        const end = vlOutcome(s, HJ.s.res[s.k]),
          o = HJ.s.way?.[s.k] ? '' : HL(s, end);
        if (o) h += `<p class="hjp hjout" data-vl="${s.k}-${VL_END[end]}">${hjNm(esc(o))}</p>`;
        if (s.task.type == 'duel' && s.task.need != 'face' && !HJ.s.skip[s.k] && (HJ.s.stars[s.k] || 0) < 3) {
          const de = HJ_DE();
          h += `<div class="hjagain"><button class="btn" data-hjagain="${s.k}">↻ ${de ? 'Nochmal' : 'Again'}</button><small>${de ? '3 Sterne: gewinnen · ohne den Trainer zu fragen · ohne Patzer (Trainer an). Dein Bestwert zählt.' : '3 stars: win · without asking the coach · no blunders (coach on). Your best counts.'}</small></div>`;
        }
      }
      if (cur) {
        const t = s.task,
          pr = hjProg(s);
        let btn = '',
          rq = '',
          prog = '';
        if (t.type == 'duel') {
          const b = allOpp().find(x => x.id == t.bot) || {};
          const R = hjReq(s);
          if (R) {
            rq = R.miss.length
              ? `<p class="hint hjreq">${esc(HJT('req', { m: m.n, l: R.miss.join(', ') }))}</p>`
              : R.unk == R.all
                ? `<p class="hint">${esc(HJT('requnk'))}</p>`
                : `<p class="hint">${icon('check')} ${esc(HJT('reqok'))}</p>`;
          }
          btn = `<button class="btn pri" data-hjduel="${s.k}">${esc(HJT('duel', { n: b.n || t.bot }))}</button>`;
          if (wayOpen(s)) {
            rq += `<p class="hint" id="wayHint">${esc(T('way.offer', { n: b.n || t.bot, a: WAY.cards, c: WAY.pass }))}</p>`;
            btn += `<button class="btn" data-way="${s.k}">${esc(T('way.go'))}</button>`;
          }
        } else if (t.type == 'count') {
          prog = `<div class="hjpr"><i data-ui="width" style="--ui-width:${Math.round((pr / t.n) * 100)}%"></i></div><small>${pr} / ${t.n}</small>`;
          btn = `<button class="btn pri" data-hjgo="${t.go}">${esc(HL(t, 'goT'))}</button>`;
        } else btn = `<button class="btn pri" data-hjrd="${s.k}">${esc(HL(t, 'btn'))}</button>`;
        h += `<div class="cobub mini"><span class="coav"${hjAv(m.id)}>${m.e}</span><div class="cotx"><b>${esc(m.n)}</b><p data-vl="${s.k}-say">${hjNm(esc(HL(t, 'say')))}</p>${t.hint ? `<p class="hint">${esc(HL(t, 'hint'))}</p>` : ''}${rq}${prog}</div></div><div class="cobtns hjbtns">${btn}</div>`;
      }
    }
    h += '</div>';
  });
  if (hjChDone(c) && !c.side) {
    const i = HCH.indexOf(c),
      n = HCH[i + 1];
    h += n
      ? `<button class="btn pri hjnext" data-hjch="${n.id}">${esc(HJT('nextch', { t: HL(n, 't') }))}</button>`
      : `<p class="hint">${esc(HJT('fin'))}</p>`;
  }
  if (c.id === 'bruecke' && hjChDone(c) && HJ_SEASON()) {
    const winter = HSIDE.find(x => x.id === 'winter');
    if (winter && !hjChDone(winter))
      h += `<button class="btn hjnext" data-hjch="winter">${esc(HL(winter, 't'))}</button>`;
  }
  el.innerHTML = h;
  hjImgs(el);
  hjBind(el);
  vlBind(el);
  $('hjback').onclick = () => {
    HJ.open = null;
    JR.at[jrKey()] ||= { td: (c.side ? 'ev-' : 'ch-') + c.id, y: 0 };
    hjRender();
  };
  el.querySelectorAll('[data-hjread]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.hjread;
        HJ.read = HJ.read == k ? null : k;
        hjRender();
      }),
  );
  el.querySelectorAll('[data-hjduel]').forEach(b => (b.onclick = () => hjDuel(hjStep(b.dataset.hjduel))));
  el.querySelectorAll('[data-way]').forEach(b => (b.onclick = () => wayStart(b.dataset.way)));
  el.querySelectorAll('[data-hjagain]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        hjDuel(hjStep(b.dataset.hjagain), true);
      }),
  );
  el.querySelectorAll('[data-hjrd]').forEach(
    b =>
      (b.onclick = () => {
        const s = hjStep(b.dataset.hjrd);
        hjDone(s, 10);
        if (s.task.go == 'friends') {
          goTab('spielen');
          setTimeout(() => {
            try {
              oTab('spiel', 'friends');
            } catch (e) {
              stErr(e);
            }
          }, 200);
        } else hjRender();
      }),
  );
  el.querySelectorAll('[data-hjgo]').forEach(
    b =>
      (b.onclick = () => {
        const a = c.side ? hjSideActive(c) : hjActive();
        hjUseMentor(a);
        HJ.train = a && a.k;
        hjGo(b.dataset.hjgo);
      }),
  );
}
/* Story-Training: kurze Aufgaben passend zum nächsten Gegner, Hinweis des Mentors, danach zurück in die Geschichte */
const HJ_TH = {
  defensiveMove: ['Erst fragen: Was droht er? Dann verteidigen.', 'First ask: what is he threatening? Then defend.'],
  hangingPiece: ['Was steht ungedeckt – bei ihm und bei dir?', 'What is undefended – his pieces and yours?'],
  fork: ['Welcher Zug greift zwei Dinge auf einmal an?', 'Which move attacks two things at once?'],
  pin: [
    'Steht etwas Wertvolles hinter einer Figur auf derselben Linie?',
    'Is something valuable behind a piece on the same line?',
  ],
  mateIn1: ['Schachs zuerst – so findet man das Matt.', 'Checks first – that is how you find the mate.'],
};
const HJ_MN = { gustav: 'Gustav', erna: 'Erna', theo: 'Theo', fridolin: 'Fridolin', irina: 'Irina' };
function hjMis(m) {
  try {
    const k = HJ.train;
    if (!k || HJ.s.done[k]) return null;
    const s = hjStep(k);
    return s && s.task.type == 'count' && s.task.m == m ? s : null;
  } catch (e) {
    return null;
  }
}
function hjMisTheme() {
  const s = hjMis('tac');
  if (!s || !s.task.th) return null;
  const th = s.task.th,
    hits = hjHits(s);
  return th.find(t => !hits.some(h => h.theme === t)) || th[0];
}
function hjMisHint(th) {
  const h = HJ_TH[th];
  return h ? hjI(h) : '';
}
function hjMisChip(m) {
  const s = hjMis(m);
  return s ? `${HJ_MN[s.m] || '📖'} ${hjProg(s) || 0}/${s.task.n}` : '';
}
function hjBackShow(s) {
  try {
    zenOff();
  } catch (e) {}
  if (view == 'held') return;
  let b = $('hjcont');
  if (!b) {
    b = document.createElement('button');
    b.id = 'hjcont';
    b.type = 'button';
    b.className = 'hjcont';
    document.body.appendChild(b);
  }
  b.textContent = HJ_DE() ? '📖 Weiter in der Reise ›' : '📖 Continue the journey ›';
  b.classList.remove('hide');
  b.onclick = () => {
    b.classList.add('hide');
    HJ.train = null;
    HJ.open = s.ch;
    goTab('held');
    setTimeout(() => {
      try {
        hjRender();
      } catch (e) {
        stErr(e);
      }
    }, 50);
  };
}
function hjBackHide() {
  const b = $('hjcont');
  if (b) b.classList.add('hide');
}
function hjGo(g) {
  const st = HJ.train && hjStep(HJ.train),
    tk = (st && st.task) || {};
  if (g == 'open' && tk.rep === 0 && tk.mode === 'learn') {
    olStart({ rep: 0, count: 3, stage: 'see' }, true);
    return;
  }
  if (g == 'open' && tk.rep != null) {
    const r = REP[tk.rep],
      count = tk.count || ST_LEARNING.ownCount(r.line, r.side);
    const prior = ST_LEARNING.state(lmGet()[r.line.name], r.line, r.side, count);
    olStart({ rep: tk.rep, count, mentor: st.m, stage: tk.count && !prior.seen ? 'see' : 'recall' }, true);
    return;
  }
  if (g == 'endspiel' && tk.eg) {
    const i = ENDG.findIndex(e => e.id == tk.eg);
    if (i >= 0) {
      EG.i = i;
      ls.set('ot-egi', String(i));
    }
  }
  if (g == 'open') {
    ls.set('ot-lsub', 'open');
    goTab('lernen');
    return;
  }
  if (g === 'taktik') {
    TC.own = null;
    TC.inject = null;
    TC.state = 'idle';
  }
  if (g == 'mist') {
    tvGo('mist:hang');
    return;
  }
  tvGo(g == 'taktik' ? 'tac' : g == 'endspiel' ? 'end' : g);
}
async function hjBoard() {
  if (!window.__SERVER || typeof api != 'function') return;
  try {
    HJ.board = await api('/api/hero/board');
  } catch (e) {
    HJ.board = null;
  }
  const b = $('hjboard');
  if (b && !b.hidden) {
    b.innerHTML = hjBoardHTML();
    hjBind(b);
  }
}
function hjBoardHTML() {
  const L = (HJ.board && HJ.board.list) || null;
  if (!window.__SERVER) return `<p class="hint">${esc(HJT('rlonly'))}</p>`;
  if (!L) return `<p class="hint">${esc(HJT('load'))}</p>`;
  if (L.length < 2) return `<p class="hint">${esc(HJT('alone'))}</p>`;
  return (
    '<ol class="hjrank">' +
    L.map((r, i) => {
      const cs = r.cur && hjStep(r.cur),
        cc = cs && HCH.find(c => c.id == cs.ch),
        st = r.streak || 0,
        c = r.cnt || {};
      const where = cs && cc ? `${HL(cc, 't')} – ${HL(cs, 't')}` : r.ch >= HCH.length ? HJT('finished') : '–';
      return (
        `<li class="${r.me ? 'me' : ''}${HJ.det === i ? ' open' : ''}" data-hjrow="${i}"><div class="hjrl"><span class="hjrk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span>${cpNcAv(r, i)}<span class="hjrn"><b>${esc(r.name)}</b><small>${esc(r.title || HJT('appr2'))} ${r.ngp ? ' · ✦' + (r.ngp + 1) : ''}${st ? ' · 🔥' + st : ''}</small></span><span class="hjrx">${r.elo || '–'} ${HJT('elo')}${r.stars ? `<small>★ ${r.stars}</small>` : ''}</span></div>` +
        (HJ.det === i
          ? `<div class="hjdet"><p><b>${esc(HJT('now'))}:</b> ${esc(where)}</p><p>${esc(HJT('stats', { t: c.tac || 0, o: c.own || 0, e: c.end || 0, l: c.line || 0 }))}</p><p><b>${esc(HJT('last'))}:</b> ${esc(hjAgo(r.last))}${r.dayn != null ? ` · ${esc(HJT('goalx', { n: Math.min(r.dayn, HJ_GOAL), g: HJ_GOAL }))}` : ''}</p></div>`
          : '') +
        '</li>'
      );
    }).join('') +
    '</ol>'
  );
}
