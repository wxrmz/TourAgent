import html from './planner.html?raw';
import './planner.css';
import { gsap } from 'gsap';
import * as wa from '../../core/wa.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from '../../core/motion.js';
import { scrollTo } from '../../core/scroll.js';
import { coverSVG } from '../tours/covers.js';
import { plural } from '../../core/format.js';
import { DESTINATIONS, SEASONS, HOTELS, OPTIONS, NIGHTS, TRAVELLERS, calcPrice } from './data.js';

const rub = (n) => Math.round(n).toLocaleString('ru-RU') + ' ₽';
const travWord = (n) => plural(n, ['путешественник', 'путешественника', 'путешественников']);
const nightWord = (n) => plural(n, ['ночь', 'ночи', 'ночей']);

const segHTML = (name, list, checkedId, withHint) =>
  list
    .map(
      (it) => `<label class="pl-seg__item">
        <input class="pl-native" type="radio" name="${name}" value="${it.id}"${it.id === checkedId ? ' checked' : ''}>
        <span class="pl-seg__face">${it.label}${withHint ? `<span class="pl-seg__hint">${it.hint}</span>` : ''}</span>
      </label>`,
    )
    .join('');

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'planner-title');

  const state = {
    dest: DESTINATIONS[0],
    season: SEASONS[1],
    hotel: HOTELS[1],
    nights: NIGHTS.def,
    travellers: TRAVELLERS.def,
    options: Object.fromEntries(OPTIONS.map((o) => [o.id, o.on])),
  };

  const $ = (s) => el.querySelector(s);
  const form = $('.pl-controls');

  let dests = DESTINATIONS;
  const renderDests = () => { $('[data-slot="dest"]').innerHTML = segHTML('dest', dests, state.dest.id, false); };
  renderDests();
  $('[data-slot="season"]').innerHTML = segHTML('season', SEASONS, state.season.id, true);
  $('[data-slot="hotel"]').innerHTML = HOTELS.map(
    (h) => `<label class="pl-hotel">
      <input class="pl-native" type="radio" name="hotel" value="${h.id}"${h.id === state.hotel.id ? ' checked' : ''}>
      <span class="pl-hotel__face"><span class="pl-hotel__stars" aria-hidden="true">${h.label}</span><span class="sr-only">${h.id} ${plural(Number(h.id), ['звезда', 'звезды', 'звёзд'])}</span><span class="pl-hotel__hint">${h.hint}</span></span>
    </label>`,
  ).join('');
  $('[data-slot="options"]').innerHTML = OPTIONS.map(
    (o) => `<label class="pl-switch">
      <input class="pl-native" type="checkbox" role="switch" name="opt-${o.id}" value="${o.id}"${o.on ? ' checked' : ''}>
      <span class="pl-switch__track" aria-hidden="true"></span>
      <span class="pl-switch__text"><span class="pl-switch__label">${o.label}</span><span class="pl-switch__hint">${o.hint}</span></span>
    </label>`,
  ).join('');

  const range = $('.pl-range__input');
  const rangeWrap = $('.pl-range__wrap');
  const bubble = $('.pl-range__bubble');
  range.min = NIGHTS.min;
  range.max = NIGHTS.max;
  range.value = state.nights;

  const stepVal = $('.pl-stepper__value');
  const stepBtns = [...el.querySelectorAll('.pl-stepper__btn')];

  const art = $('.pl-summary__art');
  const list = $('.pl-summary__list');
  const totalNums = [...el.querySelectorAll('.pl-total__num')];
  const flashNum = $('.pl-total__num--flash');
  const totalSr = $('[data-slot="total-sr"]');
  const perEl = $('.pl-summary__per');
  const cta = $('.pl-summary__cta');

  const syncRange = () => {
    const p = (state.nights - NIGHTS.min) / (NIGHTS.max - NIGHTS.min);
    rangeWrap.style.setProperty('--p', p.toFixed(4));
    bubble.textContent = state.nights;
    range.setAttribute('aria-valuetext', `${state.nights} ${nightWord(state.nights)}`);
  };

  const syncStepper = () => {
    stepVal.textContent = state.travellers;
    stepBtns.forEach((b) => {
      const dir = Number(b.dataset.step);
      const atLimit = dir < 0 ? state.travellers <= TRAVELLERS.min : state.travellers >= TRAVELLERS.max;
      b.setAttribute('aria-disabled', String(atLimit));
    });
  };

  let artUid = 0;
  let artDest = null;
  const syncArt = () => {
    if (artDest === state.dest.id) return;
    artDest = state.dest.id;
    const { cat, hues } = state.dest.art;
    art.insertAdjacentHTML('beforeend', coverSVG(cat, hues, `pl-art-${++artUid}`, state.dest.label));
    const fresh = art.lastElementChild;
    const old = [...art.children].filter((n) => n !== fresh);
    if (reducedMotion || !old.length) {
      old.forEach((n) => n.remove());
      return;
    }
    gsap.fromTo(fresh, { opacity: 0, scale: 1.08 }, {
      opacity: 1,
      scale: 1,
      duration: 0.6,
      ease: 'power2.out',
      onComplete: () => old.forEach((n) => n.remove()),
    });
  };

  const optionsText = () => {
    const on = OPTIONS.filter((o) => state.options[o.id]).map((o) => o.label.toLowerCase());
    return on.length ? on.join(' + ') : 'без опций';
  };

  const syncList = () => {
    const rows = [
      ['Направление', state.dest.label],
      ['Сезон', state.season.label.toLowerCase()],
      ['Ночей', state.nights],
      ['Путешественники', state.travellers],
      ['Отель', state.hotel.label],
      ['Опции', optionsText()],
    ];
    list.innerHTML = rows
      .map(([k, v]) => `<div class="pl-summary__row"><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('');
  };

  const shown = { v: 0 };
  let price = calcPrice(state);
  const renderTotal = (v) => {
    const txt = rub(v);
    totalNums.forEach((n) => { n.textContent = txt; });
  };

  const syncTotal = (animate) => {
    price = calcPrice(state);
    perEl.textContent = `≈ ${rub(price.perPerson)} на человека`;
    totalSr.textContent = `Итого ${rub(price.total)}`;
    if (!animate || reducedMotion) {
      gsap.killTweensOf(shown);
      shown.v = price.total;
      renderTotal(shown.v);
      return;
    }
    gsap.to(shown, {
      v: price.total,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => renderTotal(Math.round(shown.v / 100) * 100),
      onComplete: () => renderTotal(price.total),
    });
    gsap.fromTo(flashNum, { opacity: 1 }, { opacity: 0, duration: 0.7, ease: 'power2.in', overwrite: true });
  };

  const update = (animate = true) => {
    syncRange();
    syncStepper();
    syncArt();
    syncList();
    syncTotal(animate);
  };

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'dest') state.dest = dests.find((d) => d.id === t.value);
    else if (t.name === 'season') state.season = SEASONS.find((s) => s.id === t.value);
    else if (t.name === 'hotel') state.hotel = HOTELS.find((h) => h.id === t.value);
    else if (t.name && t.name.startsWith('opt-')) state.options[t.value] = t.checked;
    else return;
    update();
  });

  let lastNights = state.nights;
  range.addEventListener('input', () => {
    state.nights = Number(range.value);
    syncRange();
    if (state.nights !== lastNights) {
      lastNights = state.nights;
      syncList();
      syncTotal(true);
    }
  });

  stepBtns.forEach((b) =>
    b.addEventListener('click', () => {
      if (b.getAttribute('aria-disabled') === 'true') return;
      const next = state.travellers + Number(b.dataset.step);
      if (next < TRAVELLERS.min || next > TRAVELLERS.max) return;
      state.travellers = next;
      update();
      if (!reducedMotion) gsap.fromTo(stepVal, { y: Number(b.dataset.step) * 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' });
    }),
  );

  cta.addEventListener('click', () => {
    const summary =
      `${state.dest.label}, ${state.season.label.toLowerCase()} сезон, ` +
      `${state.nights} ${nightWord(state.nights)}, ` +
      `${state.travellers} ${travWord(state.travellers)}, ` +
      `отель ${state.hotel.label}, ${optionsText()} — ≈ ${rub(price.total)}`;
    window.dispatchEvent(new CustomEvent('planner:book', { detail: { summary } }));
    scrollTo('#contact');
  });

  update(false);

  window.addEventListener('tours:pick', ({ detail: t }) => {
    if (!t) return;
    const dest = {
      id: `tour-${t.id}`,
      label: t.title,
      nightly: (t.price * 0.65) / t.nights,
      flight: t.price * 0.35,
      art: { cat: t.cat, hues: t.hues },
    };
    dests = [...DESTINATIONS, dest];
    Object.assign(state, {
      dest,
      season: SEASONS[1],
      hotel: HOTELS[1],
      nights: Math.min(NIGHTS.max, Math.max(NIGHTS.min, t.nights)),
      options: Object.fromEntries(OPTIONS.map((o) => [o.id, o.on])),
    });
    renderDests();
    form.querySelector(`[name="season"][value="${state.season.id}"]`).checked = true;
    form.querySelector(`[name="hotel"][value="${state.hotel.id}"]`).checked = true;
    OPTIONS.forEach((o) => { form.querySelector(`[name="opt-${o.id}"]`).checked = o.on; });
    range.value = lastNights = state.nights;
    update();
  });

  if (!reducedMotion) {
    const groups = [...el.querySelectorAll('.pl-head > *, .pl-group')];
    const summaryCard = $('.pl-summary');
    const GROUPS = { opacity: 0, y: 40 };
    const SUMMARY = { opacity: 0, y: 60 };
    wa.hide(groups, GROUPS);
    wa.hide(summaryCard, SUMMARY);
    ScrollTrigger.create({
      trigger: el.querySelector('.container'),
      start: 'top 75%',
      once: true,
      onEnter: () => {
        wa.from(groups, GROUPS, { duration: 0.8, ease: 'power3.out', stagger: 0.08 });
        wa.from(summaryCard, SUMMARY, { duration: 1, ease: 'power3.out', delay: 0.25 });
      },
    });
  }
}
