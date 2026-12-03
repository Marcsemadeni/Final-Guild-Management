// Score and completion rules from docs/features/scoring.md.
// Pure functions: no database access, so they can be checked against hand-worked
// examples (scoring.test.ts). The routes load the data and call these.

export type QuestType = 'Ordinary' | 'Epic'
export type QuestStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Failed'

export interface RatingInput {
  rating: number
  questType: QuestType
}

/**
 * An adventurer's performance score: the weighted average of their ratings, with epic
 * ratings counting double. Rounded to a whole number. No ratings → null ("No quests yet").
 *
 * Example: ordinary 60 + epic 90 → (60 + 90×2) / 3 = 80.
 */
export function adventurerScore(ratings: RatingInput[]): number | null {
  if (ratings.length === 0) return null
  let total = 0
  let weight = 0
  for (const { rating, questType } of ratings) {
    const w = questType === 'Epic' ? 2 : 1
    total += rating * w
    weight += w
  }
  return Math.round(total / weight)
}

export interface MemberScoreInput {
  status: string
  score: number | null
}

/**
 * A group's average performance score: the average of its members' scores, leaving out
 * Retired members and members with no score yet. Uses the same whole-number scores shown
 * on the roster, so the average always matches what the guild master sees (AT-5).
 * No scored members → null.
 */
export function groupAverageScore(members: MemberScoreInput[]): number | null {
  const scores = members
    .filter((m) => m.status !== 'Retired' && m.score !== null)
    .map((m) => m.score as number)
  if (scores.length === 0) return null
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
}

export interface QuestCompletionInput {
  type: QuestType
  status: QuestStatus
  /** YYYY-MM-DD */
  dueDate: string
}

/**
 * A quest counts toward completion once it has ended (Completed or Failed) or is past
 * due without ending (overdue). Quests still underway and not yet due are left out.
 */
export function hasEnded(quest: QuestCompletionInput, today: string): boolean {
  return quest.status === 'Completed' || quest.status === 'Failed' || quest.dueDate < today
}

/** completed ÷ ended, as a whole-number %. No ended quests → null (shown as "—", not 0%). */
export function completionPercent(quests: QuestCompletionInput[], today: string): number | null {
  const ended = quests.filter((q) => hasEnded(q, today))
  if (ended.length === 0) return null
  const completed = ended.filter((q) => q.status === 'Completed').length
  return Math.round((completed / ended.length) * 100)
}

export interface CompletionStats {
  ordinaryCompletion: number | null
  epicCompletion: number | null
  overallCompletion: number | null
}

/** Completion shown separately for ordinary and epic quests, plus combined. */
export function completionStats(quests: QuestCompletionInput[], today: string): CompletionStats {
  return {
    ordinaryCompletion: completionPercent(
      quests.filter((q) => q.type === 'Ordinary'),
      today,
    ),
    epicCompletion: completionPercent(
      quests.filter((q) => q.type === 'Epic'),
      today,
    ),
    overallCompletion: completionPercent(quests, today),
  }
}
