import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pickNext, safeHttpUrl } from '../assets/quotes.js';

const items = [
  { id: 'a', text: 'A' },
  { id: 'b', text: 'B' },
  { id: 'c', text: 'C' },
];

test('pickNext does not mutate input or seen arrays', () => {
  const source = [...items];
  const seen = ['a'];
  const sourceSnapshot = [...source];
  const seenSnapshot = [...seen];

  const result = pickNext(source, seen, null, () => 0);

  assert.deepEqual(source, sourceSnapshot);
  assert.deepEqual(seen, seenSnapshot);
  assert.notEqual(result.seen, seen);
});

test('pickNext selects only unseen items before starting a new cycle', () => {
  let seen = [];
  let lastId = null;
  const shown = [];

  for (let index = 0; index < items.length; index += 1) {
    const result = pickNext(items, seen, lastId, () => 0.999999);
    seen = result.seen;
    lastId = result.item.id;
    shown.push(result.item.id);
  }

  assert.equal(new Set(shown).size, items.length);
  assert.equal(seen.length, items.length);
});

test('pickNext resets seen after exhaustion and avoids immediate repeat', () => {
  const result = pickNext(items, ['a', 'b', 'c'], 'a', () => 0);
  assert.equal(result.newCycle, true);
  assert.notEqual(result.item.id, 'a');
  assert.equal(result.seen.length, 1);
});

test('pickNext avoids repeating last id when possible', () => {
  const result = pickNext(items, [], 'a', () => 0);
  assert.notEqual(result.item.id, 'a');
});

test('pickNext works with one item', () => {
  const one = [{ id: 'only' }];
  const first = pickNext(one, [], null, () => 0);
  const second = pickNext(one, first.seen, first.item.id, () => 0);

  assert.equal(first.item.id, 'only');
  assert.equal(second.item.id, 'only');
  assert.equal(second.newCycle, true);
});

test('pickNext handles random boundaries safely', () => {
  for (const random of [() => 0, () => 1, () => 2, () => -1, () => Number.NaN, () => Number.POSITIVE_INFINITY]) {
    const result = pickNext(items, [], null, random);
    assert.ok(items.some((item) => item.id === result.item.id));
  }
});

test('pickNext rejects empty input', () => {
  assert.throws(() => pickNext([], [], null, () => 0), TypeError);
});

test('safeHttpUrl allows only https', () => {
  assert.equal(safeHttpUrl('https://example.com/a'), 'https://example.com/a');
  assert.equal(safeHttpUrl('http://example.com/a'), null);
  assert.equal(safeHttpUrl('javascript:alert(1)'), null);
  assert.equal(safeHttpUrl('not a url'), null);
});

test('quotes and backgrounds are valid JSON arrays', async () => {
  const quotes = JSON.parse(await readFile(new URL('../data/quotes.json', import.meta.url), 'utf8'));
  const backgrounds = JSON.parse(await readFile(new URL('../data/backgrounds.json', import.meta.url), 'utf8'));

  assert.ok(Array.isArray(quotes));
  assert.ok(Array.isArray(backgrounds));
  assert.ok(quotes.length > 0);
  assert.ok(backgrounds.length > 0);

  const quoteIds = new Set(quotes.map((quote) => quote.id));
  const backgroundIds = new Set(backgrounds.map((background) => background.id));
  assert.equal(quoteIds.size, quotes.length);
  assert.equal(backgroundIds.size, backgrounds.length);
});
