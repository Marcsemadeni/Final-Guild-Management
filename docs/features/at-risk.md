# Feature: Configurable At-Risk Thresholds

## Behavior

- The **Settings** page (`/settings`) has a **"Warning Signs"** section with two thresholds:
  1. **Minimum performance score**, applied to adventurers and groups
  2. **Minimum quest completion percentage**, applied to groups
- Both start with sensible defaults that the guild master can adjust.
- Saved to the database per guild (`Guild.scoreThreshold`, `Guild.completionThreshold`).
- Anything below a threshold gets a red **"At Risk"** badge wherever it appears. The badge
  has an icon **and** the words "At Risk", so meaning doesn't depend on color alone.
- Adventurers with no score (`null`) are never at risk.
- The dashboard has an **At Risk panel** listing all at-risk adventurers and groups, with
  links to their pages.
- Changing a threshold updates badges **immediately**. Invalidate the affected queries on save.

## Validation

- Thresholds can't be blank, negative, or over 100 (or over 100% for completion).
  The field shows an error and the setting isn't saved.

## Touches

- Route: `/settings`
- Components: `StatusBadge`, dashboard At Risk panel
- Endpoints: `GET/PUT /api/settings` ([api.md](../api.md))
- Data: `Guild` thresholds, `isAtRisk` on `AdventurerStats`/`GroupStats`
- Also used by: Performance filter ([filtering.md](filtering.md)), threshold line on the
  bar chart ([dashboard.md](dashboard.md))
- User flow: [Workflow 4](../workflows.md#workflow-4-finding-and-reviewing-at-risk-adventurers)

## Done when

**AT-8** passes ([acceptance-tests.md](../acceptance-tests.md)).
