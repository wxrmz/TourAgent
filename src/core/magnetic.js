import { gsap } from 'gsap';
import { reducedMotion, finePointer } from './motion.js';

const MAGNET_SEL = '.btn, [data-magnetic]';

let inited = false;

export function initMagnetic() {
  if (inited || !finePointer || reducedMotion) return;
  inited = true;

  const movers = new WeakMap();
  let active = null;

  const getMover = (el) => {
    let m = movers.get(el);
    if (!m) {
      m = {
        x: gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' }),
      };
      movers.set(el, m);
    }
    return m;
  };

  const release = (el) => {
    movers.delete(el);
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.9,
      ease: 'elastic.out(1,.4)',
      overwrite: 'auto',
      onComplete: () => {
        if (active !== el) el.style.transition = el.dataset.magnetTransition || '';
      },
    });
  };

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const el = e.target && e.target.closest ? e.target.closest(MAGNET_SEL) : null;
      if (el !== active) {
        if (active) release(active);
        active = el;
        if (el) {
          if (!('magnetTransition' in el.dataset)) el.dataset.magnetTransition = el.style.transition || '';
          el.style.transition = 'background .3s var(--ease-out), color .3s var(--ease-out), border-color .3s var(--ease-out)';
        }
      }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cur = gsap.getProperty(el, 'x') || 0;
      const curY = gsap.getProperty(el, 'y') || 0;
      const cx = r.left - cur + r.width / 2;
      const cy = r.top - curY + r.height / 2;
      const m = getMover(el);
      m.x((e.clientX - cx) * 0.3);
      m.y((e.clientY - cy) * 0.3);
    },
    { passive: true },
  );

  document.addEventListener('mouseleave', () => {
    if (active) release(active);
    active = null;
  });
}
