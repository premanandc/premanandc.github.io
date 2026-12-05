# Design Review, Round 3

Date: 5 December 2026, after rounds 1 and 2 and the speed work.
Scope: local build of the current `main` (Home, Blog, Talks, About, an article, search), desktop 1440px and mobile 375px.
Brief: `.impeccable.md`. Target feel is **authoritative, refined, quiet**.

## Status

- Done: 1 (search limited to content; decks not indexed), 2 (custom 404 page).
- Also done: 3 (Talks subtitle), 4 (event names), 5 (About topics), 6 (filter tags sorted by use), 7 (View all links 16px).
- Open: 8 (watch only).

## Summary

The site meets the brief. Type, color, spacing and credentials are consistent across pages. Accessibility checks pass, and pages load in under a second on a throttled phone.

The findings left are small. The largest one is not visual: site search returns list pages, slide decks and run-together tag text, so results look noisy. The second is the missing 404 page, which shows GitHub's generic page with no way back.

Severity scale: **P2** should fix, **P3** polish.

| # | Finding | Severity | Area |
|---|---|---|---|
| 1 | Search results include list pages, decks and tag text | P2 | Search |
| 2 | No custom 404 page | P2 | Navigation |
| 3 | Talks page subtitle uses the old positioning | P3 | Writing |
| 4 | Event names in "Past stages" are inconsistent | P3 | Content |
| 5 | About topics list is narrower than the home page promise | P3 | Writing |
| 6 | Tag filter bars leave one or two pills alone on a second row | P3 | Layout |
| 7 | "View all" links are small and easy to miss | P3 | Navigation |
| 8 | Font swap shift on articles is close to the limit | P3 | Performance |

## What works now

- Home: "Premonitions" label, a clear point of view in the headline, credentials without a click, compact talk rows.
- Type and color: two families, six sizes, one rare accent, all text above WCAG AA.
- Spacing: nine tokens on a 4px grid.
- Speed on a throttled phone: home LCP about 1.3 s, article LCP about 0.8 s with inlined CSS.
- Credit: co-authors in bylines, JSON-LD and share images.

## Findings

### 1. Search results include list pages, decks and tag text (P2)

Searching "metrics" returns:
- the Blog index page, and the home page under its headline,
- slide decks, with speaker-note text,
- excerpts that start with run-together tags, for example "Engineering LeadershipEngineering MetricsAI", and the byline "Prem Chandrasekaran • November 2026 • 18 min read".

Pagefind indexes every page and every element by default.

Fix: mark the content that should be searched with `data-pagefind-body` (article bodies, About, Now), and mark tags and bylines with `data-pagefind-ignore`. Pages without `data-pagefind-body`, such as list pages, then drop out of the index. Decide whether decks should stay searchable. Keeping them means one attribute in each deck's HTML, which touches the decks you asked to leave alone for now.

### 2. No custom 404 page (P2)

A mistyped URL shows "Page not found · GitHub Pages", with GitHub's own design and no link back to the site.

Fix: add `src/pages/404.astro` with the site layout, one short sentence, and links to Home, Blog and search. GitHub Pages serves `404.html` automatically.

### 3. Talks page subtitle uses the old positioning (P3)

"Conference talks and presentations on AI, engineering, and software delivery." The home and blog pages now say "software engineering, including … and more". Align the talks line the same way.

### 4. Event names in "Past stages" are inconsistent (P3)

The About page lists "LDX3 London 2026" with a year, while the others have none. "Neo4J Nodes AI" should be "Neo4j NODES AI". The list comes from `event` in `src/data/talks.ts`, so the fix is there.

### 5. About topics list is narrower than the home page promise (P3)

The home page now says "software engineering, including … and more". The About page "What I Write About" still lists only three topics. Add the other recurring ones (engineering metrics, data architecture, software architecture), or introduce the list as "Most often".

### 6. Tag filter bars leave pills alone on a second row (P3)

At 1440px, Blog wraps two pills to a second row and Talks wraps one ("Software Architecture"). A lone pill reads as an afterthought. Options: a slightly smaller gap so all fit on one row at desktop width, or sort pills by how many entries they have, so the second row holds the rarest tags.

### 7. "View all" links are small and easy to miss (P3)

"View all articles →" and "View all talks →" are 13px under long lists. They are the only way from the home page to older work. Use the 16px interface size, or put the link in the section heading row, on the right.

### 8. Font swap shift on articles is close to the limit (P3)

Inlining the CSS made text paint before the web fonts arrive. The swap then moves text a little: CLS 0.08 on the metrics article, against a limit of 0.1. It passes, but a longer title or a slower font could push it over. Watch the score after new posts. If it rises, preload the Literata italic face or tune the fallback metrics.

## Suggested order

1. Findings 1 and 2. Both are small and improve every visitor's experience of search and broken links.
2. Findings 3, 4 and 5 together: one writing and data pass.
3. Findings 6 and 7: layout polish.
4. Finding 8: watch only.

## Evidence

- Search for "metrics" on the local build: results listed "Blog", "Semantic Layers" (deck), "What speeds up delivery…" (home), with excerpts as quoted above.
- `https://premonition.dev/no-such-page` returns 404 with the title "Page not found · GitHub Pages".
- CLS 0.08 and LCP 801 ms from a Chrome trace on Slow 4G with 4x CPU slowdown, article "Choosing Engineering Metrics, Six Years On".
