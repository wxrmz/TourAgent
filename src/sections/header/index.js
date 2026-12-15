import html from './header.html?raw';
import './header.css';
import { gsap } from 'gsap';
import { lockScroll, onScroll } from '../../core/scroll.js';
import { reducedMotion, finePointer, onReady } from '../../core/motion.js';

const SCROLL_THRESHOLD = 40;
const DESKTOP_QUERY = '(min-width: 1024px)';
const FOCUSABLE = 'a[href], button:not([disabled])';

export function mount(el) {
  el.innerHTML = html;

  const bar = el.querySelector('.header__bar');
  const list = el.querySelector('.header__list');
  const indicator = el.querySelector('.header__indicator');
  const links = [...el.querySelectorAll('.header__link')];
  const burger = el.querySelector('.header__burger');
  const panel = el.querySelector('.header__panel');
  const fav = el.querySelector('.header__fav');
  const favCount = el.querySelector('.header__fav-count');

  const applyScroll = ({ scroll }) => el.classList.toggle('is-scrolled', scroll > SCROLL_THRESHOLD);
  applyScroll({ scroll: window.scrollY });
  onScroll(applyScroll);

  let active = null;
  let hovered = null;
  const placeIndicator = () => {
    const target = hovered ?? active;
    const link = target ? links.find((a) => a.getAttribute('href') === target) : null;
    links.forEach((a) => {
      a.classList.toggle('is-on', a === link);
      if (a.getAttribute('href') === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    if (!link) {
      indicator.style.opacity = '0';
      return;
    }
    indicator.style.width = `${link.offsetWidth}px`;
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
    indicator.style.opacity = '1';
  };

  links.forEach((a) => {
    const href = a.getAttribute('href');
    a.addEventListener('mouseenter', () => { hovered = href; placeIndicator(); });
    a.addEventListener('focus', () => { hovered = href; placeIndicator(); });
    a.addEventListener('blur', () => { hovered = null; placeIndicator(); });
  });
  list.addEventListener('mouseleave', () => { hovered = null; placeIndicator(); });

  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const visible = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const href = `#${e.target.id}`;
        if (e.isIntersecting) visible.add(href);
        else visible.delete(href);
      });
      const next = links.map((a) => a.getAttribute('href')).find((h) => visible.has(h)) ?? null;
      if (next !== active) {
        active = next;
        placeIndicator();
      }
    },
    { rootMargin: '-45% 0px -54% 0px' }
  );
  sections.forEach((s) => io.observe(s));
  window.addEventListener('resize', placeIndicator);
  document.fonts?.ready.then(placeIndicator);

  const logo = el.querySelector('.header__logo');
  const needle = el.querySelector('.header__needle');
  if (!reducedMotion) {
    const spin = () => {
      const r = gsap.getProperty(needle, 'rotation') || 0;
      const north = Math.ceil(r / 360) * 360 + 720;
      gsap.to(needle, { rotation: north, svgOrigin: '50 50', duration: 1.3, ease: 'power3.out', overwrite: true });
    };
    if (finePointer) logo.addEventListener('mouseenter', spin);
    logo.addEventListener('focus', spin);
  }

  if (!reducedMotion) {
    gsap.set(bar, { opacity: 0 });
    onReady(() => gsap.to(bar, { opacity: 1, duration: 0.8, ease: 'power2.out', delay: 0.2, clearProps: 'opacity' }));
  }

  let favTotal = 0;
  window.addEventListener('favorites:change', (e) => {
    const count = Math.max(0, Number(e.detail && e.detail.count) || 0);
    if (count === favTotal) return;
    favTotal = count;
    favCount.textContent = String(count);
    favCount.hidden = count === 0;
    fav.setAttribute('aria-label', `Избранное: ${count}`);
    if (count > 0 && !reducedMotion) {
      gsap.killTweensOf(favCount);
      gsap
        .timeline()
        .to(favCount, { scale: 1.3, duration: 0.16, ease: 'power2.out' })
        .to(favCount, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
    }
  });

  let open = false;
  panel.inert = true;

  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu(true);
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [burger, ...panel.querySelectorAll(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    const current = document.activeElement;
    const inside = items.includes(current);
    if (e.shiftKey && (current === first || !inside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (current === last || !inside)) {
      e.preventDefault();
      first.focus();
    }
  };

  function openMenu() {
    if (open) return;
    open = true;
    panel.classList.remove('is-nav');
    panel.classList.add('is-open');
    panel.inert = false;
    panel.setAttribute('aria-hidden', 'false');
    el.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');
    lockScroll(true);
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => panel.querySelector(FOCUSABLE)?.focus({ preventScroll: true }));
  }

  function closeMenu(restoreFocus) {
    if (!open) return;
    open = false;
    panel.classList.remove('is-open');
    panel.inert = true;
    panel.setAttribute('aria-hidden', 'true');
    el.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    lockScroll(false);
    document.removeEventListener('keydown', onKey);
    if (restoreFocus) burger.focus({ preventScroll: true });
  }

  burger.addEventListener('click', () => (open ? closeMenu(false) : openMenu()));

  panel.addEventListener('click', (e) => {
    if (!e.target.closest('a')) return;
    panel.classList.add('is-nav');
    closeMenu(false);
  });

  window.matchMedia(DESKTOP_QUERY).addEventListener('change', (e) => {
    if (e.matches) closeMenu(false);
  });
}
