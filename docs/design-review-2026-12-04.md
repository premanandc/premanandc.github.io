# Design Review, premonition.dev

Date: 4 December 2026
Scope: live site at https://premonition.dev (Home, Blog post, About, Now, Talks), desktop 1440px and mobile 375px.
Method: `/impeccable` review against the design context in `.impeccable.md`, plus Lighthouse (mobile) and computed contrast checks.
Brief: audience is engineering leaders, conference organizers, practitioners and clients. Target feel is **authoritative, refined, quiet**. Original "Editorial Light" choices are open to challenge.

## Status

Updated 4 December 2026.

- Done: 1 (contrast), 2 (hydration error), 3 (link underlines), 4 (credentials on home), 5 (typography, now Literata and Hanken Grotesk), 6 (six-step type scale), 7 (OKLCH palette, one rare accent), 8 (side stripes removed), 9 (tags as plain text), 10 (pulse bar removed), 13 (role, speaking section, speaker bio, headshot download; word cloud kept by choice), 12 (headshot only in hero and bylines, hidden on mobile hero), 14 (brand mark in nav, light theme-color), 15 (nav touch targets), 16 (tables scroll on phones, cells top-aligned), 17 (pull quotes moved off their source, hidden on phones), 18 (skip link, focus ring, reduced motion), 19 (RSS link in footer; contact is LinkedIn), 20 (robots.txt).
- Declined: 11 (typographic topic covers tried on 4 December 2026 and reverted; cover art kept).
- Open: none.

## Summary

The site is clean, consistent and technically sound. Layout does not overflow on mobile, the reading measure is good, and Lighthouse accessibility is 95.

The main gap is between the target feel and the current look. The site reads as a tidy default (Inter, teal accent on everything, pills, status dots, neon cover art). It does not yet read as the home of a senior author and speaker. Credentials (books, role, podcast) are hidden on the About page. Teal accent fails WCAG AA contrast in 34 places on the home page alone.

Severity scale: **P0** broken, **P1** fix soon (accessibility, bugs, brand), **P2** should fix, **P3** polish.

| # | Finding | Severity | Area |
|---|---|---|---|
| 1 | Accent teal fails AA contrast for small text | P1 | Accessibility |
| 2 | React hydration error on every page | P1 | Bug |
| 3 | Body links rely on color alone | P1 | Accessibility |
| 4 | Credentials hidden from the home page | P1 | Content / IA |
| 5 | Inter-only typography has no voice | P1 | Typography |
| 6 | Type scale is flat and inverted | P2 | Typography |
| 7 | Accent is everywhere, palette has five hues | P2 | Color |
| 8 | Side-stripe borders on callouts, quotes, banner | P2 | Visual detail |
| 9 | Tag pills are noisy and look clickable but are not | P2 | Visual detail |
| 10 | Pulse bar fights the quiet tone and breaks on mobile | P2 | Home |
| 11 | Cover art is inconsistent and leans "AI neon" | P2 | Imagery |
| 12 | Headshot repeats; mobile hero pushes content down | P2 | Home |
| 13 | About page is thin for organizers and clients | P2 | About |
| 14 | Brand mark and theme color do not match the site | P2 | Identity |
| 15 | Small touch targets in nav | P2 | Accessibility |
| 16 | Tables read poorly on mobile | P3 | Article |
| 17 | Soundbite repeats the sentence next to it | P3 | Article |
| 18 | No skip link, no custom focus style, no reduced-motion rule | P3 | Accessibility |
| 19 | Footer has no RSS or direct contact | P3 | Footer |
| 20 | robots.txt has a non-standard directive | P3 | SEO |

## What works

- Reading column is 680px with 17px body text and 1.8 line height. Comfortable for long-form.
- Entry rows use one consistent pattern for posts, talks and /now items. The whole row is clickable through a stretched link, while inner links still work.
- Responsive behavior is solid. No horizontal overflow at 375px. Covers stack above text on narrow screens.
- Sticky table of contents with active section state on wide screens.
- Semantic HTML, JSON-LD, OG images and RSS are in place.

## Findings

### 1. Accent teal fails AA contrast for small text (P1)

`--accent: #0d9488` on `--bg: #fafaf9` is 3.58:1. WCAG AA needs 4.5:1 for text under 18.66px bold or 24px regular. Lighthouse flags 34 nodes on the home page.

