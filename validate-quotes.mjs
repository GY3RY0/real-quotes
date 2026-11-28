import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const dataDir = join(root, '..', 'data');

const ALLOWED_QUOTE_STATUSES = new Set(['source-linked', 'verified']);
const ALLOWED_REUSE_STATUSES = new Set(['public-domain', 'open-license', 'permission-granted', 'needs-review']);
const ALLOWED_BACKGROUND_TYPES = new Set(['color', 'gradient', 'image']);

function fail(message) {
  throw new Error(message);
}

function nonEmptyString(value, name, id) {
  if (typeof value !== 'string' || value.trim() === '') fail(`${id}: ${name} must be a non-empty string`);
}

function validDateOrNull(value, name, id) {
  if (value === null || value === undefined || value === '') return;
  if (typeof value !== 'string') fail(`${id}: ${name} must be a string or null`);
  if (Number.isNaN(Date.parse(value))) fail(`${id}: ${name} must be a valid date`);
}

function normalizeText(value) {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

function httpsUrl(value, name, id) {
  nonEmptyString(value, name, id);
  let url;
  try {
    url = new URL(value);
  } catch {
    fail(`${id}: ${name} must be a valid URL`);
  }
  if (url.protocol !== 'https:') fail(`${id}: ${name} must use https`);
  return url.href;
}

function validateQuotes(quotes) {
  if (!Array.isArray(quotes) || quotes.length === 0) fail('quotes.json must be a non-empty array');

  const ids = new Set();
  const texts = new Set();

  quotes.forEach((quote, index) => {
    const id = quote?.id || `index ${index}`;
    if (!quote || typeof quote !== 'object' || Array.isArray(quote)) fail(`${id}: quote must be an object`);

    nonEmptyString(quote.id, 'id', id);
    if (ids.has(quote.id)) fail(`${id}: duplicate id`);
    ids.add(quote.id);

    nonEmptyString(quote.text, 'text', id);
    const normalized = normalizeText(quote.text);
    if (texts.has(normalized)) fail(`${id}: duplicate normalized quote text`);
    texts.add(normalized);

    nonEmptyString(quote.person, 'person', id);
    nonEmptyString(quote.sourceTitle, 'sourceTitle', id);
    nonEmptyString(quote.sourceType, 'sourceType', id);
    httpsUrl(quote.sourceUrl, 'sourceUrl', id);
    nonEmptyString(quote.topic, 'topic', id);
    nonEmptyString(quote.whyUseful, 'whyUseful', id);
    nonEmptyString(quote.language, 'language', id);
    if (quote.sourceDate !== undefined && quote.sourceDate !== null && typeof quote.sourceDate !== 'string') {
      fail(`${id}: sourceDate must be a string or null`);
    }

    if (quote.emoji !== undefined && typeof quote.emoji !== 'string') fail(`${id}: emoji must be a string`);
    if (typeof quote.emoji === 'string' && /[<>&]/.test(quote.emoji)) fail(`${id}: emoji must not contain HTML-significant characters`);
    if (quote.sourceContext !== undefined && typeof quote.sourceContext !== 'string') fail(`${id}: sourceContext must be a string`);

    const reuse = quote.reuse;
    if (!reuse || typeof reuse !== 'object' || Array.isArray(reuse)) fail(`${id}: reuse is required`);
    if (!ALLOWED_REUSE_STATUSES.has(reuse.status)) fail(`${id}: invalid reuse.status`);
    if (reuse.status === 'needs-review') fail(`${id}: needs-review entries cannot ship`);
    if (reuse.license !== null && typeof reuse.license !== 'string') fail(`${id}: reuse.license must be a string or null`);
    nonEmptyString(reuse.notice, 'reuse.notice', id);

    const verification = quote.verification;
    if (!verification || typeof verification !== 'object' || Array.isArray(verification)) fail(`${id}: verification is required`);
    if (!ALLOWED_QUOTE_STATUSES.has(verification.status)) fail(`${id}: invalid verification.status`);
    httpsUrl(verification.evidenceUrl, 'verification.evidenceUrl', id);
    validDateOrNull(verification.checkedAt, 'verification.checkedAt', id);
    if (verification.notes !== undefined && typeof verification.notes !== 'string') fail(`${id}: verification.notes must be a string`);
  });
}

function validateBackgrounds(backgrounds) {
  if (!Array.isArray(backgrounds) || backgrounds.length === 0) fail('backgrounds.json must be a non-empty array');

  const ids = new Set();
  const values = new Set();

  backgrounds.forEach((background, index) => {
    const id = background?.id || `index ${index}`;
    if (!background || typeof background !== 'object' || Array.isArray(background)) fail(`${id}: background must be an object`);

    nonEmptyString(background.id, 'id', id);
    if (ids.has(background.id)) fail(`${id}: duplicate id`);
    ids.add(background.id);

    if (!ALLOWED_BACKGROUND_TYPES.has(background.type)) fail(`${id}: invalid type`);
    nonEmptyString(background.value, 'value', id);
    nonEmptyString(background.license, 'license', id);

    if (/[;{}<>]|@import|javascript:|expression\s*\(/i.test(background.value)) {
      fail(`${id}: unsafe or invalid background value`);
    }

    const normalized = background.value.trim().toLowerCase();
    if (values.has(normalized)) fail(`${id}: duplicate background value`);
    values.add(normalized);

    if (background.backgroundColor !== undefined && typeof background.backgroundColor !== 'string') {
      fail(`${id}: backgroundColor must be a string`);
    }

    if (background.type === 'image') {
      const value = background.value;
      if (/^[a-z]+:/i.test(value) || value.startsWith('//')) fail(`${id}: image backgrounds must be local assets`);
      if (/javascript:/i.test(value)) fail(`${id}: unsafe image URL`);
    }
  });
}

async function readJson(path) {
  const raw = await readFile(path, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (error) {
    fail(`${path}: invalid JSON: ${error.message}`);
  }
}

const quotes = await readJson(join(dataDir, 'quotes.json'));
const backgrounds = await readJson(join(dataDir, 'backgrounds.json'));

validateQuotes(quotes);
validateBackgrounds(backgrounds);

console.log(`Validated ${quotes.length} quotes and ${backgrounds.length} backgrounds.`);
