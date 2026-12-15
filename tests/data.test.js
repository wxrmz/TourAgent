import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, TOURS } from '../src/sections/tours/data.js';
import { coverSVG } from '../src/sections/tours/covers.js';
import { DESTINATIONS } from '../src/sections/planner/data.js';
import { PLACES, MONTHS, MONTH_NAMES, MONTHS_IN, STATUS, LAND } from '../src/sections/seasons/data.js';
import { REVIEWS, tripLine } from '../src/sections/reviews/data.js';
import { postcardHTML } from '../src/sections/reviews/postcard.js';
import { MANAGERS, avatar } from '../src/sections/contact/data.js';

const unique = (list, key) => assert.equal(new Set(list.map((x) => x[key])).size, list.length, `повтор ${key}`);
const clean = (html, where) => assert.doesNotMatch(html, /undefined|NaN|\[object /, where);

test('туры: уникальные id, существующие категории, корректные цены', () => {
  unique(TOURS, 'id');
  const cats = new Set(CATEGORIES.map((c) => c.id));
  for (const t of TOURS) {
    assert.ok(cats.has(t.cat) && t.cat !== 'all', t.id);
    assert.ok(t.price > 0 && (t.oldPrice === undefined || t.oldPrice > t.price), t.id);
    assert.ok(t.rating > 0 && t.rating <= 5, t.id);
    assert.equal(t.hues.length, 2, t.id);
  }
  for (const c of CATEGORIES.filter((c) => c.id !== 'all')) assert.ok(TOURS.some((t) => t.cat === c.id), `пустая категория ${c.id}`);
});

test('обложки: валидный SVG с уникальными id градиентов', () => {
  for (const t of TOURS) {
    const svg = coverSVG(t.cat, t.hues, `t-${t.id}`);
    assert.match(svg, /^\s*<svg[\s\S]*<\/svg>\s*$/, t.id);
    clean(svg, t.id);
    for (const [, id] of svg.matchAll(/\bid="([^"]+)"/g)) assert.ok(id.startsWith(`t-${t.id}`), `${t.id}: id ${id}`);
  }
  for (const d of DESTINATIONS) clean(coverSVG(d.art.cat, d.art.hues, `p-${d.id}`, d.label), d.id);
});

test('сезоны: 12 месяцев у каждого направления, координаты на карте', () => {
  for (const list of [MONTHS, MONTH_NAMES, MONTHS_IN]) assert.equal(list.length, 12);
  unique(PLACES, 'country');
  for (const p of PLACES) {
    assert.equal(p.season.length, 12, p.country);
    assert.equal(p.temp.length, 12, p.country);
    assert.ok(p.season.every((s) => Number.isInteger(s) && s >= 0 && s < STATUS.length), p.country);
    assert.equal(p.note.length, STATUS.length, p.country);
    assert.ok(Math.abs(p.lon) <= 180 && Math.abs(p.lat) <= 90, p.country);
  }
  for (let m = 0; m < 12; m++) assert.ok(PLACES.some((p) => p.season[m] === 2), `нет лучшего сезона в ${MONTHS_IN[m]}`);
  for (const poly of LAND) assert.ok(poly.length >= 3 && poly.every(([x, y]) => Math.abs(x) <= 180 && Math.abs(y) <= 90));
});

test('отзывы: открытки собираются без пропусков', () => {
  assert.ok(REVIEWS.length > 1);
  REVIEWS.forEach((r, i) => {
    clean(postcardHTML(r, i), r.name);
    assert.match(tripLine(r), new RegExp(`^${r.country} · ${r.when} · ${r.nights} ноч(ь|и|ей)$`));
  });
});

test('менеджеры: уникальные id и аватары', () => {
  unique(MANAGERS, 'id');
  for (const m of MANAGERS) {
    for (const k of ['name', 'first', 'status', 'quote']) assert.ok(m[k], `${m.id}.${k}`);
    clean(avatar(m.look, `a-${m.id}`), m.id);
  }
});
