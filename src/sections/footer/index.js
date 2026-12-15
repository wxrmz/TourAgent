import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion, finePointer, lerp } from '../../core/motion.js';
import { scrollTo } from '../../core/scroll.js';
import html from './footer.html?raw';
import './footer.css';

export function mount(el) {
  el.innerHTML = html;

  el.querySelectorAll('[data-stub]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  el.querySelector('.footer__top').addEventListener('click', () => scrollTo(0, { offset: 0 }));

  initSky(el);
}

function initSky(el) {
  const canvas = el.querySelector('.footer__sky');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const css = getComputedStyle(document.documentElement);
  const paper = css.getPropertyValue('--paper').trim() || 'white';
  const gold = css.getPropertyValue('--gold').trim() || paper;

  const LAYERS = [
    { depth: 6, size: [0.4, 0.9], alpha: [0.25, 0.55] },
    { depth: 16, size: [0.7, 1.3], alpha: [0.4, 0.8] },
    { depth: 32, size: [1.1, 1.9], alpha: [0.6, 1] },
  ];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const scenery = [...el.querySelectorAll('.footer__horizon [data-depth]')].map((node) => ({
    set: gsap.quickSetter(node, 'css'),
    d: +node.dataset.depth,
  }));
  const stars = [];
  for (let i = 0; i < 120; i++) {
    const layer = i < 60 ? 0 : i < 96 ? 1 : 2;
    const L = LAYERS[layer];
    stars.push({
      x: Math.random(),
      y: Math.random(),
      r: rnd(...L.size),
      a: rnd(...L.alpha),
      layer,
      tw: rnd(0.4, 1.6),
      ph: Math.random() * Math.PI * 2,
      gold: Math.random() < 0.12,
    });
  }

  let w = 0;
  let h = 0;
  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reducedMotion || !running) draw(0);
  };

  let mx = 0;
  let my = 0;
  let cx = 0;
  let cy = 0;
  if (finePointer && !reducedMotion) {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
    });
    el.addEventListener('pointerleave', () => {
      mx = 0;
      my = 0;
    });
  }

  let shooting = null;
  let nextShoot = 0;
  const spawnShoot = (t) => {
    const fromLeft = Math.random() < 0.5;
    const angle = (fromLeft ? 1 : -1) * rnd(0.25, 0.5);
    shooting = {
      x: fromLeft ? rnd(0.05, 0.5) * w : rnd(0.5, 0.95) * w,
      y: rnd(0.02, 0.35) * h,
      dx: Math.cos(angle) * (fromLeft ? 1 : -1),
      dy: Math.abs(Math.sin(angle)),
      speed: rnd(700, 1100),
      len: rnd(90, 160),
      start: t,
      life: rnd(0.7, 1.1),
    };
    nextShoot = t + rnd(4.5, 7.5);
  };

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const d = LAYERS[s.layer].depth;
      const x = s.x * w + cx * d;
      const y = s.y * h + cy * d;
      const tw = reducedMotion ? 1 : 0.55 + 0.45 * Math.sin(t * s.tw + s.ph);
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = s.gold ? gold : paper;
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (shooting) {
      const k = (t - shooting.start) / shooting.life;
      if (k >= 1) {
        shooting = null;
      } else {
        const dist = shooting.speed * (t - shooting.start);
        const hx = shooting.x + shooting.dx * dist;
        const hy = shooting.y + shooting.dy * dist;
        const tx = hx - shooting.dx * shooting.len;
        const ty = hy - shooting.dy * shooting.len;
        const fade = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
        const g = ctx.createLinearGradient(tx, ty, hx, hy);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(1, paper);
        ctx.globalAlpha = Math.max(0, fade);
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  let running = false;
  const tick = (time) => {
    cx = lerp(cx, mx, 0.05);
    cy = lerp(cy, my, 0.05);
    const lift = 1 - rise.progress;
    for (const s of scenery) s.set({ x: cx * s.d, y: cy * s.d * 0.4 + lift * s.d * 2.4 });
    if (!shooting && time >= nextShoot) spawnShoot(time);
    draw(time);
  };

  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(el);
  else window.addEventListener('resize', resize);

  if (reducedMotion) return;

  const rise = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom bottom' });
  ScrollTrigger.create({
    trigger: el,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      el.classList.toggle('is-live', self.isActive);
      if (self.isActive && !running) {
        running = true;
        nextShoot = gsap.ticker.time + 2;
        gsap.ticker.add(tick);
      } else if (!self.isActive && running) {
        running = false;
        gsap.ticker.remove(tick);
      }
    },
  });
}
