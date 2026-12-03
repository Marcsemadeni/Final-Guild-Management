import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useSearchParams } from 'react-router'
import QuestCard from '../components/QuestCard'
import QuestFormDialog from '../components/QuestForm'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useQuests } from '../hooks/useQuests'
import { QUEST_TYPES, type QuestType } from '../types'

const tabLabels: Record<QuestType, string> = { Ordinary: 'Ordinary Quests', Epic: 'Epic Quests' }

/**
 * The active tab lives in the URL (?type=Epic), so Back from a quest's page returns to
 * the same tab. Group and status filters come with roadmap step 10.
 */
export default function QuestBoardPage() {
  const [params, setParams] = useSearchParams()
  const tab: QuestType = params.get('type') === 'Epic' ? 'Epic' : 'Ordinary'
  const setTab = (type: QuestType) => setParams(type === 'Epic' ? { type } : {}, { replace: true })

  const quests = useQuests()
  const [formOpen, setFormOpen] = useState(false)
  const tabRefs = useRef<Record<QuestType, HTMLButtonElement | null>>({ Ordinary: null, Epic: null })

  // One request for the whole board; split by type here so both tab counts are known.
  const byType = useMemo(
    () => ({
      Ordinary: quests.data?.filter((q) => q.type === 'Ordinary') ?? [],
      Epic: quests.data?.filter((q) => q.type === 'Epic') ?? [],
    }),
    [quests.data],
  )
  const shown = byType[tab]

  // Arrow keys move between tabs (WAI-ARIA tabs pattern).
  const onTabKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    const next: QuestType = tab === 'Ordinary' ? 'Epic' : 'Ordinary'
    setTab(next)
    tabRefs.current[next]?.focus()
  }

  const postButton = <Button onClick={() => setFormOpen(true)}>Post New Quest</Button>

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-leather">Quest Board</h1>
          <p className="mt-1 text-ink-muted">Every contract your guild has taken on.</p>
        </div>
        {postButton}
      </div>

      <div role="tablist" aria-label="Quest type" className="mt-6 flex gap-1 border-b border-leather/30">
        {QUEST_TYPES.map((type) => {
          const selected = type === tab
          return (
            <button
              key={type}
              ref={(el) => {
                tabRefs.current[type] = el
              }}
              type="button"
              role="tab"
              id={`tab-${type}`}
              aria-selected={selected}
              aria-controls="quest-tabpanel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(type)}
              onKeyDown={onTabKeyDown}
              className={[
                '-mb-px rounded-t border border-b-0 px-4 py-2 text-sm font-semibold transition-colors',
                selected
                  ? type === 'Epic'
                    ? 'border-epic-gold bg-white/70 text-leather'
                    : 'border-leather/30 bg-white/70 text-leather'
                  : 'border-transparent text-ink-muted hover:text-leather',
              ].join(' ')}
            >
              {type === 'Epic' && <span aria-hidden="true">★ </span>}
              {tabLabels[type]}
              {quests.data && <span className="ml-1.5 text-xs font-normal text-ink-muted">({byType[type].length})</span>}
            </button>
          )
        })}
      </div>

      <div id="quest-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-6">
        {quests.isPending ? (
          <LoadingState label="Loading quests…" />
        ) : quests.isError ? (
          <ErrorState message={quests.error.message} onRetry={() => quests.refetch()} />
        ) : shown.length === 0 ? (
          <EmptyState
            message={
              tab === 'Epic'
                ? 'No epic quests yet. Epic quests are larger, multi-stage undertakings.'
                : 'No ordinary quests yet. Post one to send a group on its way.'
            }
            action={postButton}
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((quest) => (
              <li key={quest.id}>
                <QuestCard quest={quest} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <QuestFormDialog open={formOpen} onClose={() => setFormOpen(false)} defaultType={tab} />
    </section>
  )
}
