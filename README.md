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

First time running it? Do the [first-time setup](#first-time-setup) first.

---

A fantasy-themed dashboard where a guild master manages adventuring groups,
adventurers, and quests. Final project for Frontend (Fall 2026).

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

## Project layout

| Path                | What it is                             |
| ------------------- | -------------------------------------- |
| `Guild Management/` | React + TypeScript frontend (Vite)     |
| `server/`           | Express + TypeScript + PostgreSQL API  |
| `docs/`             | Project spec, roadmap, and feature docs |
