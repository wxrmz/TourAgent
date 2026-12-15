import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './motion.js';
import { sceneryMarkup } from './scenery.js';
import './trail.css';
import './scenery.css';

const STOPS = [
  { id: 'about', n: '01', label: 'Старт', x: 0.06 },
  { id: 'seasons', n: '02', label: 'Куда', x: 0.94, avoid: '.ss-stage' },
  { id: 'tours', n: '03', label: 'Выбор тура', x: 0.94, follow: true },
  { id: 'planner', n: '04', label: 'Сборы', x: 0.06, avoid: '.pl-layout', side: 'left' },
];
const PEN = 0.58;
const STOP_Y = 46;
const FINISH_UP = 54;
const FINISH_UP_PHONE = 28;
const SAMPLES = 160;
const PHONE = 768;
const EDGE = 9;
const PHONE_CROSS = 360;

const NS = 'http://www.w3.org/2000/svg';
const PLANE =
  '<svg viewBox="-30 -18 48 36" aria-hidden="true" focusable="false"><path d="M14 0 L-6 -4 L-10 -16 L-14 -16 L-12 -4 L-20 -3 L-24 -9 L-27 -9 L-25 0 L-27 9 L-24 9 L-20 3 L-12 4 L-14 16 L-10 16 L-6 4 Z"/></svg>';

function svgLayer(cls) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', `trail__svg ${cls}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('class', 'trail__path');
  svg.append(path);
  return { svg, path };
}

