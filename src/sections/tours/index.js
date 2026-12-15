import html from './tours.html?raw';
import './tours.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { reducedMotion } from '../../core/motion.js';
import { scrollTo, getLenis } from '../../core/scroll.js';
import { TOURS, CATEGORIES } from './data.js';
import { coverSVG } from './covers.js';
import * as wa from '../../core/wa.js';
import { plural } from '../../core/format.js';

const STORE_KEY = 'atlas:favorites';

const ICONS = {
  calendar: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>',
  moon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M13.5 9.8A5.8 5.8 0 0 1 6.2 2.5a5.8 5.8 0 1 0 7.3 7.3Z"/></svg>',
  star: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="m8 1.3 2 4.2 4.6.6-3.4 3.2.9 4.5L8 11.6l-4.1 2.2.9-4.5L1.4 6.1 6 5.5Z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2Z" stroke-linejoin="round"/></svg>',
};

const fmt = (n) => n.toLocaleString('ru-RU') + ' ₽';

function loadFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
    if (Array.isArray(raw)) return new Set(raw.filter((id) => TOURS.some((t) => t.id === id)));
  } catch (_) { }
  return new Set();
}

function saveFavorites(set) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify([...set]));
  } catch (_) { }
}

function emitFavorites(set) {
  window.dispatchEvent(new CustomEvent('favorites:change', { detail: { count: set.size } }));
}

