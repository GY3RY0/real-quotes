# Useful quotes button

A dependency-free static website for **GitHub Pages**. One accessible button shows:

- a **new useful quote from a real person**;
- a **random background**;
- optional **decorative emoji**;
- **source attribution** and a link to the original source;
- no quote repetition until every quote has been shown once;
- no background repetition until every background has been shown once;
- no immediate repeat across a cycle reset.

The site needs no backend, database, API key, remote fonts, tracking, or external runtime JavaScript.

## Quick start

Requires Node.js 20+ and pnpm.

```sh
pnpm install
pnpm test
pnpm run validate
pnpm run serve
```

Open `http://127.0.0.1:4173`. If you use a different local server, serve this directory as the web root.

Useful commands:

```sh
pnpm test                 # unit tests
pnpm run validate         # JSON schema, duplicate, source, and background checks
pnpm run check-links      # optional remote source-link check; network required
pnpm run check            # tests + validation
```

There is no build step. The `assets/`, `data/`, `index.html`, `404.html`, `README.md`, `CONTRIBUTING.md`, and `.nojekyll` files are served directly.

## Deploy to GitHub Pages

1. Create a GitHub repository.
2. Put the contents of this directory at the repository root, or in a dedicated site directory.
3. Push to `main`.
4. In **Settings → Pages**, choose **GitHub Actions** as the source.
5. The included `.github/workflows/pages.yml` runs tests, validates data, and deploys.

For a project site, the URL is usually:

```text
https://OWNER.github.io/REPOSITORY/
```

For a user/organization site, name the repository `OWNER.github.io` and serve from its root.

### Custom domain

Add a `CNAME` file containing your domain and configure DNS according to GitHub’s current Pages documentation. No other site change is required.

### Asset paths

Use relative paths such as `./assets/app.js`, `./data/quotes.json`, and `./assets/styles.css`. Avoid root-absolute `/assets/...` paths so project pages work under `/REPOSITORY/`.

## How selection works

`assets/quotes.js` exports pure `pickNext`, `pickNextQuote`, `pickNextBackground`, and `safeHttpUrl` helpers.

Each click calls `pickNext` independently for quotes and backgrounds:

1. Select randomly from items not yet shown in the current cycle.
2. Never repeat the currently displayed item immediately.
3. Track `seenQuotes` and `seenBackgrounds` separately in memory.
4. When a pool is exhausted, start a new shuffled cycle.
5. Avoid an immediate repeat across the cycle boundary.
6. Do not persist anything; reloading resets the session.

With a finite dataset, “never shown twice” means **no repeats until the pool is exhausted**, not literally no repeats forever. A one-item pool necessarily repeats. No quote + background pair tracking is required; quote and background no-repeat pools are independent.

## Emoji and backgrounds

- Quotes may include an optional `emoji` string.
- Emojis are **not part of the verbatim quote** unless the original source itself contains them.
- Added emojis are decorative, `aria-hidden="true"`, outside `<blockquote>`, and not used for duplicate detection.
- No remote emoji service is used; system emoji fonts are used.
- `data/backgrounds.json` contains original local CSS `color`/`gradient` backgrounds. `image` type is supported, but image assets must be local and checked for contrast and licensing.
- A scrim and an opaque reading card keep text readable.
- `prefers-reduced-motion` and `prefers-contrast` are supported.
- Random background changes are not announced to screen readers.

## Quote sourcing and honesty

**Real people only. No fictional characters, AI-generated quotes, invented attribution, or unverified paraphrases presented as quotes.**

The bundled entries are **source-linked public-domain-source examples**. The `verification.status` is `source-linked`, not a claim that a remote URL was checked in this offline environment. Before publishing, run:

```sh
pnpm run check-links
```

and manually verify:

- exact wording;
- person;
- source title and context;
- public-domain/open-license status or permission to reuse;
- source URL and evidence URL;
- no generated or modified quote text.

See `CONTRIBUTING.md`. Code licensing does not imply a license for third-party quotations or images.

## Accessibility

- Native `<button type="button">`.
- Visible text and stable accessible name.
- `Enter` and `Space` work through native button behavior.
- `aria-live="polite"` + `aria-atomic="true"` quote output.
- `aria-busy` while loading.
- `role="status"` for status messages.
- Visible `:focus-visible`.
- No focus theft.
- `<noscript>` fallback quote.
- `<blockquote>`, `<cite>`, source links, and `rel="noopener noreferrer"`.
- `safeHttpUrl` allows only HTTPS source links.
- Quote and background content is rendered with `textContent` / CSS values, not `innerHTML`.
- `lang` is set on page and quote.
- Mobile layout, high contrast, reduced motion, and readable line lengths.
- WCAG AA contrast is targeted, but verify every background in a real accessibility check.

## Security

- No backend, secrets, analytics, or remote scripts.
- Content Security Policy meta tag.
- No inline scripts.
- No `innerHTML`, `insertAdjacentHTML`, or `document.write`.
- No `javascript:` URLs.
- Local background images are preferred.
- Source URLs are validated as HTTPS.

## Files

```text
quotes-button/
├── .github/workflows/pages.yml
├── .nojekyll
├── assets/
│   ├── app.js
│   ├── quotes.js
│   └── styles.css
├── data/
│   ├── backgrounds.json
│   └── quotes.json
├── scripts/
│   ├── check-links.mjs
│   └── validate-quotes.mjs
├── tests/
│   ├── app.test.mjs
│   └── quotes.test.mjs
├── index.html
├── 404.html
├── package.json
├── pnpm-lock.yaml
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

## License

Website code is MIT licensed; see `LICENSE`. Public-domain sources do not automatically grant rights over every translation, edition, image, or local law. Review `reuse` metadata in `data/quotes.json`.
