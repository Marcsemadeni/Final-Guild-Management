# Acceptance Tests

The definition of done. Test each one as its feature is finished, not only at the end.
Numbers match the original proposal (Part 2).

| ID    | Test                                                                                                                                                                                         | Feature                                         |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| AT-1  | When a user who is not logged in tries to open the dashboard URL directly, they are redirected to the login page.                                                                          | [auth](features/auth.md)                        |
| AT-2  | When a guild master logs in, they see only their own guild's groups, adventurers, and quests, and none belonging to another guild master.                                                  | [auth](features/auth.md)                        |
| AT-3  | When a guild master recruits an adventurer into a group, the adventurer appears in that group's roster and the group card's member count increases by one.                                 | [adventurers](features/adventurers.md)          |
| AT-4  | When a guild master dismisses an adventurer and confirms, the adventurer no longer appears on the roster or the All Adventurers page, even after refreshing the page.                     | [adventurers](features/adventurers.md)          |
| AT-5  | When quest results are recorded for a group, the group's average performance score on its card matches the average of its active members' scores.                                         | [scoring](features/scoring.md)                  |
| AT-6  | When an epic quest rating is recorded, it counts twice as much as an ordinary quest rating. E.g. an ordinary rating of 60 and an epic rating of 90 produce a score of 80.                  | [scoring](features/scoring.md)                  |
| AT-7  | When a group has completed 3 of its 4 ended quests, its completion percentage displays as 75%.                                                                                              | [scoring](features/scoring.md)                  |
| AT-8  | When the minimum performance threshold is 70 and an adventurer's score is 65, the adventurer shows an "At Risk" badge and appears in the At Risk panel. When lowered to 60, the badge disappears. | [at-risk](features/at-risk.md)              |
| AT-9  | When the Group filter is set to one group and the Status filter to Injured, the All Adventurers list shows only injured members of that group, and the count matches the number of rows.   | [filtering](features/filtering.md)              |
| AT-10 | When a guild master edits an adventurer's level, logs out, and logs back in, the updated level is still shown.                                                                             | [adventurers](features/adventurers.md)          |

## Checklist

- [x] AT-1 (verified in the UI)
- [x] AT-2 (verified in the UI)
- [x] AT-3 (verified in the UI)
- [x] AT-4 (verified in the UI)
- [x] AT-5 (verified in the UI: group card average updated after recording results; also an API check)
- [x] AT-6 (unit test + API check: ordinary 60 + epic 90 = 80)
- [x] AT-7 (unit test + API check: 3 of 4 ended quests = 75%)
- [x] AT-8 (verified in the UI: at 70, Dorran 57, Gorrim 61, Kestrel 67 and Oswin 68 are flagged; at 60, only Dorran)
- [x] AT-9 (verified in the UI)
- [x] AT-10 (verified in the UI)

Also run through all four flows in [workflows.md](workflows.md).

- [x] Workflows 1–4 (verified in the UI on a new guild, including each listed problem case:
      rating validation, edit results, recruit validation and discard prompt, epic needs a stage,
      unchecking a stage, threshold validation, no-match filter with Clear Filters)
