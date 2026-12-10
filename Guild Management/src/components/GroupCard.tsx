import { Link } from 'react-router'
import { formatPercent, groupRiskText } from '../lib/format'
import type { GroupResponse } from '../types'
import AtRiskBadge from './ui/AtRiskBadge'
import Pennant from './ui/Pennant'

/** One group on the Groups grid. All numbers are calculated by the backend. */
export default function GroupCard({ group }: { group: GroupResponse }) {
  return (
    <Link
      to={`/groups/${group.id}`}
      className="card group relative block transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-leather motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <Pennant color={group.bannerColor} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 pr-8">
          <h2 className="min-w-0 text-xl font-bold wrap-anywhere text-leather group-hover:underline">{group.name}</h2>
          {group.isAtRisk && <AtRiskBadge reason={groupRiskText(group.atRiskReasons)} />}
        </div>
        {group.description && <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{group.description}</p>}

        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Stat label="Members" value={String(group.memberCount)} />
          <Stat
            label="Avg Score"
            value={group.averageScore === null ? '—' : String(group.averageScore)}
            title={group.averageScore === null ? 'No member has been rated yet' : 'Average of non-retired members\' scores'}
          />
          <Stat
            label="Completion"
            value={formatPercent(group.overallCompletion)}
            title={group.overallCompletion === null ? 'No quests have ended yet' : 'Completed ÷ ended quests'}
          />
        </dl>
        <p className="mt-2 flex justify-center gap-3 text-xs text-ink-muted">
          <span>Ordinary {formatPercent(group.ordinaryCompletion)}</span>
          <span aria-hidden="true">·</span>
          <span>★ Epic {formatPercent(group.epicCompletion)}</span>
        </p>
      </div>
    </Link>
  )
}

function Stat({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="rounded-[3px] bg-parchment-dark/40 px-2 py-2" title={title}>
      <dt className="text-[0.6875rem] tracking-normal text-ink-muted uppercase">{label}</dt>
      <dd className="text-xl font-bold text-ink">{value}</dd>
    </div>
  )
}
