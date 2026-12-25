/* ================= Ordnung in den Listen =================
   Favoriten, Archiv und Löschen für Gegner. FAVS und ARCH (05-modi-spielen.js) halten Kennungen wie „ben“, „b12“ oder „gm:4100018“.
   Archivieren blendet nur aus. Löschen entfernt den nachgebauten Spieler oder die eigene Figur, nie gespielte Partien. */
function markSet(set, key, id, on) {
  if (on) set.add(id);
  else set.delete(id);
  ls.set(key, JSON.stringify([...set]));
}
const mkFav = (id, on) => markSet(FAVS, 'ot-favs', id, on),
  mkArch = (id, on) => markSet(ARCH, 'ot-arch', id, on);
const mkOwn = c => !!c && !!(c.bot || c.custom);
const mkSign = id => (FAVS.has(id) ? icon('star', 'favOn') + '<span class="vh">' + esc(T('mk.fav')) + '</span> ' : '');
function mkStar(id, name) {
  const on = FAVS.has(id);
  return (
    '<button type="button" class="btn mkStar' +
    (on ? ' on' : '') +
    '" data-mkfav="' +
    esc(id) +
    '" aria-pressed="' +
    on +
    '" aria-label="' +
    esc(T('mk.fav') + ': ' + name) +
    '">' +
    icon('star') +
    ' ' +
    esc(T('mk.fav')) +
    '</button>'
  );
}
function mkManage(c) {
  if (!mkOwn(c)) return '';
  const on = ARCH.has(c.id);
  return (
    '<button type="button" class="btn" data-mkarch="' +
    esc(c.id) +
    '">' +
    icon(on ? 'undo' : 'archive') +
    ' ' +
    esc(T(on ? 'mk.back' : 'mk.arch')) +
    '</button>' +
    '<button type="button" class="btn" data-mkdel="' +
    esc(c.id) +
    '">' +
    icon('trash') +
    ' ' +
    esc(T('mk.del')) +
    '</button>'
  );
}
const mkRunning = id => spRaw()?.c === id;
/* Ein ausgeblendeter oder gelöschter Gegner bleibt nirgends vorgewählt. Eine laufende Partie bleibt unberührt. */
function mkLeave(id) {
  if (SP.c === id && !mkRunning(id)) {
    SP.c = '';
    ls.set('ot-char', '');
  }
  if (PR.c?.id === id && view !== 'gegner') {
    PR.c = null;
    ls.set('ot-gegner', '');
  }
  if (SPV.d?.c === id) {
    const c = spPick(SPV.grp);
    SPV.d.c = c ? c.id : null;
  }
}
function mkRefresh() {
  if (SPV.grp === 'fav' && !spLists().fav.length) {
    SPV.grp = SPV.d && !G_REISE.includes(SPV.d.c) ? 'spezial' : 'reise';
  }
  if (view === 'spiel') spRender();
  pfPaint();
  if (prKey) prPaint(prKey);
}
function mkArchive(id) {
  const c = spOpp(id),
    on = !ARCH.has(id);
  if (!mkOwn(c)) return;
  mkArch(id, on);
  if (on) mkLeave(id);
  else if (SPV.d) {
    SPV.grp = 'spezial';
    SPV.d.c = id;
  }
  mkRefresh();
  spSay(T(on ? 'mk.archived' : 'mk.restored', { n: c.n }));
}
/* Nach dem Löschen gibt es kein Zurück, deshalb fragt die App nach. */
function mkDelete(id) {
  const c = spOpp(id);
  if (!mkOwn(c)) return;
  const run = mkRunning(id);
  askBox(T('mk.ask', { n: c.n }), {
    danger: true,
    text: T(run ? 'mk.running' : c.bot ? 'mk.whatbot' : 'mk.whatown'),
    yes: run ? false : T('mk.del'),
    fail: T('mk.fail'),
    run: async () => {
      if (c.bot) {
        await api('/api/bots/' + c.bot, { method: 'DELETE' });
        SP.bots = SP.bots.filter(b => b.id !== c.bot);
      } else {
        delete CUST[id];
        saveCust();
      }
    },
    done: () => {
      mkFav(id, false);
      mkArch(id, false);
      PR_GAMES.delete(id);
      mkLeave(id);
      if (prKey === id) $('cpw').__close();
      mkRefresh();
      $('splisth')?.focus({ preventScroll: true });
      spSay(T('mk.deleted', { n: c.n }));
    },
  });
}
/* Ein Ort für alle Knöpfe: Einrichtung, Profil und Trefferliste. Nach dem Neuzeichnen bleibt der Fokus am selben Knopf. */
document.addEventListener('click', e => {
  const b = e.target.closest?.('[data-mkfav],[data-mkarch],[data-mkdel]');
  if (!b || b.disabled) return;
  const d = b.dataset,
    box = b.closest('#cpw,#spsetup,#bfound');
  if (d.mkdel) return mkDelete(d.mkdel);
  if (d.mkarch) mkArchive(d.mkarch);
  else {
    mkFav(d.mkfav, !FAVS.has(d.mkfav));
    mkRefresh();
  }
  const same = box?.querySelector(
    d.mkfav ? '[data-mkfav="' + CSS.escape(d.mkfav) + '"]' : '[data-mkarch="' + CSS.escape(d.mkarch) + '"]',
  );
  if (same) same.focus({ preventScroll: true });
  else if (box?.id === 'spsetup') $('splisth')?.focus({ preventScroll: true });
});
