# Guild Management Dashboard

## Quick start

Run each block in its own terminal, starting from the project root.

**Terminal 1: API** (http://localhost:3000/api)

```bash
cd server
npm run dev
```

**Terminal 2: frontend** (http://localhost:5173)

```bash
cd "Guild Management"
npm run dev
```

Open **http://localhost:5173** and log in with the demo account:

- **Email:** `demo@guild.test`
- **Password:** `griffins123`

This is a test account created by the seed script, not a real credential. First time
running it? Do the [first-time setup](#first-time-setup) first.

---

## What it does

A fantasy-themed dashboard for a guild master. Log in to manage adventuring groups,
recruit and edit adventurers, post ordinary and epic quests, and record how each
adventurer performed. The app calculates performance scores, group averages, and quest
completion percentages, flags anyone below your at-risk thresholds, and shows it all on
a dashboard with charts. Final project for Frontend (Fall 2026).

## Technologies

- **Frontend:** React + TypeScript (Vite), Tailwind CSS, React Router, TanStack Query,
  React Hook Form + Zod, Recharts
- **Backend:** Node.js, Express + TypeScript, PostgreSQL
- **Auth:** bcrypt password hashes, JWT session in an HTTP-only cookie

## Running the app

The frontend forwards `/api` requests to the server, so 5173 is the only address
you need to visit. Both terminals have to stay running.

### First-time setup

Do this once before running the commands above:

1. Install dependencies in both folders:
   ```bash
   cd server
   npm install
   cd "../Guild Management"
   npm install
   ```
2. In `server/`, copy `.env.example` to `.env` and fill in your PostgreSQL
   credentials, plus a `JWT_SECRET` (the file shows a command to generate one).
   Never commit `.env`.
3. In `server/`, create the tables and load sample data:
   ```bash
   npm run db:setup
   ```

### Demo login

The demo account in the Quick start logs into a sample guild ("The Gilded
Griffins") that already has groups, adventurers, and quests. Or click **Register Your Guild** to start a new, empty guild.

### Troubleshooting

If pages load but show no data, run `npm run db:check` in `server/`. It tests the
database connection and shows the row count for each table. If the tables are
empty, run `npm run db:setup`.

## How to test the main features

Log in with the demo account, then:

1. **Dashboard stats update:** note the numbers and charts on the **Dashboard**. Open
   the **Quest Board**, pick a quest, and click **Record Results** (or **Edit Results**).
   Change the outcome or a rating and save. Back on the Dashboard, the stat cards,
   At Risk panel, and charts reflect the change.
2. **Adventurers:** on **Adventurers**, click **Recruit Adventurer**, then open the new
   adventurer to edit or dismiss them. Changes survive a page refresh.
3. **Filtering:** on **Adventurers**, filter by Group, Status, and Performance.
4. **At-risk thresholds:** on **Settings**, raise the minimum performance score (e.g. to
   70) and save. More adventurers get the ⚠ At Risk badge and appear on the Dashboard.
5. **Protected routes:** click **Leave the Guild Hall** to log out, then try opening
   http://localhost:5173/dashboard. You're sent to the login page.

Server unit tests for the scoring math: `npm test` in `server/`.

## Feature summary

### Completed

- Guild-master register, login, and logout; protected pages and API routes, each guild
  sees only its own data
- Groups: create, edit, disband; overview and detail pages
- Adventurers: recruit, edit, dismiss; rosters and individual profiles
- Ordinary and epic quests (epic quests have stages); record and edit quest results
- Performance scores, group averages, and ordinary/epic completion percentages, all
  calculated on the server from real data
- At-risk adventurers and groups based on thresholds set in Settings
- Filters by group, member status, and performance (saved in the URL)
- Dashboard with stat cards, an At Risk panel, and three charts that update when data
  changes
- Validation, loading, empty, and error states, and success/error messages on every page;
  works on phone, tablet, and desktop

### Known issues / incomplete

- Custom theming (an optional stretch goal) is not implemented.
- No live updates between browser tabs: changes made elsewhere show up on the next page
  load or refresh.
- `npm run build` warns that the JavaScript bundle is over 500 kB. It still builds and
  runs normally.

### Bonus features

- **Historical comparison:** a performance-over-time chart per group on the dashboard and
  per adventurer on their profile
- **Epic quest stages** with a progress bar and check-off
- **Shareable filters:** filter settings live in the URL, so a filtered view survives a
  refresh and can be bookmarked
- **Accessibility:** keyboard navigation, skip link, screen-reader labels, and an
  axe-checked "Illuminated Ledger" visual style

## Project layout

| Path                | What it is                             |
| ------------------- | -------------------------------------- |
| `Guild Management/` | React + TypeScript frontend (Vite)     |
| `server/`           | Express + TypeScript + PostgreSQL API  |
| `docs/`             | Project spec, roadmap, and feature docs |
