import html from './hero.html?raw';
import './hero.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reducedMotion, finePointer, onReady, lerp } from '../../core/motion.js';

const SCROLL_K = 0.6;
const VB_W = 1600;
const VB_H = 900;
const SUN_SET = 180;
const SUN_CX = 1180;
const SUN_CY = 520;
const MOUSE_X = 40;
const MOUSE_Y = 20;
const CONTENT_X = 8;
const MOUSE_LERP = 0.06;
const INTRO_SUN = 120;

const rand = gsap.utils.random;

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'hero-title');

  if (reducedMotion) return;

  const q = (s) => el.querySelector(s);
  const stage = q('.hero__stage');
  const layers = [...el.querySelectorAll('.layer')].map((g) => ({
    g,
    depth: parseFloat(g.dataset.depth) || 0,
    intro: g.querySelector('.layer__intro'),
    isSun: g.classList.contains('layer--sun'),
  }));
  const content = q('.hero__content');
  const inner = q('.hero__inner');
  const title = q('.hero__title');
  const eyebrow = q('.hero__eyebrow');
  const lead = q('.hero__lead');
  const actions = q('.hero__actions');
  const stats = [...el.querySelectorAll('.hero__stats-inner')];
  const bottom = q('.hero__bottom');
  const dusk = q('.hero__dusk');
  const fadeUps = [eyebrow, lead, actions, ...stats];

  const introDistance = (l) => (l.isSun ? INTRO_SUN : 60 + (l.depth / 0.8) * 140);
  layers.forEach((l) => gsap.set(l.intro, { y: introDistance(l), opacity: 0 }));
  gsap.set(title, { autoAlpha: 0 });
  gsap.set(fadeUps, { autoAlpha: 0, y: 24 });

  const ambient = [];

  el.querySelectorAll('.hero__star--tw').forEach((star) => {
    ambient.push(
      gsap.to(star, {
        opacity: 0.08,
        duration: rand(1.2, 3.2),
        delay: rand(0, 3),
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })
    );
  });

  el.querySelectorAll('.hero__cloud').forEach((cloud) => {
    const t = gsap.fromTo(
      cloud,
      { x: -60 },
      { x: 60, duration: rand(30, 50), ease: 'sine.inOut', repeat: -1, yoyo: true }
    );
    t.progress(rand(0.3, 0.7));
    ambient.push(t);
  });

  el.querySelectorAll('.hero__bird').forEach((bird) => {
    const bx = parseFloat(bird.dataset.x) || 0;
    const s = parseFloat(bird.dataset.s) || 1;
    const from = (-200 - bx) / s;
    const to = (1800 - bx) / s;
    const flight = gsap.fromTo(bird, { x: from }, { x: to, duration: bx < 1000 ? 70 : 58, ease: 'none', repeat: -1 });
    flight.progress((0 - from) / (to - from));
    ambient.push(flight);
    ambient.push(gsap.to(bird, { y: rand(-8, 8), duration: rand(2.5, 4), ease: 'sine.inOut', repeat: -1, yoyo: true }));
    ambient.push(
      gsap.to(bird.querySelector('.hero__wings'), {
        scaleY: 0.3,
        transformOrigin: '50% 100%',
        duration: rand(0.28, 0.4),
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      })
    );
  });

  onReady(() => {
    gsap.set(title, { autoAlpha: 1 });

    const tl = gsap.timeline();
    layers.forEach((l, i) => {
      tl.to(l.intro, { y: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }, i * 0.08);
    });
    SplitText.create(title, {
      type: 'lines,words',
      mask: 'lines',
      linesClass: 'hero__line',
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.words, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.07, delay: 0.35 }),
    });
    tl.to(
      fadeUps,
      { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.1 },
      0.8
    );
  });

  const sunLayer = layers.find((l) => l.isSun);
  let geo = null;
  const measure = () => {
    const w = stage.clientWidth || el.clientWidth || window.innerWidth;
    const h = stage.clientHeight || el.clientHeight || window.innerHeight;
    const scale = Math.max(w / VB_W, h / VB_H) || 1;
    geo = { w, h, scale, ox: (w - VB_W * scale) / 2, oy: h - VB_H * scale };
    if (sunLayer) sunLayer.g.style.transformOrigin = `${geo.ox + SUN_CX * scale}px ${geo.oy + SUN_CY * scale}px`;
    return geo;
  };
  measure();
  ScrollTrigger.addEventListener('refreshInit', measure);

  const maxDepth = Math.max(...layers.map((l) => l.depth)) || 1;
  const lagY = (l) => () => (1 - l.depth / maxDepth) * SCROLL_K * geo.h;
  const sky = layers.find((l) => l.depth === 0);

  if (!finePointer && window.CSS?.supports?.('animation-timeline: view()')) {
    el.classList.add('hero--css-scroll');
    const feed = () => {
      layers.forEach((l) => {
        const lag = lagY(l)() + (l.isSun ? SUN_SET * geo.scale : 0);
        l.g.style.setProperty('--hero-lag', `${lag}px`);
      });
      if (dusk) dusk.style.setProperty('--hero-lag', `${sky ? lagY(sky)() : 0}px`);
    };
    feed();
    ScrollTrigger.addEventListener('refreshInit', feed);
  } else {
    const scrollTl = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
    layers.forEach((l) => {
      if (l.isSun) {
        const lag = lagY(l);
        scrollTl.to(l.g, { y: () => lag() + SUN_SET * geo.scale, scale: 0.9 }, 0);
      } else {
        scrollTl.to(l.g, { y: lagY(l) }, 0);
      }
    });
    if (dusk) {
      scrollTl.to(dusk, { y: sky ? lagY(sky) : 0, opacity: 0.55 }, 0);
    }
    scrollTl.to([content, bottom], { y: -150, opacity: 0, duration: 0.6 }, 0);
  }

  ambient.forEach((t) => t.pause());
  let visible = false;
  const visibilityHandlers = new Set();
  const setVisible = (v) => {
    if (v === visible) return;
    visible = v;
    el.classList.toggle('is-live', v);
    ambient.forEach((t) => (v ? t.resume() : t.pause()));
    visibilityHandlers.forEach((fn) => fn(v));
  };
  ScrollTrigger.create({
    trigger: el,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => setVisible(self.isActive),
  });

  gsap.matchMedia().add('(pointer: fine)', () => {
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const setters = layers
      .filter((l) => l.depth > 0)
      .map((l) => ({
        depth: l.depth,
        x: gsap.quickSetter(l.g, 'xPercent'),
        y: gsap.quickSetter(l.g, 'yPercent'),
      }));
    const setContentX = gsap.quickSetter([inner, bottom], 'x', 'px');

    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const tick = () => {
      const dx = target.x - cur.x;
      const dy = target.y - cur.y;
      if (Math.abs(dx) < 0.0005 && Math.abs(dy) < 0.0005) return;
      cur.x = lerp(cur.x, target.x, MOUSE_LERP);
      cur.y = lerp(cur.y, target.y, MOUSE_LERP);
      const kx = (100 * geo.scale) / geo.w;
      const ky = (100 * geo.scale) / geo.h;
      for (const s of setters) {
        s.x(-cur.x * s.depth * MOUSE_X * kx);
        s.y(-cur.y * s.depth * MOUSE_Y * ky);
      }
      setContentX(cur.x * CONTENT_X);
    };

    let ticking = false;
    const run = (on) => {
      if (on && !ticking) gsap.ticker.add(tick);
      if (!on && ticking) gsap.ticker.remove(tick);
      ticking = on;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    visibilityHandlers.add(run);
    run(visible);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      visibilityHandlers.delete(run);
      run(false);
    };
  });
}
