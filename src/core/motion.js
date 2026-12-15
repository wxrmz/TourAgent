const mq = (q) => typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q).matches : false;

export const reducedMotion = mq('(prefers-reduced-motion: reduce)');
export const finePointer = mq('(pointer: fine)');

export const EASE = { out: 'power3.out', inOut: 'power2.inOut', expo: 'expo.out' };

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export function onReady(cb) {
  if (document.documentElement.classList.contains('is-ready')) {
    cb();
  } else {
    window.addEventListener('app:ready', () => cb(), { once: true });
  }
}
