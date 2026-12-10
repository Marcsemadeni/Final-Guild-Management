import { Link } from 'react-router'
import StatCard from '../components/StatCard'
import GroupCompletionChart from '../components/charts/GroupCompletionChart'
import GroupScoreChart from '../components/charts/GroupScoreChart'
import GroupTrendPanel from '../components/charts/GroupTrendPanel'
import AtRiskBadge from '../components/ui/AtRiskBadge'
import { ErrorState, LoadingState } from '../components/ui/States'
import { useDashboard } from '../hooks/useDashboard'
import { formatPercent, groupRiskText } from '../lib/format'
import type { DashboardResponse } from '../types'
import PageTitle from '../components/PageTitle'
import PageHeading from '../components/PageHeading'

// docs/features/dashboard.md: the most urgent information goes at the top.
// Then the three charts (Recharts, in src/components/charts/).
export default function DashboardPage() {
  const dashboard = useDashboard()

  return (
    <section>
      <PageTitle title="Dashboard" />
      <PageHeading>Dashboard</PageHeading>
      <p className="mt-1 text-ink-muted">Guild-wide overview.</p>

      {dashboard.isPending ? (
        <LoadingState label="Loading the guild's ledger…" />
      ) : dashboard.isError ? (
        <div className="mt-6">
          <ErrorState message={dashboard.error.message} onRetry={() => dashboard.refetch()} />
        </div>
      ) : (
        <DashboardContent data={dashboard.data} />
      )}
    </section>
  )
}

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

function DashboardContent({ data }: { data: DashboardResponse }) {
  const { summary, atRisk, thresholds, charts } = data
  const atRiskTotal = summary.atRiskAdventurerCount + summary.atRiskGroupCount

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Adventurers" value={String(summary.adventurerCount)} to="/adventurers" />
        <StatCard label="Groups" value={String(summary.groupCount)} to="/groups" />
        <StatCard
          label="Guild Completion"
          value={formatPercent(summary.guildCompletion)}
          hint={summary.guildCompletion === null ? 'No quests have ended yet' : 'Completed ÷ ended quests'}
          to="/quests"
        />
        <StatCard
          label="At Risk"
          value={String(atRiskTotal)}
          hint={`${plural(summary.atRiskAdventurerCount, 'adventurer')} · ${plural(summary.atRiskGroupCount, 'group')}`}
          tone={atRiskTotal > 0 ? 'danger' : 'default'}
          to="#at-risk"
        />
      </div>

      <AtRiskPanel atRisk={atRisk} thresholds={thresholds} />

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <GroupScoreChart groups={charts.groupScores} scoreThreshold={thresholds.scoreThreshold} />
        <GroupCompletionChart groups={charts.groupCompletion} />
      </div>

      <div className="mt-6">
        <GroupTrendPanel charts={charts} scoreThreshold={thresholds.scoreThreshold} />
      </div>
    </>
  )
}

function AtRiskPanel({
  atRisk,
  thresholds,
}: {
  atRisk: DashboardResponse['atRisk']
  thresholds: DashboardResponse['thresholds']
}) {
  const empty = atRisk.adventurers.length === 0 && atRisk.groups.length === 0

  return (
    <div
      id="at-risk"
      className={`mt-6 scroll-mt-4 rounded-lg border bg-white/60 p-5 shadow-sm ${empty ? 'border-parchment-dark' : 'border-at-risk/50'}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-bold text-leather">At Risk</h2>
        <p className="text-sm text-ink-muted">
          Minimum score {thresholds.scoreThreshold} · minimum completion {thresholds.completionThreshold}% ·{' '}
          <Link to="/settings" className="text-leather underline">
            Change
          </Link>
        </p>
      </div>

      {empty ? (
        <p className="mt-4 rounded bg-success/10 px-4 py-3 text-success">
          ✓ Nobody is below the warning signs. The guild is in good shape.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="text-lg font-bold text-ink">Adventurers ({atRisk.adventurers.length})</h3>
              {atRisk.adventurers.length > 0 && (
                <Link to="/adventurers?performance=atRisk" className="text-sm text-leather underline">
                  Open in All Adventurers
                </Link>
              )}
            </div>
            {atRisk.adventurers.length === 0 ? (
              <p className="text-sm text-ink-muted">No adventurers are at risk.</p>
            ) : (
              <ul className="divide-y divide-parchment-dark rounded border border-parchment-dark">
                {atRisk.adventurers.map((a) => (
                  <li key={a.id}>
                    <Link
                      to={`/adventurers/${a.id}`}
                      state={{ from: '/dashboard' }}
                      className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-parchment/60"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-leather">{a.name}</span>
                        <span className="block truncate text-xs text-ink-muted">
                          {a.adventurerClass} · {a.group?.name ?? 'Unassigned'} · {a.status}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <AtRiskBadge reason={`Score ${a.performanceScore}, below the minimum of ${thresholds.scoreThreshold}`} />
                        <span className="text-lg font-bold text-at-risk tabular-nums">{a.performanceScore}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-lg font-bold text-ink">Groups ({atRisk.groups.length})</h3>
            {atRisk.groups.length === 0 ? (
              <p className="text-sm text-ink-muted">No groups are at risk.</p>
            ) : (
              <ul className="divide-y divide-parchment-dark rounded border border-parchment-dark">
                {atRisk.groups.map((g) => (
                  <li key={g.id}>
                    <Link
                      to={`/groups/${g.id}`}
                      className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-parchment/60"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: g.bannerColor }} aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-leather">{g.name}</span>
                          <span className="block text-xs text-ink-muted">
                            {groupRiskText(g.atRiskReasons)}: avg {g.averageScore ?? '—'}, completion{' '}
                            {formatPercent(g.overallCompletion)}
                          </span>
                        </span>
                      </span>
                      <AtRiskBadge reason={groupRiskText(g.atRiskReasons)} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
