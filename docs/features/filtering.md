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

**Status:** Built. URL params are `?group=<id|unassigned>&status=<status>&performance=<atRisk|average|high>`,
and unrecognized values are ignored. The dashboard's At Risk panel links to
`/adventurers?performance=atRisk`.

### Performance tiers (decided in step 10)

The proposal didn't define "Average" vs "High", so the rule is:

| Tier    | Rule                                                                  |
| ------- | --------------------------------------------------------------------- |
| At Risk | Flagged At Risk: score below the minimum score, not Retired           |
| High    | Score 80 or above (and not At Risk)                                    |
| Average | Every other adventurer with a score                                    |

- Adventurers with no score yet ("No quests yet") match none of the three.
- Retired adventurers are never At Risk, so a low score puts them in Average.
- If the minimum is set above 80, At Risk wins (someone at 85 with a minimum of 90 is At Risk).
- The backend decides the tier (`performanceTier()` in `server/src/stats/scoring.ts`, unit
  tested, `HIGH_PERFORMANCE_SCORE = 80`) and filters with `GET /api/adventurers?performance=`.
  The dropdown labels show the current ranges, e.g. "At Risk (below 60)", "Average (60–79)", "High (80+)".

## Quest Board

A similar `FilterBar` for **group** and **quest status**, above the Ordinary/Epic tabs.

- URL params: `?type=Epic&group=<id>&status=<status>`. Switching tabs keeps the filters;
  Clear Filters keeps the tab.
- Both tab counts reflect the filters. No matches shows "No ordinary/epic quests match these
  filters" with a Clear Filters button.
- The shared URL logic is `useUrlFilters()` (`src/hooks/useUrlFilters.ts`).

## Touches

- Components: `FilterBar` (reused with different options), `EmptyState`, `AdventurerTable`
- Endpoints: `GET /api/adventurers` and `GET /api/quests` accept filter parameters ([api.md](../api.md))
- Use `useMemo` for derived filtered lists ([architecture.md](../architecture.md))

## Done when

**AT-9** passes ([acceptance-tests.md](../acceptance-tests.md)).
