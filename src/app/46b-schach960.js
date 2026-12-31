/* ================= Schach960: ausgeloste Grundstellung (#296) =================
   Eine Kachel unter „Spielen“ führt hierher: gegen den Computer, zu zweit am Brett und gegen Freunde aus der eigenen Nextcloud. Eine der 960 Grundstellungen wird ausgelost, oder man gibt
   ihre Nummer ein (0–959, 518 ist die normale). Die Partie läuft wie eine Vorgabe-Partie (46-vorgabe.js): Sie hat eine eigene
   Startstellung, zählt weder für die Elo noch für die Reise und hat keinen Eröffnungsnamen. Die Rochade steht in vendor/chess.js. */
// Die Figuren der Grundreihe zu einer Nummer, nach der üblichen Zählung
function neunReihe(n) {
  const r = Array(8).fill(''),
    frei = () => [...r.keys()].filter(i => !r[i]);
  r[(n % 4) * 2 + 1] = 'B';
  n = Math.floor(n / 4);
  r[(n % 4) * 2] = 'B';
  n = Math.floor(n / 4);
  r[frei()[n % 6]] = 'Q';
  n = Math.floor(n / 6);
  let a = 0;
  while (n > 3 - a) n -= 4 - a++;
  const f = frei();
  r[f[a]] = r[f[a + n + 1]] = 'N';
  frei().forEach((i, k) => (r[i] = 'RKR'[k]));
  return r.join('');
}
const neunFen = n => {
  const r = neunReihe(n);
  return `${r.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${r} w KQkq - 0 1`;
};
// Die Nummer zu einer Startstellung, null bei jeder anderen
const NEUN = new Map();
function neunNr(fen) {
  if (!NEUN.size) for (let n = 0; n < 960; n++) NEUN.set(neunFen(n), n);
  return NEUN.get(fen) ?? null;
}
// „960:123“ wandert dort mit, wo sonst die Vorgabe steht. So lässt sich die Partie fortsetzen und dieselbe Aufstellung noch einmal spielen.
const neunVon = k => {
  const m = /^960:(\d{1,3})$/.exec(k || '');
  return m && +m[1] < 960 ? +m[1] : null;
};
// Ein Brett in der gemerkten Aufstellung, sonst in der normalen
const neunSpiel = k => {
  const n = neunVon(k);
  return n === null ? new Chess() : new Chess(neunFen(n));
};
const neunText = n => T('neun.nr', { n });
// Eine Nummer oder das Los. Die normale Aufstellung wird nicht ausgelost.
function neunLos(nr) {
  const n = parseInt(nr, 10);
  if (n >= 0 && n < 960) return '960:' + n;
  const z = Math.floor(Math.random() * 959);
  return '960:' + (z < 518 ? z : z + 1);
}
/* ---------- Die Seite hinter der Kachel „Schach960“ ----------
   Schach960 steht nur hier, nicht im Kopf von „Spielen“ und nicht beim Gegner (René, 31.12.2026). */
