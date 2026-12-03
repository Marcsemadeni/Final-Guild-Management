// Display rules for calculated values (docs/features/scoring.md): a missing value is
// shown as such, never as 0.

/** A performance score, or "No quests yet" for an adventurer who hasn't been rated. */
export function formatScore(score: number | null): string {
  return score === null ? 'No quests yet' : String(score)
}

/** A completion percentage, or "—" when no quests have ended yet. */
export function formatPercent(percent: number | null): string {
  return percent === null ? '—' : `${percent}%`
}
