# Illuminated Ledger Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every page and dialog the "Illuminated Ledger" look (Cinzel headings, gold double rules, framed cards, gold epic treatment, group-color pennants) without changing layouts or behavior.

**Architecture:** Every color and font is a CSS variable in `src/index.css`. On top of those sit four named shared styles (`card`, `card-epic`, `card-risk`, `gilt-rule`) defined as Tailwind v4 `@utility` rules. Shared components switch to those styles, and a new `PageHeading` component adds the decorative flourish. Pages change only by swapping copied class strings for the named styles.

**Tech Stack:** React 19 + TypeScript, Tailwind v4 (`@tailwindcss/vite`), `@fontsource/cinzel`, `@fontsource/inter`, Node script for contrast checks, `axe-core` in the browser for the a11y sweep.

**Spec:** `docs/superpowers/specs/2026-12-09-illuminated-ledger-design.md` (read it first; the reference mockup is section A of `.superpowers/brainstorm/189-1796873569/content/visual-direction.html`).

## Global Constraints

- Paths that start with `src/` or `scripts/` are inside `Guild Management/`, and npm commands run there.
- No hard-coded colors or fonts in components. Use only Tailwind classes generated from `index.css` tokens. The one exception is a group's `bannerColor`, which comes from data via `style`.
- No layout changes: grids, breakpoints, column counts, the mobile menu, and table/stacked-card behavior stay as they are. The only allowed exception is the right padding (about 2rem) that clears the pennant in the GroupCard and Group Detail header rows.
- No behavior, data, API, or copy changes, apart from decorative ornaments.
- Numbers, tables, table headers, stat labels and badges stay in Inter. Cinzel is only for h1–h3, the brand, and nav links.
- Every text/background pair must be ≥ 4.5:1. Ornaments (flourish, pennant) are hidden from assistive tech.
- At Risk keeps its ⚠ icon plus the words "At Risk". Epic keeps its gold border plus the ★ Epic badge.
- Any new hover, transition or animation gets a `motion-reduce:` variant.
- Fonts are self-hosted through `@fontsource`. No Google Fonts or other third-party requests.
- `npm run build` and `npm run lint` (in `Guild Management/`) pass at the end of every task.

## Review Focus

