const EASES = {
  none: 'linear',
  'power1.out': 'cubic-bezier(.25,.46,.45,.94)',
  'power2.out': 'cubic-bezier(.215,.61,.355,1)',
  'power3.out': 'cubic-bezier(.165,.84,.44,1)',
  'expo.out': 'cubic-bezier(.16,1,.3,1)',
  'power1.inOut': 'cubic-bezier(.455,.03,.515,.955)',
  'power2.inOut': 'cubic-bezier(.645,.045,.355,1)',
  'power3.inOut': 'cubic-bezier(.77,0,.175,1)',
  'sine.inOut': 'cubic-bezier(.445,.05,.55,.95)',
  'power2.in': 'cubic-bezier(.55,.055,.675,.19)',
  'power3.in': 'cubic-bezier(.895,.03,.685,.22)',
  'back.out': 'cubic-bezier(.34,1.56,.64,1)',
};
const easing = (e = 'power3.out') => EASES[e] || EASES[e.replace(/\(.*\)$/, '')] || e;

const list = (t) => (t ? (typeof t === 'string' ? [...document.querySelectorAll(t)] : t.length !== undefined ? [...t] : [t]) : []);
const val = (v, el, i) => (typeof v === 'function' ? v(i, el) : v);

function frame(p, el, i) {
  const f = {};
  const has = (k) => p[k] !== undefined;
  if (has('x') || has('y') || has('xPercent') || has('yPercent')) {
    const ax = has('xPercent') ? `${val(p.xPercent, el, i)}%` : `${val(p.x ?? 0, el, i)}px`;
    const ay = has('yPercent') ? `${val(p.yPercent, el, i)}%` : `${val(p.y ?? 0, el, i)}px`;
    f.translate = `${ax} ${ay}`;
  }
  if (has('scale')) f.scale = String(val(p.scale, el, i));
  const r = p.rotate ?? p.rotation;
  if (r !== undefined) f.rotate = `${val(r, el, i)}deg`;
  const o = p.autoAlpha ?? p.opacity;
  if (o !== undefined) f.opacity = String(val(o, el, i));
  return f;
}
function natural(f) {
  const n = {};
  if (f.translate) n.translate = '0px 0px';
  if (f.scale) n.scale = '1';
  if (f.rotate) n.rotate = '0deg';
  if (f.opacity) n.opacity = '1';
  return n;
}
const INLINE = ['translate', 'scale', 'rotate', 'opacity', 'visibility'];

export function hide(targets, from) {
  list(targets).forEach((el, i) => {
    Object.assign(el.style, frame(from, el, i));
    if (from.autoAlpha === 0) el.style.visibility = 'hidden';
  });
}

export function clear(targets) {
  list(targets).forEach((el) => {
    el.getAnimations().forEach((a) => a.id === 'wa' && a.cancel());
    INLINE.forEach((p) => el.style.removeProperty(p));
  });
}

export function finish(targets) {
  list(targets).forEach((el) => el.getAnimations().forEach((a) => a.id === 'wa' && a.finish()));
}

function run(els, frames, { duration = 0.5, delay = 0, ease, stagger = 0, onComplete }, fill) {
  const anims = els.map((el, i) => {
    el.getAnimations().forEach((a) => a.id === 'wa' && a.cancel());
    const a = el.animate(frames(el, i), {
      duration: duration * 1000,
      delay: (delay + i * stagger) * 1000,
      easing: easing(ease),
      fill,
    });
    a.id = 'wa';
    return a;
  });
  const finished = Promise.all(anims.map((a) => a.finished)).then(
    () => true,
    () => false,
  );
  if (onComplete) finished.then((done) => done && onComplete());
  return { anims, finished, cancel: () => anims.forEach((a) => a.cancel()) };
}

export function from(targets, fromProps, opts = {}) {
  const els = list(targets);
  clear(els);
  return run(els, (el, i) => {
    const f = frame(fromProps, el, i);
    return [f, natural(f)];
  }, opts, 'backwards');
}
