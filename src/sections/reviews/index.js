import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reducedMotion, finePointer, clamp, lerp } from '../../core/motion.js';
import { REVIEWS, tripLine } from './data.js';
import { postcardHTML } from './postcard.js';
import html from './reviews.html?raw';
import './reviews.css';

const AUTOPLAY = 7;
const pad2 = (n) => String(n).padStart(2, '0');

function pos(k) {
  if (k === 0) return { x: 0, y: 0, rotation: -1, scale: 1, opacity: 1 };
  const d = Math.min(k, 3);
  return {
    x: 0,
    y: d * 10,
    rotation: (d % 2 ? 1 : -1) * (2 + d),
    scale: 1 - d * 0.03,
    opacity: k >= 4 ? 0 : 1,
  };
}
const noOpacity = (p) => {
  const { opacity: _o, ...rest } = p;
  return rest;
};

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'reviews-title');

  const count = REVIEWS.length;
  const stack = el.querySelector('.reviews__stack');
  stack.innerHTML = REVIEWS.map(postcardHTML).join('');
  const cards = [...stack.children];

  const live = el.querySelector('.reviews__quote');
  const textEl = el.querySelector('[data-text]');
  const meta = el.querySelector('.reviews__meta');
  const authorEl = el.querySelector('[data-author]');
  const tripEl = el.querySelector('[data-trip]');
  const posEl = el.querySelector('[data-pos]');
  const currentEl = el.querySelector('[data-current]');
  const fill = el.querySelector('.reviews__progress-fill');
  const [prevBtn, nextBtn] = el.querySelectorAll('.reviews__btn');
  el.querySelector('[data-total]').textContent = pad2(count);
  el.querySelector('.reviews__sizers').innerHTML = REVIEWS.map((r) => `<p>${r.text}</p>`).join('');

  const order = REVIEWS.map((_, i) => i);
  let busy = false;
  let pending = null;
  let entered = reducedMotion;

  const setZ = () => order.forEach((ci, k) => (cards[ci].style.zIndex = String(count - k)));
  const layoutInstant = () => {
    setZ();
    order.forEach((ci, k) => gsap.set(cards[ci], pos(k)));
  };

  let split = null;
  let textTweens = [];

  function fillQuote(r, i) {
    textEl.textContent = r.text;
    authorEl.textContent = r.name;
    tripEl.textContent = tripLine(r);
    posEl.textContent = `Отзыв ${i + 1} из ${count}.`;
  }

  function stopText() {
    textTweens.forEach((t) => t.kill());
    textTweens = [];
    if (split) split.revert();
    split = null;
  }

  function showQuote(i) {
    const r = REVIEWS[i];
    currentEl.textContent = pad2(i + 1);
    stopText();
    if (reducedMotion) {
      fillQuote(r, i);
      return;
    }
    const outSplit = (split = SplitText.create(textEl, { type: 'lines', mask: 'lines' }));
    const out = gsap.timeline({
      onComplete: () => {
        outSplit.revert();
        fillQuote(r, i);
        const inSplit = (split = SplitText.create(textEl, { type: 'lines', mask: 'lines' }));
        textTweens.push(
          gsap.from(inSplit.lines, {
            y: 24,
            opacity: 0,
            duration: 0.6,
            ease: 'expo.out',
            stagger: 0.06,
            onComplete: () => {
              inSplit.revert();
              if (split === inSplit) split = null;
            },
          }),
          gsap.to(meta, { opacity: 1, duration: 0.4, ease: 'power2.out', delay: 0.1 }),
        );
      },
    });
    out
      .to(outSplit.lines, { y: -16, opacity: 0, duration: 0.3, ease: 'power2.in', stagger: 0.03 }, 0)
      .to(meta, { opacity: 0, duration: 0.25, ease: 'power2.in' }, 0);
    textTweens.push(out);
  }

  function finish() {
    busy = false;
    setZ();
    if (pending) {
      const p = pending;
      pending = null;
      go(p.dir, p);
    }
  }

  function go(dir, { source = 'user', flingDir = -1 } = {}) {
    if (busy) {
      pending = { dir, source };
      return;
    }
    live.setAttribute('aria-live', source === 'auto' ? 'off' : 'polite');
    if (dir > 0) next(flingDir);
    else prev();
    showQuote(order[0]);
    restartAutoplay();
  }

  function next(flingDir) {
    const topIdx = order.shift();
    order.push(topIdx);
    const top = cards[topIdx];
    if (!entered) {
      setZ();
      return;
    }
    if (reducedMotion) {
      layoutInstant();
      return;
    }
    busy = true;
    gsap.killTweensOf(cards);
    setZ();
    top.style.zIndex = String(count + 1);
    const w = top.offsetWidth;
    const bottom = pos(count - 1);
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(top, { x: flingDir * w * 1.2, rotation: flingDir * 20, duration: 0.35, ease: 'power2.in' }, 0)
      .to(top, { opacity: 0, duration: 0.15, ease: 'none' }, 0.2)
      .add(() => {
        top.style.zIndex = '1';
        gsap.set(top, { ...bottom, y: bottom.y - 12, scale: bottom.scale - 0.03, opacity: 0 });
      }, 0.35)
      .to(top, { ...bottom, duration: 0.4, ease: 'power3.out' }, 0.36);
    order.forEach((ci, k) => {
      if (ci === topIdx) return;
      tl.to(cards[ci], { ...pos(k), duration: 0.6, ease: 'power3.out' }, 0.08 + k * 0.03);
    });
  }

  function prev() {
    const ci = order.pop();
    order.unshift(ci);
    const card = cards[ci];
    if (!entered) {
      setZ();
      return;
    }
    if (reducedMotion) {
      layoutInstant();
      return;
    }
    busy = true;
    gsap.killTweensOf(cards);
    setZ();
    card.style.zIndex = String(count + 1);
    const w = card.offsetWidth;
    gsap.set(card, { x: -w * 1.2, y: 0, rotation: -20, scale: 1, opacity: 0 });
    const tl = gsap.timeline({ onComplete: finish });
    tl.to(card, { opacity: 1, duration: 0.2, ease: 'none' }, 0).to(
      card,
      { ...noOpacity(pos(0)), duration: 0.6, ease: 'power3.out' },
      0,
    );
    order.forEach((oi, k) => {
      if (k === 0) return;
      tl.to(cards[oi], { ...pos(k), duration: 0.6, ease: 'power3.out' }, 0.04 + k * 0.03);
    });
  }

  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));
  stack.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  });

  let drag = null;

  stack.addEventListener('pointerdown', (e) => {
    if (busy || !entered || drag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const card = cards[order[0]];
    gsap.killTweensOf(card);
    drag = {
      id: e.pointerId,
      card,
      sx: e.clientX,
      sy: e.clientY,
      x0: gsap.getProperty(card, 'x'),
      y0: gsap.getProperty(card, 'y'),
      x: gsap.getProperty(card, 'x'),
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
    };
    try {
      stack.setPointerCapture(e.pointerId);
    } catch (_) {
    }
    stack.classList.add('is-dragging');
    pauses.drag = true;
    syncAutoplay();
  });

  stack.addEventListener('pointermove', (e) => {
    if (drag) {
      if (e.pointerId !== drag.id) return;
      const now = performance.now();
      const dt = Math.max(1, now - drag.lastT);
      drag.vx = lerp(drag.vx, ((e.clientX - drag.lastX) / dt) * 1000, 0.5);
      drag.lastX = e.clientX;
      drag.lastT = now;
      const x = drag.x0 + e.clientX - drag.sx;
      const y = drag.y0 + e.clientY - drag.sy;
      drag.x = x;
      gsap.set(drag.card, { x, y, rotation: -1 + x * 0.05 });
      return;
    }
    hover(e);
  });

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { card, x } = drag;
    const vx = performance.now() - drag.lastT > 100 ? 0 : drag.vx;
    drag = null;
    stack.classList.remove('is-dragging');
    pauses.drag = false;
    const w = card.offsetWidth;
    const fast = Math.abs(vx) > 700 && Math.abs(x) > 12 && Math.sign(vx) === Math.sign(x);
    if (e.type !== 'pointercancel' && (Math.abs(x) > w * 0.3 || fast)) {
      go(1, { flingDir: Math.sign(x) || -1 });
    } else {
      const rest = noOpacity(pos(0));
      if (reducedMotion) gsap.set(card, rest);
      else gsap.to(card, { ...rest, duration: 0.7, ease: 'elastic.out(1, 0.6)' });
      syncAutoplay();
    }
  };
  stack.addEventListener('pointerup', endDrag);
  stack.addEventListener('pointercancel', endDrag);
  stack.addEventListener('lostpointercapture', endDrag);
  stack.addEventListener('dragstart', (e) => e.preventDefault());

  const canHover = finePointer && !reducedMotion;
  function hover(e) {
    if (!canHover || e.pointerType !== 'mouse' || busy || !entered) return;
    const r = stack.getBoundingClientRect();
    const rel = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
    gsap.to(cards[order[0]], { y: -6, rotation: -1 + rel * 3, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
  }
  stack.addEventListener('pointerleave', (e) => {
    if (!canHover || e.pointerType !== 'mouse' || drag || busy || !entered) return;
    gsap.to(cards[order[0]], { y: 0, rotation: -1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
  });

  const pauses = { hover: false, focus: false, drag: false, offscreen: true, entering: !reducedMotion };
  const auto = reducedMotion
    ? null
    : gsap.fromTo(
        fill,
        { scaleX: 0 },
        { scaleX: 1, duration: AUTOPLAY, ease: 'none', paused: true, onComplete: () => go(1, { source: 'auto' }) },
      );

  function syncAutoplay() {
    if (!auto) return;
    if (Object.values(pauses).some(Boolean)) auto.pause();
    else if (auto.progress() < 1) auto.play();
  }
  function restartAutoplay() {
    if (!auto) return;
    auto.pause(0);
    syncAutoplay();
  }

  const inner = el.querySelector('.reviews__inner');
  inner.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    pauses.hover = true;
    syncAutoplay();
  });
  inner.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    pauses.hover = false;
    syncAutoplay();
  });
  inner.addEventListener('focusin', (e) => {
    pauses.focus = e.target.matches(':focus-visible');
    syncAutoplay();
  });
  inner.addEventListener('focusout', (e) => {
    if (inner.contains(e.relatedTarget)) return;
    pauses.focus = false;
    syncAutoplay();
  });

  ScrollTrigger.create({
    trigger: el,
    start: 'top 80%',
    end: 'bottom 20%',
    onToggle: (self) => {
      pauses.offscreen = !self.isActive;
      syncAutoplay();
    },
  });

  fillQuote(REVIEWS[0], 0);
  currentEl.textContent = pad2(1);

  if (reducedMotion) {
    layoutInstant();
    return;
  }

  const quoteParts = [el.querySelector('.reviews__mark'), el.querySelector('.reviews__text'), meta, el.querySelector('.reviews__nav')];
  setZ();
  gsap.set(cards, { x: 0, y: 40, rotation: 0, scale: 0.92, opacity: 0 });
  gsap.set(quoteParts, { y: 32, opacity: 0 });

  ScrollTrigger.create({
    trigger: el.querySelector('.reviews__body'),
    start: () => (window.matchMedia('(max-width: 767px)').matches ? 'top 95%' : 'top 75%'),
    once: true,
    onEnter: () => {
      busy = true;
      const tl = gsap.timeline({
        onComplete: () => {
          entered = true;
          pauses.entering = false;
          syncAutoplay();
          finish();
        },
      });
      [...order].reverse().forEach((ci, j) => {
        tl.to(cards[ci], { ...pos(order.indexOf(ci)), duration: 0.9, ease: 'power3.out' }, j * 0.08);
      });
      tl.to(quoteParts, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.1);
    },
  });
}
