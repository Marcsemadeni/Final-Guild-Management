# Guild Management Dashboard

A fantasy-themed dashboard where a guild master manages adventuring groups,
adventurers, and quests, tracks performance scores and quest completion, and
gets warnings when anyone falls below configurable at-risk thresholds.
Final project for Frontend (Fall 2026).

## Repo layout

| Path                | What it is                                                    |
| ------------------- | ------------------------------------------------------------- |
| `Guild Management/` | React + TypeScript frontend (Vite)                            |
| `server/`           | Express + TypeScript + PostgreSQL API                         |
| `docs/`             | Project spec, split by topic (see map below)                  |
| `docs/archive/`     | Original proposal `.docx`, the graded record. Do not edit.   |

## Running the app

Two terminals: `npm run dev` in `server/` (API on :3000), then `npm run dev` in
`Guild Management/` (app on :5173). Vite proxies `/api` to the API, so the browser
only talks to :5173.

## Commands (frontend, run inside `Guild Management/`)

- `npm run dev`: start the dev server
- `npm run build`: type-check and build
- `npm run lint`: ESLint

## Commands (backend, run inside `server/`)

Config comes from `server/.env` (copy `.env.example`; standard `PG*` variables plus
`PGSSLMODE`, and `JWT_SECRET` for session cookies). The database is the course's hosted PostgreSQL server (SSL required), and
the database itself already exists. Never commit `.env` or print its values.

- `npm run dev`: start the API with auto-reload at `http://localhost:3000/api`
- `npm run db:setup`: apply `src/db/schema.sql`, then `src/db/seed.sql` (both idempotent)
- `npm run db:migrate` / `npm run db:seed`: run just one of them
- `npm run db:check`: test the connection and show row counts per table
- `npm run db:create-local`: only for a local PostgreSQL install, creates the database
- `npm run typecheck`
- `npm test`: scoring unit tests (`src/stats/scoring.test.ts`)

## Stack

React + TypeScript, Tailwind CSS, React Router, TanStack Query, React Hook Form + Zod,
Recharts. Backend: Express + TypeScript, PostgreSQL, bcrypt, JWT in HTTP-only cookies.
Installed: Tailwind v4 (via `@tailwindcss/vite`, tokens in `src/index.css`), React Router
v8 (`src/router.tsx`), TanStack Query v5 (`src/lib/queryClient.ts`, provider in `src/main.tsx`).
React Hook Form + Zod for forms. Not yet: Recharts. Add it when a roadmap step needs it.

## Docs map: read only what your task needs

| If you're working on...                   | Read                                                     |
| ----------------------------------------- | -------------------------------------------------------- |
| Anything (start here)                     | `docs/overview.md`, `docs/roadmap.md`                    |
| A specific feature                        | `docs/features/<feature>.md`                             |
| Pages, routing, navigation                | `docs/routes.md`                                         |
| Reusable components                       | `docs/components.md`                                     |
| Styling, layout, responsiveness, feedback | `docs/ui-guidelines.md`                                  |
| Data types or database tables             | `docs/data-model.md`                                     |
| Frontend ↔ backend calls                  | `docs/api.md`                                            |
| Libraries, state, auth flow, forms        | `docs/architecture.md`                                   |
| Verifying a feature is done               | `docs/acceptance-tests.md`, `docs/workflows.md`          |
| Known hard parts                          | `docs/risks.md`                                          |

Feature docs: `auth`, `groups`, `adventurers`, `quests`, `scoring`, `at-risk`,
`filtering`, `dashboard`, `theming` (stretch goal).

## Conventions

- `docs/data-model.md` and `docs/api.md` are the source of truth for types and
  endpoints. Feature docs link to them instead of repeating them.
- Shared TypeScript types live in one file so components, forms, and API calls agree.
- Server data lives in TanStack Query only, never copied into Context or useState.
- All score, average, completion, and at-risk calculations happen on the backend.
- Colors and fonts are CSS variables wired into Tailwind. Don't hard-code them.
- Build basic validation, loading, empty, and error states with each feature,
  not at the end (see `docs/roadmap.md` priorities).
- Don't start Tier 3 work (polish, theming) until every acceptance test passes.
- When a decision changes the plan, update the relevant doc in `docs/`.
