# Anticipated Challenges

## 1. Cookie-Based Authentication

**Why it's hard:** Frontend and backend run on different ports in development, so the
browser treats them as different sites. HTTP-only cookies won't be sent unless backend CORS
and frontend requests are configured exactly right, and these problems often **fail
quietly**, leaving the user looking logged out with no clear error. A logged-in user must
also be remembered after a refresh without Login flashing first.

**Approach:**
- Get auth working **before any other feature**, so it isn't tangled up with other bugs.
- CORS allows the frontend origin **with credentials**. The fetch helper sends credentials.
- `AuthContext` has a loading state while checking `/api/auth/me`, and `ProtectedRoute` waits for it.
- Test backend endpoints with Postman/Thunder Client first to isolate frontend vs. backend issues.

**Verified when:** login goes to the Dashboard, refresh stays logged in, logout returns to
Login, a protected URL while logged out redirects (AT-1). Two accounts can't see each
other's data, even by typing another guild's group ID into the URL (AT-2).

## 2. Calculating Scores Correctly and Keeping Them in Sync

**Why it's hard:** Several rules interact. Epic ratings count double, retired members are
excluded from group averages, unrated adventurers have no score (not zero), and only
ended/overdue quests count toward completion. A mistake produces **numbers that look
believable but are wrong**. One recorded result also changes numbers on several pages, and
pages show stale scores if the right queries aren't invalidated.

**Approach:**
- All calculation logic in one place on the backend, as small separate functions.
- Hand-calculate expected answers for a small sample guild and check the functions against them first.
- Plan which query keys each mutation invalidates, especially recording results
  (quests, adventurers, groups, dashboard).

**Verified when:** functions match hand-calculated answers, including edge cases (no
ratings, only retired members, no ended quests). AT-5, AT-6, AT-7 pass. After recording a
result, Quest Detail, the profile, the group card, and the dashboard all agree without a refresh.

## 3. Building Meaningful, Responsive Data Visualizations

**Why it's hard:** Charts need data in a different shape than the database stores it.
They must handle awkward cases (a new guild with no data, a group with no ratings, a single
data point), stay readable on phones, and the bar chart needs clickable bars plus a
threshold line.

**Approach:**
- Use Recharts, not hand-drawn charts.
- `/api/dashboard` returns data **already shaped for each chart**.
- Build one chart at a time, starting with performance-by-group. Wrap each in `ChartPanel`.
- Write a **seed script** with sample groups, adventurers, and quest history.

**Verified when:** chart values match cards and profiles; the threshold line moves with
Settings; clicking a bar opens the right group; an empty guild shows empty states; charts
are readable at phone width and on a real phone.