| Pair | Ratio | Used for |
|---|---|---|
| `#0d9488` on `#fafaf9` | 3.58 | Links, active nav, pulse bar, TOC active |
| `#0d9488` on tag tint `#e7f2f0` | 3.27 | Tag pills (11px) |
| White on `#0d9488` | 3.74 | Active filter button |
| `#d97706` on `#fafaf9` | 3.05 | Warning callout label, draft banner |
| White on `#d97706` | 3.19 | Draft feedback button |

Fix: darken the accent. Teal-700 `#0f766e` gives 5.24:1 on the page, 4.78:1 on the tag tint, 5.47:1 for white text on it. Amber-700 `#b45309` gives 4.81:1. Define these as OKLCH tokens (see finding 7).

Files: `src/styles/global.css:3-14`, `:330-339` (callout tokens).

### 2. React hydration error on every page (P1)

Every page logs `Minified React error #418` (hydration text mismatch). Cause is `src/components/Search.tsx:80`:

```tsx
<kbd>{navigator?.platform?.includes('Mac') ? '⌘' : 'Ctrl'}</kbd>
```

The server renders `Ctrl`. A Mac browser renders `⌘`. React throws away the server HTML for that island and re-renders it. Lighthouse Best Practices drops to 96 because of this.

Fix: render a neutral value on the server, then set the platform key in a `useEffect` after mount. Alternative: hide the hint until mount.

### 3. Body links rely on color alone (P1)

Links in article text have `text-decoration: none`. Teal against body text `#292524` is 4.05:1, so it passes the 3:1 link-vs-text rule today. Hover only changes the color to blue, which gives no non-color cue.

After the fix in finding 1, the darker teal against body text drops to 2.77:1. That fails WCAG 1.4.1 (use of color). The two fixes must ship together.

Fix: underline links in prose. A thin, offset underline also suits the editorial direction:

```css
.article-body a, .about-content a, .now-list a {
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
  text-decoration-color: color-mix(in oklch, currentColor 40%, transparent);
}
```

### 4. Credentials hidden from the home page (P1)

Three of the four audiences (organizers, clients, leaders) judge credibility in seconds. The home page shows a generic tagline, an activity bar and lists. It does not show:

- The published book (Domain-Driven Design with Java) or the O'Reilly book in progress.
- The role (Market Tech Director, Thoughtworks).
- The Thoughtworks Technology Podcast.
- Notable stages (XConf Americas, LDX3 London, dev2next and others appear only as small meta text in talk rows).

All of this lives on the About page, one click away, and several items are not on the site at all.

Fix: replace the pulse bar (finding 10) with one quiet credentials line or a small "Books" block on the home page. Example: "Author of *Domain-Driven Design with Java*. Co-author of *Data Architecture in the AI Age* (O'Reilly, early release) with Pramod Sadalage. Co-host of the Thoughtworks Technology Podcast." Book covers are a strong, honest visual for this block.

### 5. Inter-only typography has no voice (P1)

The whole site, and the Reveal.js theme, use Inter for headings, body and UI. Inter is the default face of SaaS products. It is legible but it says nothing about an author. For an "authoritative, refined, quiet" brief, typography is the main tool, because color and decoration stay minimal.

Recommendation: pair a text face for long-form reading with a restrained sans for UI and metadata. Pick by trying faces against a real article, not from a list. Directions to explore:

- A sturdy text serif with good screen rendering for body and headings (book-like authority). Candidates to try: Source Serif 4, Literata, Charter / XCharter, Spectral.
- Keep a sans for nav, meta, labels and tables. Candidates to try: Geist, Public Sans, Hanken Grotesk, or keep Inter only for UI.

Constraints: load at most two families plus the existing mono. Self-host or subset to keep performance. Update `public/talks/theme/premonition.css` at the same time so talks and site stay one family.

This is the highest-leverage change for the target feel. It also needs your taste, so it is a decision for you, not a mechanical fix.

### 6. Type scale is flat and inverted (P2)

The article page uses 12 distinct font sizes: 11, 12, 12.8, 13, 14, 14.4, 15, 16, 17, 19, 24 and 36px. Many steps are 1px apart, so they do not create hierarchy.

The home page headline is 32px. Article titles are 36px. So the most important statement on the site is smaller than any post title.

