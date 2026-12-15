import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reducedMotion } from '../../core/motion.js';
import * as wa from '../../core/wa.js';
import html from './about.html?raw';
import './about.css';

const DIGITS = '0123456789';
const LETTERS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ';
const STEP = 0.055;

function buildFlap(node, text) {
  node.innerHTML = [...text]
    .map((ch) => {
      if (ch === ' ') return '<span class="flap__gap" aria-hidden="true"></span>';
      const narrow = ch === '.' || ch === ':' ? ' flap__cell--narrow' : '';
      return `<span class="flap__cell${narrow}" aria-hidden="true"><span class="flap__ch">${ch}</span></span>`;
    })
    .join('');
  return [...node.querySelectorAll('.flap__ch')];
}

function riffle(chars, { delay = 0, spin = 7 } = {}) {
  const tl = gsap.timeline({ delay });
  chars.forEach((ch, i) => {
    const final = ch.textContent;
    if (final === '.' || final === ':') return;
    const pool = /\d/.test(final) ? DIGITS : LETTERS;
    const turns = spin + i * 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k <= turns; k++) {
      tl.call(() => {
        ch.textContent = k === turns ? final : pool[Math.floor(Math.random() * pool.length)];
        gsap.fromTo(ch, { scaleY: 0.15 }, { scaleY: 1, duration: STEP * 0.9, ease: 'power1.out' });
      }, null, k * STEP);
    }
  });
  return tl;
}

const pad = (n) => String(n).padStart(2, '0');

export function mount(el) {
  el.innerHTML = html;
  el.setAttribute('aria-labelledby', 'about-title');

  const compass = el.querySelector('.about__compass');
  const boards = [...el.querySelectorAll('.board')];
  const flaps = [...el.querySelectorAll('[data-flap]')].map((n) => ({ node: n, chars: buildFlap(n, n.dataset.flap) }));

  const clock = el.querySelector('[data-clock]');
  const now = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  let shown = now();
  let clockChars = buildFlap(clock, shown);

  if (reducedMotion) {
    setInterval(() => { if (now() !== shown) { shown = now(); clockChars = buildFlap(clock, shown); } }, 10000);
    return;
  }

  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', toggleClass: 'is-live' });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      compass,
      { rotation: -30 },
      {
        rotation: 150,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1.5 },
      },
    );

    let linesShown = false;
    const splits = [...el.querySelectorAll('.about__split')].map((node) =>
      SplitText.create(node, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'about-line',
        autoSplit: true,
        onSplit(self) {
          if (!linesShown) wa.hide(self.lines, { yPercent: 100 });
        },
      }),
    );
    ScrollTrigger.create({
      trigger: el.querySelector('.about__text'),
      start: 'top 80%',
      once: true,
      onEnter: () => {
        linesShown = true;
        splits.forEach((sp) => wa.from(sp.lines, { yPercent: 100 }, { duration: 1, ease: 'power3.out', stagger: 0.08 }));
      },
    });

    wa.hide(boards, { opacity: 0, y: 40 });
    flaps.forEach((f) => f.chars.forEach((c) => (c.textContent = ' ')));
    const showBoard = (board, i) => {
      wa.from(board, { opacity: 0, y: 40 }, { duration: 0.8, ease: 'power3.out' });
      board.querySelectorAll('[data-flap]').forEach((n, k) => {
        const f = flaps.find((x) => x.node === n);
        f.chars.forEach((c, j) => (c.textContent = n.dataset.flap.replace(/ /g, '')[j]));
        riffle(f.chars, { delay: 0.3 + k * 0.18, spin: n.classList.contains('flap--sm') ? 4 : 7 });
      });
      board.classList.add('is-on');
    };
    ScrollTrigger.create({
      trigger: boards[0],
      start: 'top 82%',
      once: true,
      onEnter: () => boards.forEach((b, i) => gsap.delayedCall(i * 0.15, () => showBoard(b, i))),
    });

    const tick = setInterval(() => {
      const t = now();
      if (t === shown) return;
      const changed = [];
      [...t].forEach((ch, j) => {
        if (ch !== shown[j]) { clockChars[j].textContent = ch; changed.push(clockChars[j]); }
      });
      shown = t;
      riffle(changed, { spin: 3 });
    }, 5000);

    return () => {
      splits.forEach((s) => s.revert());
      wa.clear(boards);
      clearInterval(tick);
    };
  });
}
