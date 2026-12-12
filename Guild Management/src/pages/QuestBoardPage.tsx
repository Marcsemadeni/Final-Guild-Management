import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import FilterBar from '../components/FilterBar'
import QuestCard from '../components/QuestCard'
import QuestFormDialog from '../components/QuestForm'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useGroups } from '../hooks/useGroups'
import { useQuests } from '../hooks/useQuests'
import { useUrlFilters } from '../hooks/useUrlFilters'
import { QUEST_STATUSES, QUEST_TYPES, type QuestFilters, type QuestStatus, type QuestType } from '../types'
import PageTitle from '../components/PageTitle'
import PageHeading from '../components/PageHeading'

const tabLabels: Record<QuestType, string> = { Ordinary: 'Ordinary Quests', Epic: 'Epic Quests' }
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const FILTER_KEYS = ['group', 'status'] as const

/** ?group=<id>&status=<status>; unrecognized values are ignored. */
function readFilters(params: URLSearchParams): Omit<QuestFilters, 'type'> {
  const group = params.get('group') ?? ''
  const status = params.get('status') ?? ''
  return {
    groupId: GUID.test(group) ? group : undefined,
    status: (QUEST_STATUSES as readonly string[]).includes(status) ? (status as QuestStatus) : undefined,
  }
}

/**
 * The active tab (?type=Epic) and the Group/Status filters live in the URL, so Back from a
 * quest's page returns to the same view (docs/features/filtering.md).
 */
export default function QuestBoardPage() {
  const { params, setParam, clearParams } = useUrlFilters()
  const tab: QuestType = params.get('type') === 'Epic' ? 'Epic' : 'Ordinary'
  const setTab = (type: QuestType) => setParam('type', type === 'Epic' ? type : '')
  const filters = readFilters(params)
  const filtering = Boolean(filters.groupId || filters.status)
  const clearFilters = () => clearParams(FILTER_KEYS)

  const quests = useQuests(filters, { keepPreviousWhileLoading: true })
  const groups = useGroups()
  const [formOpen, setFormOpen] = useState(false)
  const tabRefs = useRef<Record<QuestType, HTMLButtonElement | null>>({ Ordinary: null, Epic: null })

  // One request for both tabs; split by type here so both tab counts are known.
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
      <PageTitle title="Quest Board" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <PageHeading>Quest Board</PageHeading>
          <p className="mt-1 text-ink-muted">Every contract your guild has taken on.</p>
        </div>
        {postButton}
      </div>

      <div className="mt-6">
        <FilterBar
          onClear={clearFilters}
          filters={[
            {
              id: 'quest-group',
              label: 'Group',
              anyLabel: 'Any group',
              value: filters.groupId ?? '',
              onChange: (value) => setParam('group', value),
              options: (groups.data ?? []).map((g) => ({ value: g.id, label: g.name })),
            },
            {
              id: 'quest-status',
              label: 'Status',
              anyLabel: 'Any status',
              value: filters.status ?? '',
              onChange: (value) => setParam('status', value),
              options: QUEST_STATUSES.map((s) => ({ value: s, label: s })),
            },
          ]}
        />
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

      <div
        id="quest-tabpanel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className={`pt-6 transition-opacity ${quests.isPlaceholderData ? 'opacity-60' : ''}`}
      >
        {quests.isPending ? (
          <LoadingState label="Loading quests…" />
        ) : quests.isError ? (
          <ErrorState message={quests.error.message} onRetry={() => quests.refetch()} />
        ) : shown.length === 0 && filtering ? (
          <EmptyState
            message={`No ${tab.toLowerCase()} quests match these filters.`}
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            }
          />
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
                <QuestCard quest={quest} headingLevel="h2" />
              </li>
            ))}
          </ul>
        )}
      </div>

      <QuestFormDialog open={formOpen} onClose={() => setFormOpen(false)} defaultType={tab} />
    </section>
  )
}
