import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import AdventurerFormDialog from '../components/AdventurerForm'
import AdventurerTable from '../components/AdventurerTable'
import FilterBar from '../components/FilterBar'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useAdventurers } from '../hooks/useAdventurers'
import { useGroups } from '../hooks/useGroups'
import { ADVENTURER_STATUSES, type AdventurerFilters, type AdventurerStatus } from '../types'

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Filters live in the URL (?group=…&status=…) so a filtered view survives a refresh
 * and can be linked to (docs/features/filtering.md). Unrecognized values are ignored.
 * The Performance filter comes with scoring (roadmap step 8).
 */
function readFilters(params: URLSearchParams): AdventurerFilters {
  const group = params.get('group') ?? ''
  const status = params.get('status') ?? ''
  return {
    groupId: group === 'unassigned' || GUID.test(group) ? group : undefined,
    status: (ADVENTURER_STATUSES as readonly string[]).includes(status) ? (status as AdventurerStatus) : undefined,
  }
}

const plural = (n: number) => `${n} ${n === 1 ? 'adventurer' : 'adventurers'}`

export default function AdventurersPage() {
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const filtering = Boolean(filters.groupId || filters.status)

  const adventurers = useAdventurers(filters, { keepPreviousWhileLoading: true })
  const groups = useGroups()
  const [formOpen, setFormOpen] = useState(false)

  // URL updates apply asynchronously. Track the latest one we asked for so two quick
  // changes (Group, then Status) build on each other instead of the second
  // overwriting the first.
  const pendingParams = useRef<URLSearchParams | null>(null)
  useEffect(() => {
    pendingParams.current = null
  }, [params])

  const updateParams = (next: URLSearchParams) => {
    pendingParams.current = next
    setParams(next, { replace: true })
  }
  const setFilter = (key: 'group' | 'status', value: string) => {
    const next = new URLSearchParams(pendingParams.current ?? params)
    if (value) next.set(key, value)
    else next.delete(key)
    updateParams(next)
  }
  const clearFilters = () => updateParams(new URLSearchParams())

  const recruitButton = <Button onClick={() => setFormOpen(true)}>Recruit Adventurer</Button>
  const count = adventurers.data?.length

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-leather">All Adventurers</h1>
          <p className="mt-1 text-ink-muted" aria-live="polite">
            {count === undefined
              ? 'Everyone in the guild, across all groups.'
              : filtering
                ? `${plural(count)} ${count === 1 ? 'matches' : 'match'} these filters`
                : `${plural(count)} in the guild`}
          </p>
        </div>
        {recruitButton}
      </div>

      <div className="mt-6">
        <FilterBar
          onClear={clearFilters}
          filters={[
            {
              id: 'group',
              label: 'Group',
              anyLabel: 'Any group',
              value: filters.groupId ?? '',
              onChange: (value) => setFilter('group', value),
              options: [
                ...(groups.data ?? []).map((g) => ({ value: g.id, label: g.name })),
                { value: 'unassigned', label: 'Unassigned' },
              ],
            },
            {
              id: 'status',
              label: 'Status',
              anyLabel: 'Any status',
              value: filters.status ?? '',
              onChange: (value) => setFilter('status', value),
              options: ADVENTURER_STATUSES.map((s) => ({ value: s, label: s })),
            },
          ]}
        />
      </div>

      <div className={`mt-4 transition-opacity ${adventurers.isPlaceholderData ? 'opacity-60' : ''}`}>
        {adventurers.isPending ? (
          <LoadingState label="Loading adventurers…" />
        ) : adventurers.isError ? (
          <ErrorState message={adventurers.error.message} onRetry={() => adventurers.refetch()} />
        ) : adventurers.data.length === 0 ? (
          filtering ? (
            <EmptyState
              message="No adventurers match these filters."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <EmptyState message="No adventurers yet. Recruit your first adventurer." action={recruitButton} />
          )
        ) : (
          <AdventurerTable adventurers={adventurers.data} />
        )}
      </div>

      <AdventurerFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </section>
  )
}