let neunNimm = () => {}; // Rückgabe der Seite „Gegner“, solange diese Seite offen ist
function neunSeite() {
  const w = {
      wer: 'bot',
      c: spCand(),
      col: prSettings().col,
      tc: 'off',
      nr: '',
      f: null, // der Freund aus der Nextcloud
    },
    seg = (k, name, L) =>
      `<p class="ngl" id="neun-${k}">${esc(name)}</p><div class="seg ngseg${k === 'wer' && L.length > 2 ? ' zlStufen' : ''}" role="group" aria-labelledby="neun-${k}">${L.map(([v, t]) => `<button type="button" data-${k}="${v}">${esc(t)}</button>`).join('')}</div>`,
    p = hjPage(
      'neunset',
      esc(T('neun.t')),
      `<form class="zzForm">${seg('wer', T('kz.opp'), [
        ['bot', T('neun.bot')],
        ['duo', T('zz.t')],
        ...(mtOK() ? [['nc', T('kz.nc')]] : []),
      ])}<button type="button" class="btn neunBot" data-neunc></button><label class="lgName">${esc(T('zz.wer'))}<input id="neunN" maxlength="40" autocomplete="off" value="${esc(ls.get('ot-duo-n', ''))}" placeholder="${esc(T('zz.gast'))}"></label><div id="neunF"><label class="lgName">${esc(T('gg.wer'))}<input type="search" id="neunQ" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false"></label><div class="mtres" id="neunL"></div><p class="hint" id="neunM" role="status"></p></div>
  ${seg(
    'col',
    stT(['Deine Farbe', 'Your colour']),
    ['w', 'b', 'r'].map(k => [k, spColTx(k)]),
  )}
  <div id="neunZeit"><p class="ngl" id="neunTH">${esc(T('ng.time'))}</p><div class="chips lgTc" role="group" aria-labelledby="neunTH">${PR_ZEIT.map(t => `<button type="button" class="chip" data-tc="${t}">${esc(spTcTx(t))}</button>`).join('')}</div></div>
  <label class="lgName">${esc(T('neun.wahl'))}<input id="neunNr" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="${esc(T('neun.los'))}"></label>
  <button class="btn pri">${esc(T('ng.go'))}</button></form>`,
    ),
    bot = p.querySelector('[data-neunc]');
  // Freunde aus der eigenen Nextcloud: zuerst die, gegen die schon gespielt wurde, beim Tippen alle, die passen.
  let lauf = 0,
    tm = null;
  const leute = (L, wort = '') => {
      w.L = L;
      $('neunL').innerHTML = L.map((x, i) =>
        spKarteHTML(
          `data-nf="${i}" aria-pressed="${x.id === w.f?.id}"`,
          hmFace(x.id),
          esc(x.name),
          '',
          x.id === w.f?.id ? ' on' : '',
        ),
      ).join('');
      $('neunM').textContent = wort;
    },
    bekannt = () =>
      leute(
        spPeople()
          .filter(x => x.src === 'nc' && x.id && x.id !== '*')
          .sort((a, b) => b.at - a.at)
          .slice(0, 4),
      ),
    suche = async () => {
      const q = $('neunQ')?.value.trim(),
        n = ++lauf;
      if (q === undefined) return;
      if (q.length < 2) return bekannt();
      let L = [],
        wort = '';
      try {
        L = (await api('/api/players?q=' + encodeURIComponent(q))).filter(x => x.id !== window.__NC?.uid);
        if (!L.length) wort = T(ggFremd(q) ? 'gg.fremd' : 'mt.nobody');
      } catch (e) {
        stErr(e);
        wort = T('rn.fail');
      }
      // Eine ältere Antwort überschreibt die neuere Suche nicht.
      if (n === lauf && $('neunQ')) leute(L, wort);
    };
  $('neunQ').oninput = () => {
    w.f = null;
    malen();
    clearTimeout(tm);
    tm = setTimeout(suche, 300);
  };
  const malen = () => {
    $('neunF').classList.toggle('hide', w.wer !== 'nc');
    // Unter Freunden zieht jeder, wann er mag.
    $('neunZeit').classList.toggle('hide', w.wer === 'nc');
    bot.classList.toggle('hide', w.wer !== 'bot');
    $('neunN').parentElement.classList.toggle('hide', w.wer !== 'duo');
    bot.innerHTML = w.c ? spAv(w.c) + `<span>${esc(w.c.n)}</span>` : esc(T('kz.opp'));
    p.querySelector('.btn.pri').disabled = (w.wer === 'bot' && !w.c) || (w.wer === 'nc' && !w.f);
    for (const k of ['wer', 'col', 'tc'])
      p.querySelectorAll(`[data-${k}]`).forEach(b => {
        b.classList.toggle('on', b.dataset[k] === w[k]);
        b.setAttribute('aria-pressed', b.dataset[k] === w[k]);
      });
  };
  neunNimm = id => {
    w.c = spOpp(id);
    spSeiteZu();
    malen();
    bot.focus({ preventScroll: true });
  };
  $('neunNr').oninput = e => {
    e.target.value = e.target.value.replace(/\D/g, '');
    if (+e.target.value > 959) e.target.value = '959';
    w.nr = e.target.value;
  };
  p.querySelector('form').onclick = e => {
    const b = e.target.closest('button[type=button]');
    if (!b) return;
    if (b === bot) return spSetup('', 'neun');
    if (b.dataset.nf) {
      w.f = w.L[b.dataset.nf];
      leute(w.L);
      $('neunL').querySelector(`[data-nf="${b.dataset.nf}"]`).focus({ preventScroll: true });
      return malen();
    }
    Object.assign(w, { ...b.dataset });
    malen();
    if (b.dataset.wer === 'nc' && !w.L) {
      suche();
      mtList().then(() => !w.f && suche());
    }
  };
  p.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const gold = p.querySelector('.btn.pri');
    if (gold.disabled) return;
    const k = neunLos(w.nr),
      los = f => () => {
        p.__close(true);
        f();
      };
    if (w.wer === 'bot') return spGuard(los(() => spStart(w.c, w.col, w.tc, k)));
    if (w.wer === 'nc') {
      // Kommt die Einladung nicht an, bleibt die Seite mit allem stehen.
      gold.disabled = true;
      await mtCreate(w.f, w.col, neunVon(k));
      if ($('neunset') === p) malen();
      return;
    }
    const n = $('neunN').value.trim(),
      ich = w.col === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : w.col;
    ls.set('ot-duo-n', n);
    zzPlatz(los(() => zzStart(n || T('zz.gast'), ich, w.tc, k)));
  };
  malen();
}
/* ---------- Was der Trainer vor dem ersten Zug sagt ---------- */
// Welche Figur schlecht steht und zu welcher Seite der Weg für den König kürzer ist. So viele Figuren stehen bei der Rochade im Weg:
function neunWeg(r, kurz) {
  const k = r.indexOf('K'),
    t = kurz ? r.lastIndexOf('R') : r.indexOf('R'),
    L = [k, t, kurz ? 6 : 2, kurz ? 5 : 3];
  let n = 0;
  for (let i = Math.min(...L); i <= Math.max(...L); i++) if (i !== k && i !== t) n++;
  return n;
}
function neunRat(n) {
  const r = neunReihe(n),
    eck = r[0] + r[7],
    kurz = neunWeg(r, true),
    lang = neunWeg(r, false);
  return [
    eck.includes('N') ? 'n' : eck.includes('Q') ? 'q' : eck.includes('B') ? 'b' : 'r',
    kurz < lang ? 'kurz' : lang < kurz ? 'lang' : 'beide',
  ];
}
const neunSatz = n => {
  const [f, weg] = neunRat(n);
  return T('neun.auf.' + coach().id) + ' ' + T('neun.f.' + f) + ' ' + T('neun.k.' + weg);
};
/* ---------- Partie gegen den Computer ---------- */
{
  const va = vgApply;
  vgApply = function (k, c) {
    const n = neunVon(k);
    if (n === null) return va(k, c);
    game.load(neunFen(n));
    game.__start = game.fen();
    game.__odds = k;
    game.__elo = 1;
    game.__archive = null;
    prevKey = null;
    // Sein Gruß weicht dem, was man für diese Partie wissen muss.
    SP.say = neunText(n) + ' · ' + T('neun.roch');
  };
  const s0 = spStart;
  spStart = function (c, col, tc, practice) {
    const r = s0.apply(this, arguments),
      n = neunVon(practice);
    if (n !== null && mode === 'play' && game?.__odds === practice && coachOn()) coSay(neunSatz(n), '');
    return r;
  };
}
/* ---------- Partie gegen Freunde ---------- */
// Die Karte am Brett nennt die Spielart und vor der ersten eigenen Rochade, wie sie geht. Der Trainer bleibt still wie in jeder Partie gegen Menschen.
{
  const c0 = mtCard;
  mtCard = function () {
    const r = c0.apply(this, arguments),
      d = MT.d;
    if (!d?.start) return r;
    $('oside').textContent += ' · ' + T('neun.t');
    if (!MT.msg && (d.status === 'open' || (d.status === 'active' && d.uci.length < 2)))
      $('otext').insertAdjacentHTML('beforeend', `<p>${esc(neunText(neunNr(d.start)))} · ${esc(T('neun.roch'))}</p>`);
    return r;
  };
}
