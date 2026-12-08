import { Link } from 'react-router'
import { formatDueDate } from '../lib/dates'
import type { QuestResponse } from '../types'
import { DifficultyBadge, QuestBadges } from './QuestBadges'
import ProgressBar from './ui/ProgressBar'

interface QuestCardProps {
  quest: QuestResponse
  /** Keeps the page's heading outline in order: h2 on the Quest Board, h3 under a "Quests" h2. */
  headingLevel?: 'h2' | 'h3'
}

/** A quest on the Quest Board. Epic quests get a gold border, Epic badge, and stage progress bar. */
export default function QuestCard({ quest, headingLevel: Heading = 'h3' }: QuestCardProps) {
  const epic = quest.type === 'Epic'

  return (
    <Link
      to={`/quests/${quest.id}`}
      className={[
        'flex h-full flex-col gap-3 rounded-lg bg-white/60 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-leather motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        epic ? 'border-2 border-epic-gold' : 'border border-parchment-dark',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <Heading className="text-lg leading-snug font-bold text-leather">{quest.title}</Heading>
        <DifficultyBadge difficulty={quest.difficulty} />
      </div>

      <QuestBadges quest={quest} />

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-xs text-ink-muted">Group</dt>
          <dd className="flex items-center gap-1.5 truncate">
            {quest.group ? (
              <>
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: quest.group.bannerColor }}
                  aria-hidden="true"
                />
                {quest.group.name}
              </>
            ) : (
              <span className="text-ink-muted italic">No group</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Due</dt>
          <dd className={quest.isOverdue ? 'font-semibold text-at-risk' : undefined}>{formatDueDate(quest.dueDate)}</dd>
        </div>
      </dl>

      {epic && (
        <div className="mt-auto">
          <ProgressBar
            tone="epic"
            label={`${quest.title} stage progress`}
            value={quest.stageProgress ?? 0}
            caption={`${quest.stagesCompleted} of ${quest.stageCount} stages`}
          />
        </div>
      )}
    </Link>
  )
}
