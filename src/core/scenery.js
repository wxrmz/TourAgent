const SKETCH = {
  balloon: `<path d="M50 6 C27 6 14 24 14 41 C14 60 35 70 41 81 L59 81 C65 70 86 60 86 41 C86 24 73 6 50 6 Z"/>
    <path d="M50 6 C39 22 38 60 45 81"/><path d="M50 6 C61 22 62 60 55 81"/><path d="M16 36 C38 42 62 42 84 36"/>
    <path d="M42 81 L44 91"/><path d="M58 81 L56 91"/><path d="M42 91 H58 V99 H42 Z"/>`,
  mountain: `<path d="M4 88 L34 34 L49 56 L64 26 L96 88"/><path d="M27 47 L34 34 L41 46 L37 43 L34 48 L31 44 Z"/>
    <path d="M57 39 L64 26 L71 39 L67 36 L64 41 L61 36 Z"/><path d="M64 26 V12 L75 16 L64 20"/>
    <circle cx="86" cy="18" r="7"/><path d="M12 96 H88"/>`,
  palm: `<path d="M52 92 C50 74 48 58 53 40"/><path d="M53 40 C43 30 31 30 20 37"/><path d="M53 40 C47 26 37 20 26 20"/>
    <path d="M53 40 C59 26 69 21 81 24"/><path d="M53 40 C65 34 75 37 83 46"/><path d="M53 40 C55 30 55 22 51 13"/>
    <path d="M24 94 C38 87 66 87 80 94"/><path d="M8 99 Q13 96 18 99 T28 99"/><path d="M76 99 Q81 96 86 99 T96 99"/>`,
  suitcase: `<path d="M14 34 H86 A6 6 0 0 1 92 40 V84 A6 6 0 0 1 86 90 H14 A6 6 0 0 1 8 84 V40 A6 6 0 0 1 14 34 Z"/>
    <path d="M38 34 V26 A4 4 0 0 1 42 22 H58 A4 4 0 0 1 62 26 V34"/><path d="M27 34 V90"/><path d="M73 34 V90"/>
    <circle cx="50" cy="56" r="9"/><path d="M45 56 L49 60 L56 52"/><path d="M36 70 L42 76 M42 70 L36 76"/>
    <circle cx="20" cy="95" r="3"/><circle cx="80" cy="95" r="3"/>`,
};

const CLOUD =
  '<svg viewBox="0 0 200 92" aria-hidden="true" focusable="false"><path class="scn-cloud__shade" transform="translate(0 6)" d="M30 80 C10 80 6 58 24 52 C20 34 44 26 56 38 C62 18 94 12 106 34 C118 22 146 26 146 46 C170 42 186 60 172 74 C168 80 160 80 156 80 Z"/><path class="scn-cloud__puff" d="M30 80 C10 80 6 58 24 52 C20 34 44 26 56 38 C62 18 94 12 106 34 C118 22 146 26 146 46 C170 42 186 60 172 74 C168 80 160 80 156 80 Z"/></svg>';

const SCENERY = {
  about: {
    topo: [{ side: 'left', off: -260, top: 48, size: 700, seed: 3, peak: '▲ 1 248' }],
    clouds: [
      { side: 'right', off: -90, top: 2, w: 300, depth: 0.22 },
      { side: 'left', off: -80, top: 40, w: 230, depth: 0.12, front: true },
      { side: 'right', off: -60, top: 74, w: 260, depth: 0.3 },
    ],
    sketches: [{ kind: 'balloon', slot: 'margin-right', top: 54, size: 96, note: 'Каппадокия, на рассвете' }],
  },
  tours: {
    topo: [
      { side: 'right', off: -300, top: 14, size: 760, seed: 7, peak: '▲ 4 810' },
      { side: 'left', off: -280, top: 66, size: 640, seed: 11 },
    ],
    clouds: [
      { side: 'left', off: -90, top: 16, w: 260, depth: 0.18 },
      { side: 'right', off: -70, top: 41, w: 230, depth: 0.28, front: true },
      { side: 'left', off: -60, top: 58, w: 210, depth: 0.24 },
      { side: 'right', off: -100, top: 86, w: 300, depth: 0.14 },
    ],
    sketches: [
      { kind: 'mountain', slot: 'margin-left', top: 27, size: 104, note: 'Альпы · 4 810 м' },
      { kind: 'palm', slot: 'margin-right', top: 72, size: 100, note: 'Мальдивы · +29°' },
    ],
  },
  planner: {
    topo: [{ side: 'right', off: -200, top: -6, size: 620, seed: 5 }],
    clouds: [
      { side: 'left', off: -90, top: 34, w: 250, depth: 0.2 },
      { side: 'right', off: -80, top: 72, w: 270, depth: 0.26, front: true },
    ],
    sketches: [{ kind: 'suitcase', slot: 'head-right', top: 0, size: 170, note: 'Осталось собрать чемодан' }],
  },
};

function rng(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
function contourPaths(seed, size) {
  const rand = rng(seed);
  const ph = [rand() * 6.28, rand() * 6.28, rand() * 6.28];
  const c = size / 2;
  const rings = 8;
  let out = '';
  for (let k = 1; k <= rings; k++) {
    const R = (c * 0.94 * k) / rings;
    const dx = (rand() - 0.5) * size * 0.04 * (rings - k) / rings;
    const dy = (rand() - 0.5) * size * 0.04 * (rings - k) / rings;
    const pts = [];
    const N = 36;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r = R * (1 + 0.13 * Math.sin(2 * a + ph[0]) + 0.07 * Math.sin(3 * a + ph[1] + k * 0.2) + 0.04 * Math.sin(5 * a + ph[2]));
      pts.push([c + dx + Math.cos(a) * r, c + dy + Math.sin(a) * r]);
    }
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < N; i++) {
      const p0 = pts[(i - 1 + N) % N];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % N];
      const p3 = pts[(i + 2) % N];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    out += `<path d="${d}Z"${k % 4 === 0 ? ' class="scn-topo__index"' : ''}/>`;
  }
  return out;
}

const pos = (side, off) => `${side}:${off}px`;

export function sceneryMarkup(id) {
  const cfg = SCENERY[id];
  if (!cfg) return { back: '', front: '' };
  let back = '';
  let front = '';
  for (const t of cfg.topo) {
    back += `<svg class="scn-topo" style="${pos(t.side, t.off)};top:${t.top}%;width:${t.size}px;height:${t.size}px" viewBox="0 0 ${t.size} ${t.size}" aria-hidden="true" focusable="false">${contourPaths(t.seed, t.size)}${
      t.peak ? `<text x="${t.size / 2}" y="${t.size / 2 + 5}" text-anchor="middle">${t.peak}</text>` : ''
    }</svg>`;
  }
  cfg.clouds.forEach((cl, i) => {
    const html = `<span class="scn-cloud${cl.front ? ' scn-cloud--front' : ''}" data-depth="${cl.depth}" data-i="${i}" style="${pos(cl.side, cl.off)};top:${cl.top}%;width:${cl.w}px">${CLOUD}</span>`;
    if (cl.front) front += html;
    else back += html;
  });
  for (const s of cfg.sketches) {
    front += `<figure aria-hidden="true" class="scn-sketch scn-sketch--${s.slot} scn-sketch--${s.kind}" style="top:${s.slot === 'head-right' ? 'calc(var(--section-y) + 4px)' : `${s.top}%`};--size:${s.size}px">
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${SKETCH[s.kind].replace(/<(path|circle)/g, '<$1 pathLength="1"')}</svg>
      <figcaption>${s.note}</figcaption>
    </figure>`;
  }
  return { back, front };
}
