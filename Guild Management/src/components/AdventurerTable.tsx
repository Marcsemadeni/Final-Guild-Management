import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { ADVENTURER_RISK_TEXT } from '../lib/format'
import type { AdventurerResponse } from '../types'
import AtRiskBadge from './ui/AtRiskBadge'
import StatusBadge from './ui/StatusBadge'

type SortKey = 'name' | 'group' | 'adventurerClass' | 'level' | 'status' | 'score'

const sortValue: Record<SortKey, (a: AdventurerResponse) => string | number> = {
  name: (a) => a.name.toLowerCase(),
  group: (a) => a.group?.name.toLowerCase() ?? '￿', // Unassigned sorts last
  adventurerClass: (a) => a.adventurerClass.toLowerCase(),
  level: (a) => a.level,
  status: (a) => a.status,
  score: (a) => a.performanceScore ?? -1,
}

interface AdventurerTableProps {
  adventurers: AdventurerResponse[]
  /** Hide the Group column on a group's own roster. */
  showGroup?: boolean
}

/** Sortable adventurer list, used on Group Detail and All Adventurers. */
export default function AdventurerTable({ adventurers, showGroup = true }: AdventurerTableProps) {
  const location = useLocation()
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'name', dir: 'asc' })

  const sorted = useMemo(() => {
    const value = sortValue[sort.key]
    const factor = sort.dir === 'asc' ? 1 : -1
    return [...adventurers].sort((a, b) => {
      // Unrated adventurers sort last whichever way scores are sorted.
      if (sort.key === 'score' && (a.performanceScore === null) !== (b.performanceScore === null)) {
        return a.performanceScore === null ? 1 : -1
      }
      return value(a) < value(b) ? -factor : value(a) > value(b) ? factor : 0
    })
  }, [adventurers, sort])

  const toggleSort = (key: SortKey) =>
    setSort((current) => ({ key, dir: current.key === key && current.dir === 'asc' ? 'desc' : 'asc' }))

  const header = (key: SortKey, label: string, className = '') => (
    <th
      scope="col"
      className={`px-3 py-2 ${className}`}
      aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button type="button" onClick={() => toggleSort(key)} className="inline-flex items-center gap-1 hover:underline">
        {label}
        <span aria-hidden="true" className="text-xs">
          {sort.key === key ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
        </span>
      </button>
    </th>
  )

  return (
    <div className="relative overflow-x-auto rounded-lg border border-parchment-dark bg-white/60 shadow-sm">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="border-b border-parchment-dark bg-parchment-dark/50 text-ink">
          <tr>
            {header('name', 'Name')}
            {showGroup && header('group', 'Group')}
            {header('adventurerClass', 'Class')}
            {header('level', 'Level', 'text-right')}
            {header('status', 'Status')}
            {header('score', 'Score', 'text-right')}
          </tr>
        </thead>
        <tbody className="divide-y divide-parchment-dark">
          {sorted.map((a) => (
            <tr key={a.id} className="hover:bg-parchment/60">
              <td className="px-3 py-2 font-medium">
                <Link
                  to={`/adventurers/${a.id}`}
                  state={{ from: location.pathname }}
                  className="text-leather hover:underline"
                >
                  {a.name}
                </Link>
              </td>
              {showGroup && (
                <td className="px-3 py-2">
                  {a.group ? (
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: a.group.bannerColor }}
                        aria-hidden="true"
                      />
                      {a.group.name}
                    </span>
                  ) : (
                    <span className="text-ink-muted italic">Unassigned</span>
                  )}
                </td>
              )}
              <td className="px-3 py-2">{a.adventurerClass}</td>
              <td className="px-3 py-2 text-right tabular-nums">{a.level}</td>
              <td className="px-3 py-2">
                <StatusBadge status={a.status} />
              </td>
              <td className="px-3 py-2 text-right">
                {a.performanceScore === null ? (
                  <span className="text-ink-muted">No quests yet</span>
                ) : (
                  <span className="inline-flex items-center justify-end gap-2">
                    {a.isAtRisk && <AtRiskBadge reason={ADVENTURER_RISK_TEXT} />}
                    <span className={`font-semibold tabular-nums ${a.isAtRisk ? 'text-at-risk' : ''}`}>
                      {a.performanceScore}
                    </span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
