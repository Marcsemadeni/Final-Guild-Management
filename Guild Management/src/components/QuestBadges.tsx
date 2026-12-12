import type { QuestDifficulty, QuestResponse, QuestStatus } from '../types'

// Every badge includes text, so meaning never relies on color alone.
const badge = 'inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold'

const statusStyles: Record<QuestStatus, string> = {
  'Not Started': 'bg-ink-muted/15 text-ink-muted',
  'In Progress': 'bg-leather/15 text-leather',
  Completed: 'bg-success/15 text-success',
  Failed: 'bg-at-risk/15 text-at-risk',
}

const difficultyStyles: Record<QuestDifficulty, string> = {
  Easy: 'border-success/40 text-success',
  Medium: 'border-leather/40 text-leather',
  Hard: 'border-at-risk/40 text-at-risk',
  Legendary: 'border-epic-gold text-ink',
}

export function QuestStatusBadge({ status }: { status: QuestStatus }) {
  return <span className={`${badge} ${statusStyles[status]}`}>{status}</span>
}

export function DifficultyBadge({ difficulty }: { difficulty: QuestDifficulty }) {
  return <span className={`${badge} border bg-parchment-light ${difficultyStyles[difficulty]}`}>{difficulty}</span>
}

export function EpicBadge() {
  return <span className={`${badge} bg-linear-to-b from-gilt-light to-gilt text-ink`}>★ Epic</span>
}

export function OverdueBadge() {
  return <span className={`${badge} bg-at-risk text-white`}>Overdue</span>
}

/** Status, plus Epic and Overdue when they apply. */
export function QuestBadges({ quest, showEpic = true }: { quest: QuestResponse; showEpic?: boolean }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {showEpic && quest.type === 'Epic' && <EpicBadge />}
      <QuestStatusBadge status={quest.status} />
      {quest.isOverdue && <OverdueBadge />}
    </span>
  )
}
