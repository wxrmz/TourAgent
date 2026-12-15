export const DESTINATIONS = [
  { id: 'japan', label: 'Япония', nightly: 14000, flight: 78000, art: { cat: 'mountains', hues: [225, 345] } },
  { id: 'maldives', label: 'Мальдивы', nightly: 22000, flight: 96000, art: { cat: 'beach', hues: [185, 40] } },
  { id: 'iceland', label: 'Исландия', nightly: 17000, flight: 54000, art: { cat: 'mountains', hues: [200, 165] } },
  { id: 'morocco', label: 'Марокко', nightly: 8000, flight: 42000, art: { cat: 'city', hues: [20, 35] } },
  { id: 'italy', label: 'Италия', nightly: 12000, flight: 36000, art: { cat: 'city', hues: [210, 28] } },
  { id: 'thailand', label: 'Таиланд', nightly: 7000, flight: 58000, art: { cat: 'exotic', hues: [150, 30] } },
];

export const SEASONS = [
  { id: 'low', label: 'Низкий', k: 0.85, hint: '−15%' },
  { id: 'mid', label: 'Средний', k: 1, hint: 'база' },
  { id: 'high', label: 'Высокий', k: 1.25, hint: '+25%' },
];

export const HOTELS = [
  { id: '3', label: '3★', k: 0.8, hint: '−20% к проживанию' },
  { id: '4', label: '4★', k: 1, hint: 'базовая цена' },
  { id: '5', label: '5★', k: 1.6, hint: '+60% к проживанию' },
];

export const OPTIONS = [
  { id: 'flight', label: 'Перелёт', hint: 'туда и обратно', on: true, perPerson: (d) => d.flight },
  { id: 'transfer', label: 'Трансфер', hint: '+6 000 ₽ / чел.', on: false, perPerson: () => 6000 },
  { id: 'tours', label: 'Экскурсии', hint: '+3 500 ₽ / чел. через день', on: false, perPerson: (d, n) => 3500 * n / 2 },
  { id: 'insurance', label: 'Страховка', hint: '+900 ₽ / чел. в сутки', on: false, perPerson: (d, n) => 900 * n },
];

export const NIGHTS = { min: 3, max: 21, def: 10 };
export const TRAVELLERS = { min: 1, max: 8, def: 2 };

export function calcPrice({ dest, season, hotel, nights, travellers, options }) {
  const stay = dest.nightly * nights * season.k * hotel.k;
  const extras = OPTIONS.filter((o) => options[o.id]).reduce((sum, o) => sum + o.perPerson(dest, nights), 0);
  const total = Math.round((travellers * (stay + extras)) / 1000) * 1000;
  return { total, perPerson: Math.round(total / travellers / 1000) * 1000 };
}
