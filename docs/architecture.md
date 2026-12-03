# Technical Architecture

## React + TypeScript

- Every page and reusable piece is a typed React component with props defined by
  TypeScript interfaces.
- Data types live in **one shared file** ([data-model.md](data-model.md)) so components,
  forms, and API calls agree on the shape of a Group, Adventurer, or Quest.
- `useState` for local UI state. `useMemo` for filtered lists. Custom hooks
  (e.g. `useAdventurers`, `useAuth`) keep data-loading logic out of page components.

## Tailwind CSS

- All layout and styling. Responsive prefixes handle the breakpoints in
  [ui-guidelines.md](ui-guidelines.md#different-screen-sizes-tailwind-sm--md--lg).
- Fantasy palette and fonts set up in the Tailwind config **via CSS variables**.

## React Router

- Nested routes: public Login/Register; everything else inside `ProtectedRoute` →
  `AppLayout` → `<Outlet />`. Full table in [routes.md](routes.md).

## TanStack Query

- **All backend data** goes through TanStack Query.
- `useQuery` for groups, adventurers, quests, settings, and dashboard stats, each with
  its own key (e.g. `["groups"]`, `["adventurers", adventurerId]`).
- `useMutation` for every change: create/edit/delete adventurers and groups, post/edit
  quests, check off stages, record results, save settings.
- After a mutation succeeds, **invalidate related queries**. Recording quest results must
  refresh quests, the affected adventurers, the group, and the dashboard together.
  Plan each mutation's invalidation list up front.
- `isPending` / `isError` drive loading indicators, disabled Save buttons, and error Toasts.

## State management

Three kinds of state, kept separate:

| Kind         | Where                 | Examples                                                       |
| ------------ | --------------------- | -------------------------------------------------------------- |
| Server data  | TanStack Query cache  | Groups, adventurers, quests (single source of truth)           |
| Local UI     | Component state (or the URL) | Dialog open, mobile menu open. The active Quest Board tab and filters live in the URL so Back returns to them. |
| App-wide     | Context               | `AuthContext` (current guild master, login/logout), `ToastContext`, `ThemeContext` (only if theming is added) |

## Forms

React Hook Form + Zod schemas for `AdventurerForm`, `QuestForm`, `RecordResultsForm`, the
group form, the Settings form, and Login/Register. Rules:

- Names required
- Levels: positive whole numbers
- Ratings: 0–100
- Epic quests: at least one stage
- Thresholds: not blank, within range

Errors appear next to the field. Backend rejections (e.g. email already registered) show
in the form, and the entered values remain.

## Authentication

See [features/auth.md](features/auth.md). Summary: bcrypt-hashed passwords, JWT in an
HTTP-only cookie, `GET /api/auth/me` on load into `AuthContext`, logout clears the cookie,
the context, and the Query cache, and any 401 logs the user out.

## Backend + persistence

- **Express + TypeScript** API; **PostgreSQL** stores everything permanently.
- All data is stored in the backend, not the browser, so it's available from any device
  and survives refreshes. Every record is linked to the owning guild master.
- When the user creates/edits/deletes something, the app sends it to the backend right
  away and **updates the screen once the save succeeds**. Failed saves show an error;
  changes never quietly disappear.
- The backend calculates scores, averages, percentages, and at-risk flags on request
  ([features/scoring.md](features/scoring.md)).

## Frontend ↔ backend communication

- JSON over REST using `fetch` through **one small shared helper** that:
  - adds the base URL
  - includes the session cookie (`credentials: "include"`)
  - converts responses to typed data
  - turns error responses into readable messages
- TanStack Query calls this helper inside every query and mutation.
- Status codes: **400** invalid input, **401** not logged in, **404** not found / not yours,
  plus a message to show in a form error or Toast.
- CORS must allow the frontend origin **with credentials** ([risks.md](risks.md#1-cookie-based-authentication)).

## Not used

**WebSockets.** Each guild master manages only their own guild, so nothing needs live
updates. If shared guilds are added later, WebSockets could push updates to co-masters.
