# Illuminated Ledger: site-wide visual refresh

**Status:** approved · **Date:** 2026-12-09 · **Roadmap:** Tier 3 polish
(all acceptance tests pass, so Tier 3 is open). Not the step 13 theme picker.

## Intent

The app works but looks plain: flat beige cards with thin borders, system fonts, no
ornament. The guild master wants it to feel less simple while staying easy to read. They
were shown three directions in mockups and picked **A · Illuminated Ledger**: today's
parchment palette pushed toward an illuminated manuscript or ledger. They asked for it
**across the whole site**.

Reference mockup (local, not committed):
`.superpowers/brainstorm/189-1796873569/content/visual-direction.html`, section A.

## Goals

- Every page (Login, Register, the 8 protected pages, Not Found) and every dialog reads as
  Illuminated Ledger: carved-capital headings, gold double rules, framed cards, gold epic
  treatment, group-color pennants.
- One source of truth: colors and fonts stay CSS variables in `src/index.css`. The card,
  epic-card and page-title looks become **named shared styles** that components use, so
  the copied class strings go away.

## Non-goals

- No layout changes: grids, breakpoints, column counts, table and stacked-card behavior,
  and the mobile menu stay as they are.
- No behavior, data, API or copy changes, apart from decorative ornaments.
- No theme picker (step 13). This replaces the default look only.
- No chart redesign. The charts take on the new surroundings through `ChartPanel`, and the
  series colors stay (they passed the dataviz palette validator).

## Anti-goals (a failure even if it looks good)

- Data gets harder to read: numbers, tables, scores and badges must stay in the sans-serif
  and stay at least as legible as today.
- Accessibility regresses: any text under 4.5:1, a failing axe scan, ornaments read aloud
  by screen readers, lost focus rings, or meaning carried by color alone.
- Horizontal overflow comes back at 375 / 768 / 1024 / 1280px.
- Fonts load from a third-party server. They must work offline for a demo.

## Constraints

- Tailwind v4 with tokens in `src/index.css` (`@theme inline`). No hard-coded colors or
  fonts in components (CLAUDE.md, ui-guidelines).
- At-risk keeps its icon plus the words "At Risk". Epic keeps its gold border and Epic badge.
- Reduced motion: any new hover or transition gets `motion-reduce:` handling.
- `npm run build` and `npm run lint` pass.

## Approaches considered

1. **Shared styles plus shared components (chosen).** Add named styles to `index.css`,
   replace the 12 copied card class strings with them, and restyle the shared pieces
   (header, Button, badges, Modal, StatCard, GroupCard, QuestCard, ChartPanel, FilterBar,
   EmptyState, AuthCard). Pages inherit the look and layouts are untouched, so the earlier
   responsive and a11y work mostly holds.
2. **Tokens only.** Change the variables in `index.css`. Fast, but there are no framed
   cards, rules or pennants, so it doesn't deliver A.
3. **Page-by-page restyle.** The most control and the most churn. It risks the finished
   responsive and a11y work for little gain over option 1.

The guild master chose option 1.

## Design

### Tokens (`src/index.css`)

Keep the existing names and values. Add these, starting from the mockup's values (the
builder tunes them for contrast):

| Token | Mockup value | Use |
|---|---|---|
| `--color-parchment-light` | `#fbf5e6` | top of the page gradient, card fill |
| `--color-gilt` | `#c9a227` (= epic-gold) | rules, frames, active nav underline |
| `--color-gilt-light` | `#e7c65a` | gold gradients (epic badge, progress fill) |
| `--color-frame` | `#d8c391` | card outer border |
| `--color-frame-inner` | `#e6d4a6` | card inner hairline |
| `--color-leather-dark` | `#3a2212` | header gradient bottom |

- Page background: a soft radial parchment gradient (light at the top, slightly darker at
  the edges) on `body`, built from the tokens.
- Fonts: `--font-heading` becomes **Cinzel** (weights 500 and 700) with the current
  Palatino stack as fallback. Cinzel applies to h1–h3 (through the existing base layer,
  including group names and quest titles on cards, as in the mockup), the brand, and the
  nav. *(Builder-check call: table headers, stat labels and other small labels stay in
  Inter, because Cinzel has no lowercase and is hard to read at about 11px, and the
  guidelines keep tables in sans-serif.)* `--font-body` becomes **Inter** (400/500/600/700) with the
  current system stack as fallback. Both are self-hosted via `@fontsource` packages
  imported in `main.tsx`, not Google Fonts.

