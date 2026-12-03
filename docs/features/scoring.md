# Feature: Performance Scores and Completion Percentages

All calculations live **on the backend** as small separate functions (one for adventurer
scores, one for group averages, one for completion percentages). The backend computes
them from stored ratings and quests whenever they're requested and **never stores them**,
so every page shows the same numbers and they can't fall out of sync.

## Adventurer performance score

- The weighted average of the adventurer's quest ratings. **Epic ratings count double.**
- No ratings yet → `null`, displayed as **"No quests yet"**, never 0 and never at-risk.
- Rounded to a whole number.
- Example: ordinary 60 + epic 90 → (60 + 90×2) / 3 = **80**.

## Group average performance score

- The average of the group's **active members'** scores.
- **Retired members are excluded** so they don't drag down a current group.
- Members with no score (`null`) don't count toward the average.
- **"Active members" means everyone except Retired**: Resting and Injured members still count.
- Uses the same rounded whole-number scores shown on the roster, so the average always
  matches what the guild master can check by hand.
  *(This follows from the rules above. The proposal doesn't state it outright.)*
- Group with no scored active members → `null`.

## Group completion percentage

- `completed quests ÷ quests that have ended or are past due`, for quests assigned to the group.
- Quests still in progress and not yet due **aren't counted as failures** (excluded).
- Overdue, unfinished quests count in the denominator.
- Shown **separately for ordinary and epic**, plus a **combined** figure, on each group card,
  on Group Detail, and as a guild-wide total on the dashboard.
- Example: 3 of 4 ended quests completed → **75%**.
- No ended quests → handle as an edge case (show no percentage instead of 0%).

## Epic stage completion

- Each epic quest shows its own `stages complete ÷ total stages` on its progress bar.

## Where scores appear

Group cards, rosters, profiles, the dashboard, and all visualizations. They update
automatically whenever results are recorded or edited (via query invalidation).

## Implementation

- Pure functions in `server/src/stats/scoring.ts`, tested in `scoring.test.ts` (`npm test` in
  `server/`). `server/src/stats/guildStats.ts` loads the data and applies them.
- A quest has *ended* if it's Completed or Failed, or past its due date (overdue). A quest
  completed early counts even before its due date.

## Testing approach

Work out expected answers by hand for a small sample guild and check the functions
against them before wiring them into the UI. Edge cases: an adventurer with no ratings, a
group with only retired members, a group with no ended quests. See [risks.md](../risks.md#2-calculating-scores-correctly-and-keeping-them-in-sync).

## Touches

- Data: `AdventurerStats`, `GroupStats` ([data-model.md](../data-model.md))

## Done when

**AT-5, AT-6, AT-7** pass, and after recording a result the Quest Detail page, profile,
group card, and dashboard all show the same updated numbers without a browser refresh.
