import html from './preloader.html?raw';
import './preloader.css';
import { gsap } from 'gsap';
import { lockScroll } from '../../core/scroll.js';
import { reducedMotion } from '../../core/motion.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fontsReady(cap) {
  const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  return Promise.race([ready.catch(() => {}), wait(cap)]);
}

function finish(el) {
  el.style.display = 'none';
  el.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.add('is-ready');
  lockScroll(false);
  window.dispatchEvent(new Event('app:ready'));
}

export function mount(el) {
  el.innerHTML = html;
  lockScroll(true);

  const num = el.querySelector('.preloader__num');
  const fill = el.querySelector('.preloader__fill');
  const inner = el.querySelector('.preloader__inner');
  const needle = el.querySelector('.preloader__needle');

  if (reducedMotion) {
    fontsReady(1000).then(() => {
      num.textContent = '100';
      gsap.set(fill, { scaleX: 1 });
      gsap.to(el, { autoAlpha: 0, duration: 0.3, ease: 'none', onComplete: () => finish(el) });
    });
    return;
  }

  const spin = gsap.to(needle, { rotation: 360, svgOrigin: '50 50', duration: 1.4, ease: 'none', repeat: -1 });

  let fontsDone = false;
  const fonts = fontsReady(3000).then(() => {
    fontsDone = true;
    if (progress.paused()) progress.resume();
  });

  const state = { p: 0 };
  const progress = gsap.to(state, {
    p: 100,
    duration: 1.6,
    ease: 'power2.inOut',
    onUpdate() {
      num.textContent = String(Math.round(state.p));
      fill.style.transform = `scaleX(${state.p / 100})`;
      if (!fontsDone && state.p >= 90 && state.p < 100) progress.pause();
    },
  });

  const counted = new Promise((resolve) => progress.eventCallback('onComplete', resolve));

  Promise.all([counted, fonts]).then(() => {
    spin.kill();
    const r = gsap.getProperty(needle, 'rotation') || 0;
    const north = Math.ceil(r / 360) * 360 + 360;
    gsap
      .timeline({ onComplete: () => finish(el) })
      .to(needle, { rotation: north, svgOrigin: '50 50', duration: 0.6, ease: 'power3.out' })
      .to(inner, { y: -30, autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, 0.25)
      .fromTo(
        el,
        { clipPath: 'inset(0% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' },
        '>-0.05'
      );
  });
}
