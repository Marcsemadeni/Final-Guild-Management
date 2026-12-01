# Feature: Guild-Master Login and Protected Dashboard

## Behavior

- Visitors land on a login page styled like a guild hall entrance.
- **Register:** new users click "Register Your Guild" and enter guild name, display name,
  email, and password. Successful registration logs them in and takes them to their
  new, empty Dashboard.
- **Login:** returning users log in with email and password. Success goes to the Dashboard.
  A logged-in user who visits `/login` is sent straight to the Dashboard.
- The backend hashes passwords (bcrypt) and returns a signed token (JWT) in an
  **HTTP-only cookie**, which keeps the user signed in between visits and can't be read by JavaScript.
- All other pages (Dashboard, Groups, Adventurers, Quest Board, Settings) are protected
  routes. Visiting one while logged out redirects to the login page.
- Each guild master only sees their own guild's data.
- A **"Leave the Guild Hall"** logout button in the navigation bar ends the session.

## Auth flow details

- On app load, the frontend calls `GET /api/auth/me` and stores the result in `AuthContext`.
- `AuthContext` has a **loading state** while that check runs. `ProtectedRoute` waits
  for it before deciding whether to redirect, so Login never flashes on refresh.
- Logout: tell the backend to clear the cookie, empty `AuthContext`, and **clear the
  TanStack Query cache** so no guild data stays on screen.
- Any request returning 401 (e.g. expired session) logs the user out and redirects to Login.
- Backend ownership check: requesting another guild's group/adventurer/quest returns
  404, shown as the Not Found page.
- Backend errors (e.g. email already registered) show in the form, and entered values remain.

## Touches

- Routes: `/login`, `/register`, all protected routes ([routes.md](../routes.md))
- Components: `ProtectedRoute`, `AppLayout` ([components.md](../components.md))
- Endpoints: `/api/auth/register`, `/login`, `/logout`, `/me` ([api.md](../api.md))
- Data: `GuildMaster`, `Guild` ([data-model.md](../data-model.md))
- Known risk: CORS + cookies across dev ports ([risks.md](../risks.md#1-cookie-based-authentication))

## Done when

Acceptance tests **AT-1, AT-2, AT-10** pass ([acceptance-tests.md](../acceptance-tests.md)).
Also check: refresh stays logged in, logout returns to Login, and typing another guild's
group ID into the URL shows Not Found.
