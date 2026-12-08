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

Built so far: `/api/auth/*`, `/api/groups`, `/api/adventurers`, `/api/quests` (including
results), `/api/settings`, `/api/dashboard`, and `/api/health`. All JSON is camelCase.

```ts
// GET /api/groups, GET/POST/PUT /api/groups/:id
type GroupResponse = Group & {
  memberCount: number
  averageScore: number | null          // non-retired members' scores; null if none scored
  ordinaryCompletion: number | null    // completed ÷ ended, %; null if none ended
  epicCompletion: number | null
  overallCompletion: number | null
  isAtRisk: boolean
  atRiskReasons: ("score" | "completion")[] // avg below scoreThreshold / overall below completionThreshold
}

// GET /api/adventurers, GET/POST/PUT /api/adventurers/:id
type AdventurerResponse = Adventurer & {
  group: { id: string; name: string; bannerColor: string } | null // null = Unassigned
  performanceScore: number | null      // epic ratings count double; null = "No quests yet"
  ratedQuestCount: number
  isAtRisk: boolean                    // score below scoreThreshold; never if Retired or unscored
  performanceTier: "atRisk" | "average" | "high" | null // Performance filter bucket; null = unscored
}
// GET/POST/PUT /api/adventurers/:id also include, newest first:
//   questHistory: { questId, title, type, status, completedAt, rating }[]

// Request bodies (POST and PUT take the same full object)
type GroupInput = { name: string; description?: string; bannerColor: string } // "#rrggbb"
type AdventurerInput = {
  name: string; adventurerClass: string; level: number; // positive whole number
  groupId: string | null; status: AdventurerStatus; notes?: string
}

// GET /api/quests, GET/POST/PUT /api/quests/:id, PATCH /api/quests/:id/stages/:stageId
type QuestResponse = Omit<Quest, "groupId"> & {
  groupId: string | null                // null if the group was disbanded
  dueDate: string                       // "YYYY-MM-DD"
  createdAt: string
  group: { id: string; name: string; bannerColor: string } | null
  stages: { id: string; title: string; order: number; isComplete: boolean }[] // [] for ordinary
  stagesCompleted: number; stageCount: number
  stageProgress: number | null          // % of stages checked; null with no stages
  isOverdue: boolean                    // past due and not Completed/Failed
  results: { adventurerId: string; name: string; adventurerClass: string; rating: number }[]
}
type QuestInput = {
  title: string; description?: string; type: QuestType; difficulty: Difficulty
  dueDate: string; groupId: string      // group is required
  status?: "Not Started" | "In Progress" // Completed/Failed come from recording results
  stages?: { id?: string; title: string }[] // epic: at least one; ordinary: ignored
}
// PATCH body: { isComplete: boolean }
// PUT /api/quests/:id/results body (returns QuestResponse):
type RecordResultsInput = {
  outcome: "Completed" | "Failed"
  ratings: { adventurerId: string; rating: number }[] // 0–100 whole numbers, at least one
}

// GET /api/settings, PUT /api/settings (body and response are the same)
type Thresholds = { scoreThreshold: number; completionThreshold: number } // whole numbers 0–100

// GET /api/dashboard
type DashboardResponse = {
  thresholds: Thresholds
  summary: {
    adventurerCount: number; groupCount: number
    guildCompletion: number | null     // completed ÷ ended across the guild
    atRiskAdventurerCount: number; atRiskGroupCount: number
  }
  atRisk: {
    adventurers: { id; name; adventurerClass; status; group; performanceScore }[] // lowest first
    groups: { id; name; bannerColor; averageScore; overallCompletion; atRiskReasons }[]
  }
  charts: {
    // Chart 1: every group, alphabetical; averageScore null = no ratings yet
    groupScores: { id; name; bannerColor; averageScore: number | null }[]
    // Chart 2: every group, alphabetical; null % = no quest of that type has ended
    groupCompletion: { id; name; bannerColor; ordinaryCompletion: number | null; epicCompletion: number | null }[]
    // Chart 3: one entry per group (same order); each rated quest oldest first, with the
    // rounded average of its ratings. The adventurer profile uses questHistory instead.
    performanceOverTime: { groupId; points: { questId; title; type; completedAt; rating; ratingCount }[] }[]
  }
}

// Any error
type ErrorResponse = { message: string; fieldErrors?: Record<string, string[]> }
```

- `GET /api/adventurers` filters: `?groupId=<id>` or `?groupId=unassigned`, `?status=<status>`,
  and `?performance=atRisk|average|high` (rules in [features/filtering.md](features/filtering.md)).
- `GET /api/quests` filters: `?type=Ordinary|Epic`, `?groupId=<id>`, `?status=<status>`.
- `PUT /api/quests/:id` replaces the stage list: stages sent with an `id` keep their checked
  state, new ones start unchecked, missing ones are deleted. A Completed/Failed quest keeps its
  status. Checking a stage on a Not Started quest moves it to In Progress.
- `PUT /api/quests/:id/results` sets the status to the outcome and replaces the ratings
  (adventurers left out lose their rating for that quest). `completedAt` is set the first time
  and kept on later edits.
- Auth endpoints (`server/src/routes/auth.ts`): register takes
  `{ guildName, displayName, email, password }` (password 8+ characters), login takes
  `{ email, password }`. Both set the `guild_session` HTTP-only cookie (JWT, 7 days) and,
  like `GET /api/auth/me`, return
  `{ guildMaster: { id, displayName, email }, guild: { id, name, scoreThreshold, completionThreshold } }`.
  A taken email is a 400 with `fieldErrors.email`; a wrong email or password is a 401.
  Logout returns 204.
- `requireAuth` (`server/src/auth/session.ts`) reads the cookie and sets the guild every
  query is scoped to.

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
