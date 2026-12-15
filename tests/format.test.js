import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plural, phoneDigits, formatPhone } from '../src/core/format.js';

const NIGHTS = ['ночь', 'ночи', 'ночей'];

test('plural подбирает форму слова', () => {
  const cases = { 0: 'ночей', 1: 'ночь', 2: 'ночи', 4: 'ночи', 5: 'ночей', 11: 'ночей', 12: 'ночей', 14: 'ночей', 21: 'ночь', 22: 'ночи', 25: 'ночей', 101: 'ночь', 111: 'ночей', 112: 'ночей' };
  for (const [n, word] of Object.entries(cases)) assert.equal(plural(Number(n), NIGHTS), word, `n=${n}`);
});

test('phoneDigits вытаскивает 10 цифр номера из любого ввода', () => {
  const ten = '9991234567';
  for (const raw of ['+7 (999) 123-45-67', '+79991234567', '89991234567', '8 999 123 45 67', '79991234567', '9991234567', ' +7 999 123 45 67 ']) {
    assert.equal(phoneDigits(raw), ten, raw);
  }
  assert.equal(phoneDigits('+7 (999) 123-45-67-89'), ten);
  assert.equal(phoneDigits('abc'), '');
  assert.equal(phoneDigits('+7 (9'), '9');
});

test('formatPhone строит маску по мере ввода', () => {
  assert.equal(formatPhone(''), '');
  assert.equal(formatPhone('9'), '+7 (9');
  assert.equal(formatPhone('9991'), '+7 (999) 1');
  assert.equal(formatPhone('9991234'), '+7 (999) 123-4');
  assert.equal(formatPhone('999123456'), '+7 (999) 123-45-6');
  assert.equal(formatPhone('9991234567'), '+7 (999) 123-45-67');
});

test('маска устойчива к повторному форматированию', () => {
  for (const d of ['9', '999', '9991', '999123', '99912345', '9991234567']) {
    const once = formatPhone(d);
    assert.equal(formatPhone(phoneDigits(once)), once, d);
  }
});
