# Data Model

Source of truth for data shapes. These interfaces belong in one shared types file used by
components, forms, and API calls.

## Stored entities

```ts
interface GuildMaster {
  id: string;
  displayName: string;
  email: string;
  passwordHash: string;        // stored only on the backend, never sent to the frontend
  createdAt: string;
}

interface Guild {
  id: string;
  ownerId: string;             // GuildMaster who owns this guild
  name: string;
  scoreThreshold: number;      // minimum performance score before At Risk
  completionThreshold: number; // minimum group completion % before At Risk
  theme?: string;              // stretch goal: selected custom theme
}

interface Group {
  id: string;
  guildId: string;
  name: string;
  description: string;
  bannerColor: string;
  createdAt: string;
}

type AdventurerStatus = "Active" | "Resting" | "Injured" | "Retired";

interface Adventurer {
  id: string;
  guildId: string;
  groupId: string | null;      // null means Unassigned
  name: string;
  adventurerClass: string;     // e.g. Warrior, Mage, Rogue
  level: number;
  status: AdventurerStatus;
  notes: string;
  createdAt: string;
}

type QuestType = "Ordinary" | "Epic";
type QuestStatus = "Not Started" | "In Progress" | "Completed" | "Failed";

interface Quest {
  id: string;
  guildId: string;
  groupId: string;             // assigned group
  title: string;
  description: string;
  type: QuestType;
  difficulty: "Easy" | "Medium" | "Hard" | "Legendary";
  dueDate: string;
  status: QuestStatus;
  completedAt: string | null;  // set when results are recorded
}

interface QuestStage {
  id: string;
  questId: string;             // only used by epic quests
  title: string;
  order: number;
  isComplete: boolean;
}

interface QuestResult {
  id: string;
  questId: string;
  adventurerId: string;
  rating: number;              // 0–100
}
```

## Calculated (returned by the backend, never stored)

See [features/scoring.md](features/scoring.md) for the formulas.

```ts
interface AdventurerStats {
  adventurerId: string;
  performanceScore: number | null;  // null if they haven't been rated yet
  isAtRisk: boolean;
}

interface GroupStats {
  groupId: string;
  memberCount: number;
  averageScore: number | null;
  ordinaryCompletion: number;
  epicCompletion: number;
  overallCompletion: number;
  isAtRisk: boolean;
}
```

## Relationships

| Data        | Relates to                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| GuildMaster | Owns one Guild                                                                                               |
| Guild       | Belongs to one GuildMaster; has many Groups, Adventurers, and Quests; stores the at-risk thresholds          |
| Group       | Belongs to one Guild; has many Adventurers and many Quests                                                   |
| Adventurer  | Belongs to one Guild and zero or one Group (Unassigned if none); has many QuestResults                       |
| Quest       | Belongs to one Guild and is assigned to one Group; epic quests have many QuestStages; has many QuestResults once results are recorded |
| QuestStage  | Belongs to one epic Quest                                                                                    |
| QuestResult | Connects one Quest to one Adventurer and stores that adventurer's rating                                     |

**QuestResult ties the app's numbers together.** An adventurer's score comes from their
QuestResults (epic counts double). Their score-over-time chart comes from the same results
ordered by each quest's `completedAt`. Group averages come from active members' scores.

**Ownership:** every record carries a `guildId` (directly or through its quest), which lets
the backend make sure a guild master only ever sees their own data.

## Saved permanently

Guild master accounts (hashed passwords), guilds and their thresholds, groups, adventurers
and notes, quests, epic stages and completion state, and every quest result rating.
Scores, averages, percentages, and at-risk flags are **not** saved.

## Database schema decisions

The SQL lives in `server/src/db/schema.sql` (snake_case columns; `QuestStage.order` is
`position` because `order` is a SQL keyword).

- **Default thresholds:** score 60, completion 50%. The proposal only says "sensible defaults".
- **Disbanding a group** sets `adventurers.group_id` to NULL (Unassigned), as the proposal specifies.
- **Quests of a disbanded group** also get `group_id` set to NULL, keeping quest history and
  ratings. The proposal doesn't cover this, so revisit if needed. `Quest.groupId` is therefore
  `string | null` in the database.
- **Dismissing an adventurer** cascades to delete their `quest_results`, as the proposal specifies.

## Open questions

The proposal doesn't say how a quest's **participating adventurers** are chosen for
`RecordResultsForm`. The default assumption is the assigned group's current members, but
confirm it before building the results form.
