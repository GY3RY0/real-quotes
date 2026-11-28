/**
 * Pure selection helpers. No DOM, network, storage, or mutation.
 */

export function pickNext(items, seen = [], lastId = null, random = Math.random) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new TypeError('pickNext requires a non-empty array');
  }

  const seenArray = Array.isArray(seen) ? [...seen] : [...seen];
  let pool = items.filter((item) => !seenArray.includes(item.id));
  let newCycle = false;

  if (pool.length === 0) {
    pool = [...items];
    seenArray.length = 0;
    newCycle = true;
  }

  if (lastId !== null && pool.length > 1) {
    const withoutLast = pool.filter((item) => item.id !== lastId);
    if (withoutLast.length > 0) {
      pool = withoutLast;
    }
  }

  const randomFn = typeof random === 'function' ? random : Math.random;
  const rawRandom = Number(randomFn());
  const safeRandom = Number.isFinite(rawRandom)
    ? Math.min(Math.max(rawRandom, 0), 0.9999999999999999)
    : 0;
  const index = Math.min(pool.length - 1, Math.floor(safeRandom * pool.length));
  const item = pool[index];

  return {
    item,
    seen: [...seenArray, item.id],
    newCycle,
  };
}

export function pickNextQuote({ quotes, seen = [], lastQuoteId = null, random = Math.random }) {
  return pickNext(quotes, seen, lastQuoteId, random);
}

export function pickNextBackground({ backgrounds, seen = [], lastBackgroundId = null, random = Math.random }) {
  return pickNext(backgrounds, seen, lastBackgroundId, random);
}

export function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;
    return url.href;
  } catch {
    return null;
  }
}
