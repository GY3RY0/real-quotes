# Contributing

## Quote checklist

Do not add a quote until all are true:

- [ ] The speaker is an identifiable **real person**, not a fictional character, AI, organization, or anonymous source.
- [ ] The wording is **verbatim** and not generated, corrected, shortened, or paraphrased.
- [ ] The source title, source type, date/context, and source URL are accurate.
- [ ] The exact wording can be found at the linked original source or a reputable stable mirror.
- [ ] `evidenceUrl` points to evidence for the wording/attribution.
- [ ] `person` and `sourceTitle` are not placeholders.
- [ ] `topic` and `whyUseful` are specific.
- [ ] `language` is correct.
- [ ] Optional `emoji` is clearly decorative and not part of the quote.
- [ ] No duplicate ID or normalized duplicate text exists.
- [ ] Reuse rights are known; `reuse.status` is not `needs-review`.
- [ ] Public-domain claims are checked; open licenses preserve required attribution/notices.
- [ ] `verification.status` is accurate. Do not mark `verified` unless a human has checked wording, attribution, source, and reuse.
- [ ] No AI-generated quote or attribution is included.

The bundled `source-linked` entries are not a legal review. Before production, run `pnpm run check-links` and manually inspect the source.

## Background checklist

- [ ] `id` is unique.
- [ ] `type` is `color`, `gradient`, or `image`.
- [ ] `value` is safe CSS; no `javascript:`, `expression()`, `@import`, `;`, `{}`, or `<>`.
- [ ] `backgroundColor` preserves readable fallback.
- [ ] No external background image URL.
- [ ] Local image assets have known licensing, `alt`-equivalent decorative treatment, and no third-party rights issues.
- [ ] Text remains readable on every background; check contrast and the scrim.
- [ ] No background repeats until the background pool is exhausted.
- [ ] No third-party runtime service is required.

## Development checks

```sh
pnpm install
pnpm test
pnpm run validate
pnpm run check-links   # optional; requires network
```

Keep rendering safe: use `textContent`, not `innerHTML`. Keep quote data separate from presentation. Keep no-repeat state pure and tested.

## Style

- No backend.
- No runtime dependencies.
- No remote scripts, fonts, analytics, or tracking.
- Keep the page keyboard accessible and responsive.
- Do not make random backgrounds inaccessible.
- Do not present decorative emojis as part of a real person’s original wording.
