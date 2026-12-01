# Component Planning

Reusable components, typed with TypeScript prop interfaces (e.g. `GroupCard` receives a
`Group` and its `GroupStats`).

| Component           | Responsibility                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `ProtectedRoute`    | Checks whether the user is logged in and either shows the requested page or redirects to Login. Waits for the auth loading state. |
| `AppLayout`         | Shared top navigation bar with the guild name, page links, and logout button around every protected page            |
| `GroupCard`         | Displays a group's name, banner color, member count, average score, completion percentage, and at-risk badge        |
| `AdventurerTable`   | List of adventurers with sortable columns; used on Group Detail and All Adventurers                                 |
| `AdventurerForm`    | Creates and edits an adventurer, including validation; opens in a dialog                                            |
| `QuestCard`         | Displays a quest's title, group, due date, status, and (for epic quests) a gold border and progress bar             |
| `QuestForm`         | Creates and edits ordinary and epic quests, including adding stages for epic quests                                 |
| `RecordResultsForm` | Lists a quest's participating adventurers with rating inputs and the outcome selector, and validates ratings        |
| `FilterBar`         | Dropdown filters and a Clear Filters button; reused on All Adventurers and the Quest Board with different options   |
| `StatusBadge`       | Colored label with text, such as "At Risk," "Epic," "Injured," or "Overdue"                                         |
| `ProgressBar`       | Displays a percentage visually; used for epic quest stages and completion percentages                               |
| `StatCard`          | One summary number with a label on the dashboard                                                                    |
| `ChartPanel`        | Wraps each chart with a title, a loading state, and an empty-state message when there's no data                     |
| `ConfirmDialog`     | Asks the user to confirm destructive actions such as dismissing an adventurer or disbanding a group                 |
| `Toast`             | Briefly shows success or error messages after an action                                                             |
| `EmptyState`        | Helpful message and action button when a list has no items, e.g. "No groups yet. Form your first group."            |

Not listed in the proposal but implied: a **group form** (dialog for create/edit group)
and a **settings form**. Both use React Hook Form + Zod.