### Named shared styles (in `index.css`, `@utility` or `@layer components`)

- **`card`**: parchment-light fill, 1px `frame` border, a small radius (about 3px, sharper
  than today's `rounded-lg`), and the double-frame inset (a 4px fill gap, then a 1px
  `frame-inner` hairline) done with inset box-shadows so it costs no layout.
- **`card-epic`**: `card` with the hairline and border in `gilt` plus a faint outer gold
  glow. It replaces `border-2 border-epic-gold`.
- **`card-risk`**: `card` with a 4px `at-risk` left border. It replaces the at-risk-tinted
  borders where an item is at risk (StatCard danger tone, the At Risk panel when it has
  entries).
- **`gilt-rule`**: the gold double rule, used under the header and as section dividers
  where a page already has a divider.
- **Page title**: h1s use Cinzel 700 with slight letter-spacing, followed by a decorative
  flourish (`❦ ─── ✦ ─── ❦` in gilt). The flourish must be hidden from assistive tech: a
  shared `PageHeading` component rendering `<h1>` plus an `aria-hidden` ornament, or CSS
  `content: "…" / ""`. The builder picks one; `RouteFocus` must still find and focus the h1.
  *(Builder-check call: the flourish goes only on standalone page titles: Dashboard,
  Groups, All Adventurers, Quest Board, Settings, Not Found, and centered under the
  Login/Register title in AuthCard. The detail pages (Group, Adventurer, Quest) keep their
  h1 inside the framed header card with no flourish, because the card frame is their
  ornament and adding one would rebuild those header rows.)*

### Shared components

- **AppLayout header:** a leather gradient (`leather` to `leather-dark`) with a `gilt`
  double rule along the bottom. The brand is in Cinzel and the guild-master line stays in
  the body font. Nav links are in Cinzel at small-caps size. The active link gets a `gilt`
  underline instead of today's filled pill, and the mobile dropdown matches.
- **Button:** primary is a leather fill with a subtle gilt inner edge; secondary is a
  frame border on parchment-light; danger is unchanged apart from the new radius. Labels
  stay in the body font.
- **Badges** (StatusBadge, AtRiskBadge, QuestBadges): pill shape kept. Epic gets the gold
  gradient fill (`gilt-light` to `gilt`) with dark text. At Risk stays a solid red pill
  with icon and text. The others are restyled only if contrast holds.
- **Labels:** small uppercase labels (stat labels, field group labels, table headers) use
  Inter, uppercase, about 11–12px with letter-spacing, in `ink-muted` (see the font call above).
- **StatCard / GroupCard / QuestCard / ChartPanel / FilterBar / EmptyState / AuthCard /
  Modal:** move to `card` (or `card-epic` / `card-risk`). GroupCard and Group Detail show
  the group's banner color as a **hanging pennant** in the top-right corner (a clip-path
  swallowtail), replacing today's top banner strip. *(Builder-check call: that corner
  already holds the At Risk badge on GroupCard and the action buttons on Group Detail, so
  the header row inside those two cards gets right padding equal to the pennant's width
  (about 2rem) to clear it. This is padding inside a card, not a grid or breakpoint
  change, so it doesn't break the no-layout-change rule, and it gets checked in the
  375–1280px screenshots.)* EmptyState keeps its dashed look in
  `frame`.
- **ProgressBar:** a `frame-inner` track with a gold gradient fill.
- **Tables (AdventurerTable, results tables):** an Inter uppercase header row and
  `frame-inner` row rules. Cells stay in Inter with tabular numbers.

### Pages

Pages change only by using the shared pieces: h1 to the page title, copied card strings
to the named styles. No page gets a new layout.

## Verification (definition of done)

- Every page and dialog screenshotted at 375 / 768 / 1024 / 1280px: no horizontal overflow,
  and it matches the direction of mockup A.
- An axe scan passes on every page and dialog. Every text/background pair is at least 4.5:1,
  including `ink-muted` labels on the new card fill and badges on their fills.
- Flourishes and pennants are not announced by a screen reader (aria-hidden or decorative CSS).
- Keyboard focus rings are visible everywhere, including on the new header.
- The demo guild and an empty guild both look right (empty states included).
- `npm run build` and `npm run lint` pass. Update `docs/ui-guidelines.md` "Visual style" to
  describe the new look and shared styles.

## Left to the builder

- Exact token values, within the contrast rule.
- `@utility` vs `@layer components`, and the flourish technique (component vs CSS).
- Exact shadow and radius numbers, and whether the hover lift on clickable cards stays.
