/* ================= Icons: eine Linien-Icon-Familie für die ganze Oberfläche =================
   24er-Raster, 2 px Strich, runde Enden. icon('lock') liefert ein <svg>, icx('🔒') übersetzt ein
   früheres Emoji in das passende Icon (unbekannte Zeichen bleiben, wie sie sind). */
const ICN = {
  skip: '<path d="M5 5l10 7-10 7zM19 5v14"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  soundOff: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 9.5l5 5M21.5 9.5l-5 5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  forward: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  bulb: '<path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9H9Zm1 4h4"/>',
  flag: '<path d="M5 22V4m0 0c5-5 9 4 15-1v11c-6 5-10-4-15 1"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  flame:
    '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.1 1.6 1.4 2.7 2.5 2.7z"/>',
  trophy:
    '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22M14 14.7V17c0 .6.5 1 1 1.2 1.2.6 2 2 2 3.8M18 2H6v7a6 6 0 0 0 12 0z"/>',
  medal:
    '<circle cx="12" cy="15" r="6"/><path d="M8.5 10.2 6 3h4l2 4 2-4h4l-2.5 7.2M12 12.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
  steps: '<path d="M4 20h4v-4h4v-4h4V8h4"/><path d="m15 4 5 0 0 5"/>',
  puzzle: '<path d="M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4z"/>',
  wuerfel:
    '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.1M15.5 8.5h.1M12 12h.1M8.5 15.5h.1M15.5 15.5h.1" stroke-width="2.6" stroke-linecap="round"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  print: '<path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  users:
    '<circle cx="9" cy="8" r="4"/><path d="M2 21c1.2-4 3.7-6 7-6s5.8 2 7 6M16 4.5a4 4 0 0 1 0 7M18 15.5c2 .8 3.3 2.6 4 5.5"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  archive: '<path d="M3 4h18v5H3zM5 9v11h14V9M10 13h4"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  sparkle:
    '<path d="M12 3c.5 4 2 5.5 6 6-4 .5-5.5 2-6 6-.5-4-2-5.5-6-6 4-.5 5.5-2 6-6zM19 15c.3 2 1 2.7 3 3-2 .3-2.7 1-3 3-.3-2-1-2.7-3-3 2-.3 2.7-1 3-3z"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  book: '<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h13"/>',
  sword: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  swords:
    '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 18 15M14 4l1-1h3v3l-1 1M5 19l3-3M3 21l2-2"/>',
  castle: '<path d="M6 21V8h2V5h2v3h4V5h2v3h2v13zM10 21v-4a2 2 0 0 1 4 0v4"/>',
  kraft:
    '<circle cx="12" cy="5.800" r="2.600"/><path d="M9.600 10.800H5.300a1.600 1.600 0 0 1-1.600-1.700l.3-3.900M14.400 10.800h4.300a1.600 1.600 0 0 0 1.600-1.700L20 5.200M6.300 8.200c.7-1 2-1 2.700 0M15 8.200c.7-1 2-1 2.700 0M9.600 10.800h4.800M10.500 10.800c0 3.400-.6 5.400-2.500 7.700M13.500 10.800c0 3.400.6 5.400 2.500 7.700M6.500 20.800h11z"/>',
  kuchen:
    '<path d="M3.500 12.500 16 6l4.500 3.800v6.400L8 20.500l-4.500-3.300zM3.500 12.500 8 15.800l12.500-6M8 15.800v4.700M8 18l12.500-5.200"/>',
  baer: '<circle cx="12" cy="7.800" r="3.900"/><circle cx="8.400" cy="4.400" r="1.600"/><circle cx="15.600" cy="4.400" r="1.600"/><path d="M8.900 10.700C7.600 12 7 13.700 7 15.500c0 3 2 5 5 5s5-2 5-5c0-1.800-.6-3.500-1.900-4.800M7.200 13.600c-1.700-.1-2.700.8-2.700 2M16.800 13.600c1.700-.1 2.700.8 2.700 2"/>',
  zugr: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  zugu: '<path d="M12 20V5m-5 5 5-5 5 5"/>',
  mehr: '<path d="M5 12h.1M12 12h.1M19 12h.1" stroke-width="4" stroke-linecap="round"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  sunrise: '<path d="M12 3v4M4.2 10.2l1.4 1.4M2 18h20M18.4 11.6l1.4-1.4M6 18a6 6 0 0 1 12 0M7 22h10"/>',
  snow: '<path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  warn: '<path d="M12 3 2 21h20zM12 10v5M12 18h.01"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  sprout: '<path d="M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
  handshake:
    '<path d="m11 17 2 2a1 1 0 0 0 3-3M14 14l2.5 2.5a1 1 0 0 0 3-3l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1 1 0 0 1-3-3l2.8-2.8a3 3 0 0 1 3.5-.6l.5.3a2 2 0 0 0 1.5.2L21 4M3 4h8M3 13l6.5 6.5a1 1 0 0 0 3-3"/>',
  route:
    '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>',
  mask: '<path d="M4 5h16v6a8 8 0 0 1-16 0zM9 10h.01M15 10h.01M9 15c1.5 1 4.5 1 6 0"/>',
  eyeoff:
    '<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9 9 0 0 1 12 5c5 0 9 5 10 7a13 13 0 0 1-3 3.9M6.6 6.6C4.3 8 2.8 10.2 2 12c1 2 5 7 10 7a9 9 0 0 0 4-.9"/>',
  mountain: '<path d="m3 20 6-11 4 6 2-3 6 8z"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
  // Von vorn ist ein Kreis, zurücknehmen (undo) ein Pfeil nach links.
  neustart: '<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>',
  wechsel: '<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>',
  pfeil: '<circle cx="6" cy="18" r="2.5"/><path d="M8 16 19 5M11 5h8v8"/>',
  excl: '<path d="M12 4v11M12 19.5h.01"/>',
  excl2: '<path d="M9 4v11M9 19.5h.01M15 4v11M15 19.5h.01"/>',
  crown: '<path d="m3 7 4 4 5-6 5 6 4-4-2 12H5zM5 21h14"/>',
  home: '<path d="M3 11 12 3l9 8M5 9v12h14V9M10 21v-6h4v6"/>',
  bridge: '<path d="M2 18h20M4 18v-6M20 18v-6M2 12h20M8 12V9M16 12V9M2 8c4 0 6-3 10-3s6 3 10 3"/>',
  candle: '<path d="M9 21h6M10 21V10h4v11M12 10V7.5M12 7.5c-1-1-1-2.5 0-4 1 1.5 1 3 0 4z"/>',
  pin: '<path d="M12 17v5M9 3h6l-1 7 4 3v2H6v-2l4-3z"/>',
  fork: '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 13v8M16 3c-2 2-2 6 0 8v10"/>',
  burst: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5 19 19M5 19l3.5-3.5M15.5 8.5 19 5"/>',
  hook: '<path d="M15 3v11a4 4 0 1 1-8 0v-2M15 3h4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  expand: '<path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7"/>',
  bluetooth: '<path d="m7 7 10 10-5 5V2l5 5L7 17"/>',
  cloud: '<path d="M7 19h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.5 9.6 4.75 4.75 0 0 0 7 19z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  edit: '<path d="m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  file: '<path d="M6 2h8l5 5v15H6zM14 2v5h5M9 13h6M9 17h6"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H3V5a2 2 0 0 1 2-2h10v2"/>',
  weiter: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  pawn: '<circle cx="12" cy="7" r="3"/><path d="M10 10 9 17h6l-1-7M7 21h10l-1-4H8z"/>',
  knight: '<path d="M7 21h11M8 21c0-4 1-6 4-8-3 0-5-1-5-3l4-6c3 0 7 3 7 9v8"/>',
  bishop:
    '<path d="M7 21h10M9 21l1-5h4l1 5M12 3a3.5 4.5 0 0 0-3.5 4.5c0 3 2 5 3.5 8.5 1.5-3.5 3.5-5.5 3.5-8.5A3.5 4.5 0 0 0 12 3zM12 6.5v3"/>',
  rook: '<path d="M6 21h12M7 21l1-3h8l1 3M8 18l1-8h6l1 8M7 10V5h2v2h2V5h2v2h2V5h2v5z"/>',
  queen: '<path d="M6 21h12M7 21l1-3h8l1 3M8 18 5 8l4 3 3-6 3 6 4-3-3 10"/>',
  king: '<path d="M6 21h12M7 21l1-3h8l1 3M8 18 6 9h12l-2 9M12 3v5M10 5h4"/>',
};
const EMO = {
  '🔒': 'lock',
  '⚙️': 'gear',
  '⚙': 'gear',
  '🔥': 'flame',
  '☄️': 'flame',
  '🏆': 'trophy',
  '🏅': 'medal',
  '🥇': 'medal',
  '🥈': 'medal',
  '🥉': 'medal',
  '🛡️': 'shield',
  '🛡': 'shield',
  '🧩': 'puzzle',
  '🎯': 'target',
  '🔍': 'search',
  '📊': 'chart',
  '📥': 'download',
  '👤': 'user',
  '✉️': 'mail',
  '✉': 'mail',
  '⭐': 'star',
  '🌟': 'star',
  '💫': 'star',
  '★': 'star',
  '✨': 'sparkle',
  '✦': 'sparkle',
  '⚡': 'bolt',
  '📚': 'book',
  '📖': 'book',
  '⚔️': 'swords',
  '🗡️': 'sword',
  '🏯': 'castle',
  '🏰': 'castle',
  '📅': 'cal',
  '🗺️': 'map',
  '🧭': 'compass',
  '🌅': 'sunrise',
  '❄️': 'snow',
  '⚠️': 'warn',
  '⚠': 'warn',
  '🌱': 'sprout',
  '🤝': 'handshake',
  '🏃': 'route',
  '🎭': 'mask',
  '🙈': 'eyeoff',
  '🪨': 'mountain',
  '↩️': 'undo',
  '❗': 'excl',
  '‼️': 'excl2',
  '👸': 'crown',
  '👑': 'crown',
  '🏡': 'home',
  '🌉': 'bridge',
  '🕯️': 'candle',
  '📌': 'pin',
  '🍴': 'fork',
  '💥': 'burst',
  '🎣': 'hook',
  '🐎': 'knight',
  '♟️': 'pawn',
  '♟': 'pawn',
  '♞': 'knight',
  '♝': 'bishop',
  '♜': 'rook',
  '♛': 'queen',
  '♚': 'king',
  '👵': 'user',
  '🌐': 'globe',
  '🗑': 'trash',
  '✓': 'check',
  '✕': 'x',
};
function icon(n, cls) {
  const p = ICN[n];
  return p ? `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>` : '';
}
/* Emoji → Icon; Zeichen ohne Gegenstück bleiben Text */
function icx(e, cls) {
  const k = String(e || '').trim(),
    n = EMO[k] || EMO[k.replace(/️/g, '')];
  return n ? icon(n, cls) : esc(k);
}
/* Führendes Emoji eines Textes abtrennen (z. B. „🔒 Kommt in Kapitel 2“) */
function icLead(t) {
  const m = /^(\S{1,3})\s+([\s\S]*)$/.exec(String(t || ''));
  if (m && (EMO[m[1]] || EMO[m[1].replace(/️/g, '')])) return { ic: icx(m[1]), t: m[2] };
  return { ic: '', t: String(t || '') };
}
/* Icon-Pfade in ein fremdes SVG setzen (Wappen, Abzeichen): Mitte cx/cy, Größe s */
function icIn(n, cx, cy, s, col) {
  const p = ICN[n];
  if (!p) return '';
  const k = s / 24;
  return `<g transform="translate(${cx - s / 2} ${cy - s / 2}) scale(${k})" fill="none" stroke="${col || 'var(--art-white)'}" stroke-width="${((2 / k) * 1.4).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${p}</g>`;
}

document.querySelectorAll('[data-symbol]').forEach(el => {
  el.innerHTML = icon(el.dataset.symbol);
});
