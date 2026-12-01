import { Link } from 'react-router'
import type { GroupResponse } from '../types'

/** One group on the Groups grid. Scores and completion arrive with quests (roadmap step 8). */
export default function GroupCard({ group }: { group: GroupResponse }) {
  return (
    <Link
      to={`/groups/${group.id}`}
      className="group block overflow-hidden rounded-lg border border-parchment-dark bg-white/60 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-leather"
    >
      <div className="h-3" style={{ backgroundColor: group.bannerColor }} aria-hidden="true" />
      <div className="p-4">
        <h2 className="text-xl font-bold text-leather group-hover:underline">{group.name}</h2>
        {group.description && <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{group.description}</p>}

        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Stat label="Members" value={String(group.memberCount)} />
          <Stat label="Avg Score" value="—" title="Available once quest results are recorded" />
          <Stat label="Completion" value="—" title="Available once quests have ended" />
        </dl>
      </div>
    </Link>
  )
}

function Stat({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="rounded bg-parchment/70 px-2 py-2" title={title}>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="text-xl font-bold text-ink">{value}</dd>
    </div>
  )
}
