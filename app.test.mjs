import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const appSource = await readFile(new URL('../assets/app.js', import.meta.url), 'utf8');
const htmlSource = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('app uses safe text rendering and no innerHTML', () => {
  assert.ok(appSource.includes('textContent'));
  assert.ok(!appSource.includes('innerHTML'));
  assert.ok(!appSource.includes('insertAdjacentHTML'));
  assert.ok(!appSource.includes('document.write'));
});

test('app uses native button semantics and a live region', () => {
  assert.ok(htmlSource.includes('<button id="next-quote" type="button"'));
  assert.ok(htmlSource.includes('aria-live="polite"'));
  assert.ok(htmlSource.includes('aria-atomic="true"'));
  assert.ok(htmlSource.includes('<noscript>'));
});

test('app keeps quote and background no-repeat state separate', () => {
  assert.ok(appSource.includes('seenQuotes'));
  assert.ok(appSource.includes('seenBackgrounds'));
  assert.ok(appSource.includes('lastQuoteId'));
  assert.ok(appSource.includes('lastBackgroundId'));
});

test('app marks decorative emoji as hidden from assistive technology', () => {
  assert.ok(appSource.includes("elements.emoji.setAttribute('aria-hidden', 'true')"));
  assert.ok(htmlSource.includes('aria-hidden="true"'));
});
