# Feature: Adventurer Rosters, Details, and Create/Edit/Delete

## Roster

- Each Group Detail page shows a roster table: name, class (e.g. Warrior, Mage, Rogue),
  level, status (Active, Resting, Injured, Retired), and performance score.
- The **All Adventurers** page (`/adventurers`) lists everyone in the guild across all
  groups, with their group, class, level, status, and score, plus the filter bar and a match count
  ([filtering.md](filtering.md)). Clicking a row opens the profile.

## Profile (`/adventurers/:adventurerId`)

- Full details, the group they belong to, performance score, score-over-time chart
  (reuses the dashboard line chart), quest history with ratings, and a **notes** field.
- Actions: Edit, Dismiss (with confirmation), save notes.
- Clicking their group or a quest in their history opens those pages.
- Reached from any roster, the All Adventurers table, or the At Risk panel.
- After dismissing, the user returns to the page they came from.

## Create / Edit / Delete

- **"Recruit Adventurer"** button on the All Adventurers page and on each group page
  opens `AdventurerForm` (dialog): name, class, level, group, status.
  Recruiting from a group page **pre-selects that group**.
- **Edit** on the profile opens the same form pre-filled.
- **"Dismiss Adventurer"** opens a `ConfirmDialog` that **names the adventurer** and warns
  that **their quest results will also be removed**.
- A newly recruited adventurer has no score and shows **"No quests yet"** instead of a
  number, so they aren't flagged at risk before being rated.
- Closing the form with unsaved info asks the user to confirm discarding it.
- On save failure: error Toast, form stays open with entered information.

## Validation

- Name is required.
- Level must be a positive whole number.

## Touches

- Routes: `/adventurers`, `/adventurers/:adventurerId`, `/groups/:groupId`
- Components: `AdventurerTable`, `AdventurerForm`, `ConfirmDialog`, `FilterBar`, `StatusBadge`, `ChartPanel`, `Toast`
- Endpoints: `GET/POST /api/adventurers`, `GET/PUT/DELETE /api/adventurers/:id` ([api.md](../api.md))
- Data: `Adventurer`, `AdventurerStats`, `QuestResult` ([data-model.md](../data-model.md))
- User flow: [workflows.md → Workflow 2](../workflows.md#workflow-2-recruiting-a-new-adventurer-into-a-group)

## Done when

**AT-3, AT-4, AT-10** pass ([acceptance-tests.md](../acceptance-tests.md)).