1. **Long user-entered names** (a 40-character group name or quest title in Cinzel caps, which is wider than Palatino) must truncate or wrap inside cards and headers at 375px with no horizontal overflow. Owner: Task 4, Step 5.
2. **A light banner color** (for example `#ffffff` or `#f6eedb`) must still show the pennant against the card. Owner: Task 4, Step 3 (the pennant gets a 1px `frame` outline).
3. **The keyboard focus ring** on the new header gradient and on `card` links must stay visible. Owner: Task 3, Step 4 and Task 4, Step 5.
4. **Dialogs over the new background** (Modal, ConfirmDialog, FormDialog's discard prompt) must keep contrast and remain readable. Owner: Task 2, Step 4.
5. **The empty guild** (EmptyState and the chart empty messages inside the restyled cards) must look intentional, not broken. Owner: Task 5, Step 2.

---

### Task 1: Tokens, fonts, shared styles, and a contrast check

**Files:**
- Create: `Guild Management/scripts/check-contrast.mjs`
- Modify: `Guild Management/package.json` (add the deps and the `check:contrast` script)
- Modify: `Guild Management/src/index.css`
- Modify: `Guild Management/src/main.tsx` (font imports)

**Interfaces:**
- Produces these tokens, as Tailwind colors: `parchment-light`, `gilt`, `gilt-light`, `frame`, `frame-inner`, `leather-dark`. The existing tokens stay.
- Produces these utilities: `card`, `card-epic` (includes `card`), `card-risk` (includes `card`), `gilt-rule`.
- Produces this npm script: `npm run check:contrast`. It exits 0 when every pair passes and 1 otherwise, printing each pair with its ratio.

- [ ] **Step 1: Write the failing check.** `scripts/check-contrast.mjs` reads `src/index.css` and parses the `:root { --color-*: #hex }` declarations. It computes the WCAG 2.x contrast ratio for each pair below and fails any pair under 4.5. A pair whose token is missing counts as a failure.

```js
const PAIRS = [
  ['ink', 'parchment-light'], ['ink-muted', 'parchment-light'],
  ['ink', 'parchment'], ['ink-muted', 'parchment'], ['ink-muted', 'parchment-dark'],
  ['leather', 'parchment-light'], ['leather', 'parchment'],
  ['parchment', 'leather'], ['parchment', 'leather-dark'],
  ['at-risk', 'parchment-light'], ['ink', 'gilt'], ['ink', 'gilt-light'],
  ['success', 'parchment-light'],
]
// white-on-at-risk is checked with the literal '#ffffff' as the foreground.
```

Add `"check:contrast": "node scripts/check-contrast.mjs"` to `package.json`.

- [ ] **Step 2: Run it to see it fail.** Run `npm run check:contrast` in `Guild Management/`. It should FAIL, listing `parchment-light`, `gilt`, `gilt-light` and `leather-dark` as missing tokens.

- [ ] **Step 3: Add the tokens, fonts and utilities.**
  - Install the fonts with `npm i @fontsource/cinzel @fontsource/inter`. Import Cinzel 500 and 700, and Inter 400, 500, 600 and 700, in `main.tsx` before `./index.css`.
  - Add the tokens to `:root` and `@theme inline`. Start from the spec's values: `parchment-light #fbf5e6`, `gilt #c9a227`, `gilt-light #e7c65a`, `frame #d8c391`, `frame-inner #e6d4a6`, `leather-dark #3a2212`. Keep `--color-epic-gold`.
  - Set `--font-heading: 'Cinzel', 'Palatino Linotype', Palatino, Georgia, serif;` and `--font-body: 'Inter', system-ui, 'Segoe UI', Roboto, sans-serif;`.
  - Give `body` a radial parchment gradient (`parchment-light` at the top, then `parchment`, then `parchment-dark` at the edges) with `background-attachment: fixed`.
  - Add the four `@utility` rules from the spec's "Named shared styles" section:
    - `card`: 3px radius, `parchment-light` fill at about 80%, a 1px `frame` border, and the double frame as `inset 0 0 0 4px <fill>, inset 0 0 0 5px var(--color-frame-inner)`, plus a soft outer shadow.
    - `card-epic`: the gilt border and gilt inner hairline, plus a faint gilt glow.
    - `card-risk`: a 4px `at-risk` left border.
    - `gilt-rule`: a 3px double gilt bottom border.
  - Make h1 use `tracking-wide`. h1–h3 already get `font-heading` from the base layer.

- [ ] **Step 4: Run it to see it pass.** `npm run check:contrast` should print every pair at ≥ 4.5 and exit 0. If a pair fails, darken the foreground token, not the background.

- [ ] **Step 5: Run build and lint.** `npm run build && npm run lint` should both pass, and the build output should include the font `.woff2` files under `dist/assets`.

- [ ] **Step 6: Commit.**

```bash
git add "Guild Management/package.json" "Guild Management/package-lock.json" "Guild Management/scripts/check-contrast.mjs" "Guild Management/src/index.css" "Guild Management/src/main.tsx"
git commit -m "Add Illuminated Ledger tokens, fonts, shared card styles and contrast check"
```

---

### Task 2: Shared UI pieces (buttons, badges, progress bar, dialogs, states)

**Files:**
- Modify: `src/components/ui/Button.tsx`, `ui/StatusBadge.tsx`, `ui/AtRiskBadge.tsx`, `components/QuestBadges.tsx`, `ui/ProgressBar.tsx`, `ui/Modal.tsx`, `ui/States.tsx` (all under `Guild Management/`)

**Interfaces:**
- Consumes the tokens and utilities from Task 1.
- Produces no API changes. Every prop and variant name stays the same.

- [ ] **Step 1: Restyle Button.** Use a 3px radius for all variants.
  - `primary`: a vertical gradient from `leather` to `leather-dark`, `text-parchment`, and an inset 1px `gilt`/40 edge.
  - `secondary`: `bg-parchment-light`, a 1px `frame` border, `text-leather`, and `hover:bg-parchment-dark`.
  - `danger`: unchanged apart from the radius.
  - Labels stay in Inter.
- [ ] **Step 2: Restyle the badges.** Keep the pill shape and the text. `EpicBadge` becomes a gradient from `gilt-light` to `gilt` with `text-ink`. `AtRiskBadge` and `OverdueBadge` stay solid `at-risk` with white text. Change the status and difficulty badge tints only where `check:contrast` still passes. Their 15% tints sit on `parchment-light`, so recheck any tint you change by eye in Task 5's axe run.
- [ ] **Step 3: Restyle ProgressBar.** The track becomes `bg-frame-inner`. The epic fill becomes a gradient from `gilt` to `gilt-light`, and the default fill stays `leather`. Keep the existing `transition-[width]` and add `motion-reduce:transition-none`.
- [ ] **Step 4: Restyle Modal and States.**
  - `Modal`: the panel uses `card` plus `bg-parchment-light`, the title h2 sits on a `gilt-rule`, and the backdrop is unchanged.
  - `EmptyState`: a dashed `border-frame` on `parchment-light`/60.
  - `ErrorState`: keeps the at-risk tint and gets a 3px radius.
- [ ] **Step 5: Verify.** Run `npm run check:contrast && npm run build && npm run lint`, and all three should pass. Then, in the dev app, open the Recruit dialog and trigger its discard prompt, and open ConfirmDialog (Disband → Cancel). Text should be readable and both should match mockup A.
- [ ] **Step 6: Commit.** Use the message `Restyle buttons, badges, progress bar, dialogs and states for Illuminated Ledger`.

---

### Task 3: Header, page headings, and the auth card

**Files:**
- Create: `Guild Management/src/components/PageHeading.tsx`
- Modify: `src/components/AppLayout.tsx`, `src/components/AuthCard.tsx`, and these pages: `DashboardPage.tsx`, `GroupsPage.tsx`, `AdventurersPage.tsx`, `QuestBoardPage.tsx`, `SettingsPage.tsx`, `NotFoundPage.tsx`

**Interfaces:**
- Produces `export default function PageHeading({ children, className, align }: { children: React.ReactNode; className?: string; align?: 'start' | 'center' }): JSX.Element`.
  - It renders `<h1 className="text-3xl font-bold text-leather …">{children}</h1>` followed by `<div aria-hidden="true" className="text-gilt tracking-[0.4em] text-sm">❦ ─── ✦ ─── ❦</div>`.
  - `align="center"` centers both lines. The default is `start`.
  - `RouteFocus` finds the `<h1>`, as it does today.
- The detail pages (Group, Adventurer, Quest) do **not** use PageHeading. Their h1 stays inside the header card with no flourish (spec call).

- [ ] **Step 1: Restyle the AppLayout header.**
  - The header gets a gradient from `leather` to `leather-dark` with a `gilt-rule` along the bottom.
  - The brand stays `font-heading` with `tracking-wider`. The guild-master line moves to `font-sans`.
  - `navLinkClass` uses `font-heading`, `text-xs` and `tracking-widest uppercase` for every link. The active link drops `bg-parchment` and gets `text-parchment border-b-2 border-gilt rounded-none`. Inactive links are `text-parchment/85 hover:text-parchment hover:bg-leather-dark/60`.
  - The mobile dropdown uses the same `navLinkClass`, so it follows automatically. Check that its active state reads clearly.
- [ ] **Step 2: Create PageHeading and use it.** Replace the six standalone `<h1 className="text-3xl font-bold text-leather">` elements (Dashboard, Groups, All Adventurers, Quest Board, Settings) and Not Found's `text-4xl` h1 (pass `className="text-4xl"`, `align="center"`) with `<PageHeading>`.
- [ ] **Step 3: Restyle AuthCard.** The panel becomes `card` (dropping `border-2 border-leather/40`), and the title uses `<PageHeading align="center">`.
- [ ] **Step 4: Verify.** `npm run build && npm run lint` should pass. In the dev app, Tab through the header on the dashboard at 1280px and at 375px with the menu open. The focus ring should be visible on every link and on Leave the Guild Hall. Reload `/groups` and confirm focus lands on the h1 (`document.activeElement.tagName === 'H1'`). Check in the accessibility tree that the flourish is not exposed.
- [ ] **Step 5: Commit.** Use the message `Restyle header, add PageHeading flourish, restyle auth card`.

---

### Task 4: Cards, pennants, tables, and the page-level card strings

**Files:**
- Modify: `src/components/StatCard.tsx`, `GroupCard.tsx`, `QuestCard.tsx`, `ChartPanel.tsx`, `FilterBar.tsx`, `AdventurerTable.tsx`, `charts/GroupCompletionChart.tsx` (the table header only)
- Modify these card strings: `src/pages/AdventurerProfilePage.tsx:72,246`, `DashboardPage.tsx:89`, `GroupDetailPage.tsx:74-75`, `QuestDetailPage.tsx:171,206`, `SettingsPage.tsx:50`
- Create: `src/components/ui/Pennant.tsx`

**Interfaces:**
- Consumes `card`, `card-epic`, `card-risk` and the tokens from Task 1.
- Produces `export default function Pennant({ color }: { color: string }): JSX.Element`.
  - It renders an `aria-hidden` wrapper `<span className="pointer-events-none absolute -top-px right-4">` carrying a dark 1px `drop-shadow` filter (from the `ink` token) so a light banner color still shows an edge.
  - Inside the wrapper is a `h-8 w-5` span with `style={{ backgroundColor: color, clipPath: 'polygon(0 0,100% 0,100% 100%,50% 75%,0 100%)' }}`.
  - The parent must be `relative`.

- [ ] **Step 1: Replace the card strings.** Every `rounded-lg border border-parchment-dark bg-white/60 … shadow-sm` listed above becomes `card` plus its existing padding, margin and layout classes. The `border-2 border-epic-gold` cards (QuestDetail stages panel, epic QuestCard) become `card-epic`. StatCard `tone="danger"` and the Dashboard At Risk panel, when it isn't empty, become `card-risk`. Keep every non-styling class (padding, grid, overflow, scroll-mt, min-w-0) exactly as it is.
- [ ] **Step 2: Restyle the tables and labels.** The `AdventurerTable` `<thead>` gets `bg-parchment-dark/40`, `text-ink-muted`, `text-xs uppercase tracking-wider`, and Inter. Row dividers become `divide-frame-inner`. The `GroupCompletionChart` table header follows the same pattern. Stat labels (`dt` in GroupCard and Group Detail, the StatCard label) become `text-xs uppercase tracking-wider text-ink-muted`.
- [ ] **Step 3: Add pennants.** In GroupCard and Group Detail, remove the `h-3` banner strip and render `<Pennant color={…bannerColor} />` inside the now-`relative` card. Add right padding of about 2rem (`pr-8`) to the name/badge row in GroupCard. On Group Detail, add `md:pr-10` to the row holding the action buttons, and `pr-8` to the h1 row below md. Check the pennant with a light banner color, setting it through Edit Group to `#ffffff` and then back.
- [ ] **Step 4: Check that QuestCard and ChartPanel are complete.** QuestCard: ordinary uses `card`, epic uses `card-epic`, and the `headingLevel` and hover behavior are unchanged. ChartPanel: `card`, with the title h2 in Cinzel coming from the base layer.
- [ ] **Step 5: Verify long names and focus.** Through the UI, create a group named `The Exceedingly Long-Named Brotherhood of the Gilded Wyrm` and a quest with a title of the same length. At 375px, Groups, Group Detail, Quest Board and Quest Detail should show no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`). Then Tab onto a GroupCard and a QuestCard: the focus ring should be visible. Delete the test group and quest afterward.
- [ ] **Step 6: Run build and lint.** `npm run check:contrast && npm run build && npm run lint` should all pass.
- [ ] **Step 7: Commit.** Use the message `Move cards to shared ledger styles, add group pennants, restyle tables`.

---

### Task 5: Full visual and accessibility sweep, then update the docs

**Files:**
- Modify: `docs/ui-guidelines.md` ("Visual style" section), `docs/roadmap.md` (add a Tier 3 note under step 12 or 13)
- Possibly modify: any file from Tasks 1–4 where the sweep finds a problem

- [ ] **Step 1: Screenshot sweep.** Start both dev servers and log in with the demo account from the README. Screenshot each of the following at 375, 768, 1024 and 1280px:
  - Login, Register, Dashboard, Groups, Group Detail, All Adventurers, Adventurer Profile, Quest Board (both tabs), Quest Detail (ordinary and epic), Settings, Not Found
  - the Recruit, Post Quest and Record Results dialogs

  On every one, `document.documentElement.scrollWidth <= innerWidth` should hold, and each should visually match mockup A.
- [ ] **Step 2: Empty-guild check.** Register a fresh test guild, with credentials kept out of chat. Dashboard, Groups, Adventurers, both Quest Board tabs and Settings should all show their empty states inside the new card styles.
- [ ] **Step 3: Run axe.** Install axe with `npm i -D axe-core`. On each page and open dialog, run `await import('/node_modules/axe-core/axe.min.js'); (await axe.run()).violations` through the browser console or tool. Expect an empty array on every page and dialog. Fix any color-contrast hit by adjusting the token, then rerun `npm run check:contrast`.
- [ ] **Step 4: Update the docs.**
  - In `docs/ui-guidelines.md` "Visual style", describe the new look and its building blocks: Cinzel for h1–h3, nav and brand; Inter for everything else; the four utilities `card`, `card-epic`, `card-risk` and `gilt-rule`; `PageHeading`; `Pennant`; the new tokens; and `npm run check:contrast`.
  - In `docs/roadmap.md`, add a checked item recording the Illuminated Ledger refresh and linking to the spec.
- [ ] **Step 5: Final check.** `npm run check:contrast && npm run build && npm run lint` should all pass, and `git status` should show only the intended files.
- [ ] **Step 6: Commit.** Use the message `Illuminated Ledger sweep fixes; document the new visual style`.
