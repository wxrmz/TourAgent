import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { reducedMotion, finePointer } from './motion.js';

gsap.registerPlugin(ScrollTrigger, Flip, SplitText);

let lenis = null;

export function getLenis() {
  return lenis;
}

export function initScroll() {
  if (!reducedMotion && finePointer && !lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const bar = document.querySelector('.scroll-progress');
  if (bar) {
    const setBar = gsap.quickSetter(bar, 'scaleX');
    ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setBar(self.progress),
    });
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    scrollTo(target);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  return lenis;
}

const EXTRA_OFFSET = { reviews: 40, contact: 40 };

export function scrollTo(target, opts = {}) {
  if (lenis) {
    const id = typeof target === 'string' ? target.replace(/^#/, '') : target && target.id;
    lenis.scrollTo(target, { offset: -4 + (EXTRA_OFFSET[id] || 0), duration: 1.4, ...opts });
    return;
  }
  const behavior = reducedMotion || opts.immediate ? 'auto' : 'smooth';
  if (typeof target === 'number') return window.scrollTo({ top: target + (opts.offset || 0), behavior });
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  const offset = opts.offset ?? -4 + (EXTRA_OFFSET[el.id] || 0);
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior });
}

export function lockScroll(lock) {
  if (lenis) lock ? lenis.stop() : lenis.start();
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}

export function onScroll(cb) {
  if (lenis) {
    const handler = (l) => cb({ scroll: l.scroll, velocity: l.velocity, direction: l.direction });
    return lenis.on('scroll', handler);
  }
  let lastY = window.scrollY;
  const handler = () => {
    const y = window.scrollY;
    const direction = y > lastY ? 1 : y < lastY ? -1 : 0;
    lastY = y;
    cb({ scroll: y, velocity: 0, direction });
  };
  window.addEventListener('scroll', handler, { passive: true });
  return () => window.removeEventListener('scroll', handler);
}
