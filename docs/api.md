# API Contract

Express REST API, JSON bodies. Planned stack: Node.js + Express + TypeScript, PostgreSQL,
bcrypt, JWT in HTTP-only cookies. Client details are in
[architecture.md](architecture.md#frontend--backend-communication).

## Endpoints

| Method           | Endpoint                          | Purpose                                                |
| ---------------- | --------------------------------- | ------------------------------------------------------ |
| POST             | `/api/auth/register`              | Create a guild master and their guild                  |
| POST             | `/api/auth/login`                 | Log in and receive the session cookie                  |
| POST             | `/api/auth/logout`                | Clear the session cookie                               |
| GET              | `/api/auth/me`                    | Get the current guild master and guild                 |
| GET              | `/api/dashboard`                  | Summary numbers, chart data (pre-shaped), at-risk list |
| GET, POST        | `/api/groups`                     | List groups with stats; create a group                 |
| GET, PUT, DELETE | `/api/groups/:id`                 | View, edit, or disband a group                         |
| GET, POST        | `/api/adventurers`                | List adventurers (with filter params); recruit         |
| GET, PUT, DELETE | `/api/adventurers/:id`            | View profile and history, edit, or dismiss             |
| GET, POST        | `/api/quests`                     | List quests (type, group, status filters); post a quest |
| GET, PUT, DELETE | `/api/quests/:id`                 | View, edit, or delete a quest                          |
| PATCH            | `/api/quests/:id/stages/:stageId` | Check or uncheck an epic stage                         |
| PUT              | `/api/quests/:id/results`         | Record or update a quest's outcome and ratings         |
| GET, PUT         | `/api/settings`                   | Load and save thresholds (and theme, if added)         |

## Implemented response shapes

Built so far: `/api/groups`, `/api/adventurers`, and `/api/health`. All JSON is camelCase.

```ts
// GET /api/groups, GET/POST/PUT /api/groups/:id
type GroupResponse = Group & { memberCount: number }

// GET /api/adventurers, GET/POST/PUT /api/adventurers/:id
type AdventurerResponse = Adventurer & {
  group: { id: string; name: string; bannerColor: string } | null // null = Unassigned
}

// Request bodies (POST and PUT take the same full object)
type GroupInput = { name: string; description?: string; bannerColor: string } // "#rrggbb"
type AdventurerInput = {
  name: string; adventurerClass: string; level: number; // positive whole number
  groupId: string | null; status: AdventurerStatus; notes?: string
}

// Any error
type ErrorResponse = { message: string; fieldErrors?: Record<string, string[]> }
```

- `GET /api/adventurers` filters: `?groupId=<id>` or `?groupId=unassigned`, and `?status=<status>`.
  The Performance filter comes with scoring.
- Scores, completion percentages, and quest history get added to these responses in later
  roadmap steps.
- **Until login exists**, every request belongs to the seeded demo guild
  (`server/src/auth/currentGuild.ts`). Every query already filters by guild.

## Rules

- **Authentication:** everything except register and login checks the session cookie
  first and returns **401** if it's missing or expired.
- **Ownership:** every request checks that the record belongs to the caller's guild.
  Another guild's group/adventurer/quest returns **404**, which the frontend shows as Not Found.
- **Side effects:**
  - `DELETE /api/groups/:id` moves members to Unassigned (`groupId = null`) and doesn't delete them.
  - `DELETE /api/adventurers/:id` also removes that adventurer's quest results.
- **Errors:** 400 invalid input, 401 not logged in, 404 not found, each with a message
  the frontend can show in a form error or Toast.
- **Calculated values** (scores, averages, percentages, at-risk) are computed on request
  and included in responses ([features/scoring.md](features/scoring.md)).

## Testing

Test endpoints with Postman or Thunder Client before wiring up the frontend, so it's
clear whether a problem is on the frontend or the backend.