Fix: define a five-step scale with at least a 1.25 ratio as tokens. Use `clamp()` for display sizes on content pages. Example: `--text-xs` 13px, `--text-sm` 15px, `--text-base` 18px, `--text-lg` clamp(1.4rem, 1.1rem + 1vw, 1.75rem), `--text-xl` clamp(2rem, 1.4rem + 2.5vw, 3rem). Map every component to these tokens.

### 7. Accent is everywhere, palette has five hues (P2)

Teal is used for links, tags, pulse dots, relative times, active nav, TOC, filter buttons, inline code, callouts, soundbites and footer links. When everything is teal, nothing stands out.

The palette also mixes five hues: teal accent, blue hover (`#2563eb`), amber warning, purple insight callout and navy code header (`#141e30`). Neutrals are warm stone, which do not relate to the teal brand. Surfaces use pure `#ffffff`. All values are hex or rgba, with no OKLCH.

Fix:
- Make ink (near-black) the dominant color. Keep teal for links and one or two signals only.
- Remove the hover hue jump. Hover should darken the same hue or strengthen the underline.
- Rebuild tokens in OKLCH. Tint neutrals slightly toward the brand hue. Replace `#ffffff` with a tinted off-white.
- Reduce callout variants to two (note, warning). Drop purple and blue unless the content needs them.

### 8. Side-stripe borders on callouts, quotes, banner (P2)

Three components use a thick left stripe as their only structure:

- `.callout` (`global.css`, `border-left: 3px solid`)
- `blockquote` (`global.css`, `border-left: 3px solid var(--accent)`)
- `.unlisted-banner` (`BlogPost.astro`, `border-left: 3px solid`)

This is one of the most common templated patterns on the web. It reads as "admin UI", not "editorial".

Fix ideas, per component:
- Blockquote: larger text in the serif (if adopted), indented, no border. Or hanging quotation mark.
- Callout: full hairline border or a soft tinted background with a small-caps label. No stripe.
- Draft banner: full-width tinted bar or a bordered box.

The TOC active marker (2px left border) is a navigation indicator, not a card stripe. It can stay.

### 9. Tag pills are noisy and look clickable but are not (P2)

The home page shows 24 teal pills across 8 rows. They are the most saturated element on the page after the covers. On the home page and article header they are `<span>` elements, but they look like buttons. Users who click them get nothing.

Fix, pick one:
- Make them real links to `/blog?tag=…` (and support the query param in the filter).
- Or render tags as plain small text in the meta line, for example "AI · Software Architecture", and keep pills only in the filter bar.

The second option suits the quiet direction better.

### 10. Pulse bar fights the quiet tone and breaks on mobile (P2)

The "Published … 2w ago · Pushed to GitHub 1w ago · Updated /now 2w ago" bar with status dots reads like a product dashboard. For leaders and clients, "pushed to GitHub 1w ago" is not a credibility signal and can read as inactivity. On mobile the first item wraps into two columns, so "2w ago" floats beside the title (see 375px screenshot).

Fix: remove the bar and use the space for credentials (finding 4). If you want a freshness signal, keep one line such as "Latest: *Choosing Engineering Metrics, Six Years On*, November 2026".

### 11. Cover art is inconsistent and leans "AI neon" (P2)

Thumbnails mix three styles: dark cyan neon renders (saw blade, circuit city, bridge), light slide screenshots (AI-Ready Data), and dark slide screenshots. Slide screenshots are unreadable at 160 × 90px. The neon renders match the "AI aesthetic" that the brief rejects.

Fix: define one cover style and apply it to all posts and talks. Options: typographic covers generated from the post title (the OG image route at `src/pages/og` already does this), or a consistent photographic or illustration treatment with a muted palette. For talks, use the title slide re-rendered as a clean card, not a screenshot.

### 12. Headshot repeats; mobile hero pushes content down (P2)

The headshot appears in the nav (36px), the home hero (140px) and every article byline (32px). On mobile the hero photo sits above the headline at 96px, and the first post starts below the fold at 812px height.

Fix: keep the headshot in one place. A text wordmark or the "p" brand mark in the nav (finding 14) and the photo on About, or the photo in the hero only. On mobile, drop the hero photo or set it inline beside the name.

### 13. About page is thin for organizers and clients (P2)

