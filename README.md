# Guild Management Dashboard

A fantasy-themed dashboard where a guild master manages adventuring groups,
adventurers, and quests. Final project for Frontend (Fall 2026).

## Running the app

You need two terminals running at the same time.

**Terminal 1: the API** (runs on http://localhost:3000/api)

```bash
cd server
npm run dev
```

**Terminal 2: the frontend**

```bash
cd "Guild Management"
npm run dev
```

Then open **http://localhost:5173** in your browser. The frontend forwards `/api`
requests to the server, so 5173 is the only address you need to visit.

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

The seed data includes a demo guild ("The Gilded Griffins") with groups and
adventurers already set up:

- Email: `demo@guild.test`
- Password: `griffins123`

Or click **Register Your Guild** to start a new, empty guild.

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
