/* Reisekarte. Fortschritt und Freischaltung kommen aus der Heldenreise.
 * Weltkoordinaten sind unabhängig von der Fenstergröße. Regionen können
 * links und oberhalb der ersten Illustration beginnen. */
const JourneyAtlas = (() => {
  const regions = [{ x: 0, y: 0, w: 1536, h: 1024, image: HJ_IMG + 'atlas.jpg' }];
  const points = {
    dorf: [449, 599],
    bruecke: [623, 477, 'C503 672 468 458 623 477'],
    festung: [840, 604, 'C755 454 696 651 840 604'],
    gewitter: [1047, 495, 'C950 659 888 472 1047 495'],
    hoehle: [1126, 369, 'C1212 583 1050 431 1126 369'],
    weg: [914, 388, 'C1049 304 995 458 914 388'],
    turm: [754, 260, 'C778 386 892 232 754 260'],
    heim: [508, 316, 'C638 201 652 369 508 316'],
    win1: [614, 691, 'C722 579 477 585 614 691'],
    win2: [421, 851, 'C729 818 496 713 421 851'],
  };
  const paths = {
    check: 'M4 12l5 5L20 6',
    flag: 'M5 22V4c6-5 9 4 16-1v11c-7 5-10-4-16 1',
    book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  };
  const tr = k => esc(trRaw(k));
  const icon = (k, size = 20) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
  const face = (id, m, sz) => `<img class="face" alt="" width="${sz}" height="${sz}" src="${esc(hjPic('p-' + id))}">`;
  const routes = { main: { symbol: 'flag' }, frost: { symbol: 'snow' } };
  let root,
    stations = [],
    visited = new Set(),
    here,
    pick,
    zoom = 1,
    expanded = false,
    selectedRoute = 'main';
  const $ = q => root.querySelector(q);
  const available = s => s.open;
  const statusOf = s => HJT(visited.has(s.id) ? 'done' : s.open ? 'open' : 'locked');
  function model() {
    const list = [];
    function add(c, steps, id, from, open) {
      if (!points[id]) return;
      const [x, y, path] = points[id],
        route = c.side ? 'frost' : 'main';
      const step = steps.find(s => !HJ.s.done[s.k]) || steps[steps.length - 1];
      const done = steps.every(s => HJ.s.done[s.k]);
      const time = done ? Math.max(...steps.map(s => Number(HJ.s.done[s.k]) || 0)) : 0;
      list.push({ c, step, id, from, route, x, y, path, open, done, time, label: esc(HL(c.side ? step : c, 't')) });
    }
    HCH.forEach((c, i) => add(c, c.steps, c.id, HCH[i - 1]?.id, hjChOpen(c)));
    const season = hjSideOpen().find(c => c.id === 'winter');
    if (season) {
      const [one, two] = season.steps;
      const bridge = list.find(n => n.id === 'bruecke');
      const seen = !!HJ.s.done[one.k] || !!HJ.s.done[two.k];
      add(season, [one], one.k, 'bruecke', seen || !!bridge?.done);
      add(season, [two], two.k, one.k, !!HJ.s.done[one.k]);
    }
    stations = list;
    visited = new Set(
      list
        .filter(n => n.done)
        .sort((a, b) => a.time - b.time)
        .map(n => n.id),
    );
    const active = list.find(n => !n.done && n.open && n.route === selectedRoute) || list.find(n => n.open && !n.done);
    here = active?.id || [...visited].at(-1) || 'dorf';
    selectedRoute = at(here).route;
    pick = here;
  }
  Object.assign(paths, {
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    snow: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-.3L6 6M18 18l-2-3.7 4-.3M4 14l4 .3L6 18M18 6l-2 3.7 4 .3',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    locate: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v5m0 12v5M1 12h5m12 0h5M12 11v2',
  });
  const at = id => stations.find(s => s.id === id);
  const nextStops = id => stations.filter(s => s.from === id);
  const worldLeft = Math.min(...regions.map(r => r.x)),
    worldTop = Math.min(...regions.map(r => r.y));
  const worldWidth = Math.max(...regions.map(r => r.x + r.w)) - worldLeft;
  const worldHeight = Math.max(...regions.map(r => r.y + r.h)) - worldTop;
  // Reihenfolge wie auf der Tastatur: links, oben, unten, rechts.
  const panVectors = { left: [-1, 0, 'links'], up: [0, -1, 'oben'], down: [0, 1, 'unten'], right: [1, 0, 'rechts'] };
  Object.assign(paths, {
    pan: 'M4 12h16M13 5l7 7-7 7',
    expand: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
    reduce: 'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',
  });
  function visibleWindow() {
    // Eine Wiederholung öffnet die alte Etappe, ohne den eigentlichen Fortschritt zurückzusetzen.
    const recent = [...visited].reverse().filter(id => id !== here);
    const showing = new Set([here, ...recent.slice(0, 2)]);
    const queue = nextStops(here).filter(s => !visited.has(s.id));
    // Die einzige Abzweigung bleibt nach dem Überqueren der Brücke sichtbar.
    const branch = stations.find(s => s.route !== selectedRoute && s.open && !s.done);
    if (branch && at(here).from === branch.from && !queue.includes(branch)) queue.unshift(branch);
    const future = new Set();
    while (queue.length && future.size < 2) {
      const n = queue.shift();
      if (future.has(n.id) || showing.has(n.id)) continue;
      future.add(n.id);
      queue.push(...nextStops(n.id).filter(k => !visited.has(k.id)));
    }
    for (const id of future) showing.add(id);
    return { showing, recent };
  }
  // Verblassen über die zuletzt abgeschlossenen Etappen und die Teilschritte
  // des aktuellen Kapitels. Entfernte Ziele erhalten überhaupt kein Element.
  function distance(age) {
    if (age < 0) return 0;
    const c = at(here).c;
    const partial = at(here).step;
    const n = partial.task.type === 'count' && !HJ.s.done[partial.k] ? hjProg(partial) / partial.task.n : 0;
    const progress = (c.steps.filter(step => HJ.s.done[step.k]).length + n) / c.steps.length;
    return Math.min(1, (age + 0.25 + progress) / 2);
  }
  function edge(s, age) {
    const a = at(s.from),
      d = 'M' + a.x + ' ' + a.y + ' ' + s.path;
    return `<g class="${s.route} ${s.done && !s.c.steps.some(step => HJ.s.skip?.[step.k]) ? 'travelled' : ''} ${available(s) ? 'clear' : ''}" opacity="${1 - 0.94 * distance(age)}"><path class="rim" d="${d}"/><path class="line" d="${d}"/></g>`;
  }
  function marker(s, age) {
    const won = visited.has(s.id),
      open = available(s),
      chosen = pick === s.id,
      active = here === s.id;
    const symbol = active
      ? face('held', '', 41)
      : won
        ? icon('check', 24)
        : !open
          ? icon('lock', 19)
          : icon(routes[s.route].symbol, 21);
    const a = s.label + ' · ' + statusOf(s);
    const ageClass = age === 0 ? 'yesterday' : age === 1 ? 'fading' : '';
    return `<button type="button" class="stop ${s.route} ${chosen ? 'focus' : ''} ${active ? 'hero' : ''} ${ageClass} ${won ? 'won' : open ? 'available' : 'locked'}" data-ui="left top" style="--ui-left:${(100 * (s.x - worldLeft)) / worldWidth}%;--ui-top:${(100 * (s.y - worldTop)) / worldHeight}%;--distance:${distance(age)}" data-a="visit-${s.id}" aria-label="${a}" title="${a}"><span>${symbol}</span><b>${s.label}</b></button>`;
  }
  function markup() {
    const s = at(pick),
      { showing, recent } = visibleWindow();
    const visible = stations.filter(st => showing.has(st.id));
    const backgrounds = regions
      .map(
        r =>
          `<img draggable="false" class="world" alt="" data-ui="left top width height" style="--ui-left:${(100 * (r.x - worldLeft)) / worldWidth}%;--ui-top:${(100 * (r.y - worldTop)) / worldHeight}%;--ui-width:${(r.w / worldWidth) * 100}%;--ui-height:${(r.h / worldHeight) * 100}%" src="${esc(r.image)}">`,
      )
      .join('');
    const arrows = Object.entries(panVectors)
      .map(
        ([dir, [x, y, label]]) =>
          `<button aria-label="${tr('Nach ' + label)}" title="${tr('Nach ' + label)}" class="pan ${dir}" data-a="pan-${dir}">${icon('pan', 22)}</button>`,
      )
      .join('');
    const controls = [
      ['minus', 'Verkleinern'],
      ['plus', 'Vergrößern'],
      ['locate', 'Zum Standort'],
      [expanded ? 'reduce' : 'expand', expanded ? 'Karte verkleinern' : 'Karte ausklappen'],
    ];
    const map = `<div class="atlas ${expanded ? 'wide' : ''}">
 <div class="landscape"><div class="mapScroll" tabindex="0" role="region" aria-label="${tr('Deine Reise')}"><div class="canvas">
 ${backgrounds}${hjLandscape(HJ.s, [worldLeft, worldTop, worldWidth, worldHeight].join(' '))}
 <svg class="paths" viewBox="${worldLeft} ${worldTop} ${worldWidth} ${worldHeight}" aria-hidden="true">${visible
   .filter(n => showing.has(n.from))
   .map(n => edge(n, recent.indexOf(n.from)))
   .join('')}</svg>
 ${visible.map(n => marker(n, recent.indexOf(n.id))).join('')}</div></div>
 <div class="mapTools"><div class="directions" role="group" aria-label="${tr('Karte verschieben')}">${arrows}</div>
 <div class="overview" aria-hidden="true" data-ui="aspect-ratio" style="--ui-aspect-ratio:${worldWidth}/${worldHeight}">${backgrounds}<div></div></div>
 <div class="zoom" role="group" aria-label="${tr('Kartenansicht')}">${controls.map(([i, label]) => `<button title="${tr(label)}" aria-label="${tr(label)}" data-a="${i}">${icon(i, 20)}</button>`).join('')}</div></div>
 </div>
`;
    // Wer auf einen offenen Ort tippt, landet direkt in seiner Geschichte. Nur ein verschlossener braucht eine Auskunft.
    return (
      map +
      `</div><p class="hint mapSay" role="status">${s.open ? esc(T('journey.tap')) : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths.lock}"/></svg> ${s.label} · ${esc(statusOf(s))}`}</p>
 <div class="key"><span><i></i>${tr('Heldenreise')}</span>${stations.some(st => st.route === 'frost') ? '<span><i></i>' + tr('Winterpfad') + '</span>' : ''}<span>${icon('lock', 16)}${esc(HJT('locked'))}</span></div>`
    );
  }
  let observer,
    drag,
    suppressClick = false;
  const clamp = (num, lo, hi) => Math.min(hi, Math.max(lo, num));
  function updateArrows(event) {
    // Scroll-Ereignisse können noch nach dem Wechsel von der Karte ans Brett eintreffen.
    if (!root?.isConnected || (event && event.currentTarget !== $('.mapScroll'))) return;
    const area = $('.mapScroll');
    if (!area || !area.clientWidth) return;
    const mx = area.scrollWidth - area.clientWidth,
      my = area.scrollHeight - area.clientHeight;
    const values = {
      left: area.scrollLeft,
      right: mx - area.scrollLeft,
      up: area.scrollTop,
      down: my - area.scrollTop,
    };
    for (const [key, n] of Object.entries(values)) $('.pan.' + key).disabled = n < 2;
    const frame = $('.overview div');
    Object.assign(frame.style, {
      left: `${(100 * area.scrollLeft) / area.scrollWidth}%`,
      top: `${(100 * area.scrollTop) / area.scrollHeight}%`,
      width: `${(100 * area.clientWidth) / area.scrollWidth}%`,
      height: `${(100 * area.clientHeight) / area.scrollHeight}%`,
    });
  }
  function sizeMap(reset = false, center) {
    const area = $('.mapScroll'),
      canvas = $('.canvas');
    if (!area || !area.clientWidth) return;
    const w = area.clientWidth,
      h = area.clientHeight;
    const min = Math.max(w / worldWidth, h / worldHeight);
    const near = [...visibleWindow().showing].map(at);
    const span = axis => Math.max(...near.map(n => n[axis])) - Math.min(...near.map(n => n[axis]));
    // Platz für Markierungen und die Schilder unter den Stationen lassen.
    const top = w < 500 ? 44 : 54,
      bottom = w < 500 ? 88 : 98;
    const fitY = (h - top - bottom) / Math.max(1, span('y'));
    const normal = Math.max(min, 0.62, Math.min(Math.max(w / 735, h / 570), fitY));
    const max = Math.max(2.2, normal * 1.55);
    const scale = clamp(normal * zoom, min, max);
    zoom = scale / normal;
    const target = at(pick);
    function frame(axis, room, margin, end = margin) {
      const coords = near.map(n => n[axis]);
      const low = Math.min(...coords),
        high = Math.max(...coords);
      const first = high - (room / 2 - end) / scale,
        last = low + (room / 2 - margin) / scale;
      if (first <= last) return clamp(target[axis], first, last);
      return target[axis];
    }
    const x = center
      ? center.x
      : reset
        ? (frame('x', w, w < 500 ? 54 : 104) - worldLeft) / worldWidth
        : (area.scrollLeft + w / 2) / canvas.offsetWidth;
    const y = center
      ? center.y
      : reset
        ? (frame('y', h, top, bottom) - worldTop) / worldHeight
        : (area.scrollTop + h / 2) / canvas.offsetHeight;
    canvas.style.width = Math.ceil(worldWidth * scale) + 'px';
    canvas.style.height = Math.ceil(worldHeight * scale) + 'px';
    area.classList.toggle('small', scale < 0.62);
    area.scrollLeft = x * canvas.offsetWidth - w / 2;
    area.scrollTop = y * canvas.offsetHeight - h / 2;
    $('.zoom [data-a="plus"]').disabled = scale > max - 0.001;
    $('.zoom [data-a="minus"]').disabled = scale < min + 0.001;
    updateArrows();
  }
  function centerMap(center) {
    if (observer) observer.disconnect();
    const area = $('.mapScroll');
    if (!area || !area.clientWidth) return;
    sizeMap(true, center);
    const expected = area;
    let w = area.clientWidth,
      h = area.clientHeight;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (!expected.isConnected || !root || $('.mapScroll') !== expected) return;
        if (w === area.clientWidth && h === area.clientHeight) return;
        w = area.clientWidth;
        h = area.clientHeight;
        sizeMap(true);
      });
      observer.observe(area);
    }
    area.addEventListener('scroll', updateArrows, { passive: true });
    area.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, l: area.scrollLeft, t: area.scrollTop };
      suppressClick = false;
    });
    area.addEventListener('pointermove', e => {
      if (!drag || !e.buttons) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!suppressClick && Math.hypot(dx, dy) < 5) return;
      suppressClick = true;
      area.classList.add('dragging');
      area.setPointerCapture(e.pointerId);
      area.scrollLeft = drag.l - dx;
      area.scrollTop = drag.t - dy;
    });
    const end = () => {
      drag = null;
      area.classList.remove('dragging');
    };
    area.addEventListener('pointerup', end);
    area.addEventListener('pointercancel', end);
    area.addEventListener(
      'click',
      e => {
        if (suppressClick && e.detail) {
          e.stopPropagation();
          suppressClick = false;
        }
      },
      true,
    );
  }
  function pan(dir, keyboard = false) {
    const area = $('.mapScroll'),
      v = panVectors[dir];
    const offset = keyboard ? 0.17 : 0.48;
    area.scrollBy({
      left: area.clientWidth * v[0] * offset,
      top: area.clientHeight * v[1] * offset,
      behavior:
        keyboard || !hjMapMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  // Nur die zuletzt sichtbaren Werte merken. Ein Neuzeichnen durch Zoom
  // oder Auswahl darf verblasste Stationen nicht wieder aufleuchten lassen.
  let lastDistances = new Map();
  function paint(center) {
    root.innerHTML = markup();
    const next = new Map();
    for (const stop of root.querySelectorAll('.stop')) {
      const id = stop.dataset.a,
        d = Number(stop.style.getPropertyValue('--distance'));
      const from = lastDistances.get(id) ?? d;
      next.set(id, d);
      if (hjMapMotion() && d > from && stop.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stop.animate([{ opacity: 1 - 0.97 * from, filter: 'blur(' + 3.2 * from + 'px)' }, {}], {
          duration: 2800,
          easing: 'ease-in-out',
        });
      }
    }
    lastDistances = next;
    centerMap(center);
  }
  function expandMap(wide) {
    const area = $('.mapScroll');
    const center =
      area.clientWidth && area.clientHeight
        ? {
            x: (area.scrollLeft + area.clientWidth / 2) / area.scrollWidth,
            y: (area.scrollTop + area.clientHeight / 2) / area.scrollHeight,
          }
        : null;
    expanded = wide;
    paint(center);
    $('.zoom [data-a="' + (wide ? 'reduce' : 'expand') + '"]').focus({ preventScroll: true });
    $('.landscape').scrollIntoView({ block: 'nearest' });
  }
  function mount() {
    expanded = false;
    zoom = 1;
    root = document.getElementById('hjAtlas');
    if (!root) return;
    root.classList.toggle('still', !hjMapMotion());
    model();
    paint();
    root.onclick = e => {
      const b = e.target.closest('button[data-a]');
      if (!b) return;
      const a = b.dataset.a;
      if (a.startsWith('pan-')) return pan(a.slice(4));
      if (a === 'plus' || a === 'minus') {
        zoom *= a === 'plus' ? 1.32 : 1 / 1.32;
        sizeMap();
        return;
      }
      if (a === 'expand' || a === 'reduce') return expandMap(a === 'expand');
      if (a === 'locate') {
        zoom = 1;
        pick = here;
        paint();
        $('.stop.hero')?.focus({ preventScroll: true });
        return;
      }
      if (!a.startsWith('visit-')) return;
      const n = at(a.slice(6));
      if (!n) return;
      if (n.open) {
        if (!n.done) selectedRoute = n.route;
        hjStory(n.c.id, n.done ? n.step.k : null);
        return;
      }
      pick = n.id;
      paint();
      $('.stop.focus')?.focus({ preventScroll: true });
    };
  }
  document.addEventListener(
    'keydown',
    e => {
      if (
        !root?.isConnected ||
        view !== 'held' ||
        HJ.open ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        document.body.classList.contains('modal-on') ||
        document.getElementById('hjpro') ||
        /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
      )
        return;
      if (e.key === 'Escape' && expanded && root.contains(e.target)) {
        e.preventDefault();
        expandMap(false);
        return;
      }
      if (!root.contains(e.target) || !e.key.startsWith('Arrow')) return;
      const dir = e.key.slice(5).toLowerCase();
      if (panVectors[dir]) {
        e.preventDefault();
        e.stopPropagation();
        pan(dir, true);
      }
    },
    true,
  );
  function unmount() {
    if (observer) observer.disconnect();
    if (root) {
      $('.mapScroll')?.removeEventListener('scroll', updateArrows);
      root.onclick = null;
      root.remove();
    }
    root = null;
    drag = null;
    suppressClick = false;
  }
  return { mount, unmount };
})();
