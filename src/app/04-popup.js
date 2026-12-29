/* ---------- Popup ---------- */
const NMV = { k: null, on: false };
/* Warum man den Zug i spielt. Vier Eröffnungen haben ein eigenes Lernkapitel, die anderen nennen zu jedem Zug einen Gedanken:
   das Kennwort aus l10n/texts.csv und die Felder darin, etwa „def e5“. Ob es am Brett stimmt, prüft tests/eroeffnungszuege.test.cjs. */
function zugText(l, i) {
  if (l.ch) return l.ch.m[i] || '';
  const [k, a, b, c] = (l.zug?.[i] || '').split(' ');
  return k ? T('zug.' + k, { a, b, c }) : '';
}
/* Erste Handlung vor Erklärung und Namensgeschichte: nach tatsächlichem Modus und eigener Farbe. */
function olLead() {
  const t =
    mode == 'learn'
      ? stT(['Schau dir den ersten Zug an: Tippe auf › (nächster Zug).', 'Look at the first move: tap › (next move).'])
      : mode == 'drill'
        ? side == 'w'
          ? stT(['Du spielst Weiß. Zieh den ersten Zug.', 'You play White. Make the first move.'])
          : stT([
              'Du spielst Schwarz. Weiß zieht zuerst, dann bist du dran.',
              'You play Black. White moves first, then it is your turn.',
            ])
        : stT(['Spiel los.', 'Go ahead.']);
  return `<p class="olead"><b>${esc(lehrSie(t))}</b></p>`;
}
function pop() {
  const c = line.ch,
    i = bookPly() - 1;
  let num = '',
    lb = '',
    sd = '',
    tx = '';
  krPaint();
  if (mode == 'game') return;
  if (EXTM.includes(mode)) {
    extCard();
    return;
  }
  if (view == 'spiel') {
    const c = curChar(),
      h = game ? game.history() : [],
      ul = game ? game.history({ verbose: true }).map(m => m.from + m.to) : [];
    if (!chosen()) {
      $('otitle').textContent = 'Spielen';
      $('oprogtx').textContent = '';
      $('otrack').innerHTML = '';
      $('onum').textContent = '';
      $('olabel').textContent = 'Gegner wählen';
      $('oside').textContent = '';
      $('otext').innerHTML = 'Tipp auf „Gegner wählen“ – dann geht es los.';
      return;
    }
    $('otitle').textContent = `${c.e} Gegen ${c.n} (≈ ${c.elo})`;
    $('oprogtx').textContent = '';
    $('otrack').innerHTML = '';
    const over = game && (game.game_over() || PG.over),
      myT = game && !over && game.turn() == side && !thinking;
    const stl = over
      ? `<span class="obst">${esc(PG.over ? (PG.over.why == 'resign' ? 'Partie aufgegeben' : PG.over.why == 'time' ? (PG.over.res == '1/2-1/2' ? 'Zeit abgelaufen – remis' : PG.over.res == (side == 'w' ? '1-0' : '0-1') ? 'Zeit – gewonnen' : 'Zeit abgelaufen – verloren') : 'Remis vereinbart') : game.in_checkmate() ? (game.turn() == side ? 'Matt – verloren' : 'Matt – gewonnen') : 'Remis')}</span>`
      : thinking
        ? `<span class="obst">${esc(c.n)} überlegt …</span>`
        : myT
          ? '<span class="obst me">Du bist am Zug</span>'
          : game && !over && game.turn() != side
            ? `<span class="obst">${esc(c.n)} ist am Zug</span>`
            : '';
    let num = '',
      lb,
      sd = '',
      tx;
    const ob = t =>
      !t && !stl
        ? ''
        : `<div class="obub" data-voice="${esc(c.id)}"><span class="obav"${hjAv(c.id)}>${c.e}</span><div class="obtx">${t ? `<button type="button" class="sayx" data-sayx="gegner" aria-label="Schließen">${icon('x')}</button>` : ''}<b>${esc(c.n)}</b>${t ? `<p>${t}</p>` : ''}${stl}</div></div>`;
    lb = `Du spielst ${side == 'w' ? 'Weiß' : 'Schwarz'}`;
    $('oprogtx').textContent = h.length ? 'Zug ' + Math.ceil(h.length / 2) : '';
    const ckh = ckHtml();
    if (!h.length) {
      tx = ob(SP.say ? esc(SP.say) : '');
    } else {
      const op = detectOpening(START_FEN, ul, {});
      tx =
        (op
          ? `<small>Eröffnung: ${op.line.name}${op.dev !== null || (op.len < op.line.uci.length && op.len < ul.length) ? ' (verlassen)' : ''}</small>`
          : '') + ob(SP.say ? esc(SP.say) : '');
    }
    $('onum').textContent = num;
    $('olabel').textContent = lb;
    if (ckh) $('oside').innerHTML = ckh;
    else $('oside').textContent = sd;
    $('otext').innerHTML = tx;
    return;
  }
  let background = '';
  if (mode == 'play' && !book) {
    lb = 'Freies Spiel';
    tx =
      'Du hast die Hauptvariante verlassen. Jetzt gelten die Grundprinzipien: Zentrum, Figuren entwickeln, rochieren, keine Figur doppelt ziehen.';
  } else if (i < 0) {
    const d = DATA.find(d => d.lines.includes(line));
    lb = d ? `${d.label} ${d.name} → 1…${de(line.first)}` : line.name;
    tx = olLead();
    background =
      `${line.strat || ''}` +
      (line.w ? `<span class="oside"><b>♔ Weiß achtet auf:</b> ${line.w}</span>` : '') +
      (line.b ? `<span class="oside"><b>♚ Schwarz achtet auf:</b> ${line.b}</span>` : '');
  } else {
    num = `${Math.floor(i / 2) + 1}${i % 2 ? '…' : '.'}`;
    lb = de(line.san[i]);
    sd = i % 2 ? 'Schwarz' : 'Weiß';
    tx = lehrSie(zugText(line, i));
  }
  {
    const k = line.name + '|' + ply + '|' + mode;
    if (NMV.k !== k) {
      NMV.k = k;
      NMV.on = false;
    }
  }
  const lesson = olActive(),
    testing = lesson && lesson.stage === 'recall' && !lesson.done;
  if (testing) {
    lb = olStage(lesson);
    num = sd = '';
    tx = olLead();
  }
  if (mode === 'drill' && drillWort) tx = esc(drillWort);
  if (!testing && line.nm && NMV.on) tx = line.nm.join('<br><br>');
  const nmb =
    !testing && line.nm && i < 0
      ? `<div class="cobtns"><button class="btn" data-nm="1">${NMV.on ? '← Zurück zur Erklärung' : 'Woher kommt der Name?'}</button></div>`
      : '';
  const more = background && !testing && !NMV.on;
  const extra = more
    ? `<details class="openingMore"><summary>${esc(T('path.background'))}</summary>${background}${nmb}</details>`
    : testing && !drillWort
      ? `<small>${esc(olDetail(lesson))}</small>`
      : nmb;
  if (coOnL() && tx) tx = coBubHTML(tx, '', extra);
  else if (tx) tx += extra;
  $('onum').textContent = num;
  $('olabel').textContent = lb;
  $('oside').textContent = sd;
  $('otext').innerHTML = tx;
  if (!testing && mode === 'learn' && ply > 0) {
    const pos = lineFullFen(line, ply - 1),
      u = line.uci[ply - 1];
    lpTheory($('otext'), pos, u);
    lpReport($('otext'), pos, u);
  }
  {
    const b = $('otext').querySelector('[data-nm]');
    if (b)
      b.onclick = e => {
        e.stopPropagation();
        NMV.on = !NMV.on;
        pop();
      };
  }
  // Kopf + Fortschritt + Zeitleiste
  const n = olLimit(),
    cur = mode == 'play' && game ? Math.min(game.history().length, n) : ply;
  $('otitle').textContent = trRaw(line.name);
  if (lesson) {
    const progress = mode === 'learn' ? Math.floor((ply + (side === 'w' ? 1 : 0)) / 2) : lesson.solved.size,
      ziel = progress > lesson.count ? lesson.frei?.bis || lesson.count : lesson.count;
    $('oprog').style.width = (100 * progress) / ziel + '%';
    $('oprogtx').textContent = progress + '/' + ziel;
    if (mode === 'drill') return;
  } else {
    $('oprog').style.width = (n ? (cur / n) * 100 : 0) + '%';
    $('oprogtx').textContent = cur + '/' + n;
  }

  $('otrack').innerHTML =
    `<i class="zline"></i><span class="zcur" data-ui="left" style="--ui-left:${n ? (cur / n) * 100 : 0}%"></span>`;
}
const PG = { over: null, drawAt: -99 };
function playResign() {
  if (!game || PG.over || thinking || game.game_over()) return;
  const current = game,
    position = game.fen();
  askBox(T('mt.resign.q'), {
    yes: T('mt.resign'),
    danger: true,
    done: () => {
      if (
        game !== current ||
        view !== 'spiel' ||
        mode !== 'play' ||
        thinking ||
        PG.over ||
        game.game_over() ||
        game.fen() !== position
      )
        return;
      reqId++;
      thinking = false;
      const c = curChar();
      PG.over = { res: side == 'w' ? '0-1' : '1-0', why: 'resign' };
      SP.say = fillSay(pickOne(sayList(c, 'win')), c, null);
      msg(`Aufgegeben – ${c.n} gewinnt.`, 'bad');
      draw();
      try {
        fxScene('jubel');
      } catch (e) {
        stErr(e);
      }
      try {
        finishTrainerGame();
      } catch (e) {
        stErr(e);
      }
    },
  });
}
async function playDraw() {
  if (!game || PG.over || thinking) return;
  const h = game.history().length,
    c = curChar();
  if (h - PG.drawAt < 10) {
    SP.say = 'Schon wieder? Wir spielen weiter.';
    draw();
    return;
  }
  PG.drawAt = h;
  SP.say = 'Remis? Moment, ich schau mal …';
  draw();
  const f = game.fen();
  let e = null;
  try {
    e = await evalPos(f, 400);
  } catch (x) {}
  if (!game || game.fen() != f || PG.over) return;
  const cp = e ? (e.mate != null && e.mate !== 0 ? (e.mate > 0 ? 10000 : -10000) : e.cp) : 0,
    bot = side == 'w' ? 'b' : 'w',
    adv = bot == 'w' ? cp : -cp,
    ok = h >= 20 && adv <= 40;
  if (ok) {
    PG.over = { res: '1/2-1/2', why: 'agreed' };
    SP.say = fillSay(pickOne(sayList(c, 'draw')), c, null) || 'Einverstanden – Remis.';
    msg('Remis vereinbart.');
    try {
      finishTrainerGame();
    } catch (x) {}
  } else
    SP.say =
      h < 20
        ? 'Remis? Wir haben doch gerade erst angefangen!'
        : adv > 200
          ? 'Remis? Nicht mit mir – ich stehe besser!'
          : 'Remis? Nein, ich spiele weiter.';
  draw();
}
