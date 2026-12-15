const hsl = (h, s, l, a = 1) => `hsla(${h}, ${s}%, ${l}%, ${a})`;

function defs(uid, [h1, h2]) {
  return `<defs>
    <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hsl(h1, 55, 38)}"/>
      <stop offset=".6" stop-color="${hsl(h2, 80, 66)}"/>
      <stop offset="1" stop-color="${hsl(h2, 90, 78)}"/>
    </linearGradient>
    <radialGradient id="${uid}-sun" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="${hsl(h2 + 15, 100, 88)}"/>
      <stop offset="1" stop-color="${hsl(h2, 95, 64)}"/>
    </radialGradient>
    <linearGradient id="${uid}-sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${hsl(h1, 60, 44)}"/>
      <stop offset="1" stop-color="${hsl(h1, 65, 22)}"/>
    </linearGradient>
  </defs>`;
}

const sky = (uid) => `<rect width="400" height="220" fill="url(#${uid}-sky)"/>`;
const sun = (uid, cx, cy, r) =>
  `<circle cx="${cx}" cy="${cy}" r="${r * 1.6}" fill="url(#${uid}-sun)" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${uid}-sun)"/>`;

function beach(uid, [h1]) {
  return `${sky(uid)}${sun(uid, 250, 118, 34)}
    <rect y="132" width="400" height="88" fill="url(#${uid}-sea)"/>
    <path d="M0 140 Q50 134 100 140 T200 140 T300 140 T400 140" stroke="${hsl(0, 0, 100, .35)}" stroke-width="2" fill="none"/>
    <path d="M40 162 Q80 157 120 162 T200 162 M240 176 Q280 171 320 176 T400 176" stroke="${hsl(0, 0, 100, .22)}" stroke-width="2" fill="none"/>
    <path d="M0 220 Q110 186 230 206 Q300 216 400 220 Z" fill="${hsl(40, 70, 82)}"/>
    <g fill="${hsl(h1, 50, 14)}">
      <path d="M78 210 C82 160 92 120 108 92 L112 94 C98 124 90 162 88 210 Z"/>
      <path d="M110 92 C90 76 64 78 46 92 C70 86 90 88 110 94 Z"/>
      <path d="M110 92 C124 70 150 66 170 76 C146 76 128 82 111 95 Z"/>
      <path d="M110 92 C100 70 80 58 60 60 C82 66 98 78 109 95 Z"/>
      <path d="M110 92 C132 86 156 94 168 112 C148 98 130 94 111 95 Z"/>
      <path d="M110 92 C96 98 82 112 78 130 C88 114 100 102 111 95 Z"/>
    </g>`;
}

function mountains(uid, [h1, h2]) {
  return `${sky(uid)}${sun(uid, 290, 70, 22)}
    <path d="M0 150 L60 92 L110 130 L170 70 L240 128 L300 84 L360 120 L400 98 L400 220 L0 220 Z" fill="${hsl(h1, 30, 62, .75)}"/>
    <path d="M0 180 L80 98 L130 140 L200 60 L270 150 L330 104 L400 160 L400 220 L0 220 Z" fill="${hsl(h1, 40, 26)}"/>
    <path d="M200 60 L222 86 L210 82 L200 92 L190 80 L180 84 Z M80 98 L96 114 L86 112 L78 118 L70 108 Z M330 104 L344 118 L334 116 L326 122 L318 114 Z" fill="${hsl(h2, 40, 96)}"/>
    <path d="M0 200 L60 170 L120 196 L200 160 L280 198 L350 176 L400 194 L400 220 L0 220 Z" fill="${hsl(h1, 45, 14)}"/>`;
}

function city(uid, [h1]) {
  const ink = hsl(h1, 40, 14);
  let windows = '';
  for (let i = 0; i < 16; i++) {
    const x = 34 + ((i * 53) % 330);
    const y = 168 + ((i * 17) % 34);
    windows += `<rect x="${x}" y="${y}" width="4" height="6" fill="${hsl(45, 100, 75, .8)}"/>`;
  }
  return `${sky(uid)}${sun(uid, 200, 120, 46)}
    <g fill="${hsl(h1, 30, 34, .6)}">
      <rect x="10" y="130" width="40" height="90"/><rect x="60" y="112" width="30" height="108"/>
      <rect x="300" y="118" width="36" height="102"/><rect x="346" y="140" width="44" height="80"/>
    </g>
    <g fill="${ink}">
      <rect x="20" y="160" width="46" height="60"/><rect x="72" y="140" width="34" height="80"/>
      <path d="M112 220 L112 150 Q142 112 172 150 L172 220 Z"/><rect x="138" y="104" width="8" height="20"/>
      <rect x="182" y="96" width="8" height="124"/><path d="M180 96 L186 78 L192 96 Z"/>
      <rect x="198" y="152" width="50" height="68"/>
      <path d="M254 220 L262 120 L270 220 Z"/><path d="M262 120 L266 140 L258 140 Z"/>
      <path d="M244 220 L262 150 L280 220 Z"/>
      <rect x="290" y="146" width="40" height="74"/><rect x="336" y="168" width="54" height="52"/>
    </g>${windows}`;
}

function exotic(uid, [h1, h2]) {
  const leaf = hsl(h1, 55, 20);
  const leaf2 = hsl(h1, 50, 30);
  return `${sky(uid)}${sun(uid, 200, 86, 30)}
    <g fill="${hsl(h1, 35, 22)}">
      <rect x="140" y="184" width="120" height="36"/><rect x="154" y="160" width="92" height="26"/>
      <rect x="168" y="138" width="64" height="24"/><rect x="182" y="118" width="36" height="22"/>
      <path d="M188 118 L200 92 L212 118 Z"/>
    </g>
    <rect x="194" y="196" width="12" height="24" fill="${hsl(h2, 80, 60, .6)}"/>
    <rect y="206" width="400" height="14" fill="${leaf}"/>
    <g fill="${leaf}">
      <path d="M0 40 C60 50 100 100 110 160 C80 120 40 100 0 96 Z"/>
      <path d="M0 120 C40 120 80 150 92 220 L0 220 Z"/>
      <path d="M400 30 C340 46 300 96 296 160 C326 118 366 100 400 98 Z"/>
    </g>
    <g fill="${leaf2}">
      <path d="M0 0 C50 6 90 40 100 90 C70 60 30 46 0 46 Z"/>
      <path d="M400 120 C356 124 320 160 316 220 L400 220 Z"/>
      <path d="M400 0 C360 0 330 20 316 54 C344 36 372 30 400 32 Z"/>
    </g>`;
}

const MOTIFS = { beach, mountains, city, exotic };

export function coverSVG(cat, hues, uid, label = '') {
  const draw = MOTIFS[cat] || beach;
  return `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}" focusable="false">${defs(uid, hues)}${draw(uid, hues)}</svg>`;
}
