import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DESTINATIONS, SEASONS, HOTELS, OPTIONS, NIGHTS, TRAVELLERS, calcPrice } from '../src/sections/planner/data.js';

const byId = (list, id) => list.find((x) => x.id === id);
const defaults = Object.fromEntries(OPTIONS.map((o) => [o.id, o.on]));
const base = { dest: byId(DESTINATIONS, 'japan'), season: byId(SEASONS, 'mid'), hotel: byId(HOTELS, '4'), nights: 10, travellers: 2, options: defaults };

test('расчёт для базового случая', () => {
  assert.deepEqual(calcPrice(base), { total: 436000, perPerson: 218000 });
});

test('цена растёт с ночами, сезоном, отелем и путешественниками', () => {
  const t = (patch) => calcPrice({ ...base, ...patch }).total;
  assert.ok(t({ nights: 11 }) > t({ nights: 10 }));
  assert.ok(t({ travellers: 3 }) > t({ travellers: 2 }));
  const [low, mid, high] = SEASONS.map((season) => t({ season }));
  assert.ok(low < mid && mid < high);
  const [h3, h4, h5] = HOTELS.map((hotel) => t({ hotel }));
  assert.ok(h3 < h4 && h4 < h5);
});

test('каждая опция добавляет к цене', () => {
  const none = Object.fromEntries(OPTIONS.map((o) => [o.id, false]));
  const bare = calcPrice({ ...base, options: none }).total;
  for (const o of OPTIONS) assert.ok(calcPrice({ ...base, options: { ...none, [o.id]: true } }).total > bare, o.id);
});

test('все комбинации дают положительную цену, кратную 1000', () => {
  for (const dest of DESTINATIONS) for (const season of SEASONS) for (const hotel of HOTELS)
    for (const nights of [NIGHTS.min, NIGHTS.def, NIGHTS.max]) for (const travellers of [TRAVELLERS.min, TRAVELLERS.max]) {
      const { total, perPerson } = calcPrice({ dest, season, hotel, nights, travellers, options: defaults });
      assert.ok(Number.isFinite(total) && total > 0 && total % 1000 === 0, `${dest.id} ${season.id} ${hotel.id} ${nights} ${travellers}`);
      assert.ok(perPerson > 0 && perPerson % 1000 === 0);
    }
});

test('значения по умолчанию в пределах ползунков', () => {
  for (const r of [NIGHTS, TRAVELLERS]) assert.ok(r.min <= r.def && r.def <= r.max);
});
