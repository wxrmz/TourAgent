import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import html from './destinations.html?raw';
import './destinations.css';
import { reducedMotion, finePointer, clamp, EASE } from '../../core/motion.js';
import { scrollTo } from '../../core/scroll.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const PARALLAX = -0.15;
const PARALLAX_MAX = 120;
const TILT_MAX = 10;
const POINTER_SHIFT = 16;
const GLARE_MAX = 0.18;

const pad = (n) => String(n).padStart(2, '0');
const VB_W = 400;
const VB_H = 520;

function splitArt(art) {
  const make = () => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    for (const a of ['viewBox', 'preserveAspectRatio', 'aria-hidden', 'focusable']) {
      if (art.hasAttribute(a)) svg.setAttribute(a, art.getAttribute(a));
    }
    svg.setAttribute('class', 'dest-card__art dest-card__layer');
    return svg;
  };
  const out = [];
  let staticSvg = null;
  for (const node of [...art.children]) {
    if (node.tagName.toLowerCase() === 'defs') continue;
    if (node.hasAttribute('data-depth')) {
      const svg = make();
      svg.appendChild(node);
      out.push({ svg, depth: parseFloat(node.getAttribute('data-depth')) || 0 });
      staticSvg = null;
    } else {
      if (!staticSvg) {
        staticSvg = make();
        out.push({ svg: staticSvg, depth: 0 });
      }
      staticSvg.appendChild(node);
    }
  }
  const ref = art.nextSibling;
  out.forEach(({ svg }) => art.parentNode.insertBefore(svg, ref));
  return out.filter((l) => l.depth > 0);
}

