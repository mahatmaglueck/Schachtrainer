/* Landschaft, keine interaktiven Ziele. Die fünf Fernmotive haben keine
 * Verbindung zum Wegnetz. Veränderungen werden aus dem Spielstand abgeleitet. */
function hjLandscape(state, box) {
  const reached = k => !!state.done[k] && !state.skip?.[k];
  // Nur visuelle Belohnungen. Die Kapitel bleiben an die Geschichte gebunden.
  const flag = hjKnownOpenings().length > 0;
  const bridge = reached('bru2') || state.cnt?.tac > 0;
  const castle = reached('fes2') || egRes().kpk?.help === false;
  const banner = (x, y) => `<g transform="translate(${x} ${y})" class="jrBanner">
  <path d="M0 0v-52" stroke="var(--art-amber23)" stroke-width="4"/><circle cy="-53" r="3" fill="var(--art-amber78)"/>
  <path class="jrCloth" d="M1-50Q15-56 29-49T55-50L45-39 55-28Q42-21 26-28T1-27Z" fill="var(--art-red41b)" stroke="var(--art-amber78)" stroke-width="2"/></g>`;
  const gate = (
    x,
    y,
    open,
  ) => `<g transform="translate(${x} ${y})" class="villageGate ${open ? 'passable' : ''}" stroke="var(--art-amber21)" stroke-width="1.7">
  <ellipse rx="25" ry="5" fill="var(--art-amber22b)" opacity=".34" stroke="none"/>
  <path fill="var(--art-amber69bb)" d="M-21 0v-24h42V0H10v-10a10 10 0 0 0-20 0V0Z"/>
  <path fill="var(--art-red41bb)" d="M-26-24l8-10h36l8 10Z"/>
  <path fill="var(--art-amber33b)" d="${open ? 'M-10-17l-5 5V3l5-3ZM10-17l5 5V3l-5-3Z' : 'M-10 0v-10a10 10 0 0 1 20 0V0ZM0 0v-20M-9-6H9'}"/>
  <path fill="var(--art-amber73)" d="M-17-15h3v6h-3ZM14-15h3v6h-3Z"/></g>`;
  const windows = (n, dx) =>
    Array.from(
      { length: n },
      (_, i) => `<path transform="translate(${i * dx} 0)" d="M0 0v-6a2 2 0 0 1 4 0v6Z" fill="var(--art-amber81)"/>`,
    ).join('');
  return `<svg class="scenery" aria-hidden="true" viewBox="${box}" stroke-linejoin="round" stroke-linecap="round">
 <defs>
  <radialGradient id="lanternLight"><stop stop-color="var(--art-gold83)"/><stop offset=".4" stop-color="var(--art-amber62)" stop-opacity=".8"/><stop offset="1" stop-color="var(--art-amber54b)" stop-opacity="0"/></radialGradient>
  <linearGradient id="rainBank" x2="0" y2="1"><stop stop-color="var(--art-grey88)"/><stop offset="1" stop-color="var(--art-sky37)"/></linearGradient>
 </defs>
 <g fill="var(--art-amber25b)" stroke="var(--art-amber17)" stroke-width="2" opacity=".92">
  <g transform="translate(45 382) rotate(-8)">
   <path d="M-30-6l56 4 6-7-11 20h-37Z"/><path d="M-1 0v-61M-22-41h41"/>
   <path d="M-19-40Q-11-25-24-11Q-2-16 17-11Q10-24 19-40Z" fill="var(--art-grey23b)"/>
   <path d="M-1-60l17 6-17 4Z" fill="var(--art-red45)"/><circle cy="-27" r="4" fill="var(--art-amber83)"/>
   <path d="M-5-20l10-4m-10 0 10 4" stroke="var(--art-amber83)"/><path d="M-28 12q14 4 47 2" stroke="var(--art-teal90)"/>
  </g>
  <g transform="translate(118 910)">
   <path d="M-57 7Q-40-8-29-6L-7-23 13-9 24-13 57 7 28 20-29 17Z" fill="var(--art-sky58)" stroke="var(--art-sky38)"/>
   <path fill="var(--art-teal95)" stroke="var(--art-teal84)" d="M-55 6L-30-7-7-25 13-10 24-15 54 6 18 2-3 10-28 1Z"/>
   <path fill="var(--art-teal30)" d="M-25 0l9-28L-7 0ZM-10-4L1-40 12-4ZM10 3l8-25 9 25Z"/>
   <path fill="none" stroke="var(--art-sky96)" stroke-width="4" d="M-22-12l6-9 5 8M-5-19L1-32 8-16M14-10l4-6 5 9"/>
  </g>
  <g transform="translate(1400 211)" fill="var(--art-amber49b)">
   <path d="M-45 0v-35h90V0Z"/><path fill="var(--art-sky33)" d="M-53-35l53-29 53 29Z"/>
   <path d="M-39-5v-26h31v26Zm47 0v-26h31v26Z" fill="var(--art-amber22bb)"/>
   <path stroke="var(--art-amber69bbb)" stroke-width="3" d="M-39-17h31m16 0h31M-27-30v11m8 3v9m37-22v10m9 3v9"/>
   <path fill="var(--art-amber83b)" d="M0-51l-12-2v9l12 3 12-3v-9Z"/>
  </g>
  <g transform="translate(1190 82)" fill="var(--art-amber67)" stroke="var(--art-grey28)">
   <path d="M-54 0v-24h14v8h14v-20h16v13h19v-25h13v30h17v-9h12V0Z"/>
   <path fill="var(--art-amber36)" d="M-58-24l11-16 11 16Zm28-12 12-20 12 20ZM5-48l10-21 11 21Zm30 21 10-14 10 14Z"/>
   <g transform="translate(-47 -3)" stroke="none">${windows(9, 11)}</g>
  </g>
  <g transform="translate(677 99) rotate(-8)">
   <g class="airship">
    <path d="M-43-4l-19-12 4 17-4 14 19-12Z" fill="var(--art-red44b)"/>
    <ellipse rx="48" ry="21" fill="var(--art-amber77)"/>
    <path d="M-46 0Q-9-27 46 0Q-9 23-46 0" fill="var(--art-red46)" stroke="var(--art-amber39b)"/>
    <path d="M-23 19l11 12h24l10-12M-11 30l-3-10m23 10 5-10" fill="none"/>
    <path d="M-15 29h30l-5 8h-20Z"/>
   </g>
  </g>
 </g>
 ${reached('dorf3') ? `<g class="kitchen" transform="translate(399 545)"><circle r="49" fill="url(#lanternLight)"/>${windows(2, 8)}</g>` : ''}
 ${flag ? banner(483, 531) : ''}
 ${gate(507, 560, reached('dorf4'))}
 <g transform="translate(403 514)" fill="var(--art-amber93)"><g class="jrSmoke"><ellipse rx="6" ry="9"/><ellipse cx="5" cy="-12" rx="9" ry="10"/><ellipse cy="-23" rx="13" ry="9"/></g></g>
 <g transform="translate(895 329)" fill="var(--art-amber96)" opacity=".65"><path class="jrCloudBank" d="M-89 3q2-21 33-19 10-26 50-16 21-33 60 8 30-7 44 21Q20 9-89 3"/></g>
 ${HJ_SEASON() ? `<g transform="translate(425 717)" fill="white"><g class="jrSnow">${Array.from({ length: 36 }, (_, i) => `<circle cx="${(i * 71) % 224}" cy="${(i * 47) % 131}" r="${1 + (i % 3) * 0.65}"/>`).join('')}</g></g>` : ''}
 <g class="crossing" transform="translate(624 461) rotate(-6)" fill="none" stroke-linecap="round">
  ${bridge ? '<path d="M-75 0Q0 24 74 1" stroke="var(--art-amber70b)" stroke-width="7"/><path d="M-75 0Q0 24 74 1" stroke="var(--art-amber30b)" stroke-dasharray="1 6" stroke-width="6"/>' : '<path d="M-72-9v21m16-17v21m-16-18 16 10" stroke="var(--art-amber27bbb)" stroke-width="6"/><path d="M-72-3l16 10" stroke="var(--art-amber74b)" stroke-width="2"/>'}
 </g>
 ${gate(781, 566, castle)}
 ${reached('fes2') ? banner(807, 542) : ''}
 ${
   reached('gew2')
     ? '<circle cx="1020" cy="405" r="60" fill="url(#lanternLight)"/>'
     : `<g class="storm" transform="translate(1046 431)">
  <path d="M-85 0Q-98-28-63-31Q-52-54-32-43Q-2-92 32-48Q62-57 69-30Q110-23 88 1Q25 20-85 0" fill="url(#rainBank)" opacity=".86"/>
  <path d="M-32-6l-12 23h10l-8 22 24-29h-10L-15-6" fill="var(--art-amber84)"/>
 </g>`
 }
 ${
   reached('turm2') && state.res?.turm2 === 'win'
     ? `<g class="summit" transform="translate(751 176)">
  <path d="M0 9v-59" stroke="var(--art-red17)" stroke-width="4"/>
  <path class="jrCloth" d="M1-50Q15-56 29-49T62-50L49-36 60-25Q42-18 26-25T1-24Z" fill="var(--art-red41b)" stroke="var(--art-amber78)" stroke-width="2"/>
  <path d="M10-44l6 7 6-7 5 9 6-6-4 11-17-3Z" fill="var(--art-amber81b)"/>
  <path d="M-17 2L0-4 17 2V18Q17 31 0 39Q-17 31-17 18Z" fill="var(--art-red27b)" stroke="var(--art-amber81b)" stroke-width="3"/>
  <text y="23" text-anchor="middle" fill="var(--art-amber81b)" font-size="21">${esc(hjName().trim().slice(0, 1).toUpperCase())}</text></g>`
     : ''
 }
 </svg>`;
}