function cardHTML(t, isFav) {
  const old = t.oldPrice ? `<s class="tour-card__old"><span class="sr-only">Было </span>${fmt(t.oldPrice)}</s>` : '';
  const badge = t.badge ? `<span class="tour-card__badge">${t.badge}</span>` : '';
  const nightsWord = plural(t.nights, ['ночь', 'ночи', 'ночей']);
  return `<li class="tours__item" data-cat="${t.cat}">
    <article class="tour-card" aria-labelledby="tour-${t.id}">
      <div class="tour-card__cover">
        ${coverSVG(t.cat, t.hues, `tc-${t.id}`, `${t.title}, ${t.place}`)}
        ${badge}
        <button type="button" class="tour-card__fav" aria-pressed="${isFav}" aria-label="Добавить в избранное: ${t.title}" data-id="${t.id}">${ICONS.heart}</button>
      </div>
      <div class="tour-card__body">
        <div>
          <h3 class="tour-card__title" id="tour-${t.id}"><button type="button" class="tour-card__pick" data-id="${t.id}" aria-label="${t.title} — рассчитать в планировщике">${t.title}</button></h3>
          <p class="tour-card__place">${t.place}</p>
        </div>
        <p class="tour-card__meta">
          <span>${ICONS.calendar}${t.dates}</span>
          <span>${ICONS.moon}${t.nights} ${nightsWord}</span>
          <span class="is-rating">${ICONS.star}<span class="sr-only">Рейтинг </span>${t.rating.toFixed(1).replace('.', ',')}</span>
        </p>
        <p class="tour-card__price">
          <span class="tour-card__now">${fmt(t.price)}</span>
          ${old}
          <span class="tour-card__per">за человека</span>
        </p>
      </div>
    </article>
  </li>`;
}

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'tours-title');

  const favorites = loadFavorites();
  const chipsWrap = el.querySelector('.tours__chips');
  const pill = el.querySelector('.tours__pill');
  const grid = el.querySelector('.tours__grid');

  chipsWrap.insertAdjacentHTML(
    'beforeend',
    CATEGORIES.map(
      (c, i) => `<button type="button" class="tours__chip" data-cat="${c.id}" aria-pressed="${i === 0}">${c.label}</button>`,
    ).join(''),
  );
  grid.innerHTML = TOURS.map((t) => cardHTML(t, favorites.has(t.id))).join('');

  const chips = [...chipsWrap.querySelectorAll('.tours__chip')];
  const items = [...grid.querySelectorAll('.tours__item')];
  let active = 'all';
  let flipTl = null;

  const STEP = 3;
  const moreBtn = el.querySelector('.tours__more');
  const nextSection = el.nextElementSibling;
  const lift = (on) => {
    el.style.zIndex = on ? 'auto' : '';
    if (nextSection) nextSection.style.zIndex = on ? '2' : '';
  };
  const moreLabel = moreBtn.querySelector('.tours__more-label');
  const moreStack = moreBtn.querySelector('.tours__more-stack');
  let moreTl = null;
  let revealTriggers = [];
  let morphs = [];
  let stackUid = 0;
  const capped = () => items.filter((li) => li.classList.contains('is-capped'));
  const setLabel = (all, animate = false) => {
    moreBtn.setAttribute('aria-expanded', String(all));
    const text = all ? 'Свернуть' : 'Показать ещё';
    const cur = moreLabel.querySelector('span:not(.is-old)');
    if (cur.textContent === text) return;
    morphs.forEach((a) => a.cancel());
    morphs = [];
    moreLabel.querySelectorAll('.is-old').forEach((n) => n.remove());
    const fresh = document.createElement('span');
    fresh.textContent = text;
    if (!animate || reducedMotion || moreBtn.hidden) return cur.replaceWith(fresh);
    const [pl, pr] = moreBtn.querySelectorAll('.tours__more-pill');
    const from = pr.getBoundingClientRect().right - pl.getBoundingClientRect().left;
    cur.classList.add('is-old');
    cur.setAttribute('aria-hidden', 'true');
    moreLabel.append(fresh);
    const half = (from - moreBtn.offsetWidth) / 2;
    const glide = { duration: 650, easing: 'cubic-bezier(.65, 0, .35, 1)' };
    moreBtn.querySelectorAll('[data-morph]').forEach((n) => {
      const dx = n.dataset.morph === 'l' ? -half : half;
      morphs.push(n.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], glide));
    });
    const out = cur.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], {
      duration: 260, easing: 'cubic-bezier(.55, 0, 1, .45)', fill: 'forwards',
    });
    out.onfinish = () => cur.remove();
    morphs.push(out, fresh.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {
      duration: 420, delay: half < 0 ? 380 : 240, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards',
    }));
  };
  const circles = [...Array(STEP)].map(() => moreStack.appendChild(document.createElement('i')));
  let stackKey = '';
  const fillStack = (animate = false) => {
    const next = capped().slice(0, STEP);
    const shown = next.length ? next : items.slice(STEP, STEP * 2);
    const key = shown.map((li) => items.indexOf(li)).join();
    if (key === stackKey) return;
    stackKey = key;
    circles.forEach((c, k) => {
      const t = TOURS[items.indexOf(shown[k])];
      if (!t) return void (c.innerHTML = '');
      c.insertAdjacentHTML('beforeend', coverSVG(t.cat, t.hues, `tm-${t.id}-${++stackUid}`));
      const fresh = c.lastElementChild;
      const drop = () => c.lastElementChild === fresh && [...c.children].forEach((n) => n !== fresh && n.remove());
      if (!animate || reducedMotion || c.children.length < 2) return drop();
      fresh.animate([{ opacity: 0, transform: 'scale(1.35) rotate(-12deg)' }, { opacity: 1, transform: 'none' }], {
        duration: 480, delay: 200 + k * 70, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards',
      }).onfinish = drop;
    });
  };
  const capTo = (n, animate = false) => {
    items.forEach((li, k) => li.classList.toggle('is-capped', active === 'all' && k >= n));
    moreBtn.hidden = active !== 'all';
    setLabel(!capped().length, animate);
    fillStack(animate);
  };
  let pressAt = 0;
  moreBtn.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    pressAt = performance.now();
    moreBtn.setAttribute('data-press', '');
  });
  const pressEnd = (e) => {
    if (e.pointerType === 'mouse') return;
    setTimeout(() => moreBtn.removeAttribute('data-press'), Math.max(0, 250 - (performance.now() - pressAt)));
  };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => moreBtn.addEventListener(t, pressEnd));
  capTo(STEP);
  const endMore = () => {
    for (let t = moreTl; t; t = moreTl === t ? null : moreTl) t.progress(1);
    moreTl = null;
    gsap.getTweensOf([el, moreBtn, el.nextElementSibling]).forEach((t) => t.progress(1));
    wa.finish([moreBtn, el.nextElementSibling].filter(Boolean));
  };

  moreBtn.addEventListener('click', () => {
    if (moreTl) return;
    const collapsing = !capped().length;
    if (reducedMotion) {
      if (collapsing) capTo(STEP);
      else { capped().slice(0, STEP).forEach((li) => li.classList.remove('is-capped')); setLabel(!capped().length); fillStack(); }
      ScrollTrigger.refresh(true);
      return;
    }
    gsap.killTweensOf(items);
    wa.finish(items);

    const GROW = { duration: 0.8, ease: 'power3.inOut' };
    const below = [moreBtn, el.nextElementSibling].filter(Boolean);

    if (!collapsing) {
      const next = capped().slice(0, STEP);
      revealTriggers.filter((t) => next.includes(t.trigger)).forEach((t) => t.kill());
      const from = grid.offsetHeight;
      next.forEach((li) => li.classList.remove('is-capped'));
      setLabel(!capped().length, true);
      fillStack(true);
      const d = grid.offsetHeight - from;
      lift(true);
      wa.from(below, { y: -d }, GROW).finished.then((done) => done && lift(false));
      const rise = wa.from(next, { opacity: 0, y: 90, scale: 0.9, rotate: (i) => (i % 2 ? 3 : -3) }, {
        duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.15,
      });
      moreTl = { progress: () => rise.anims.forEach((a) => a.finish()) };
      rise.finished.then(() => { moreTl = null; ScrollTrigger.refresh(true); });
      return;
    }

    const extra = items.slice(STEP);
    setLabel(false, true);
    const from = grid.offsetHeight;
    extra.forEach((li) => li.classList.add('is-capped'));
    const d = from - grid.offsetHeight;
    extra.forEach((li) => li.classList.remove('is-capped'));
    const lenis = getLenis();
    const startY = lenis ? lenis.scroll : window.scrollY;
    let follow = true;
    const userEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const release = () => {
      follow = false;
      userEvents.forEach((t) => window.removeEventListener(t, release, true));
    };
    requestAnimationFrame(() => userEvents.forEach((t) => window.addEventListener(t, release, { capture: true, passive: true })));

    const FADE = 0.25;
    const LEAD = FADE;
    const T = Math.min(1.4, 0.5 + d / 2000);
    const ease = gsap.parseEase('sine.inOut');
    const timeAt = (px) => {
      let lo = 0, hi = 1;
      for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (ease(m) * d < px) lo = m; else hi = m; }
      return hi * T;
    };
    const gap = parseFloat(getComputedStyle(grid).rowGap) || 0;
    const shrink = { d: 0 };
    lift(true);
    moreTl = gsap.timeline({
      onComplete: () => {
        release();
        moreTl = null;
        capTo(STEP, true);
        lift(false);
        gsap.set(extra, { clearProps: 'opacity,transform' });
        gsap.set(below, { clearProps: 'transform' });
        ScrollTrigger.refresh(true);
      },
    });
    let passed = 0;
    [...extra].reverse().forEach((li, j) => {
      const end = LEAD + timeAt(Math.min(d, passed + gap));
      moreTl.to(li, { opacity: 0, y: -16, scale: 0.92, rotate: j % 2 ? 2 : -2, duration: FADE, ease: 'power2.in', force3D: true }, Math.max(0, end - FADE));
      passed += li.offsetHeight + gap;
    });
    moreTl.to(shrink, {
      d,
      duration: T,
      ease: 'sine.inOut',
      onUpdate: () => {
        gsap.set(below, { y: -shrink.d, force3D: true });
        if (!follow) return;
        if (lenis) lenis.scrollTo(startY - shrink.d, { immediate: true, force: true });
        else window.scrollTo(0, startY - shrink.d);
      },
    }, LEAD);
  });

  const movePill = (instant) => {
    const chip = chips.find((c) => c.dataset.cat === active);
    if (!chip) return;
    const props = { x: chip.offsetLeft, y: chip.offsetTop, width: chip.offsetWidth, height: chip.offsetHeight };
    if (instant || reducedMotion) gsap.set(pill, props);
    else gsap.to(pill, { ...props, duration: 0.5, ease: 'power3.out', overwrite: true });
  };
  movePill(true);
  chipsWrap.classList.add('has-pill');
  document.fonts?.ready.then(() => movePill(true));
  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => movePill(true));
  });

  let swapTl = null;
  const heightDur = (from, to) => Math.min(1.1, 0.45 + Math.abs(to - from) / 1800);

  const swapCards = (matches) => {
    const fromH = grid.offsetHeight;
    const leaving = items.filter((li) => li.style.display !== 'none');
    const entering = items.filter(matches);
    grid.style.height = `${fromH}px`;
    let heightTw = null;

    swapTl = gsap.timeline({
      onComplete: () => {
        swapTl = null;
        const done = () => {
          grid.style.height = '';
          ScrollTrigger.refresh(true);
        };
        if (heightTw?.isActive()) heightTw.eventCallback('onComplete', done);
        else done();
      },
    });
    swapTl
      .to(leaving, { opacity: 0, y: -24, scale: 0.97, duration: 0.3, ease: 'power2.in', stagger: 0.05 })
      .add(() => {
        leaving.forEach((li) => { li.style.display = 'none'; });
        gsap.set(leaving, { clearProps: 'opacity,transform' });
        entering.forEach((li) => { li.style.display = ''; });
        grid.style.height = '';
        const toH = grid.offsetHeight;
        grid.style.height = `${fromH}px`;
        heightTw = gsap.to(grid, { height: toH, duration: heightDur(fromH, toH), ease: 'power2.inOut' });
      })
      .fromTo(
        entering,
        { opacity: 0, y: 40, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', stagger: 0.08, clearProps: 'opacity,transform' },
      );
  };

  const applyFilter = (cat) => {
    if (cat === active) return;
    endMore();
    const prev = active;
    active = cat;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === cat)));
    movePill(false);

    const matches = (li) => cat === 'all' || li.dataset.cat === cat;

    if (reducedMotion) {
      items.forEach((li) => { li.style.display = matches(li) ? '' : 'none'; });
      capTo(STEP);
      ScrollTrigger.refresh();
      return;
    }

    if (swapTl) swapTl.progress(1).kill();
    gsap.killTweensOf(grid);

    if (prev !== 'all' && cat !== 'all') {
      if (flipTl) flipTl.progress(1).kill();
      gsap.killTweensOf(items);
      wa.clear(items);
      gsap.set(items, { opacity: 1, y: 0, scale: 1 });
      swapCards(matches);
      return;
    }

    const fromH = grid.offsetHeight;
    const state = Flip.getState(items, { props: 'opacity' });
    if (flipTl) flipTl.progress(1).kill();
    gsap.killTweensOf([...items, grid]);
    grid.style.height = '';
    items.forEach((li) => {
      li.style.display = matches(li) ? '' : 'none';
    });
    capTo(STEP);
    wa.clear(items);
    gsap.set(items, { opacity: 1, scale: 1, y: 0 });
    const toH = grid.offsetHeight;
    let pending = 2;
    const release = () => {
      if (--pending) return;
      grid.style.height = '';
      ScrollTrigger.refresh(true);
    };
    const shrinking = toH < fromH;
    const dur = shrinking ? Math.max(0.6, heightDur(fromH, toH)) : 0.6;
    gsap.fromTo(
      grid,
      { height: fromH },
      shrinking
        ? { height: toH, duration: dur, ease: 'power3.inOut', onComplete: release }
        : { height: toH, duration: heightDur(fromH, toH) * 0.7, ease: 'power2.out', onComplete: release },
    );

    flipTl = Flip.from(state, {
      duration: dur,
      ease: 'power3.inOut',
      scale: true,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out', delay: 0.15 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.8, duration: shrinking ? 0.3 : 0.45, ease: shrinking ? 'power2.out' : 'power3.in' }),
      onComplete: () => {
        flipTl = null;
        release();
      },
    });
  };

  chipsWrap.addEventListener('click', (e) => {
    const chip = e.target.closest('.tours__chip');
    if (chip) applyFilter(chip.dataset.cat);
  });

  const burst = (btn) => {
    const svg = btn.querySelector('svg');
    gsap.timeline()
      .to(svg, { scale: 1.35, duration: 0.14, ease: 'power2.out' })
      .to(svg, { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.4)' });

    for (let i = 0; i < 6; i++) {
      const dot = document.createElement('span');
      dot.className = 'tour-card__spark';
      dot.setAttribute('aria-hidden', 'true');
      btn.appendChild(dot);
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const dist = 22 + Math.random() * 8;
      gsap.fromTo(
        dot,
        { x: 0, y: 0, scale: 1, opacity: 1 },
        {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          scale: 0.3,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          onComplete: () => dot.remove(),
        },
      );
    }
  };

  grid.addEventListener('click', (e) => {
    const pick = e.target.closest('.tour-card__pick');
    if (pick) {
      window.dispatchEvent(new CustomEvent('tours:pick', { detail: TOURS.find((t) => t.id === pick.dataset.id) }));
      scrollTo('#planner');
      return;
    }
    const btn = e.target.closest('.tour-card__fav');
    if (!btn) return;
    const id = btn.dataset.id;
    const on = !favorites.has(id);
    if (on) favorites.add(id);
    else favorites.delete(id);
    btn.setAttribute('aria-pressed', String(on));
    if (!reducedMotion) {
      if (on) burst(btn);
      else gsap.fromTo(btn.querySelector('svg'), { scale: 0.8 }, { scale: 1, duration: 0.3, ease: 'power2.out' });
    }
    saveFavorites(favorites);
    emitFavorites(favorites);
  });

  emitFavorites(favorites);

  if (!reducedMotion) {
    const REVEAL = { opacity: 0, y: 48 };
    wa.hide(items, REVEAL);
    revealTriggers = ScrollTrigger.batch(items, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => wa.from(batch.filter((li) => li.style.opacity === '0'), REVEAL, { duration: 0.8, ease: 'power3.out', stagger: 0.1 }),
    });
  }
}
