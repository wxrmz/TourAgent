const SCENES = {
  japan: `
    <rect width="300" height="400" fill="#F7C9C4"/>
    <circle cx="214" cy="112" r="38" fill="#FF8A6A"/>
    <path d="M-30 312 L150 150 L330 312 Z" fill="#6E6A9E"/>
    <path d="M150 150 L117 180 L133 176 L143 189 L155 175 L168 185 L183 180 Z" fill="#FBF7F1"/>
    <rect y="300" width="300" height="100" fill="#3A2F5B"/>
    <g fill="#24183A">
      <rect x="68" y="204" width="4" height="32"/>
      <rect x="58" y="234" width="24" height="112"/>
      <path d="M44 246h52l-12-12H56z"/>
      <path d="M38 280h64l-14-12H52z"/>
      <path d="M32 316h76l-16-13H48z"/>
    </g>
    <g fill="#FFB3C1"><circle cx="248" cy="246" r="9"/><circle cx="262" cy="236" r="7"/><circle cx="236" cy="232" r="6"/></g>`,
  maldives: `
    <rect width="300" height="400" fill="#A8E6E1"/>
    <circle cx="232" cy="88" r="30" fill="#FFE29A"/>
    <rect y="252" width="300" height="148" fill="#22B3AE"/>
    <path d="M0 304 Q150 286 300 304 V400 H0 Z" fill="#159A97"/>
    <path d="M60 262h100v5H60z" fill="#7A4B32"/>
    <path d="M152 212 L202 182 L252 212 Z" fill="#9A5B3A"/>
    <rect x="162" y="212" width="80" height="34" fill="#F6E3C2"/>
    <rect x="192" y="222" width="18" height="24" fill="#3A6B6B"/>
    <path d="M152 246h108v6H152z" fill="#7A4B32"/>
    <path d="M166 252v26M196 252v26M226 252v26M252 252v26" stroke="#7A4B32" stroke-width="4"/>
    <ellipse cx="70" cy="336" rx="62" ry="14" fill="#F2DDB0"/>
    <path d="M70 332 C62 282 68 222 92 172" stroke="#5B3B26" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M92 172C70 152 40 158 26 178C50 168 72 170 92 172ZM92 172C112 148 146 148 162 166C138 160 112 164 92 172ZM92 172C92 142 76 120 58 114C74 132 84 152 92 172ZM92 172C116 170 138 188 144 210C126 192 108 182 92 172Z" fill="#1E7A5A"/>`,
  iceland: `
    <rect width="300" height="400" fill="#0F3B47"/>
    <g fill="#FBF7F1"><circle cx="40" cy="60" r="1.6"/><circle cx="120" cy="34" r="1.2"/><circle cx="210" cy="70" r="1.6"/><circle cx="268" cy="30" r="1.2"/><circle cx="160" cy="96" r="1"/></g>
    <path d="M-10 196C60 146 120 226 190 166C240 126 280 156 310 136L310 176C280 196 240 166 190 206C120 266 60 186 -10 236Z" fill="#8AF0C8" opacity=".35"/>
    <path d="M-10 170C60 120 120 200 190 140C240 100 280 130 310 110L310 150C280 170 240 140 190 180C120 240 60 160 -10 210Z" fill="#4FE0B0" opacity=".75"/>
    <path d="M0 300Q60 250 120 290T240 270T300 280V400H0Z" fill="#0A1A22"/>
    <path d="M0 342Q90 302 170 338T300 322V400H0Z" fill="#050D12"/>`,
  morocco: `
    <rect width="300" height="400" fill="#FFB36B"/>
    <circle cx="212" cy="106" r="26" fill="#FFF1D6"/>
    <circle cx="200" cy="98" r="24" fill="#FFB36B"/>
    <path d="M0 262Q90 212 170 252T300 232V400H0Z" fill="#F08A3C"/>
    <path d="M0 312Q110 272 200 322T300 302V400H0Z" fill="#D9692A"/>
    <path d="M0 362Q120 332 300 372V400H0Z" fill="#B8521F"/>`,
  thailand: `
    <rect width="300" height="400" fill="#FFB07A"/>
    <circle cx="140" cy="250" r="62" fill="#FF6B4A"/>
    <rect y="250" width="300" height="150" fill="#2B5F8A"/>
    <g fill="#FF8A5C" opacity=".55"><rect x="100" y="266" width="80" height="4"/><rect x="114" y="282" width="52" height="4"/><rect x="126" y="298" width="28" height="4"/></g>
    <path d="M206 252C196 182 216 122 248 112C280 106 300 140 300 160V252Z" fill="#3C3355"/>
    <path d="M232 128C246 114 270 112 286 128C270 124 250 126 232 128Z" fill="#2E6B4A"/>
    <path d="M52 336Q118 356 196 334L188 324H64Z" fill="#5A2E1E"/>
    <path d="M90 324v-16h60v16" fill="#E8B04A"/>
    <path d="M196 334l40 22" stroke="#5A2E1E" stroke-width="3"/>`,
  peru: `
    <rect width="300" height="400" fill="#CFE6C9"/>
    <ellipse cx="88" cy="84" rx="40" ry="12" fill="#FBF7F1" opacity=".85"/>
    <path d="M80 270L180 140L310 262Z" fill="#4E8C6A"/>
    <path d="M-10 270L70 120L130 210L190 92L310 270Z" fill="#2F6B4F"/>
    <path d="M0 302Q150 232 300 292V400H0Z" fill="#6FA35A"/>
    <path d="M20 322Q150 272 280 314M10 347Q150 302 290 340M0 374Q150 332 300 368" stroke="#4E7E3E" stroke-width="5" fill="none"/>`,
};

