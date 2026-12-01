# Overview

## Purpose

A Guild Management Dashboard combines fantasy settings with an interface that
presents a lot of information clearly. A dashboard is a realistic type of application
that many businesses rely on, so it's practice with layout, navigation, and making
data easy to scan. The fantasy theme leaves room for creative choices in how it looks and feels.

## Audience

A friend group will use the app to track their characters, groups, and quests.
That gives the project real users to design for and test with, so decisions should
follow how people will actually use the app, not just the course requirements.
They will likely check it **on their phones**, so mobile layout matters throughout.

## Scope

- React frontend connected to a custom backend and database.
- Guild-master accounts; each guild master sees only their own guild's data.
- All guild and performance data persists between sessions.

### Required features

| Feature                                          | Doc                                                  |
| ------------------------------------------------ | ---------------------------------------------------- |
| Guild-master login and protected dashboard       | [features/auth.md](features/auth.md)                 |
| Multiple adventuring groups                      | [features/groups.md](features/groups.md)             |
| Adventurer rosters, details, create/edit/delete  | [features/adventurers.md](features/adventurers.md)   |
| Ordinary and epic quests, recording results      | [features/quests.md](features/quests.md)             |
| Performance scores and completion percentages    | [features/scoring.md](features/scoring.md)           |
| Configurable at-risk thresholds                  | [features/at-risk.md](features/at-risk.md)           |
| Filtering by group, status, and performance      | [features/filtering.md](features/filtering.md)       |
| At least three meaningful data visualizations    | [features/dashboard.md](features/dashboard.md)       |
| Persistent guild and performance data            | [architecture.md](architecture.md#backend--persistence) |

### Optional

- Custom theming, if time allows: [features/theming.md](features/theming.md)

### Out of scope

- WebSockets and live multi-user updates. Each guild master manages their own guild.
  Shared guilds with co-masters could use them later, but they aren't part of this plan.
