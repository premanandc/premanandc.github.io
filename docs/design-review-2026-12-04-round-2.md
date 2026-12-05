# Design Review, Round 2

Date: 4 December 2026, after the fixes from round 1 went live.
Scope: live site at https://premonition.dev (Home, Blog, an article, About), desktop 1440px and mobile 375px, plus a source check.
Brief: `.impeccable.md`. Audience is engineering leaders, conference organizers, practitioners and clients. Target feel is **authoritative, refined, quiet**.

## Status

Updated 4 December 2026.

- Done: 1 (analytics async), 2 (resized WebP thumbnails, home images 4.6 MB to 193 KB), 3 (co-authors in bylines and JSON-LD), 4 (compact talk rows, section spacing), 5 (home lead rewritten), 6 (4px spacing scale), 7 (social previews restyled, co-authors named).
- Also done: 9 (byline wraps cleanly), 10 (search focus ring), 11 (em-dashes replaced in four posts), 12 (unused deck theme removed).
- Also done: 8 (brand dot now teal).
- Also done: 13 (2068px headshot, JPEG download).
- Open: none.

## Summary

The site now matches the brief much more closely. Literata and Hanken Grotesk give it a voice. Teal is rare. Credentials are on the home page. Lighthouse scores 100 for accessibility, best practices and SEO.

The largest problems left are not visual. They are speed and reliability. The analytics script can stop the tag filters from working. The home page downloads about 4.6 MB of images to show 160px thumbnails. One credit problem is also left: co-written posts name only Prem in the byline.

Severity scale: **P1** fix soon, **P2** should fix, **P3** polish.

| # | Finding | Severity | Area |
|---|---|---|---|
| 1 | Analytics script can block the Blog and Talks tag filters | P1 | Reliability |
| 2 | Home page downloads about 4.6 MB of images for small thumbnails | P1 | Performance |
| 3 | Co-written posts show only one author in the byline | P1 | Content |
| 4 | Home lists have one rhythm; talks look the same as essays | P2 | Layout |
| 5 | Hero headline and lead say the same thing twice | P2 | Writing |
| 6 | No spacing scale: 32 different margin, padding and gap values | P2 | System |
| 7 | Social preview images still use the old teal and pill tags | P2 | Identity |
| 8 | Brand mark has an orange dot that no other part of the site uses | P3 | Identity |
| 9 | Article meta line leaves a dot at the end of a line on phones | P3 | Mobile |
| 10 | Search input has no focus indicator | P3 | Accessibility |
| 11 | Four older posts still contain 19 em-dashes | P3 | Writing |
| 12 | Unused deck theme file in `public/talks/theme/` | P3 | Cleanup |
| 13 | Headshot is too small for print programmes | P3 | Content |

## What works now

- Type: Literata for reading, Hanken Grotesk for headings and interface, six sizes only.
- Color: one hue in OKLCH. Teal marks links and active states only. All text passes WCAG AA.
- Credentials strip states role, both books and the podcast without a click.
- No side stripes, no pill tags in body content, no hardcoded colors.
- Keyboard: skip link, one focus ring, 44px nav targets.
- Phones: no horizontal scroll, tables scroll inside their own region, pull quotes hidden.
- About page has a speaking section, a copy-ready bio and book covers.

## Findings

### 1. Analytics script can block the Blog and Talks tag filters (P1)

`src/layouts/BaseLayout.astro:71` loads Umami with `defer`. Deferred and module scripts run in order, before `DOMContentLoaded`. The tag filter script on Blog and Talks is a module script, so it waits behind Umami.

During this review, `cloud.umami.is` did not respond. `DOMContentLoaded` fired after 61.9 seconds. A direct request to the script timed out after 20 seconds. I tested the page while Umami was still pending. ⌘K search worked, because it is a React island that starts on its own. The tag filter buttons did nothing. Any visitor whose network or ad blocker slows Umami sees the same.

Fix: load analytics with `async` instead of `defer`. An async script never delays `DOMContentLoaded`. Analytics still records the visit.

### 2. Home page downloads about 4.6 MB of images for small thumbnails (P1)

Thumbnails show at 160×90px, but the files are full size. None of them load lazily.

| File | Size | Shown at |
|---|---|---|
| `images/blog/ai-playbook-architect.png` | 3.1 MB | 160×90 |
| `images/headshot.png` | 422 KB | 140×140 |
| `images/blog/engineer-what-surrounds-the-model-cover.jpg` | 365 KB | 160×90 |
| `images/blog/ai-ready-data-from-talk-to-book-cover.jpg` | 180 KB | 160×90 |

On a phone connection this is the slowest part of the site. Senior readers often arrive from a LinkedIn link on a phone.

