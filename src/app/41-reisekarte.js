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
  });
  const at = id => stations.find(s => s.id === id);
  const nextStops = id => stations.filter(s => s.from === id);
  const worldLeft = Math.min(...regions.map(r => r.x)),
    worldTop = Math.min(...regions.map(r => r.y));
  const worldWidth = Math.max(...regions.map(r => r.x + r.w)) - worldLeft;
  const worldHeight = Math.max(...regions.map(r => r.y + r.h)) - worldTop;
  const pfeile = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowRight: [1, 0] };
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
    const map = `<div class="atlas">
 <div class="landscape"><div class="mapScroll" tabindex="0" role="region" aria-label="${tr('Deine Reise')}"><div class="canvas">
 ${backgrounds}${hjLandscape(HJ.s, [worldLeft, worldTop, worldWidth, worldHeight].join(' '))}
 <svg class="paths" viewBox="${worldLeft} ${worldTop} ${worldWidth} ${worldHeight}" aria-hidden="true">${visible
   .filter(n => showing.has(n.from))
   .map(n => edge(n, recent.indexOf(n.from)))
   .join('')}</svg>
 ${visible.map(n => marker(n, recent.indexOf(n.id))).join('')}</div></div>
 </div>
`;
    // Wer auf einen offenen Ort tippt, landet direkt in seiner Geschichte. Nur ein verschlossener braucht eine Auskunft.
    return (
      map +
      `</div><p class="hint mapSay" role="status">${s.open ? `<span${Object.keys(HJ.s.done).length > 4 ? ' class="vh"' : ''}>${esc(T('journey.tap'))}</span>` : `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths.lock}"/></svg> ${s.label} · ${esc(statusOf(s))}`}</p>`
    );
  }
  let observer,
    drag,
    finger = 0,
    ruhe = null,
    gleiten = 0,
    umsehen = 0,
    suppressClick = false;
  const still = () => !hjMapMotion() || matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Ausschnitt mit diesem Ort in der Mitte. Am Kartenrand so mittig, wie es geht.
  function ausschnitt(area, s) {
    const soll = (n, laenge, sicht) => Math.min(Math.max(0, n * laenge - sicht / 2), Math.max(0, laenge - sicht));
    return [
      soll((s.x - worldLeft) / worldWidth, area.scrollWidth, area.clientWidth),
      soll((s.y - worldTop) / worldHeight, area.scrollHeight, area.clientHeight),
    ];
  }
  // Die Karte gehört zu der Quest, die dran ist. Nur wer mit der Tastatur auf einem Ort außerhalb steht, sieht diesen.
  function zuhause(area) {
    const [x, y] = ausschnitt(area, at(here)),
      f = area.querySelector('.stop:focus-visible'),
      mitte = [area.clientWidth / 2, area.clientHeight / 2];
    return f && (Math.abs(f.offsetLeft - x - mitte[0]) > mitte[0] || Math.abs(f.offsetTop - y - mitte[1]) > mitte[1])
      ? ausschnitt(area, at(f.dataset.a.slice(6)))
      : [x, y];
  }
  function sizeMap() {
    const area = $('.mapScroll'),
      canvas = $('.canvas');
    if (!area || !area.clientWidth) return;
    const w = area.clientWidth,
      h = area.clientHeight;
    const near = [...visibleWindow().showing].map(at);
    const hoch = Math.max(...near.map(n => n.y)) - Math.min(...near.map(n => n.y));
    // Platz für Markierungen und die Schilder unter den Stationen lassen.
    const fitY = (h - (w < 500 ? 132 : 152)) / Math.max(1, hoch);
    const scale = Math.max(w / worldWidth, h / worldHeight, 0.62, Math.min(Math.max(w / 735, h / 570), fitY));
    canvas.style.width = Math.ceil(worldWidth * scale) + 'px';
    canvas.style.height = Math.ceil(worldHeight * scale) + 'px';
    [area.scrollLeft, area.scrollTop] = zuhause(area);
  }
  function anhalten() {
    clearTimeout(ruhe);
    cancelAnimationFrame(gleiten);
    gleiten = 0;
  }
  // Losgelassen gleitet die Karte zurück, wie an einem Gummiband. Wer sie anfasst, hält sie sofort wieder.
  function zurueck() {
    anhalten();
    const area = root?.isConnected && $('.mapScroll');
    if (!area || !area.clientWidth || drag || finger) return;
    const [x, y] = zuhause(area),
      x0 = area.scrollLeft,
      y0 = area.scrollTop;
    if (Math.hypot(x - x0, y - y0) < 2) return;
    if (still()) {
      area.scrollLeft = x;
      area.scrollTop = y;
      return;
    }
    const los = performance.now();
    const schritt = jetzt => {
      if (!area.isConnected) return;
      const t = Math.min(1, Math.max(0, (jetzt - los) / 460)),
        e = 1 - (1 - t) ** 3;
      area.scrollLeft = x0 + (x - x0) * e;
      area.scrollTop = y0 + (y - y0) * e;
      gleiten = t < 1 ? requestAnimationFrame(schritt) : 0;
    };
    gleiten = requestAnimationFrame(schritt);
  }
  // Nach dem Loslassen rollt die Karte am Handy noch aus. Zurück geht es erst, wenn sie steht.
  function bald() {
    if (gleiten) return;
    clearTimeout(ruhe);
    ruhe = setTimeout(zurueck, Math.max(160, umsehen - Date.now()));
  }
  function centerMap() {
    if (observer) observer.disconnect();
    anhalten();
    const area = $('.mapScroll');
    if (!area || !area.clientWidth) return;
    sizeMap();
    let w = area.clientWidth,
      h = area.clientHeight;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (!area.isConnected || !root || $('.mapScroll') !== area) return;
        if (w === area.clientWidth && h === area.clientHeight) return;
        w = area.clientWidth;
        h = area.clientHeight;
        sizeMap();
      });
      observer.observe(area);
    }
    area.addEventListener('scroll', () => bald(), { passive: true });
    area.addEventListener('wheel', anhalten, { passive: true });
    const fokus = () => {
      anhalten();
      bald();
    };
    for (const t of ['focusin', 'focusout']) area.addEventListener(t, fokus);
    const beruehrt = e => {
      finger = e.touches.length;
      if (finger) anhalten();
      else bald();
    };
    for (const t of ['touchstart', 'touchend', 'touchcancel']) area.addEventListener(t, beruehrt, { passive: true });
    // Der Held steht in der Mitte. Wer dort zieht, meint die Karte und nicht sein Bild.
    area.addEventListener('dragstart', e => e.preventDefault());
    area.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      anhalten();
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
      if (!drag) return;
      drag = null;
      area.classList.remove('dragging');
      zurueck();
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
  // Nur die zuletzt sichtbaren Werte merken. Ein Neuzeichnen durch eine Auswahl darf verblasste Stationen nicht wieder aufleuchten lassen.
  let lastDistances = new Map();
  function paint() {
    root.innerHTML = markup();
    const next = new Map();
    for (const stop of root.querySelectorAll('.stop')) {
      const id = stop.dataset.a,
        d = Number(stop.style.getPropertyValue('--distance'));
      const from = lastDistances.get(id) ?? d;
      next.set(id, d);
      if (d > from && stop.animate && !still()) {
        stop.animate([{ opacity: 1 - 0.97 * from, filter: 'blur(' + 3.2 * from + 'px)' }, {}], {
          duration: 2800,
          easing: 'ease-in-out',
        });
      }
    }
    lastDistances = next;
    centerMap();
  }
  function mount() {
    root = document.getElementById('hjAtlas');
    if (!root) return;
    root.classList.toggle('still', !hjMapMotion());
    model();
    paint();
    root.onclick = e => {
      const b = e.target.closest('button[data-a]');
      if (!b) return;
      const a = b.dataset.a;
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
      const v = root.contains(e.target) && pfeile[e.key],
        area = v && $('.mapScroll');
      if (!area) return;
      e.preventDefault();
      e.stopPropagation();
      anhalten();
      area.scrollLeft += area.clientWidth * v[0] * 0.17;
      area.scrollTop += area.clientHeight * v[1] * 0.17;
      // Zwischen zwei Tasten bleibt Zeit, sich umzusehen.
      umsehen = Date.now() + 900;
      bald();
    },
    true,
  );
  function unmount() {
    if (observer) observer.disconnect();
    anhalten();
    if (root) {
      root.onclick = null;
      root.remove();
    }
    root = null;
    drag = null;
    finger = 0;
    suppressClick = false;
  }
  return { mount, unmount };
})();
