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

/** Plain-language reason a group is at risk, for the badge tooltip and the At Risk panel. */
export function groupRiskText(reasons: readonly ('score' | 'completion')[]): string {
  const parts = reasons.map((r) => (r === 'score' ? 'average score below the minimum' : 'quest completion below the minimum'))
  const text = parts.join(' and ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const ADVENTURER_RISK_TEXT = 'Performance score below the minimum'
