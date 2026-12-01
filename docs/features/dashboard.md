# Feature: Dashboard and Data Visualizations

## Dashboard page (`/dashboard`)

The home page after login. Most urgent information goes at the top:

1. **Summary `StatCard`s**: total adventurers, number of groups, guild-wide completion
   percentage, number of at-risk adventurers and groups.
2. **At Risk panel**: every at-risk adventurer and group, each linking to its page
   ([at-risk.md](at-risk.md)).
3. **Three charts**, each wrapped in `ChartPanel` (title, loading state, empty state).

## Charts (Recharts)

| # | Chart                                   | Details                                                                                                                                                    |
| - | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 | **Average performance score by group** (bar) | Horizontal line at the at-risk threshold so struggling groups stand out. **Clicking a bar opens that group's page.** Build this one first; it's the most important. |
| 2 | **Ordinary vs. epic completion % by group** (grouped bar) | Shows which groups handle big quests well and which only succeed at routine work.                                                       |
| 3 | **Performance over time** (line)        | The guild master picks a group to see whether it's improving or declining. **Reused on adventurer profiles** for their own history (ordered by quest `completedAt`). |

- Use group banner colors in charts so groups are recognizable across the app.
- `GET /api/dashboard` returns data **already shaped for each chart**, so components stay simple.
- Handle edge cases: new guild with no data, group with no ratings, a single data point.
- Charts resize to their container and stay readable at phone width.
- A seed script fills the database with sample groups, adventurers, and quest history
  for realistic and edge-case testing.

## Touches

- Components: `StatCard`, `ChartPanel`, `EmptyState`
- Endpoint: `GET /api/dashboard` ([api.md](../api.md))
- Known risk: [risks.md](../risks.md#3-building-meaningful-responsive-data-visualizations)

## Done when

- Chart values match the numbers on group cards and profiles.
- The threshold line moves when the threshold changes in Settings.
- Clicking a bar opens the correct group.
- An empty guild shows empty-state messages instead of breaking.
- Charts stay readable at phone width and on an actual phone.
