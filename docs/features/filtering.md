# Feature: Filtering by Group, Status, and Performance

## All Adventurers page

`FilterBar` with three dropdowns:

| Filter      | Options                                                          |
| ----------- | ---------------------------------------------------------------- |
| Group       | Any group, or Unassigned                                         |
| Status      | Active, Resting, Injured, Retired                                |
| Performance | At Risk, Average, High (based on the configured threshold)       |

- Filters can be combined, e.g. only injured, at-risk members of one group.
- The page shows **how many adventurers match**.
- **"Clear Filters"** resets everything.
- No matches shows the message "No adventurers match these filters" with a Clear Filters
  button (`EmptyState`), not a blank table.
- Filters are stored **in the URL** (`useSearchParams`), so a filtered view survives a refresh
  and the dashboard's At Risk panel can link directly to a pre-filtered list.

**Status:** Group and Status filters are built. URL params are `?group=<id|unassigned>&status=<status>`,
and unrecognized values are ignored. The Performance filter waits on scoring.

> The proposal doesn't define the boundary between "Average" and "High". Decide on it
> when implementing and record the rule here.

## Quest Board

A similar `FilterBar` for **group** and **quest status**.

## Touches

- Components: `FilterBar` (reused with different options), `EmptyState`, `AdventurerTable`
- Endpoints: `GET /api/adventurers` and `GET /api/quests` accept filter parameters ([api.md](../api.md))
- Use `useMemo` for derived filtered lists ([architecture.md](../architecture.md))

## Done when

**AT-9** passes ([acceptance-tests.md](../acceptance-tests.md)).
