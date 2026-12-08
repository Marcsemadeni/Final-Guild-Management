# Pages and Navigation

React Router with two kinds of routes:

- **Public:** Login, Register.
- **Protected:** everything else, nested inside `ProtectedRoute` (redirects to `/login` if
  not signed in) and `AppLayout` (top nav bar + `<Outlet />`).

Detail pages use URL parameters (e.g. `/groups/:groupId`), so each group, adventurer, and
quest has its own bookmarkable, refreshable link. **Create/edit forms open in dialogs**,
not separate pages, so the guild master doesn't lose their place.

## Route table

| Page              | Route                        | Purpose                        | Main actions                                             |
| ----------------- | ---------------------------- | ------------------------------ | -------------------------------------------------------- |
| Login             | `/login`                     | Sign in to the guild           | Log in, go to Register                                   |
| Register          | `/register`                  | Create a new guild and account | Register, go to Login                                    |
| Dashboard         | `/dashboard`                 | Guild-wide overview            | View charts, open at-risk items, change chart group      |
| Groups            | `/groups`                    | View all adventuring groups    | Form new group, open group                               |
| Group Detail      | `/groups/:groupId`           | Manage one group               | Recruit, edit, or disband group; open adventurer or quest |
| All Adventurers   | `/adventurers`               | Browse and filter everyone     | Filter, recruit, open profile                            |
| Adventurer Profile| `/adventurers/:adventurerId` | View one adventurer's details  | Edit, dismiss, update notes                              |
| Quest Board       | `/quests`                    | View all quests                | Switch tabs, filter, post new quest                      |
| Quest Detail      | `/quests/:questId`           | Manage one quest               | Check off stages, record or edit results, edit quest     |
| Settings          | `/settings`                  | Configure warning thresholds   | Update and save thresholds                               |
| Not Found         | `*`                          | Handle invalid URLs            | Return to dashboard                                      |

## Page notes

- **Login / Register:** see [features/auth.md](features/auth.md).
- **Dashboard:** see [features/dashboard.md](features/dashboard.md). Reached through the nav bar or by logging in.
- **Groups / Group Detail:** see [features/groups.md](features/groups.md).
- **All Adventurers / Adventurer Profile:** see [features/adventurers.md](features/adventurers.md).
- **Quest Board / Quest Detail:** see [features/quests.md](features/quests.md).
- **Settings:** see [features/at-risk.md](features/at-risk.md).
- **Not Found:** a themed "This path leads nowhere" message with a button back to the
  Dashboard. Shown for any unmatched URL, **and** for a group, adventurer, or quest that
  doesn't exist or belongs to another guild (the API returns 404).

## Router hooks

- `useParams` reads IDs like `groupId`.
- `useNavigate` goes to the Dashboard after login, and back to the previous page after
  dismissing an adventurer.
- `useSearchParams` (via `useUrlFilters`) stores the All Adventurers and Quest Board filters in the URL.
