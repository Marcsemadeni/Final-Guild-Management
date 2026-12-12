# Roadmap

Build in layers so each feature has what it depends on already working. Data has to exist
before it can be calculated, and calculations have to be correct before they can be
charted or filtered.

## Development order

- [x] **1. Project setup:** React + TS + Tailwind frontend; Express + TS backend connected
      to PostgreSQL; database tables from [data-model.md](data-model.md); shared TS types;
      the fetch helper.
      - [x] Frontend: Vite + React + TS, Tailwind, React Router, TanStack Query (`QueryClientProvider`)
      - [x] Backend, database (course server), shared types, fetch helper, Vite `/api` proxy
- [x] **2. Authentication:** register, login, logout, `/api/auth/me` on the backend; Login
      and Register pages, `AuthContext`, `ProtectedRoute` on the frontend.
      Every other feature depends on this. → [features/auth.md](features/auth.md)
- [x] **3. App layout and routing:** all routes from [routes.md](routes.md), `AppLayout`
      with nav bar, Not Found page, placeholder pages. (`ProtectedRoute` wrapping is added in step 2.)
- [x] **4. Groups:** create, view, edit, disband; Groups page, `GroupCard`, Group Detail.
      → [features/groups.md](features/groups.md)
- [x] **5. Adventurers:** recruit, edit, dismiss; `AdventurerForm`, `ConfirmDialog`,
      `AdventurerTable`, All Adventurers, Adventurer Profile. → [features/adventurers.md](features/adventurers.md)
- [x] **6. Quests:** post and edit ordinary and epic quests, add and check off stages;
      Quest Board tabs, `QuestCard`, Quest Detail. → [features/quests.md](features/quests.md)
- [x] **7. Quest results:** `RecordResultsForm` and the results endpoint; record and edit ratings.
- [x] **8. Calculations:** scores, group averages, completion percentages on the backend;
      display on cards, rosters, profiles. → [features/scoring.md](features/scoring.md)
- [x] **9. At-risk thresholds:** Settings page, saved thresholds, At Risk badges, dashboard
      At Risk panel. → [features/at-risk.md](features/at-risk.md)
- [x] **10. Filtering:** `FilterBar` on All Adventurers and Quest Board, filters in the URL.
      → [features/filtering.md](features/filtering.md)
      - [x] All Adventurers: Group + Status filters, URL params (`?group=&status=`), count, Clear Filters
      - [x] Performance filter (`?performance=atRisk|average|high`; High = 80+)
      - [x] Quest Board filters (`?group=&status=`, alongside the `?type=` tab)
- [x] **11. Dashboard and visualizations:** `StatCard`s and the three charts.
      → [features/dashboard.md](features/dashboard.md)
      - [x] Recharts, `ChartPanel`, chart 1 (average score by group, threshold line, click → group)
      - [x] Chart 2: ordinary vs. epic completion % by group
      - [x] Chart 3: performance over time (dashboard + adventurer profile)
- [x] **12. Feedback and responsiveness pass:** loading states, empty states, Toasts, and
      mobile layout on every page; test against [acceptance-tests.md](acceptance-tests.md).
      - [x] Every page screenshotted at 375 / 768 / 1024 / 1280px: no horizontal overflow
      - [x] Fixed: header overflow on phones and tablets, table label escaping its scroller,
            chart 2 missing-bar note, group stats wrapping
      - [x] Empty-guild check in the UI (new account: every page and chart shows its empty state)
- [x] **Tier 3 polish: "Illuminated Ledger" visual refresh.** Cinzel headings, gold rules,
      framed cards, epic gold treatment, group pennants, site-wide. Screenshots at 375–1280px
      and axe pass on every page and dialog. → [spec](superpowers/specs/2026-12-09-illuminated-ledger-design.md)
- [ ] **13. Optional:** custom theming, if time allows. → [features/theming.md](features/theming.md)

## Milestone: first code progress check-in

**Steps 1–5 working.** A guild master can register, log in, and log out; protected pages
redirect to Login when no one is signed in; the guild master can create groups and
recruit, edit, and dismiss adventurers, with everything saved in PostgreSQL and still there
after a refresh or logging back in.

This proves the full path, React form → TanStack Query mutation → Express API → database →
back, that every later feature reuses.

**Must pass:** AT-1, AT-2, AT-3, AT-4, AT-10.

## Priorities if time runs short

Don't start a lower tier until the one above it works.

- **Tier 1: Required features end to end.** Auth, groups, adventurer CRUD, both quest
  types, recording results, calculations, at-risk thresholds, filtering, three charts,
  persistent data. Follow the order above. If short on time, **simplify a feature instead
  of skipping it** (e.g. a basic stage checklist without reordering, or simpler chart styling).
- **Tier 2: Reliability and usability.** Form validation messages, error handling,
  loading/empty states, Toasts, confirmation dialogs, usable mobile layout. Validation and
  error handling are required technologies, so **build basic versions alongside each
  Tier 1 feature**, not at the end.
- **Tier 3: Polish and optional.** Fantasy styling beyond the simple starting look, and
  custom theming. Don't start until **every acceptance test passes**.
