/* ---- Brett-Eingabe in der Partie-Ansicht ---- */

function zAsk(q) {
  GV.sub = 'review';
  if (Z.open && Z.mode == 'puzzle') {
    GV.i = P.k;
    if (P.state == 'try' && q)
      q =
        '(Puzzle-Modus: Ich suche gerade selbst den besten Zug. Verrate die Lösung nicht, gib mir nur einen Denkanstoß.) ' +
        q;
  } else GV.i = Z.open ? (Z.st == 'view' ? Z.i : Z.k) : GV.i;
  ask(q);
}
function gTab(tb) {
  $('gt-list').classList.remove('hide');
  $('zmenu').classList.add('hide');
  if (tb == 'list') {
    $('impw').__close?.();
    return;
  }
  if (tb == 'imp') tb = 'pgn'; // alte Sprungziele: PGN-Import
  $('gt-imp').classList.toggle('hide', tb != 'pgn');
  $('gt-acc').classList.toggle('hide', tb != 'acc');
  $('gt-exp').classList.toggle('hide', tb != 'exp');
  $('gt-sync').classList.toggle('hide', tb != 'sync');
  $('imptitle').textContent =
    tb == 'sync'
      ? T('menu.sync')
      : tb == 'pgn'
        ? stT(['PGN einfügen oder Datei öffnen', 'Paste PGN or open a file'])
        : tb == 'acc'
          ? stT(['Spielkonten', 'Game accounts'])
          : 'Partien exportieren';
  if (tb == 'sync') syncOpen();
  pgBind($('impw'), document.activeElement, null, $('impx'));
  if (tb == 'pgn') {
    $('gerr').textContent = '';
    setTimeout(() => $('gpgn').focus(), 0);
  }
  if (tb == 'acc') {
    $('glsetmsg').textContent = '';
    liOpen();
    setTimeout(() => ($('liOff') || $('liOn') || $('gcc')).focus(), 0);
  }
}
/* Mehrere Partien in einem PGN trennen (z. B. White-Pawn-Export) */
function splitPgn(txt) {
  const out = [];
  let cur = [],
    moves = false,
    tags = new Set();
  const flush = () => {
    const s = cur.join('\n').trim();
    if (s) out.push(s);
    cur = [];
    moves = false;
    tags = new Set();
  };
  for (const ln of String(txt).replace(/\r\n?/g, '\n').split('\n')) {
    const m = ln.match(/^\s*\[(\w+)\s+".*"\]\s*$/);
    if (m && (moves || tags.has(m[1]))) flush();
    if (m) tags.add(m[1]);
    else if (ln.trim()) moves = true;
    cur.push(ln);
  }
  flush();
  return out;
}
function curPgn() {
  const H = GV.headers,
    g = new Chess();
  if (H.FEN) g.load(H.FEN);
  GV.san.forEach(s => g.move(s));
  ['Event', 'Date', 'White', 'Black', 'Result', 'WhiteElo', 'BlackElo', 'Opening'].forEach(k => {
    if (H[k]) g.header(k, H[k]);
  });
  return lpWriteNotes(g.pgn(), GV.trainerNotes) + '\n';
}
function openParsed(txt, src) {
  const err = loadGame(txt);
  if (err) {
    $('gerr').textContent = err;
    log('Import', 'abgelehnt: ' + err);
    return false;
  }
  $('gerr').textContent = '';
  msg('');
  gRender();
  gTab('list');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (window.__SERVER && src) srvAddCurrent(src, txt);
  return true;
}
async function importText(txt) {
  $('gerr').textContent = '';
  $('gimpmsg').textContent = '';
  $('gpick').classList.add('hide');
  const games = splitPgn(txt);
  if (!games.length) {
    $('gerr').textContent = 'Bitte zuerst ein PGN einfügen oder eine Datei wählen.';
    return;
  }
  if (games.length == 1) {
    openParsed(games[0], 'pgn');
    return;
  }
  if (games.length > 1000) {
    $('gerr').textContent = 'Zu viele Partien in einer Datei (max. 1000).';
    return;
  }
  if (window.__SERVER) {
    $('gimpmsg').textContent = `Importiere ${games.length} Partien …`;
    try {
      const j = await api('/api/games/bulk', { method: 'POST', body: JSON.stringify({ pgn: txt }) });
      const m =
        `${j.new} neu importiert` +
        (j.dup ? ` · ${j.dup} schon vorhanden` : '') +
        (j.skipped ? ` · ${j.skipped} übersprungen (leer, zu kurz oder unvollständig)` : '');
      $('gimpmsg').textContent = m;
      log('Import', m);
      if (j.new || j.dup) srvShowSource('pgn');
      await loadList(true);
      if (j.new || j.dup) gTab('list');
      $('glmsg').textContent = m;
    } catch (e) {
      $('gerr').textContent = 'Import fehlgeschlagen: ' + e.message;
    }
    return;
  }
  // ohne Server: Auswahl, welche Partie geöffnet wird
  const seen = new Set(),
    rows = [];
  games.forEach(gtx => {
    const p = previewGame(gtx);
    if (!p) return;
    if (seen.has(p.key)) return;
    seen.add(p.key);
    rows.push(p);
  });
  const ok = rows.filter(r => r.ok).length;
  $('gimpmsg').textContent = `${games.length} Partien in der Datei · ${ok} vollständig. Wähle eine aus:`;
  $('gpick').innerHTML = rows
    .map(
      (p, i) =>
        `<div class="gpk-row ${p.ok ? '' : 'bad'}" data-i="${i}"><div class="gpk-t"><b>${esc(p.white)} – ${esc(p.black)}</b><span>${esc(p.date)} · ${esc(p.result)} · ${p.ok ? p.n + ' Halbzüge' : esc(p.why)}</span></div></div>`,
    )
    .join('');
  $('gpick').classList.remove('hide');
  $('gpick')
    .querySelectorAll('.gpk-row')
    .forEach(
      el =>
        (el.onclick = () => {
          const p = rows[+el.dataset.i];
          if (p.ok) openParsed(p.txt, null);
        }),
    );
}
function previewGame(gtx) {
  const H = {};
  (gtx.match(/\[(\w+)\s+"([^"]*)"\]/g) || []).forEach(h => {
    const m = h.match(/\[(\w+)\s+"([^"]*)"\]/);
    H[m[1]] = m[2];
  });
  let body = cleanPgn(gtx.replace(/\[[^\]]*\]/g, ' ')).replace(/\d+\.(\.\.)?/g, ' ');
  const toks = body.split(/\s+/).filter(x => x && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x));
  const g = new Chess();
  if (H.FEN && !g.load(H.FEN))
    return {
      ok: false,
      why: 'ungültige Startstellung',
      white: H.White || '?',
      black: H.Black || '?',
      date: H.Date || '',
      result: H.Result || '',
      key: gtx,
    };
  let n = 0;
  for (const tk of toks) {
    if (!g.move(tk, { sloppy: true }))
      return {
        ok: false,
        why: n ? 'unvollständig' : 'beginnt mitten in der Partie',
        white: H.White || '?',
        black: H.Black || '?',
        date: H.Date || '',
        result: H.Result || '',
        key: gtx,
      };
    n++;
  }
  return {
    ok: n >= 4,
    why: n ? 'zu kurz' : 'keine Züge',
    n,
    txt: gtx,
    white: H.White || 'Weiß',
    black: H.Black || 'Schwarz',
    date: (H.Date || '').replace(/\?/g, ''),
    result: H.Result || '',
    key: (H.White || '') + (H.Black || '') + g.history().join(' '),
  };
}
function gInit() {
  $('gimport').onclick = () => importText($('gpgn').value);
  $('gfile').onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 5e6) {
      $('gerr').textContent = 'Die Datei ist zu groß (max. 5 MB).';
      return;
    }
    const rd = new FileReader();
    rd.onload = () => {
      $('gpgn').value = String(rd.result);
      importText(String(rd.result));
    };
    rd.readAsText(f);
    e.target.value = '';
  };
  $('gtabs')
    .querySelectorAll('button')
    .forEach(b => (b.onclick = () => gTab(b.dataset.t)));
  $('gexpcur').onclick = async () => {
    if (!GV.loaded) {
      $('gexpmsg').textContent = 'Es ist keine Partie geöffnet.';
      return;
    }
    const p = curPgn();
    $('gexptx').value = p;
    try {
      await navigator.clipboard.writeText(p);
      $('gexpmsg').textContent = 'Kopiert ✓';
    } catch (err) {
      $('gexptx').classList.remove('hide');
      $('gexptx').focus();
      $('gexptx').select();
      $('gexpmsg').textContent = 'Markiert – jetzt kopieren.';
    }
  };
  $('gcolor')
    .querySelectorAll('button')
    .forEach(
      b =>
        (b.onclick = () => {
          if (GV.busy) return;
          GV.my = b.dataset.c;
          GV.myKnown = true;
          ls.set('ot-my', GV.my);
          const H = GV.headers,
            nm = GV.my == 'w' ? H.White : H.Black;
          if (nm) ls.set('ot-myname', nm);
          GV.cm = {};
          ls.set('ot-cm2-' + GV.id, '{}');
          if (GV.an.length) classify();
          if (window.__SERVER) srvSave({ my_color: GV.my, summary: GV.cls.length ? srvSummary() : undefined });
          gRender();
        }),
    );
  $('gstart').onclick = () => {
    if (GV.busy) return;
    GV.intent = 'analysis';
    analyse();
  };
  $('gstop').onclick = () => {
    anStop = true;
  };
  $('greanalyse').onclick = () => {
    GV.cm = {};
    ls.set('ot-cm2-' + GV.id, '{}');
    analyse(true);
  };
  $('zx').onclick = closeZen;
  $('zgo').onclick = () => {
    if (Z.mode == 'puzzle') {
      if (Z.weg && zWegGeh(1)) return;
      if (P.state == 'done') {
        zSchluss();
        return;
      }
      pNext();
      return;
    }
    zAdvance();
  };
  $('zfirst').onclick = () => {
    if (Z.weg) {
      Z.weg = null;
      return renderZen();
    }
    if (ZV) {
      zVarExit();
      return;
    }
    if (Z.mode == 'puzzle') {
      if (!P.busy) startP(0);
      return;
    }
    goPos(0);
  };
  $('zlast').onclick = () => {
    if (Z.weg) return zWegGeh(Z.weg.steps.length - 1 - Z.weg.i);
    if (ZV) {
      zVarExit();
      return;
    }
    if (Z.mode == 'puzzle') {
      if (!P.busy && P.list) startP(P.list.length - 1);
      return;
    }
    goPos(GV.san.length);
  };
  $('zprev').onclick = () => {
    if (Z.weg) return zWegGeh(-1) || renderZen();
    if (ZV) {
      ZV.g.undo();
      ZV.ev = null;
      ZV.sel = null;
      if (!ZV.g.history().length) {
        zVarExit();
        return;
      }
      zVarEval();
      renderZen();
      return;
    }
    if (Z.mode == 'puzzle') {
      if (P.n > 0 && !P.busy) startP(P.n - 1);
      return;
    }
    goPos(Z.i - 1);
  };
  $('znext').onclick = () => {
    if (Z.weg) return zWegGeh(1);
    if (ZV) return zEigenVor();
    if (Z.mode == 'puzzle') {
      if (P.n < P.list.length - 1 && !P.busy) startP(P.n + 1);
      return;
    }
    if (rfUeberspringen()) return;
    goPos(Z.i + 1);
  };
  $('zshow').onclick = () => {
    if (Z.mode == 'puzzle') {
      if (P.state == 'done') openPuzzle(false);
      else pHint();
      return;
    }
    // Abschluss: noch einmal vom ersten Moment an
    if (['ende', 'schon'].includes(Z.summary)) return goMove(momente()[0] ?? keyMoves()[0]);
    zBetter();
  };
  $('zbetter').onclick = () => {
    if (Z.mode == 'puzzle') {
      if (P.state == 'done') openPuzzle(true, null, true);
      else {
        GV.i = P.k;
        sheet($('zsheet').classList.contains('hide') ? 'zsheet' : null);
        renderPuzzle();
      }
      return;
    }
    if (['ende', 'schon'].includes(Z.summary)) return goTab('spielen');
    GV.i = Z.st == 'view' ? Z.i : Z.k;
    sheet($('zsheet').classList.contains('hide') ? 'zsheet' : null);
    renderZen();
  };
  $('zsolvet').onclick = () => {
    $('zmenu').classList.add('hide');
    if (GV.busy) return;
    if (!GV.cls.length) {
      GV.intent = 'puzzle';
      analyse();
    } else if (Z.mode !== 'puzzle') openPuzzle(false, zOverview() ? zReviewTarget() : Z.k);
  };
  function tapZone(el, prev, next) {
    el.addEventListener('click', e => {
      if (e.target.closest('button,a,summary,input,select,textarea,label,details,.confirm')) return;
      if ((getSelection && String(getSelection()).length) || stBlase(e)) return;
      const r = el.getBoundingClientRect(),
        b = $(e.clientX - r.left < r.width / 2 ? prev : next);
      if (b && !b.disabled && !b.closest('.hide')) b.click();
    });
  }
  tapZone($('ocard'), 'bp', 'bn');
  tapZone(document.querySelector('#zen .zcard'), 'zprev', 'znext');
  $('zchatb').onclick = () => {
    GV.i = Z.mode == 'puzzle' ? P.k : Z.st == 'view' ? Z.i : Z.k;
    sheet($('zsheet').classList.contains('hide') ? 'zsheet' : null);
    if (Z.mode == 'puzzle') renderPuzzle();
  };
  if (!window.__NC) {
    $('zjourney').onclick = () => {
      $('zmenu').classList.add('hide');
      hjSettings();
    };
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'zmore';
    b.className = 'zbtn hide';
    b.setAttribute('aria-label', trRaw('Einstellungen'));
    b.innerHTML =
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.1M12 12h.1M19 12h.1" stroke-width="4" stroke-linecap="round"/></svg>';
    b.onclick = () => $('zmenub').click();
    document.querySelector('.otop').appendChild(b);
  }
  if ($('zmenub'))
    $('zmenub').onclick = e => {
      e.stopPropagation();
      const gm = !$('gmain').classList.contains('hide');
      ['zsolvet', 'zflip', 'zlog'].forEach(id => $(id).classList.toggle('hide', !gm));
      $('zmenu').classList.toggle('hide');
    };
  document.addEventListener('click', e => {
    if (!e.target.closest('#zmenu') && !e.target.closest('#zmenub,#zmore')) $('zmenu').classList.add('hide');
  });
  $('zsync').onclick = () => gTab('sync');
  if (typeof api != 'function') $('zsync').classList.add('hide');
  $('zexp').onclick = () => gTab('exp');
  $('zflip').onclick = () => {
    Z.flip = !Z.flip;
    Z.prev = null;
    $('zmenu').classList.add('hide');
    renderZen();
  };
  $('zlog').onclick = logOpen;
  document.querySelectorAll('.zclose').forEach(b => (b.onclick = () => sheet(null)));
  $('glogcopy').onclick = async () => {
    const txt = LOG.map(e => `${e.t}\t${e.kind}\t${e.text}`).join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      $('glogcopy').textContent = 'Kopiert ✓';
    } catch (e) {
      $('glogcopy').textContent = 'Kopieren nicht möglich';
    }
    setTimeout(() => ($('glogcopy').textContent = 'Protokoll kopieren'), 2000);
  };
  $('gsend').onclick = () => {
    if (chatAbort) {
      chatAbort.abort();
      return;
    }
    const q = $('gq').value;
    $('gq').value = '';
    zAsk(q);
  };
  $('gq').addEventListener('keydown', e => {
    if (e.key == 'Enter' && !e.shiftKey) {
      e.preventDefault();
      $('gsend').click();
    }
  });
  document.querySelectorAll('#gquick button').forEach(b => (b.onclick = () => zAsk(b.textContent)));
  // Eine Seite über der Analyse bekommt die Tasten allein.
  document.addEventListener('keydown', e => {
    if (!Z.open || e.defaultPrevented || e.target.tagName == 'TEXTAREA' || document.body.classList.contains('pgOn'))
      return;
    if (e.key == 'Escape') {
      if (!$('zsheet').classList.contains('hide')) sheet(null);
      else closeZen();
    }
    if (Z.mode == 'puzzle') return;
    if (Z.st == 'view' && e.key == 'ArrowRight' && !rfUeberspringen()) goPos(Z.i + 1);
    if (Z.st == 'view' && e.key == 'ArrowLeft') goPos(Z.i - 1);
  });
  // Die zuletzt geöffnete Partie wartet auf den zweiten Teil des Programms (00-nachladen.js): Er liest ihre Notizen und Uhren.
  mehrDanach(() => {
    const last = ls.get('ot-lastpgn', '');
    if (last && !GV.loaded && !loadGame(last)) GV.showImport = false;
  });
}