Fix: keep the artwork (you chose to keep it), but serve sized copies. Two options:
- Move covers into `src/assets/` and use Astro's `<Image>` with `widths` and WebP. Astro makes the sizes at build time.
- Or add a small build step with `sharp` (already installed) that writes a 320px WebP thumbnail next to each cover.

Also add `loading="lazy"` to thumbnails below the first screen, and resize the headshot to about 300px.

### 3. Co-written posts show only one author in the byline (P1)

*Engineer What Surrounds the Model* (with Zichuan Xiong) and *AI-Ready Data, From Talk to Book* (with Pramod Sadalage) show only "Prem Chandrasekaran" beside the avatar. The `coAuthors` front matter already lists them, and the copyright line at the end names them. The JSON-LD `author` field also names only Prem.

Fix: show "Prem Chandrasekaran and Zichuan Xiong" in the byline, with a link if one is known, and add co-authors to the JSON-LD `author` list.

### 4. Home lists have one rhythm; talks look the same as essays (P2)

The home page has eight rows with the same thumbnail, meta line, title, excerpt and tags. The gap between "Latest Writing" and "Recent Talks" is the same as the gap between rows. A reader can't tell from shape alone where essays end and talks start.

Fix ideas, keeping the thumbnails:
- Add more space above each section heading than between rows.
- Make talk rows compact: title, event and date on one line, no excerpt.
- Or show two talks on the home page instead of four.

### 5. Hero headline and lead say the same thing twice (P2)

"Engineering leader who writes about what actually works." is followed by "I build software, lead teams, and write about the gap between what technologies promise and what they deliver." Both sentences say "writes about what works". The credentials strip now carries the authority, so the hero can be sharper. This is a writing decision for you.

### 6. No spacing scale (P2)

The source uses 32 different margin, padding and gap values in px and rem. Type and color now have tokens; spacing does not. The result is small uneven gaps, for example around the credentials strip and section headings.

Fix: add a 4pt scale as tokens (`--space-xs` 4px to `--space-3xl` 96px) and map existing values to it, as was done for font sizes.

### 7. Social preview images still use the old teal and pill tags (P2)

`src/pages/og/[...slug].png.ts` still draws tags as teal pills with `#0d9488`. Posts without a cover image share this preview on LinkedIn and X, so it is often the first thing people see.

Fix: use the new accent and plain dot-separated tags, to match the site.

### 8. Brand mark has an orange dot (P3)

The "p" mark in the nav and the favicon has an orange-red dot (`#F05A3C`). No other part of the site uses that hue. It can stay as a deliberate signature, or turn teal to match. This is a brand choice for you.

### 9. Article meta line leaves a dot at the end of a line on phones (P3)

At 375px, "Prem Chandrasekaran · October 2026 ·" wraps, and "9 min read" starts the next line with the dot left behind. Fix: keep each separator with the item after it, or drop the avatar on phones so the line fits.

### 10. Search input has no focus indicator (P3)

`.search-input` sets `outline: none` (`src/styles/global.css:789`). The caret shows, but there is no visible focus ring. Fix: give the input wrapper a focus ring with `:focus-within`.

### 11. Four older posts still contain 19 em-dashes (P3)

`ai-assisted-development` (6), `ai-sdlc-part-1-ecosystem` (4), `ai-sdlc-part-2-bottlenecks` (3), `ai-sdlc-part-3-making-it-work` (6). Your newer posts have none. This is a content edit, best done post by post with your review.

### 12. Unused deck theme file (P3)

No deck loads `public/talks/theme/premonition.css`. Each deck has its own styles. Fix: delete the file, or move the decks onto it if a shared theme is still wanted.

### 13. Headshot is too small for print programmes (P3)

The download on the About page is 504×591px. Print programmes usually ask for at least 1500px on the short side. Only you can provide a larger photo.

## Suggested order

1. **Reliability and speed, one PR.** Findings 1 and 2, and 10. Small code changes, measurable result.
2. **Credit.** Finding 3.
3. **System.** Finding 6 (spacing scale), then 4 (home rhythm) on top of it.
4. **Identity.** Findings 7 and 8.
5. **Writing, with you.** Findings 5 and 11.
6. **Cleanup.** Findings 9, 12 and 13.

## Evidence

- `DOMContentLoaded` at 61,896 ms on `/blog/`, with `cloud.umami.is/script.js` pending for 61,525 ms. `curl` to the script timed out after 20 s.
- At 8.6 s into a load with Umami pending: search modal opened; clicking a tag filter changed nothing.
- Image sizes from `public/images/`. Shown sizes from the live DOM at 1440px.
- Spacing count from all `margin`, `padding` and `gap` declarations in `src/`.
- Em-dash count from `src/content/blog/*.mdx`.
