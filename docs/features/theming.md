# Feature: Custom Theming (Stretch Goal, If Time Allows)

> **Tier 3.** Don't start until every acceptance test passes. This doesn't replace
> any required feature.

## Behavior

- A **"Guild Appearance"** option on the Settings page lets the guild master choose from
  a few preset themes, each with its own colors and fonts.
- The chosen theme is saved to the database (`Guild.theme`) with the other settings and
  loads automatically on login.

## Implementation notes

- The base style already uses CSS variables wired into Tailwind
  ([ui-guidelines.md](../ui-guidelines.md#visual-style)), so each theme only needs a new
  set of variable values. No component restyling is needed.
- Add a `ThemeContext` for the selected theme ([architecture.md](../architecture.md#state-management)).
- Endpoint: `GET/PUT /api/settings` (theme field).