const renderLayer = (l) => {
  l.setX(l.sx + l.px);
  l.setY(l.py);
};

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'destinations-title');

  const head = el.querySelector('.dest__head');
  const title = el.querySelector('.dest__title');
  const headFades = el.querySelectorAll('.dest__eyebrow, .dest__aside');
  const track = el.querySelector('.dest-track');
  const currentEl = el.querySelector('[data-dest-current]');
  const bar = el.querySelector('.dest-progress__bar');

  const cards = [...el.querySelectorAll('.dest-card')].map((card) => {
    const layers = splitArt(card.querySelector('.dest-card__art')).map((l) => ({
      ...l,
      sx: 0,
      px: 0,
      py: 0,
      setX: gsap.quickSetter(l.svg, 'x', 'px'),
      setY: gsap.quickSetter(l.svg, 'y', 'px'),
    }));
    return {
      card,
      inner: card.querySelector('.dest-card__inner'),
      body: card.querySelector('.dest-card__body'),
      glare: card.querySelector('.dest-card__glare'),
      layers,
    };
  });
  const total = cards.length;
  el.querySelector('.dest-progress__total').textContent = pad(total);

  let active = 0;
  const setActive = (i) => {
    i = clamp(i, 0, total - 1);
    if (i === active) return;
    active = i;
    currentEl.textContent = pad(i + 1);
  };
  const setBarScale = gsap.quickSetter(bar, 'scaleX');
  let lastBarP = -1;
  const setProgress = (p) => {
    p = clamp(p, 0, 1);
    if (p === lastBarP) return;
    lastBarP = p;
    setBarScale(p);
  };

  el.addEventListener('click', (e) => {
    if (e.target.closest('.dest-card')) scrollTo('#tours');
  });

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    if (reducedMotion) return;
    let shown = false;
    let lines = [];
    const split = SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      autoSplit: true,
      onSplit: (self) => {
        lines = self.lines;
        gsap.set(lines, shown ? { yPercent: 0, opacity: 1 } : { yPercent: 100, opacity: 0 });
      },
    });
    const titleTrigger = ScrollTrigger.create({
      trigger: head,
      start: 'top 82%',
      onEnter: () => {
        shown = true;
        gsap.to(lines, { yPercent: 0, opacity: 1, duration: 1, ease: EASE.out, stagger: 0.1, overwrite: true });
      },
      onLeaveBack: () => {
        shown = false;
        gsap.to(lines, { yPercent: 100, opacity: 0, duration: 0.5, ease: 'power2.in', overwrite: true });
      },
    });
    gsap.from(headFades, {
      y: 24,
      opacity: 0,
      duration: 0.9,
      ease: EASE.out,
      stagger: 0.12,
      scrollTrigger: { trigger: head, start: 'top 82%', toggleActions: 'play none none reverse' },
    });
    return () => {
      titleTrigger.kill();
      split.revert();
    };
  });
  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.from([title, ...headFades], {
      opacity: 0,
      duration: 0.6,
      scrollTrigger: { trigger: head, start: 'top 85%', once: true },
    });
  });

  mm.add(
    { desktop: '(min-width: 768px)', mobile: '(max-width: 767px)', reduce: '(prefers-reduced-motion: reduce)' },
    (ctx) => {
      const { desktop, reduce } = ctx.conditions;
      if (desktop && !reduce && !reducedMotion) return setupPinned();
      return setupRow(!reduce && !reducedMotion);
    }
  );

  mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    if (!finePointer || reducedMotion) return;
    const cleanups = cards.map(setupTilt);
    return () => cleanups.forEach((fn) => fn());
  });

  function setupPinned() {
    el.classList.add('is-pinned');
    active = -1;
    setActive(0);

    const viewportW = () => document.documentElement.clientWidth;
    const distance = () => Math.max(0, track.scrollWidth - viewportW());

    let geo = null;
    let lastTx = NaN;
    const measure = () => {
      const vw = viewportW();
      geo = {
        vw,
        cards: cards.map((c) => ({
          left: c.card.offsetLeft,
          w: c.card.offsetWidth,
          s: Math.max(c.card.offsetWidth / VB_W, c.card.offsetHeight / VB_H) || 1,
        })),
      };
    };
    const invalidate = () => {
      geo = null;
      lastTx = NaN;
    };

    const updateParallax = () => {
      const tx = gsap.getProperty(track, 'x');
      if (tx === lastTx) return;
      lastTx = tx;
      if (!geo) measure();
      const { vw } = geo;
      const center = vw / 2;
      cards.forEach((c, i) => {
        const { left: offLeft, w, s } = geo.cards[i];
        const left = tx + offLeft;
        if (left > vw + w || left + w < -w) return;
        const offset = left + w / 2 - center;
        c.layers.forEach((l) => {
          l.sx = clamp(offset * l.depth * PARALLAX, -PARALLAX_MAX, PARALLAX_MAX) * s;
          renderLayer(l);
        });
      });
    };

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        pin: true,
        start: 'top top',
        end: () => '+=' + distance(),
        scrub: 1,
        anticipatePin: finePointer ? 0 : 1,
        invalidateOnRefresh: true,
      },
      onUpdate() {
        sync(this);
      },
    });

    const onRefresh = () => {
      invalidate();
      sync();
    };

    function sync(t = tween) {
      const p = t.progress();
      setProgress(p);
      setActive(Math.round(p * (total - 1)));
      updateParallax();
    }

    const vw = viewportW();
    const initial = cards.filter((c) => c.card.offsetLeft < vw);
    const incoming = cards.filter((c) => c.card.offsetLeft >= vw);

    if (initial.length) {
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top 70%', toggleActions: 'play none none reverse' } })
        .fromTo(initial.map((c) => c.card), { scale: 0.92 }, { scale: 1, duration: 1.2, ease: EASE.out, stagger: 0.1 })
        .fromTo(
          initial.map((c) => c.body),
          { y: 40, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.9, ease: EASE.out, stagger: 0.1 },
          0.2
        );
    }
    incoming.forEach((c) => {
      gsap.fromTo(
        c.card,
        { scale: 0.92 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: c.card, containerAnimation: tween, start: 'left right', end: 'left 55%', scrub: true },
        }
      );
      gsap.fromTo(
        c.body,
        { y: 40, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.9,
          ease: EASE.out,
          scrollTrigger: { trigger: c.card, containerAnimation: tween, start: 'left 80%', toggleActions: 'play none none reverse' },
        }
      );
    });

    ScrollTrigger.create({
      trigger: el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => el.classList.toggle('is-live', self.isActive),
    });

    ScrollTrigger.addEventListener('refreshInit', invalidate);
    ScrollTrigger.addEventListener('refresh', onRefresh);
    sync();

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', invalidate);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      el.classList.remove('is-pinned', 'is-live');
      cards.forEach((c) =>
        c.layers.forEach((l) => {
          l.sx = 0;
          renderLayer(l);
        })
      );
    };
  }

  function setupRow(animate) {
    active = -1;
    setActive(0);
    setProgress(0);

    let max = 0;
    let step = 1;
    const measureRow = () => {
      max = track.scrollWidth - track.clientWidth;
      step = cards[0].card.offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0) || 1;
    };
    const onRowScroll = () => {
      const p = max > 0 ? track.scrollLeft / max : 0;
      setProgress(p);
      if (p > 0.99) return setActive(total - 1);
      setActive(Math.round(track.scrollLeft / step));
    };
    const ro = new ResizeObserver(() => { measureRow(); onRowScroll(); });
    ro.observe(track);
    track.addEventListener('scroll', onRowScroll, { passive: true });
    measureRow();
    onRowScroll();

    if (animate) {
      gsap.from(
        cards.map((c) => c.card),
        {
          y: 48,
          opacity: 0,
          duration: 0.9,
          ease: EASE.out,
          stagger: 0.08,
          scrollTrigger: { trigger: track, start: 'top 85%', once: true },
        }
      );
    }

    return () => {
      track.removeEventListener('scroll', onRowScroll);
      ro.disconnect();
    };
  }

  function setupTilt(c) {
    const { card, inner, glare, layers } = c;
    const opts = { duration: 0.5, ease: 'power3' };
    const rotX = gsap.quickTo(inner, 'rotationX', opts);
    const rotY = gsap.quickTo(inner, 'rotationY', opts);
    const gx = gsap.quickTo(glare, 'x', { duration: 0.3, ease: 'power3' });
    const gy = gsap.quickTo(glare, 'y', { duration: 0.3, ease: 'power3' });
    const gOpacity = gsap.quickTo(glare, 'opacity', { duration: 0.4, ease: 'power2' });
    const shifts = layers.map((l) => {
      const o = { ...opts, onUpdate: () => renderLayer(l) };
      return { x: gsap.quickTo(l, 'px', o), y: gsap.quickTo(l, 'py', o), depth: l.depth };
    });

    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      const nx = clamp((e.clientX - r.left) / r.width, 0, 1) * 2 - 1;
      const ny = clamp((e.clientY - r.top) / r.height, 0, 1) * 2 - 1;
      rotY(nx * TILT_MAX);
      rotX(-ny * TILT_MAX);
      gx(e.clientX - r.left);
      gy(e.clientY - r.top);
      gOpacity(GLARE_MAX);
      shifts.forEach((s) => {
        s.x(-nx * s.depth * POINTER_SHIFT);
        s.y(-ny * s.depth * POINTER_SHIFT);
      });
    };
    const onLeave = () => {
      rotX(0);
      rotY(0);
      gOpacity(0);
      shifts.forEach((s) => {
        s.x(0);
        s.y(0);
      });
    };

    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    return () => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      gsap.set(inner, { clearProps: 'transform' });
      gsap.set(glare, { clearProps: 'transform,opacity' });
      layers.forEach((l) => {
        gsap.killTweensOf(l, 'px,py');
        l.px = 0;
        l.py = 0;
        renderLayer(l);
      });
    };
  }
}
