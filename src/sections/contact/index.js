import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion, onReady } from '../../core/motion.js';
import * as wa from '../../core/wa.js';
import { phoneDigits, formatPhone } from '../../core/format.js';
import { enhanceSelect } from '../../core/select.js';
import html from './contact.html?raw';
import './contact.css';
import { MANAGERS, avatar } from './data.js';

const MSG = {
  name: 'Укажите имя — хотя бы 2 буквы',
  phone: 'Введите номер полностью: +7 (___) ___-__-__',
  consent: 'Нужно согласие на обработку данных',
};

const newTicket = () => String(Math.floor(1000 + Math.random() * 9000));

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'contact-title');

  el.querySelectorAll('[data-stub]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  const mgr = el.querySelector('.mgr');

  const SESSION_KEY = 'atlas:manager';
  const pickManager = () => {
    let id = null;
    try { id = sessionStorage.getItem(SESSION_KEY); } catch { }
    let m = MANAGERS.find((x) => x.id === id);
    if (!m) {
      m = MANAGERS[Math.floor(Math.random() * MANAGERS.length)];
      try { sessionStorage.setItem(SESSION_KEY, m.id); } catch { }
    }
    return m;
  };
  const m = pickManager();
  el.querySelector('.mgr__avatar').innerHTML = avatar(m.look, `mgr-${m.id}`);
  el.querySelector('.mgr__name').textContent = m.name;
  el.querySelector('.mgr__status-text').textContent = m.status;
  el.querySelector('.mgr__quote').textContent = m.quote;
  el.querySelector('[data-mgr-first]').textContent = m.first;

  const card = el.querySelector('.req');
  const form = el.querySelector('.req__form');
  const submit = el.querySelector('.req__submit');
  const submitText = el.querySelector('.req__submit-text');
  const done = el.querySelector('.req__done');
  const doneTitle = el.querySelector('.req__done-title');
  const ok = el.querySelector('.req__ok');
  const again = el.querySelector('.req__again');
  const glow = el.querySelector('.req__glow');
  const ticketEls = el.querySelectorAll('[data-ticket]');
  const { name, phone, direction, comment, consent } = form.elements;
  enhanceSelect(direction);

  let submitted = false;
  let sending = false;

  phone.addEventListener('input', () => {
    phone.value = formatPhone(phoneDigits(phone.value));
    if (submitted) validateField('phone');
  });
  phone.addEventListener('focus', () => {
    if (!phone.value) phone.value = '+7 (';
  });
  phone.addEventListener('blur', () => {
    if (phone.value === '+7 (' || phone.value === '+7') phone.value = '';
  });

  const rules = {
    name: () => name.value.trim().length >= 2,
    phone: () => phoneDigits(phone.value).length === 10,
    consent: () => consent.checked,
  };
  const inputs = { name, phone, consent };

  function shake(field) {
    if (reducedMotion) return;
    gsap.fromTo(field, { x: 0 }, { keyframes: { x: [-8, 8, -6, 6, -3, 0] }, duration: 0.45, ease: 'power1.inOut' });
  }

  function validateField(key, { animate = false } = {}) {
    const valid = rules[key]();
    const input = inputs[key];
    const field = input.closest('.tf');
    field.classList.toggle('is-invalid', !valid);
    input.setAttribute('aria-invalid', valid ? 'false' : 'true');
    field.querySelector('.tf__error').textContent = valid ? '' : MSG[key];
    if (!valid && animate) shake(field);
    return valid;
  }

  function clearErrors() {
    Object.values(inputs).forEach((input) => {
      const field = input.closest('.tf');
      field.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      field.querySelector('.tf__error').textContent = '';
    });
  }

  name.addEventListener('blur', () => submitted && validateField('name'));
  phone.addEventListener('blur', () => submitted && validateField('phone'));
  consent.addEventListener('change', () => submitted && validateField('consent'));
  name.addEventListener('input', () => submitted && name.closest('.tf').classList.contains('is-invalid') && validateField('name'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sending) return;
    submitted = true;
    const results = Object.keys(rules).map((k) => [k, validateField(k, { animate: true })]);
    const firstBad = results.find(([, valid]) => !valid);
    if (firstBad) {
      inputs[firstBad[0]].focus({ preventScroll: true });
      return;
    }
    sending = true;
    submit.classList.add('is-loading');
    submit.setAttribute('aria-busy', 'true');
    submitText.textContent = 'Отправляем…';
    setTimeout(accept, 1100);
  });

  let swapTl = null;

  function accept() {
    sending = false;
    submit.classList.remove('is-loading');
    submit.removeAttribute('aria-busy');
    submitText.textContent = 'Получить подборку';
    const ticket = newTicket();
    ticketEls.forEach((n) => (n.textContent = ticket));

    const h = card.offsetHeight;
    form.hidden = true;
    done.hidden = false;
    if (swapTl) swapTl.kill();
    if (reducedMotion) {
      doneTitle.focus({ preventScroll: true });
      return;
    }
    done.style.minHeight = `${h - parseFloat(getComputedStyle(card).paddingTop) * 2}px`;
    swapTl = gsap
      .timeline({ onComplete: () => (done.style.minHeight = '') })
      .fromTo(done.children, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.08 }, 0)
      .fromTo(ok, { scale: 0.4, rotation: -20 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' }, 0);
    doneTitle.focus({ preventScroll: true });
  }

  function reset({ focus = true } = {}) {
    if (swapTl) swapTl.kill();
    form.reset();
    submitted = false;
    clearErrors();
    done.hidden = true;
    done.style.minHeight = '';
    gsap.set(done.children, { clearProps: 'opacity,visibility,transform' });
    form.hidden = false;
    if (!reducedMotion) gsap.fromTo(form, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' });
    if (focus) name.focus({ preventScroll: true });
  }
  again.addEventListener('click', () => reset());

  window.addEventListener('planner:book', (e) => {
    const summary = (e.detail && e.detail.summary) || '';
    if (form.hidden) reset({ focus: false });
    if (summary) comment.value = `Хочу этот тур: ${summary}`;
    const match = [...direction.options].find((o) => o.value && o.value !== 'custom' && summary.includes(o.text));
    direction.value = match ? match.value : summary ? 'custom' : '';
    direction.dispatchEvent(new Event('change'));
    glow.classList.remove('is-flash');
    void glow.offsetWidth;
    glow.classList.add('is-flash');
  });
  glow.addEventListener('animationend', () => glow.classList.remove('is-flash'));

  if (!reducedMotion) {
    wa.hide([mgr, card], { autoAlpha: 0, y: 50 });
    onReady(() => {
      ScrollTrigger.create({
        trigger: el.querySelector('.contact__grid'),
        start: 'top 85%',
        once: true,
        onEnter: () => wa.from([mgr, card], { opacity: 0, y: 50 }, { duration: 1, ease: 'power3.out', stagger: 0.12 }),
      });
    });
  }
}
