import { useState } from 'react'
import AdventurerFormDialog from '../components/AdventurerForm'
import AdventurerTable from '../components/AdventurerTable'
import FilterBar from '../components/FilterBar'
import PageTitle from '../components/PageTitle'
import PageHeading from '../components/PageHeading'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useAdventurers } from '../hooks/useAdventurers'
import { useGroups } from '../hooks/useGroups'
import { useSettings } from '../hooks/useSettings'
import { useUrlFilters } from '../hooks/useUrlFilters'
import {
  ADVENTURER_STATUSES,
  HIGH_PERFORMANCE_SCORE,
  PERFORMANCE_TIERS,
  type AdventurerFilters,
  type AdventurerStatus,
  type PerformanceTier,
} from '../types'

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const FILTER_KEYS = ['group', 'status', 'performance'] as const

const isOneOf = <T extends string>(list: readonly T[], value: string): value is T =>
  (list as readonly string[]).includes(value)

/**
 * Filters live in the URL (?group=…&status=…&performance=…) so a filtered view survives a
 * refresh and can be linked to, e.g. from the dashboard's At Risk panel
 * (docs/features/filtering.md). Unrecognized values are ignored.
 */
function readFilters(params: URLSearchParams): AdventurerFilters {
  const group = params.get('group') ?? ''
  const status = params.get('status') ?? ''
  const performance = params.get('performance') ?? ''
  return {
    groupId: group === 'unassigned' || GUID.test(group) ? group : undefined,
    status: isOneOf<AdventurerStatus>(ADVENTURER_STATUSES, status) ? status : undefined,
    performance: isOneOf<PerformanceTier>(PERFORMANCE_TIERS, performance) ? performance : undefined,
  }
}

/** Option labels show the current ranges; the backend decides who is in each. */
function performanceLabels(minimum: number | undefined): Record<PerformanceTier, string> {
  if (minimum === undefined) return { atRisk: 'At Risk', average: 'Average', high: 'High' }
  const high = Math.max(HIGH_PERFORMANCE_SCORE, minimum)
  return {
    atRisk: `At Risk (below ${minimum})`,
    average: minimum < HIGH_PERFORMANCE_SCORE ? `Average (${minimum}–${HIGH_PERFORMANCE_SCORE - 1})` : 'Average',
    high: `High (${high}+)`,
  }
}

const plural = (n: number) => `${n} ${n === 1 ? 'adventurer' : 'adventurers'}`

export default function AdventurersPage() {
  const { params, setParam, clearParams } = useUrlFilters()
  const filters = readFilters(params)
  const filtering = Boolean(filters.groupId || filters.status || filters.performance)

  const adventurers = useAdventurers(filters, { keepPreviousWhileLoading: true })
  const groups = useGroups()
  const settings = useSettings()
  const [formOpen, setFormOpen] = useState(false)

  const clearFilters = () => clearParams(FILTER_KEYS)
  const tierLabels = performanceLabels(settings.data?.scoreThreshold)

  const recruitButton = <Button onClick={() => setFormOpen(true)}>Recruit Adventurer</Button>
  const count = adventurers.data?.length

  return (
    <section>
      <PageTitle title="All Adventurers" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <PageHeading>All Adventurers</PageHeading>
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
              onChange: (value) => setParam('group', value),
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
              onChange: (value) => setParam('status', value),
              options: ADVENTURER_STATUSES.map((s) => ({ value: s, label: s })),
            },
            {
              id: 'performance',
              label: 'Performance',
              anyLabel: 'Any performance',
              value: filters.performance ?? '',
              onChange: (value) => setParam('performance', value),
              options: PERFORMANCE_TIERS.map((tier) => ({ value: tier, label: tierLabels[tier] })),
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