export function initTrail() {
  const segs = STOPS.map((s, i) => {
    const el = document.getElementById(s.id);
    return el && { ...s, el, i, last: i === STOPS.length - 1 };
  });
  if (segs.some((s) => !s)) return;
  if (window.innerWidth < PHONE) return;

  segs.forEach((s, i) => {
    s.el.classList.add('has-trail');

    const back = document.createElement('div');
    back.className = 'trail';
    back.setAttribute('aria-hidden', 'true');
    const plan = svgLayer('trail__svg--plan');
    const reveal = document.createElement('div');
    reveal.className = 'trail__reveal';
    const drawn = svgLayer('trail__svg--drawn');
    reveal.append(drawn.svg);
    const scenery = sceneryMarkup(s.id);
    back.insertAdjacentHTML('beforeend', scenery.back);
    back.append(plan.svg, reveal);
    back.insertAdjacentHTML('beforeend', `<span class="trail-plane">${PLANE}</span>${scenery.front}`);
    s.el.prepend(back);

    const top = document.createElement('div');
    top.className = 'trail-top';
    top.innerHTML = `
      <div class="trail-stop${s.x > 0.5 ? ' trail-stop--left' : ''}" aria-hidden="true">
        <span class="trail-stop__dot"><i></i></span>
        <span class="trail-stop__label"><b>${s.n}</b>${s.label}</span>
      </div>
      ${s.last ? '<a class="trail-finish" href="#contact"><span class="trail-finish__dot"><i></i></span><span class="trail-finish__label">Финиш — оставить заявку</span></a>' : ''}`;
    s.el.append(top);

    const plane = back.querySelector('.trail-plane');
    Object.assign(s, {
      back, reveal, plan, drawn, top, plane,
      stop: top.querySelector('.trail-stop'),
      finish: top.querySelector('.trail-finish'),
      setRevealY: gsap.quickSetter(reveal, 'y', 'px'),
      setDrawnY: gsap.quickSetter(drawn.svg, 'y', 'px'),
      setPlaneX: gsap.quickSetter(plane, 'x', 'px'),
      setPlaneY: gsap.quickSetter(plane, 'y', 'px'),
      setPlaneR: gsap.quickSetter(plane, 'rotation', 'deg'),
      clouds: [...back.querySelectorAll('.scn-cloud')].map((c) => ({ depth: +c.dataset.depth, setY: gsap.quickSetter(c, 'y', 'px') })),
      sketches: [...back.querySelectorAll('.scn-sketch')].map((el) => ({ el, y: 0, drawn: false })),
      pen: NaN, lit: false, done: false, flying: false,
    });
  });

  let penPx = Math.round(window.innerHeight * PEN);
  const measurePen = () => { penPx = Math.round(window.innerHeight * PEN); };

  function measureAvoid(s) {
    s.x = s.x0 ?? (s.x0 = s.x);
    s.avoidY = 0;
    const w = s.el.offsetWidth;
    if (w && w < PHONE) {
      s.x = s.x0 > 0.5 ? 1 - EDGE / w : EDGE / w;
      s.avoidY = s.el.offsetHeight - PHONE_CROSS;
      if (s.follow) s.x = segs[s.i - 1].x;
      return;
    }
    if (s.follow) s.x = segs[s.i - 1].x;
    const box = s.avoid && s.el.querySelector(s.avoid);
    if (!box) return;
    const sr = s.el.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const left = s.side === 'left';
    const free = left ? br.left - sr.left : sr.right - br.right;
    if (!sr.width || free < 28) return;
    s.x = (left ? free / 2 : br.right - sr.left + free / 2) / sr.width;
    s.avoidY = br.bottom - sr.top + 10;
  }

  function layout(s) {
    const w = s.el.offsetWidth;
    const h = s.el.offsetHeight;
    s.w = w;
    s.h = h;
    if (!w || !h) return;
    Object.assign(s.back.style, { bottom: 'auto', height: `${h}px` });
    s.phone = w < PHONE;
    if (s.phone) {
      s.setRevealY(0);
      s.setDrawnY(0);
    } else {
      s.drawn.svg.style.clipPath = '';
    }
    if (s.phone) {
      s.setPlaneY(0);
      s.clouds.forEach((c) => c.setY(0));
    }
    const x0 = s.x * w;
    const x1 = (s.last ? s.x : segs[s.i + 1].x) * w;
    const y1 = s.last ? h - (s.phone ? FINISH_UP_PHONE : FINISH_UP) : h;
    const yA = Math.min(Math.max(STOP_Y, s.avoidY), y1 - 40);
    const span = y1 - yA;
    const d = `M ${x0} 0 L ${x0} ${yA} C ${x0} ${yA + span * 0.5}, ${x1} ${yA + span * 0.5}, ${x1} ${y1}`;
    for (const { svg, path } of [s.plan, s.drawn]) {
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      path.setAttribute('d', d);
    }
    s.end = y1;
    s.sketches.forEach((k) => {
      k.y = k.el.offsetTop + k.el.offsetHeight * 0.3;
      k.hidden = !k.el.offsetParent;
    });
    s.stop.style.transform = `translate(${x0}px, ${STOP_Y}px)`;
    if (s.finish) s.finish.style.transform = `translate(${x1}px, ${y1}px)`;

    s.pts = [{ x: x0, y: 0, r: 90 }, { x: x0, y: yA, r: 90 }];
    for (let k = 1; k <= SAMPLES; k++) {
      const t = k / SAMPLES;
      const u = 1 - t;
      const dx = (x1 - x0) * 6 * t * u;
      const dy = 1.5 * span * (u * u + t * t);
      s.pts.push({
        x: x0 + (x1 - x0) * t * t * (3 - 2 * t),
        y: yA + span * (1.5 * u * t + t * t * t),
        r: (Math.atan2(dy, dx) * 180) / Math.PI,
      });
    }
    s.pen = NaN;
  }

  function at(s, y) {
    const pts = s.pts;
    let lo = 0;
    let hi = pts.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].y < y) lo = mid;
      else hi = mid;
    }
    const a = pts[lo];
    const b = pts[hi];
    const t = b.y === a.y ? 0 : Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y)));
    let dr = b.r - a.r;
    if (dr > 180) dr -= 360;
    if (dr < -180) dr += 360;
    return { x: a.x + (b.x - a.x) * t, y, r: a.r + dr * t };
  }

  function setLit(s, on, animate) {
    if (s.lit === on) return;
    s.lit = on;
    s.stop.classList.toggle('is-lit', on);
    if (on && animate && !reducedMotion) {
      const ring = s.stop.querySelector('.trail-stop__dot i');
      gsap.fromTo(ring, { scale: 1, opacity: 0.9 }, { scale: 3, opacity: 0, duration: 0.9, ease: 'power2.out' });
      gsap.fromTo(s.stop.querySelector('.trail-stop__label'), { x: s.x > 0.5 ? 8 : -8 }, { x: 0, duration: 0.5, ease: 'power3.out' });
    }
  }

  function setDone(s, on, animate) {
    if (!s.finish || s.done === on) return;
    s.done = on;
    s.finish.classList.toggle('is-lit', on);
    if (on && animate && !reducedMotion) {
      gsap.fromTo(s.finish.querySelector('.trail-finish__dot i'), { scale: 1, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 1, ease: 'power2.out' });
    }
  }

  function draw(s, pen, animate = true) {
    if (!s.h || !s.pts) return;
    const y = Math.max(0, Math.min(s.end, pen));
    if (y === s.pen) return;
    s.pen = y;
    if (s.phone) {
      s.drawn.svg.style.clipPath = `inset(0 0 ${s.h - y}px 0)`;
    } else {
      s.setRevealY(y - s.h);
      s.setDrawnY(s.h - y);
    }
    setLit(s, y >= STOP_Y, animate);
    setDone(s, y >= s.end, animate);
    for (const k of s.sketches) {
      if (!k.drawn && !k.hidden && y >= k.y) {
        k.drawn = true;
        k.el.classList.add(animate && !reducedMotion ? 'is-drawn' : 'is-static');
      }
    }

    const flying = !s.phone && y > 0 && y < s.end;
    if (flying !== s.flying) {
      s.flying = flying;
      s.plane.classList.toggle('is-on', flying);
    }
    if (flying) {
      const p = at(s, y);
      s.setPlaneX(p.x);
      s.setPlaneY(p.y);
      s.setPlaneR(p.r);
    }
  }

  if (reducedMotion) {
    const fill = () => {
      segs.forEach(measureAvoid);
      segs.forEach((s) => { layout(s); draw(s, Infinity, false); });
    };
    fill();
    new ResizeObserver(fill).observe(document.body);
    return;
  }

  let tops = [];
  const measureTops = () => {
    tops = segs.map((s) => s.el.getBoundingClientRect().top + window.scrollY);
  };
  const update = () => {
    if (window.innerWidth < PHONE) return;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const pen = sy + penPx;
    segs.forEach((s, i) => {
      draw(s, pen - tops[i]);
      const rel = sy + vh / 2 - (tops[i] + s.h / 2);
      if (!s.phone && Math.abs(rel) < (s.h + vh) / 2) s.clouds.forEach((c) => c.setY(rel * c.depth));
    });
  };

  ScrollTrigger.addEventListener('refreshInit', () => {
    measurePen();
    segs.forEach(measureAvoid);
    segs.forEach(layout);
  });
  const rerouteNow = () => {
    const changed = segs.filter((s) => s.h && s.el.offsetHeight !== s.h);
    if (!changed.length) return;
    segs.forEach(measureAvoid);
    changed.forEach(layout);
    measureTops();
    update();
  };
  const reroute = new ResizeObserver(() => {
    if (window.innerWidth >= PHONE) rerouteNow();
  });
  segs.forEach((s) => reroute.observe(s.el));

  ScrollTrigger.addEventListener('refresh', () => {
    measureTops();
    update();
  });
  segs.forEach(measureAvoid);
  segs.forEach(layout);
  measureTops();
  const pen0 = window.scrollY + penPx;
  segs.forEach((s, i) => draw(s, pen0 - tops[i], false));

  ScrollTrigger.create({
    trigger: segs[0].el,
    endTrigger: segs[segs.length - 1].el,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: update,
    onToggle: (self) => document.documentElement.classList.toggle('trail-live', self.isActive),
  });
}
