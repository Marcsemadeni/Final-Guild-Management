# Feature: Multiple Adventuring Groups

## Behavior

- The **Groups** page (`/groups`) shows each group as a card: name, banner color,
  member count, average performance score, quest completion percentage, and an
  at-risk badge if needed. The cards are laid out in a grid.
- **"Form New Group"** opens a dialog form: name, short description, banner color.
- Clicking a card opens **Group Detail** (`/groups/:groupId`), which shows the group's
  name, description, statistics, roster table, and its active and past quests.
- Group Detail actions:
  - Recruit an adventurer (group pre-selected), see [adventurers.md](adventurers.md)
  - Edit (rename) the group
  - **Disband** the group. Its members move to an **"Unassigned"** list (`groupId = null`)
    and are **not deleted**. Requires `ConfirmDialog`.
- Clicking an adventurer opens their profile; clicking a quest opens Quest Detail.
- Group Detail is reached from the Groups page, the dashboard chart, or the At Risk
  panel. A "Back to Groups" link returns to the grid.
- A group's banner color also appears in charts so groups are recognizable across the app.

## Validation

- Name is required.

## Touches

- Routes: `/groups`, `/groups/:groupId` ([routes.md](../routes.md))
- Components: `GroupCard`, `AdventurerTable`, `ConfirmDialog`, `StatusBadge`, `ProgressBar`, `EmptyState`
- Endpoints: `GET/POST /api/groups`, `GET/PUT/DELETE /api/groups/:id` ([api.md](../api.md))
- Data: `Group`, `GroupStats` ([data-model.md](../data-model.md))
- Stats come from [scoring.md](scoring.md); badges from [at-risk.md](at-risk.md)

## Done when

**AT-3** passes, and **AT-5** once scoring exists ([acceptance-tests.md](../acceptance-tests.md)).
