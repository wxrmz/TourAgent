import { gsap } from 'gsap';
import { reducedMotion } from './motion.js';
import './select.css';

let uid = 0;
const CHECK = '<svg class="csel__check" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export function enhanceSelect(select) {
  const id = `csel-${++uid}`;
  const label = select.id && document.querySelector(`label[for="${select.id}"]`);
  const host = select.parentElement;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `${select.className} csel__btn`;
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', `${id}-list`);
  if (label) {
    label.id ||= `${id}-label`;
    label.htmlFor = '';
    label.addEventListener('click', () => btn.focus());
  }
  btn.innerHTML = '<span class="csel__value"></span>';
  const valueEl = btn.firstElementChild;

  const list = document.createElement('ul');
  list.className = 'csel__list';
  list.id = `${id}-list`;
  list.setAttribute('role', 'listbox');
  list.tabIndex = -1;
  list.setAttribute('data-lenis-prevent', '');
  if (label) list.setAttribute('aria-labelledby', label.id);
  list.hidden = true;

  const opts = [...select.options];
  list.innerHTML = opts
    .map((o, i) => `<li class="csel__opt${o.value ? '' : ' csel__opt--muted'}" role="option" id="${id}-o${i}" data-i="${i}"><span>${o.text}</span>${CHECK}</li>`)
    .join('');
  const items = [...list.children];

  select.classList.add('csel__native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');
  host.insertBefore(btn, select);
  host.append(list);

  let active = 0;
  const sync = () => {
    const i = Math.max(0, select.selectedIndex);
    valueEl.textContent = opts[i].text;
    btn.classList.toggle('is-placeholder', !opts[i].value);
    items.forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
  };
  const setActive = (i) => {
    active = Math.max(0, Math.min(items.length - 1, i));
    items.forEach((li, k) => li.classList.toggle('is-active', k === active));
    list.setAttribute('aria-activedescendant', items[active].id);
    const li = items[active];
    if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop;
    else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
  };

  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
  function open() {
    if (isOpen()) return;
    btn.setAttribute('aria-expanded', 'true');
    host.classList.add('is-open');
    list.hidden = false;
    setActive(Math.max(0, select.selectedIndex));
    list.focus({ preventScroll: true });
    if (!reducedMotion) {
      gsap.fromTo(list, { opacity: 0, y: -8, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: 'power3.out', transformOrigin: '50% 0%' });
      gsap.fromTo(items, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', stagger: 0.025 });
    }
  }
  function close(focusBtn = true) {
    if (!isOpen()) return;
    btn.setAttribute('aria-expanded', 'false');
    host.classList.remove('is-open');
    const done = () => { list.hidden = true; };
    if (reducedMotion) done();
    else gsap.to(list, { opacity: 0, y: -6, duration: 0.16, ease: 'power2.in', onComplete: done });
    if (focusBtn) btn.focus({ preventScroll: true });
  }
  function pick(i) {
    if (select.selectedIndex !== i) {
      select.selectedIndex = i;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      select.dispatchEvent(new Event('input', { bubbles: true }));
    }
    sync();
    close();
  }

  btn.addEventListener('click', () => (isOpen() ? close() : open()));
  btn.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      open();
    }
  });
  list.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowDown') setActive(active + 1);
    else if (k === 'ArrowUp') setActive(active - 1);
    else if (k === 'Home') setActive(0);
    else if (k === 'End') setActive(items.length - 1);
    else if (k === 'Enter' || k === ' ') pick(active);
    else if (k === 'Escape') close();
    else if (k === 'Tab') { close(false); return; }
    else if (k.length === 1) {
      const from = active + 1;
      const order = [...items.slice(from), ...items.slice(0, from)];
      const hit = order.find((li) => li.textContent.trim().toLowerCase().startsWith(k.toLowerCase()));
      if (hit) setActive(+hit.dataset.i);
      return;
    } else return;
    e.preventDefault();
  });
  list.addEventListener('pointermove', (e) => {
    const li = e.target.closest('.csel__opt');
    if (li && +li.dataset.i !== active) setActive(+li.dataset.i);
  });
  list.addEventListener('click', (e) => {
    const li = e.target.closest('.csel__opt');
    if (li) pick(+li.dataset.i);
  });
  document.addEventListener('pointerdown', (e) => {
    if (isOpen() && !host.contains(e.target)) close(false);
  });
  list.addEventListener('focusout', (e) => {
    if (isOpen() && !host.contains(e.relatedTarget)) close(false);
  });

  select.addEventListener('change', sync);
  select.form?.addEventListener('reset', () => setTimeout(sync));
  sync();
  return { sync, open, close };
}