function sceneSVG(key, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${SCENES[key]}</svg>`;
}

function perforation(w, h, r) {
  const holes = [];
  const nx = Math.round(w / 5.4);
  const ny = Math.round(h / 5.4);
  for (let i = 0; i < nx; i++) {
    const x = ((i + 0.5) * w) / nx;
    holes.push(`<circle cx="${x.toFixed(2)}" cy="0" r="${r}"/><circle cx="${x.toFixed(2)}" cy="${h}" r="${r}"/>`);
  }
  for (let i = 0; i < ny; i++) {
    const y = ((i + 0.5) * h) / ny;
    holes.push(`<circle cx="0" cy="${y.toFixed(2)}" r="${r}"/><circle cx="${w}" cy="${y.toFixed(2)}" r="${r}"/>`);
  }
  return holes.join('');
}

function stampSVG(key, uid) {
  return `<svg class="postcard__stamp" viewBox="0 0 64 78" aria-hidden="true" focusable="false">
    <mask id="${uid}-perf" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="78">
      <rect width="64" height="78" fill="#fff"/><g fill="#000">${perforation(64, 78, 1.8)}</g>
    </mask>
    <rect width="64" height="78" fill="#FFFDF9" mask="url(#${uid}-perf)"/>
    <svg x="6" y="6" width="52" height="54" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">${SCENES[key]}</svg>
    <text class="postcard__stamp-label" x="32" y="70.5" text-anchor="middle">АТЛАС</text>
  </svg>`;
}

function wave(y) {
  let d = `M4 ${y}`;
  for (let i = 0; i < 8; i++) d += i === 0 ? ' q6.25 -5 12.5 0' : ' t12.5 0';
  return d;
}

function postmarkSVG(r, uid) {
  const ring = `${r.city} · ${r.country} ·`.toUpperCase();
  return `<svg class="postcard__postmark" viewBox="0 0 200 100" aria-hidden="true" focusable="false">
    <path id="${uid}-arc" d="M150 50m-34.5 0a34.5 34.5 0 1 1 69 0a34.5 34.5 0 1 1 -69 0" fill="none"/>
    <g fill="none" stroke="currentColor">
      <circle cx="150" cy="50" r="47" stroke-width="2.2"/>
      <circle cx="150" cy="50" r="29" stroke-width="1.4"/>
      <path d="${wave(36)} ${wave(50)} ${wave(64)}" stroke-width="2" stroke-linecap="round"/>
    </g>
    <text class="postcard__pm-ring"><textPath href="#${uid}-arc" textLength="210" lengthAdjust="spacing">${ring}</textPath></text>
    <text class="postcard__pm-date" x="150" y="53.5" text-anchor="middle">${r.date}</text>
  </svg>`;
}

export function postcardHTML(r, i) {
  const uid = `pc${i}`;
  return `
  <div class="postcard" aria-hidden="true">
    <div class="postcard__art">${sceneSVG(r.scene)}</div>
    <div class="postcard__back">
      ${stampSVG(r.scene, uid)}
      ${postmarkSVG(r, uid)}
      <p class="postcard__greeting">${r.greeting}</p>
      <div class="postcard__lines">
        <span class="postcard__line postcard__line--hand">${r.note}</span>
        <span class="postcard__line"></span>
        <span class="postcard__line"></span>
      </div>
      <p class="postcard__address">Атлас, Пресненская наб., 12</p>
    </div>
  </div>`;
}
