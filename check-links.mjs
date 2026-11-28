import { readFile } from 'node:fs/promises';

const quotes = JSON.parse(await readFile(new URL('../data/quotes.json', import.meta.url), 'utf8'));

const urls = new Set();
for (const quote of quotes) {
  if (typeof quote.sourceUrl === 'string') urls.add(quote.sourceUrl);
  if (typeof quote.verification?.evidenceUrl === 'string') urls.add(quote.verification.evidenceUrl);
}

let failed = false;

async function check(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    let response = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: controller.signal });
    if (!response.ok && (response.status === 405 || response.status === 403 || response.status === 501)) {
      response = await fetch(url, { method: 'GET', redirect: 'follow', signal: controller.signal });
    }
    if (!response.ok) {
      failed = true;
      console.error(`FAIL ${response.status} ${url}`);
    } else {
      console.log(`OK ${response.status} ${url}`);
    }
  } catch (error) {
    failed = true;
    console.error(`FAIL ${url} ${error.message}`);
  } finally {
    clearTimeout(timeout);
  }
}

await Promise.all([...urls].map(check));

if (failed) process.exitCode = 1;
