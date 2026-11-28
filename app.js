import { pickNext, safeHttpUrl } from './quotes.js';

const FETCH_TIMEOUT_MS = 10000;

const state = {
  quotes: [],
  backgrounds: [],
  seenQuotes: [],
  seenBackgrounds: [],
  lastQuoteId: null,
  lastBackgroundId: null,
  ready: false,
};

const elements = {
  output: document.getElementById('quote-output'),
  button: document.getElementById('next-quote'),
  emoji: document.getElementById('emoji'),
  quoteText: document.getElementById('quote-text'),
  person: document.getElementById('person'),
  sourceTitle: document.getElementById('source-title'),
  sourceContext: document.getElementById('source-context'),
  sourceDate: document.getElementById('source-date'),
  sourceLink: document.getElementById('source-link'),
  whyUseful: document.getElementById('why-useful'),
  topic: document.getElementById('topic'),
  progress: document.getElementById('progress'),
  status: document.getElementById('quote-status'),
};

function setText(element, value) {
  if (element) element.textContent = value || '';
}

function setBusy(busy) {
  if (elements.output) elements.output.setAttribute('aria-busy', busy ? 'true' : 'false');
}

function setStatus(message) {
  setText(elements.status, message);
}

function setProgress() {
  const quotePosition = Math.min(state.seenQuotes.length, state.quotes.length);
  const backgroundPosition = Math.min(state.seenBackgrounds.length, state.backgrounds.length);
  setText(
    elements.progress,
    `${quotePosition} of ${state.quotes.length} quotes · ${backgroundPosition} of ${state.backgrounds.length} backgrounds`,
  );
}

function cssUrl(value) {
  return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '')}"`;
}

function applyBackground(background) {
  const type = background.type || 'color';
  const backgroundColor = background.backgroundColor || (type === 'color' ? background.value : '#0f172a');
  let backgroundImage = 'none';

  if (type === 'gradient') {
    backgroundImage = background.value;
  } else if (type === 'image') {
    backgroundImage = `url(${cssUrl(background.value)})`;
  }

  document.body.style.backgroundColor = backgroundColor;
  document.body.style.backgroundImage = backgroundImage;
  document.body.dataset.backgroundId = background.id;
}

function renderQuote(quote) {
  setText(elements.emoji, quote.emoji || '');
  if (elements.emoji) {
    elements.emoji.hidden = !quote.emoji;
    elements.emoji.setAttribute('aria-hidden', 'true');
  }

  setText(elements.quoteText, quote.text);
  if (elements.quoteText) {
    elements.quoteText.lang = quote.language || 'en';
    const sourceUrl = safeHttpUrl(quote.sourceUrl);
    if (sourceUrl) elements.quoteText.setAttribute('cite', sourceUrl);
  }

  setText(elements.person, quote.person);
  setText(elements.sourceTitle, quote.sourceTitle);
  setText(elements.sourceContext, quote.sourceContext || '');
  setText(elements.sourceDate, quote.sourceDate ? `· ${quote.sourceDate}` : '');
  setText(elements.whyUseful, quote.whyUseful || '');
  setText(elements.topic, quote.topic || '');

  if (elements.sourceLink) {
    const sourceUrl = safeHttpUrl(quote.sourceUrl);
    if (sourceUrl) {
      elements.sourceLink.href = sourceUrl;
      elements.sourceLink.hidden = false;
      elements.sourceLink.textContent = 'Open original source';
      elements.sourceLink.rel = 'noopener noreferrer';
      elements.sourceLink.target = '_blank';
    } else {
      elements.sourceLink.hidden = true;
    }
  }
}

function showNext() {
  if (!state.ready || state.quotes.length === 0 || state.backgrounds.length === 0) return;

  const quoteResult = pickNext(state.quotes, state.seenQuotes, state.lastQuoteId);
  const backgroundResult = pickNext(state.backgrounds, state.seenBackgrounds, state.lastBackgroundId);

  state.seenQuotes = quoteResult.seen;
  state.seenBackgrounds = backgroundResult.seen;
  state.lastQuoteId = quoteResult.item.id;
  state.lastBackgroundId = backgroundResult.item.id;

  renderQuote(quoteResult.item);
  applyBackground(backgroundResult.item);
  setProgress();

  const cycleNotes = [
    quoteResult.newCycle ? 'new quote cycle' : null,
    backgroundResult.newCycle ? 'new background cycle' : null,
  ].filter(Boolean);
  setStatus(cycleNotes.length ? `Started ${cycleNotes.join(' and ')}.` : 'New quote and background shown.');
}

async function fetchJson(path) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(path, { signal: controller.signal, cache: 'no-cache' });
    if (!response.ok) throw new Error(`Failed to load ${path}: HTTP ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timeout);
  }
}

async function init() {
  setBusy(true);
  setStatus('Loading quotes and backgrounds…');

  try {
    const [quotes, backgrounds] = await Promise.all([
      fetchJson('./data/quotes.json'),
      fetchJson('./data/backgrounds.json'),
    ]);

    if (!Array.isArray(quotes) || quotes.length === 0) throw new Error('No quotes found');
    if (!Array.isArray(backgrounds) || backgrounds.length === 0) throw new Error('No backgrounds found');

    state.quotes = quotes;
    state.backgrounds = backgrounds;
    state.ready = true;

    if (elements.button) elements.button.disabled = false;
    setProgress();
    setBusy(false);
    setStatus('Ready. Press the button for a new quote and background.');
  } catch (error) {
    state.ready = false;
    if (elements.button) elements.button.disabled = true;
    setBusy(false);
    setStatus('Could not load quotes or backgrounds. The fallback quote remains available; check your connection and reload.');
    console.error(error);
  }
}

if (elements.button) {
  elements.button.addEventListener('click', showNext);
}

init();
