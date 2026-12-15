export const MANAGERS = [
  {
    id: 'anna',
    name: 'Анна Соколова',
    first: 'Анна',
    status: 'На связи — отвечает за 5 минут',
    quote: '«Расскажите, о каком отдыхе мечтаете, — соберу три варианта под ваш бюджет и даты».',
    look: { bg: ['#FF8A5C', '#F4B860'], skin: '#F1C6A0', neck: '#E3A982', hair: '#2B2350', style: 'bob' },
  },
  {
    id: 'dmitry',
    name: 'Дмитрий Орлов',
    first: 'Дмитрий',
    status: 'На связи — отвечает за 7 минут',
    quote: '«Продумаю маршрут до последнего трансфера — вам останется только собрать чемодан».',
    look: { bg: ['#1F8A8A', '#7EC8E3'], skin: '#E8B48F', neck: '#D59D78', hair: '#4A2E1F', style: 'short' },
  },
  {
    id: 'maria',
    name: 'Мария Ким',
    first: 'Мария',
    status: 'На связи — отвечает за 10 минут',
    quote: '«Помогу с визами, страховкой и билетами — и подскажу, где встретить самый красивый рассвет».',
    look: { bg: ['#2B2350', '#FF6B4A'], skin: '#C68B62', neck: '#B47A53', hair: '#1A1220', style: 'bun' },
  },
];

const HAIR = {
  bob: {
    back: 'M31 62 C29 34 44 22 61 22 C80 22 92 36 90 60 C90 78 86 90 84 96 L37 96 C34 88 31 76 31 62 Z',
    front: 'M39 54 C38 36 50 30 62 31 C74 32 83 40 81 54 C76 44 66 40 54 42 C47 43 42 47 39 54 Z',
  },
  short: {
    back: '',
    front: 'M39 54 C37 34 49 27 61 27 C74 27 84 35 81 54 C79 45 71 39 60 39 C50 39 42 45 39 54 Z',
  },
  bun: {
    back: 'M37 62 C35 40 46 29 60 29 C74 29 85 40 83 62 C82 70 80 75 77 78 L43 78 C40 75 38 70 37 62 Z',
    front: 'M39 54 C40 37 52 31 64 32 C75 33 82 41 81 52 C72 44 58 42 48 46 C44 48 41 51 39 54 Z',
  },
};

export function avatar(look, uid) {
  const h = HAIR[look.style];
  const bg = `${uid}-bg`;
  const clip = `${uid}-clip`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${bg}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${look.bg[0]}"/><stop offset="1" stop-color="${look.bg[1]}"/></linearGradient>
    <clipPath id="${clip}"><circle cx="60" cy="60" r="60"/></clipPath>
  </defs>
  <g clip-path="url(#${clip})">
    <rect width="120" height="120" fill="url(#${bg})"/>
    ${look.style === 'bun' ? `<circle cx="60" cy="24" r="11" fill="${look.hair}"/>` : ''}
    ${h.back ? `<path d="${h.back}" fill="${look.hair}"/>` : ''}
    <path d="M18 120 C20 98 36 88 60 88 C84 88 100 98 102 120 Z" fill="#13213B"/>
    <path d="M52 88 L60 100 L68 88 Z" fill="#FBF7F1"/>
    <path d="M51 74 L69 74 L68 90 Q60 95 52 90 Z" fill="${look.neck}"/>
    <ellipse cx="60" cy="56" rx="20" ry="23" fill="${look.skin}"/>
    ${look.style === 'short' ? `<path d="M41 62 C43 79 52 83 60 83 C68 83 77 79 79 62 C75 70 68 73 60 73 C52 73 45 70 41 62 Z" fill="${look.hair}"/>` : ''}
    <path d="${h.front}" fill="${look.hair}"/>
    <circle cx="52" cy="58" r="2" fill="#2B2350"/>
    <circle cx="68" cy="58" r="2" fill="#2B2350"/>
    <path d="M54 67 Q60 72 66 67" fill="none" stroke="${look.style === 'short' ? '#FBF7F1' : '#B4553A'}" stroke-width="2.2" stroke-linecap="round"/>
    ${look.style === 'bun' ? '<circle cx="40" cy="68" r="2.6" fill="#F4B860"/><circle cx="80" cy="68" r="2.6" fill="#F4B860"/>' : ''}
    <path d="M37 58 C37 36 83 36 83 58" fill="none" stroke="#0B1426" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="33" y="53" width="8" height="13" rx="4" fill="#0B1426"/>
    <rect x="79" y="53" width="8" height="13" rx="4" fill="#0B1426"/>
    <path d="M37 64 C38 74 44 77 51 77" fill="none" stroke="#0B1426" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="52" cy="77" r="2.6" fill="#FF6B4A"/>
  </g>
</svg>`;
}
