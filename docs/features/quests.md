# Feature: Ordinary and Epic Quests, and Recording Results

## Quest Board (`/quests`)

- Lists all quests with tabs for **Ordinary Quests** and **Epic Quests**.
- Quest cards show title, group, due date, status, and progress (epic only).
- Filter bar for group and quest status ([filtering.md](filtering.md)).
- Clicking a card opens Quest Detail.

## Quest fields

Title, description, assigned group, difficulty (Easy, Medium, Hard, Legendary), due date,
status (Not Started, In Progress, Completed, Failed). See `Quest` in [data-model.md](../data-model.md).

- **Ordinary** quests are single tasks.
- **Epic** quests are larger and multi-stage. The guild master defines a list of stages,
  and each is checked off as it's finished. Epic quests are visually distinct, with a
  **gold border**, an **Epic badge**, and a **progress bar** of stages completed (its own
  stage-completion percentage).
- A quest past its due date that hasn't ended shows an **"Overdue"** badge and counts
  toward the group's completion percentage ([scoring.md](scoring.md)).

## Posting and editing

- **"Post New Quest"** opens `QuestForm` (dialog): choose Ordinary or Epic, fill in
  details, assign a group, and add stages one at a time if epic.
- Validation: epic quests need **at least one stage** (the form explains this).

## Quest Detail (`/quests/:questId`)

- Full details, assigned group, stage checklist (epic), recorded results.
- Actions: check/uncheck stages (a mistaken check can be unchecked), edit quest,
  record results, edit existing results.
- Links to the assigned group and each rated adventurer.
- Reached from the Quest Board, a group's quest list, or an adventurer's quest history.

## Recording results

- When a quest ends, the guild master opens it and clicks **"Record Results."**
- `RecordResultsForm` sets the outcome (**Completed** or **Failed**) and lists each
  participating adventurer with a **rating from 0 to 100**.
- Saving sets the quest status and `completedAt`, and updates each adventurer's score
  and the group's statistics.
- Results can be edited later to fix mistakes or adjust a rating.
- Participants: the assigned group's members (Retired excluded) plus anyone already rated on
  the quest. Each has a "took part" checkbox, so members who stayed behind can be left out.
- Validation: blank or out-of-range ratings are highlighted and block saving.
- On save failure: error message, entered ratings stay in the form.
- On success, invalidate quests, affected adventurers, groups, and dashboard queries
  ([architecture.md](../architecture.md#tanstack-query)).

## Touches

- Components: `QuestCard`, `QuestForm`, `RecordResultsForm`, `ProgressBar`, `StatusBadge`, `FilterBar`
- Endpoints: `GET/POST /api/quests`, `GET/PUT/DELETE /api/quests/:id`,
  `PATCH /api/quests/:id/stages/:stageId`, `PUT /api/quests/:id/results` ([api.md](../api.md))
- Data: `Quest`, `QuestStage`, `QuestResult`
- User flows: [Workflow 1](../workflows.md#workflow-1-recording-results-for-a-completed-quest),
  [Workflow 3](../workflows.md#workflow-3-tracking-progress-on-an-epic-quest)

## Done when

Workflows 1 and 3 work end to end, and **AT-5, AT-6, AT-7** pass once scoring exists.
