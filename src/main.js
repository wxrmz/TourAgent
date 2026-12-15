import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initScroll, scrollTo } from './core/scroll.js';
import { initMagnetic } from './core/magnetic.js';
import { initTrail } from './core/trail.js';
import { mount as preloader } from './sections/preloader/index.js';
import { mount as header } from './sections/header/index.js';
import { mount as hero } from './sections/hero/index.js';
import { mount as destinations } from './sections/destinations/index.js';
import { mount as about } from './sections/about/index.js';
import { mount as seasons } from './sections/seasons/index.js';
import { mount as tours } from './sections/tours/index.js';
import { mount as planner } from './sections/planner/index.js';
import { mount as reviews } from './sections/reviews/index.js';
import { mount as contact } from './sections/contact/index.js';
import { mount as footer } from './sections/footer/index.js';

history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
window.scrollTo(0, 0);

initScroll();
ScrollTrigger.clearScrollMemory('manual');
window.addEventListener('load', () => {
  ScrollTrigger.clearScrollMemory('manual');
  scrollTo(0, { immediate: true, offset: 0, force: true });
}, { once: true });

const LAST = 1e6;
const SECTION_SEL = '#header, main section, #footer';
ScrollTrigger.addEventListener('refreshInit', () => {
  const sections = [...document.querySelectorAll(SECTION_SEL)];
  const sectionIndex = (st) => {
    const t = st.trigger;
    if (!t || t === document.documentElement || t === document.body) return LAST;
    const i = sections.indexOf(t.closest(SECTION_SEL));
    return i === -1 ? LAST : i;
  };
  const order = new Map(ScrollTrigger.getAll().map((st) => [st, sectionIndex(st)]));
  ScrollTrigger.sort((a, b) => order.get(a) - order.get(b));
});

const sections = { preloader, header, hero, destinations, about, seasons, tours, planner, reviews, contact, footer };

for (const [name, mount] of Object.entries(sections)) {
  const el = document.getElementById(name);
  if (!el) continue;
  try {
    mount(el);
  } catch (err) {
    console.error(`[atlas] failed to mount section "${name}"`, err);
  }
}

initTrail();
initMagnetic();

document.fonts.ready.then(() => ScrollTrigger.refresh(true));

if (typeof ResizeObserver !== 'undefined') {
  let lastHeight = document.body.offsetHeight;
  ScrollTrigger.addEventListener('refresh', () => {
    lastHeight = document.body.offsetHeight;
  });
  new ResizeObserver(() => {
    const h = document.body.offsetHeight;
    if (h === lastHeight || ScrollTrigger.isRefreshing) return;
    lastHeight = h;
    ScrollTrigger.refresh(true);
  }).observe(document.body);
}
