/* Kommentare ausschließlich aus der PGN-Hauptvariante lesen. Keine Rollen aus Importen. */
function lpTags(txt) {
  const rows = [],
    tokens =
      String(txt)
        .replace(/^\s*\[\w+\s+"[^\n]*"\]\s*$/gm, '')
        .replace(/;[^\n]*/g, '')
        .match(/\{[^}]*\}|[()]|[^\s{}()]+/g) || [];
  let depth = 0,
    ply = -1;
  for (const t of tokens) {
    if (t === '(') {
      depth++;
      continue;
    }
    if (t === ')') {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth) continue;
    if (t.startsWith('{')) {
      if (ply >= 0) rows.push([ply, t.slice(1, -1)]);
      continue;
    }
    if (/^(?:[KQRBN]?[a-h1-8]?x?[a-h][1-8]|[O0]-[O0])/.test(t.replace(/^\d+\.+/, ''))) ply++;
  }
  return rows;
}
function lpReadClocks(txt) {
  const clocks = {};
  for (const [i, t] of lpTags(txt)) {
    const m = t.match(/\[%clk (\d{1,3}):([0-5]\d):([0-5]\d(?:\.\d+)?)\]/);
    if (m) clocks[i] = 3600 * Number(m[1]) + 60 * Number(m[2]) + Number(m[3]);
  }
  return clocks;
}
function lpReadNotes(txt) {
  const notes = {};
  for (const [i, t] of lpTags(txt))
    if (/^\s*\[%trainer [^\]]{1,160}\]/.test(t)) (notes[i] ||= []).push(t.trim().slice(0, 2048));
  return notes;
}
function lpWriteNotes(pgn, notes) {
  if (!notes || !Object.keys(notes).length) return pgn;
  let i = 0;
  return pgn.replace(
    /^\[.*\]$|\{[^}]*\}|(?:^|\s)(?:[KQRBN]?[a-h1-8]?x?[a-h][1-8](?:=[QRBN])?|O-O(?:-O)?)[+#]?(?=\s|$)/gm,
    m => {
      if (m.startsWith('[') || m.startsWith('{')) return m;
      const lines = notes[i++] || [];
      return m + lines.map(v => ' {' + v.replace(/[{}\r\n]/g, ' ') + '}').join('');
    },
  );
}
function lpShowNotes(el, lines) {
  for (const s of lines || []) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = s;
    el.append(p);
  }
}
// Lesbarer Text der Erklärung: Absätze getrennt, ohne Beschriftung von Knöpfen.
function lpText(el) {
  const parts = [],
    walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode())
    if (!n.parentElement.closest('button') && n.nodeValue.trim()) parts.push(n.nodeValue.trim());
  return parts.join(' ').replace(/\s+([.,;:!?])/g, '$1');
}
function lpReport(el, fen, move, ply = null) {
  if (!window.__NC || !fen || !move || !el || el.querySelector('[data-lp-report]')) return;
  const text = lpText(el).slice(0, 480),
    b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn sm';
  b.dataset.lpReport = '';
  b.innerHTML = icon('flag');
  b.title = T('lp.report');
  b.setAttribute('aria-label', b.title);
  b.onclick = () => lpInbox(fen, move, text, ply);
  el.append(b);
}
// Meldung zu einer Erklärung. Steht unter dem Brett, damit man die Stellung beim Schreiben sieht.
async function lpInbox(fen, move, text, ply) {
  if (bdToggle('lpInbox')) return;
  const game = GV.id;
  const key = fen.split(' ').slice(0, 4).join(' ') + ' ' + move;
  const w = bdPanel('lpInbox', esc(T('lp.report')), '<p role="status">…</p>', quiet => {
    // Beim Blättern wird die Erklärung neu gezeichnet, der alte Knopf ist dann weg.
    if (!quiet && document.activeElement === document.body)
      [...document.querySelectorAll('[data-lp-report]')]
        .find(b => b.getClientRects().length)
        ?.focus({ preventScroll: true });
  });
  const body = w.querySelector('.ced-b');
  const error = () => {
    const p = document.createElement('p');
    p.textContent = T('rn.unavailable');
    body.append(p);
  };
  const post = async (method, data) => {
    try {
      const r = await api('/api/content', { method, body: JSON.stringify(data) });
      if (!r.ok) throw Error();
      body.textContent = T('lp.submit');
    } catch (e) {
      error();
    }
  };
  try {
    const path = '/api/content?key=' + encodeURIComponent(key),
      data = await api(path);
    if (!w.__done || !body.isConnected) return;
    body.innerHTML = '<p>' + esc(text) + '</p><p>' + esc(fen + ' · ' + move) + '</p>';
    const field = (tag, label) => {
      const a = document.createElement(tag);
      a.setAttribute('aria-label', label);
      a.maxLength = 460;
      body.append(a);
      return a;
    };
    const action = (label, fn) => {
      const b = field('button', label);
      b.type = 'button';
      b.className = 'btn';
      b.textContent = label;
      b.onclick = fn;
      return b;
    };
    const group = field('select', T('lp.group'));
    for (const id of data.groups || []) group.add(new Option(id === '@' ? T('lp.admin') : id.slice(2), id));
    const note = field('textarea', T('lp.note'));
    note.placeholder = T('lp.note');
    action(T('lp.send'), () =>
      post('POST', { scope: group.value, fen, move, version: '__APPVERSION__', text: text + '\n' + note.value }),
    ).classList.add('pri');
    if (ply !== null)
      action('PGN · ' + T('lp.note'), () => {
        const value = note.value.trim().replace(/[{}\r\n]/g, ' ');
        if (!value || game !== GV.id || GV.fens[ply] !== fen || GV.uci[ply] !== move) return;
        const notes = (GV.trainerNotes ||= {});
        (notes[ply] ||= []).push('[%trainer PGN, ' + hjToday() + '] ' + value);
        w.__close();
        renderZen();
      });
    const draft = fen + '\n' + move + '\n__APPVERSION__';
    action(T('lp.github'), () =>
      window.open(
        'https://github.com/mahatmaglueck/Schachtrainer/issues/new?body=' + encodeURIComponent(draft),
        '_blank',
        'noopener,noreferrer',
      ),
    );
    const render = items => {
      for (const row of items) {
        const p = document.createElement('p');
        p.textContent = (row.scope_id === '@' ? T('lp.admin') : row.scope_id.slice(2)) + ' · ' + row.content_key;
        body.append(p);
        if (row.annotation) lpShowNotes(body, [T('lp.club') + ' · ' + row.annotation]);
        if (!row.edit) continue;
        lpShowNotes(body, [row.report]);
        const a = field('textarea', T('lp.note'));
        a.value = row.annotation;
        const save = value =>
          post('PUT', { scope: row.scope_id, id: Number(row.id), revision: row.revision, text: value });
        action(T('lp.publish'), () => {
          if (a.value.trim()) save(a.value);
        });
        if (row.annotation) action(T('lp.revoke'), () => save(''));
      }
    };
    render(data.items || []);
    bdShow();
    if (data.manage)
      action(T('lp.group'), async () => {
        try {
          const all = await api('/api/content');
          body.replaceChildren();
          render(all.items || []);
        } catch (e) {
          error();
        }
      });
  } catch (e) {
    error();
  }
}

// Abweichende Theorie bleibt als Beispiel erkennbar. Keine automatische Änderung der Zugfolge.
const LP_THEORY = {
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2 f2f4': 'g1f3',
  'r1bqkbnr/ppp2ppp/2n5/4P3/2Pp4/5NP1/PP2PP1P/RNBQKB1R b KQkq - 0 5 c8e6': 'g8e7',
  'rnbqkbnr/pp1ppppp/8/2pP4/8/8/PPP1PPPP/RNBQKBNR b KQkq - 0 2 e7e5': 'g8f6',
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1 e7e5': 'g8f6',
  'r1b1kbnr/ppppqppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq - 3 4 d1d5': 'c1g5',
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 f2f4': 'e2e4',
  'rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR b KQkq f3 0 1 e7e5': 'd7d5',
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 b2b4': 'e2e4',
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 g2g4': 'e2e4',
};
function lpTheory(el, fen, u) {
  const alternative = LP_THEORY[fen + ' ' + u];
  if (!alternative) return;
  const p = document.createElement('p');
  p.className = 'hint';
  p.textContent = trRaw('Theorie') + ' · ' + studyMove(u) + ' · ' + trRaw('Besser') + ' ' + studyMove(alternative);
  el.append(p);
}
