# Interface Guidelines

## Layout and navigation

- Every protected page shares the same layout with a top navigation bar:
  - **Left:** app logo and guild name
  - **Middle:** Dashboard, Groups, Adventurers, Quest Board, Settings
  - **Right:** "Leave the Guild Hall" logout button
- The current page's link is highlighted.
- Detail pages include a **back link** and clickable links to related items (e.g. from an
  adventurer to their group).

## Visual style

- A simple fantasy-inspired look that keeps data easy to read.
- **Headings:** decorative serif font. **Body, tables, numbers:** clean sans-serif.
- Palette: a small set of warm, **parchment-like tones**, **gold accents** for epic quests,
  and each group's **banner color** on its cards and in charts.
- **Colors and fonts are CSS variables from the start**, wired into the Tailwind config
  (e.g. `bg-parchment`, `text-epic-gold`). Never hard-code them in components. This keeps
  styling consistent and makes [theming](features/theming.md) a matter of swapping values.

## Making important information stand out

- The dashboard puts summary cards and the At Risk panel at the top.
- At-risk items use a red badge with **an icon and the words "At Risk"**, so meaning
  doesn't depend on color alone.
- Epic quests: gold border and Epic badge. Overdue quests: "Overdue" badge.
- Scores and percentages are in larger, bold text on cards.

## Different screen sizes (Tailwind `sm:` / `md:` / `lg:`)

| Size    | Behavior                                                                                                                                                                  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop | All nav links visible in the top bar; group cards in a multi-column grid (up to 3)                                                                                        |
| Tablet  | Grid drops to two columns; below 1024px (`lg`) the nav links collapse into the menu button, as on phones                                                                                                                                                 |
| Phone   | Nav links collapse into a menu button that opens a dropdown; logout button shortens to "Leave"; cards stack in one column; filter dropdowns stack vertically; tables scroll horizontally or switch to stacked cards |

Charts resize to fit their container. **Test the mobile layout throughout development**,
not only at the end, because users will likely be on phones.

## Accessibility

- `AppLayout` starts with a "Skip to main content" link (visible on focus) targeting `<main id="main">`.
  Login and Register render inside `<main>` too.
- Keep the heading outline in order (h1 → h2 → h3). Reusable cards take a heading level when
  they appear at different depths (`QuestCard headingLevel`).
- Every chart sets `role="img"` with a `title` and a one-sentence `desc` of its values, plus a
  "View as table" fallback with links.
- Respect reduced motion: `motion-reduce:` variants on hover/spin animations, and
  `useReducedMotion()` for Recharts animations.
- Single-column grids use `grid-cols-1` so long content can shrink and truncate on phones.
- Every page renders `<PageTitle title="…" />` (e.g. "Emberwatch · Groups · Guild Management").
- `RouteFocus` (root route) moves focus to the new page's `<h1>` when the pathname changes;
  query-string changes (filters, tabs) never move focus.
- One global `:focus-visible` ring in `src/index.css` (leather; parchment inside the header).
  Inputs use a solid `ring-leather` instead. Don't remove focus styles without a replacement.
- Text colors must reach 4.5:1 on their backgrounds, including status badges on their own
  tint (`--color-success` was darkened for this). The axe scan passes on every page and dialog.

## Feedback for actions

- While saving, the Save button is **disabled with a loading indicator** (no double-clicks).
- Success shows a Toast, e.g. "Adventurer recruited", "Quest results recorded".
- Failure shows an error Toast explaining what went wrong; the **form stays open with data intact**.
- Validation errors appear **next to the specific field**.
- Destructive actions always go through `ConfirmDialog`.
- Pages show a loading state while fetching; empty lists show `EmptyState`, never a blank space.
