import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion, clamp } from '../../core/motion.js';
import * as wa from '../../core/wa.js';
import { PLACES, LAND, MONTHS, MONTH_NAMES, MONTHS_IN, STATUS } from './data.js';
import html from './seasons.html?raw';
import './seasons.css';

const W = 1000;
const LAT_TOP = 80;
const LAT_BOTTOM = -58;
const H = Math.round(((LAT_TOP - LAT_BOTTOM) * W) / 360);
const px = (lon) => ((lon + 180) * W) / 360;
const py = (lat) => ((LAT_TOP - lat) * W) / 360;
const STEP = 2;

function inside([x, y], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function landCells() {
  const cells = [];
  for (let lat = LAT_TOP - 1; lat > LAT_BOTTOM; lat -= STEP) {
    for (let lon = -179; lon < 180; lon += STEP) {
      if (LAND.some((p) => inside([lon, lat], p))) cells.push([px(lon), py(lat), lat]);
    }
  }
  return cells;
}

const dots = (cells) => cells.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join('');

const HOME = { lon: 37.6, lat: 55.75 };
const LIGHT_LAYERS = 8;

function gridLines() {
  let d = '';
  for (let lon = -150; lon <= 150; lon += 30) d += `M${px(lon)} 0V${H}`;
  for (let lat = 60; lat >= -40; lat -= 30) d += `M0 ${py(lat)}H${W}`;
  return d;
}

const tempStr = (t) => `${t > 0 ? '+' : ''}${t}°`;

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'seasons-title');

  const q = (s) => el.querySelector(s);
  const map = q('.ss-map');
  const stage = q('.ss-stage');
  el.querySelectorAll('.ss-map__svg').forEach((s) => {
    s.setAttribute('viewBox', `0 0 ${W} ${H}`);
    s.setAttribute('preserveAspectRatio', 'none');
  });
  const cells = landCells();
  const landD = dots(cells);
  el.querySelectorAll('.ss-map__land').forEach((p) => p.setAttribute('d', landD));
  q('.ss-map__grid').setAttribute('d', gridLines());
  map.style.setProperty('--ratio', `${W} / ${H}`);

  const lightSets = Array.from({ length: LIGHT_LAYERS }, () => []);
  cells.forEach((c) => {
    if (c[2] < 66 && Math.random() < 0.2) lightSets[Math.floor(Math.random() * LIGHT_LAYERS)].push(c);
  });
  const baseSvg = q('.ss-map__svg');
  const lights = lightSets.map((set) => {
    const d = dots(set);
    baseSvg.insertAdjacentHTML(
      'afterend',
      `<svg class="ss-map__svg ss-lights" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="ss-lights__halo" d="${d}"/><path class="ss-lights__core" d="${d}"/></svg>`
    );
    return { el: baseSvg.nextElementSibling, tween: null };
  });
  const flicker = (l) => {
    l.tween = gsap.to(l.el, {
      opacity: gsap.utils.random(0.12, 1),
      duration: gsap.utils.random(0.35, 2.4),
      ease: 'sine.inOut',
      paused: !live,
      onComplete: () => flicker(l),
    });
  };

  let mapW = map.clientWidth || 1;

  const arcsSvg = q('.ss-arcs');
  const flightsEl = q('.ss-flights');
  const home = [px(HOME.lon), py(HOME.lat)];
  const homeEl = q('.ss-home');
  homeEl.style.left = `${(home[0] / W) * 100}%`;
  homeEl.style.top = `${(home[1] / H) * 100}%`;
  let flights = [];
  const arcPoint = (a, t) => {
    const u = 1 - t;
    return [u * u * a.p0[0] + 2 * u * t * a.c[0] + t * t * a.p1[0], u * u * a.p0[1] + 2 * u * t * a.c[1] + t * t * a.p1[1]];
  };
  function setFlights(list) {
    flights.forEach((f) => f.tween && f.tween.kill());
    flights = list.map((p, k) => {
      const p1 = [px(p.lon), py(p.lat)];
      const dx = p1[0] - home[0];
      const dy = p1[1] - home[1];
      const dist = Math.hypot(dx, dy);
      let nx = -dy / dist;
      let ny = dx / dist;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const c = [(home[0] + p1[0]) / 2 + nx * dist * 0.28, (home[1] + p1[1]) / 2 + ny * dist * 0.28];
      return { p0: home, p1, c, k };
    });
    arcsSvg.innerHTML = flights
      .map((a) => `<path class="ss-arc" d="M${a.p0[0].toFixed(1)} ${a.p0[1].toFixed(1)} Q${a.c[0].toFixed(1)} ${a.c[1].toFixed(1)} ${a.p1[0].toFixed(1)} ${a.p1[1].toFixed(1)}"/>`)
      .join('');
    flightsEl.innerHTML = flights.map(() => '<span class="ss-flight"></span>').join('');
    [...flightsEl.children].forEach((dot, i) => {
      const a = flights[i];
      const setX = gsap.quickSetter(dot, 'x', 'px');
      const setY = gsap.quickSetter(dot, 'y', 'px');
      const st = { t: 0 };
      const place = () => {
        const [x, y] = arcPoint(a, st.t);
        setX((x / W) * mapW);
        setY((y / H) * map.clientHeight);
      };
      place();
      a.place = place;
      if (reducedMotion) return;
      a.tween = gsap.timeline({ repeat: -1, delay: i * 0.5, repeatDelay: 0.4, paused: !live })
        .fromTo(st, { t: 0 }, { t: 1, duration: 1.8, ease: 'power1.inOut', onUpdate: place }, 0)
        .fromTo(dot, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0)
        .to(dot, { opacity: 0, duration: 0.3 }, 1.5);
    });
  }
  let live = false;

  const monthsEl = q('.ss-months');
  monthsEl.innerHTML = MONTHS.map(
    (m, i) => `<button class="ss-month" type="button" role="radio" aria-checked="false" data-m="${i}" aria-label="${MONTH_NAMES[i]}">${m}</button>`
  ).join('');
  const monthBtns = [...monthsEl.querySelectorAll('.ss-month')];

  const pinsEl = q('.ss-pins');
  pinsEl.innerHTML = PLACES.map((p, i) => {
    const left = (px(p.lon) / W) * 100;
    const top = (py(p.lat) / H) * 100;
    return `<li class="ss-pin${p.flip ? ' ss-pin--flip' : ''}${p.up ? ' ss-pin--up' : ''}" style="left:${left.toFixed(2)}%;top:${top.toFixed(2)}%">
      <button class="ss-pin__btn" type="button" data-i="${i}">
        <span class="ss-pin__dot" aria-hidden="true"><i></i></span>
        <span class="ss-pin__label">${p.country}</span>
      </button>
    </li>`;
  }).join('');
  const pins = [...pinsEl.querySelectorAll('.ss-pin')];
  const pinBtns = pins.map((p) => p.querySelector('.ss-pin__btn'));

  const card = q('.ss-card');
  const c = {
    country: q('.ss-card__country'),
    status: q('.ss-card__status'),
    title: q('.ss-card__title'),
    weather: q('.ss-card__weather'),
    note: q('.ss-card__note'),
    price: q('.ss-card__price'),
  };
  const monthIn = q('[data-month-in]');
  const summary = q('.ss-summary');

  let month = new Date().getMonth();
  let open = -1;

  function fillCard(i) {
    const p = PLACES[i];
    const s = p.season[month];
    c.country.textContent = `${p.country} · ${p.city}`;
    c.status.textContent = STATUS[s];
    c.status.dataset.s = s;
    c.title.textContent = p.title;
    c.weather.textContent = `${tempStr(p.temp[month])} днём${p.water ? ` · вода ${tempStr(p.water)}` : ''} · в ${MONTHS_IN[month]}`;
    c.note.textContent = p.note[s];
    c.price.innerHTML = `<b>${p.price}</b><small>${p.days}</small>`;
  }

  const stacked = window.matchMedia('(max-width: 639px)');
  function placeCard(i) {
    if (stacked.matches) return { x: 0, y: 0 };
    const mr = stage.getBoundingClientRect();
    const br = pinBtns[i].querySelector('.ss-pin__dot').getBoundingClientRect();
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const cx = br.left - mr.left + br.width / 2;
    const cy = br.top - mr.top + br.height / 2;
    const x = clamp(cx - cw / 2, 0, mr.width - cw);
    let y = cy - ch - 22;
    if (y < 0) y = cy + 22;
    return { x, y };
  }

  function show(i) {
    if (open === i) return;
    open = i;
    pinBtns.forEach((b, k) => b.setAttribute('aria-expanded', String(k === i)));
    pins.forEach((p, k) => p.classList.toggle('is-open', k === i));
    fillCard(i);
    card.hidden = false;
    const { x, y } = placeCard(i);
    gsap.killTweensOf(card);
    if (reducedMotion) gsap.set(card, { x, y, autoAlpha: 1 });
    else gsap.fromTo(card, { x, y: y + 10, autoAlpha: 0 }, { y, autoAlpha: 1, duration: 0.3, ease: 'power3.out' });
  }
  function hide() {
    if (open < 0) return;
    open = -1;
    pins.forEach((p) => p.classList.remove('is-open'));
    pinBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    gsap.killTweensOf(card);
    gsap.to(card, { autoAlpha: 0, duration: reducedMotion ? 0 : 0.18, onComplete: () => (card.hidden = true) });
  }

  pinBtns.forEach((b, i) => {
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && show(i));
    b.addEventListener('focus', () => show(i));
    b.addEventListener('click', () => show(i));
  });
  stage.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && hide());
  document.addEventListener('pointerdown', (e) => {
    if (open >= 0 && !stacked.matches && !e.target.closest('.ss-pin__btn, .ss-card, .ss-summary__chip')) hide();
  });
  el.addEventListener('keydown', (e) => e.key === 'Escape' && hide());
  q('.ss-card__close').addEventListener('click', hide);
  new ResizeObserver(() => {
    mapW = map.clientWidth || 1;
    flights.forEach((a) => a.place && a.place());
  }).observe(map);
  window.addEventListener('resize', () => {
    if (open < 0) return;
    const { x, y } = placeCard(open);
    gsap.set(card, { x, y });
  });

  function setMonth(m, animate) {
    month = m;
    monthBtns.forEach((b, k) => {
      b.setAttribute('aria-checked', String(k === m));
      b.tabIndex = k === m ? 0 : -1;
    });
    pins.forEach((p, k) => {
      const s = PLACES[k].season[m];
      p.dataset.s = s;
      pinBtns[k].setAttribute('aria-label', `${PLACES[k].country}: ${STATUS[s].toLowerCase()} в ${MONTHS_IN[m]}`);
    });

    const words = [...monthIn.children];
    const text = `${MONTHS_IN[m]}?`;
    if (animate && !reducedMotion) {
      const word = document.createElement('span');
      word.className = 'ss-title__word';
      word.textContent = text;
      monthIn.append(word);
      gsap.killTweensOf(words);
      gsap.to(words, {
        yPercent: -25,
        opacity: 0,
        duration: 0.18,
        ease: 'power1.in',
        onComplete: () => words.forEach((w) => w.remove()),
      });
      gsap.fromTo(word, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, delay: 0.14, ease: 'power3.out' });
    } else {
      words.slice(1).forEach((w) => w.remove());
      words[0].textContent = text;
    }

    setFlights(PLACES.filter((p) => p.season[m] === 2));

    const best = PLACES.map((p, k) => [p, k]).filter(([p]) => p.season[m] === 2);
    summary.innerHTML = best.length
      ? `<span class="ss-summary__lbl">Лучше всего в ${MONTHS_IN[m]}:</span> ${best
          .map(([p, k]) => `<button class="ss-summary__chip" type="button" data-i="${k}">${p.country} <span>${tempStr(p.temp[m])}</span></button>`)
          .join('')}`
      : '';
    if (open >= 0) {
      fillCard(open);
      const { x, y } = placeCard(open);
      gsap.set(card, { x, y });
    }
  }
  summary.addEventListener('click', (e) => {
    const chip = e.target.closest('.ss-summary__chip');
    if (chip) show(+chip.dataset.i);
  });
  monthsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.ss-month');
    if (b) setMonth(+b.dataset.m, true);
  });
  monthsEl.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const m = (month + d + 12) % 12;
    setMonth(m, true);
    monthBtns[m].focus();
    monthBtns[m].scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  setMonth(month, false);
  requestAnimationFrame(() => {
    const b = monthBtns[month];
    monthsEl.scrollLeft = b.offsetLeft - monthsEl.clientWidth / 2 + b.offsetWidth / 2;
  });

  ScrollTrigger.create({
    trigger: el,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      live = self.isActive;
      el.classList.toggle('is-live', live);
      flights.forEach((a) => a.tween && (live ? a.tween.resume() : a.tween.pause()));
      lights.forEach((l) => l.tween && (live ? l.tween.resume() : l.tween.pause()));
    },
  });
  if (!reducedMotion) lights.forEach((l) => { gsap.set(l.el, { opacity: gsap.utils.random(0.2, 1) }); flicker(l); });
  if (reducedMotion) return;
  wa.hide(pins, { scale: 0, opacity: 0 });
  ScrollTrigger.create({
    trigger: map,
    start: 'top 75%',
    once: true,
    onEnter: () => {
      wa.from(pins, { scale: 0, opacity: 0 }, { duration: 0.6, ease: 'back.out', stagger: 0.08 });
    },
  });
}