- Role is not stated. "I also work at Thoughtworks" undersells Market Tech Director.
- No speaker bio (short and long), no downloadable headshot, no list of past stages. Organizers need these to write a programme.
- No direct contact path. Only X, GitHub and LinkedIn.
- *Data Architecture in the AI Age* is listed without Pramod Sadalage as co-author.
- The word-cloud portrait sits on a white box that does not match the warm page background. The words are not legible at 280px, so it reads as texture, not content.
- Copy uses em-dashes in the book and topic lists.
- Heading scale: `h2` is 1.2rem under a 2.25rem `h1`, so sections feel weak.

Fix: add a "Speaking" block (bio, photo download, past events, contact), state the role, credit Pramod, and either drop the word cloud or give it a transparent background and a caption.

### 14. Brand mark and theme color do not match the site (P2)

`public/favicon.svg` is a geometric "p" on `#111216`. `<meta name="theme-color" content="#111216">` makes mobile browser chrome near-black. The site itself is light and never shows the mark. So the identity in the browser tab and the identity on the page are two different brands.

Fix: use the mark in the nav (it is a stronger identity than a small photo), and set `theme-color` to the page background, or provide light and dark values with `media="(prefers-color-scheme: …)"`.

### 15. Small touch targets in nav (P2)

Nav links measure about 30–40 × 22px. WCAG 2.2 (2.5.8) asks for 24 × 24px minimum. Comfortable touch size is 44px. The spacing exception may cover the desktop case, but mobile users will mis-tap.

Fix: add vertical padding to `.nav-links a` (for example `padding: 10px 0`) without changing the visual layout.

### 16. Tables read poorly on mobile (P3)

In the metrics article, the three-column table squeezes to 2–3 words per line at 375px. Cells use the default `vertical-align: middle`, so rows of different heights look ragged.

Fix: set `vertical-align: top` on `td`. Wrap tables in a scroll container (`overflow-x: auto`) with a sensible `min-width`, or stack rows as cards under 640px.

### 17. Soundbite repeats the sentence next to it (P3)

The soundbite pull quote copies a sentence from the paragraph right beside it ("It is easy to make a complete list. Attention and agreed definitions are in short supply."). On desktop it floats next to the same sentence. On mobile it sits directly after it. Readers see the same words twice within a few lines.

Fix: place soundbites one or two paragraphs away from their source, or pick lines from a different part of the section. On mobile, consider hiding soundbites, since the float context is gone.

### 18. No skip link, no custom focus style, no reduced-motion rule (P3)

- No "Skip to content" link. Keyboard users tab through five nav links and search on every page.
- Focus uses the browser default outline. It works, but it does not match the design and disappears on some custom elements.
- No `prefers-reduced-motion` rule. Motion is small today (lightbox fade, arrow rotation), so risk is low.

Fix: add a skip link in `BaseLayout.astro`, a `:focus-visible` style in the accent, and a global reduced-motion rule.

### 19. Footer has no RSS or direct contact (P3)

The footer lists X, GitHub and LinkedIn only. RSS exists (`/rss.xml`) but is not linked. Practitioners and leaders who follow writing often use RSS or a newsletter.

Fix: add RSS and a contact link (email or a contact page) to the footer.

### 20. robots.txt has a non-standard directive (P3)

`public/robots.txt` contains `LLMs: https://premonition.dev/llms.txt`. This is not a valid robots.txt directive, so Lighthouse SEO fails the robots audit (score 92).

Fix: remove the line. `llms.txt` is discovered by its well-known path, and you can link it from the footer or `<head>` if needed.

## Suggested order

1. **Accessibility and bug fixes, one small PR.** Findings 1, 2, 3, 15, 18, 20. Low design risk, measurable result (Lighthouse a11y and best practices to 100).
2. **Typography decision.** Finding 5 and 6 together. Build a test page with one real article in two or three candidate pairings and choose.
3. **Quiet the palette and details.** Findings 7, 8, 9. Easier once the type is set.
4. **Home and About content.** Findings 4, 10, 12, 13, 14. Needs your input on credentials wording and the brand mark.
5. **Imagery and polish.** Findings 11, 16, 17, 19.

## Evidence

- Lighthouse (mobile, home): Accessibility 95, Best Practices 96, SEO 92. Failures were color-contrast (34 nodes), errors-in-console, robots-txt, minor CLS 0.06.
- Console on every page: `Uncaught Error: Minified React error #418`.
- Contrast ratios computed with the WCAG 2.x relative luminance formula.
