import { useId, useState } from 'react'
import type { DashboardResponse } from '../../types'
import ChartPanel from '../ChartPanel'
import PerformanceTrendChart from './PerformanceTrendChart'

interface GroupTrendPanelProps {
  charts: DashboardResponse['charts']
  scoreThreshold: number
}

/** Dashboard chart 3: the guild master picks a group to see if it's improving or declining. */
export default function GroupTrendPanel({ charts, scoreThreshold }: GroupTrendPanelProps) {
  const selectId = useId()
  const groups = charts.groupScores
  const seriesFor = (groupId: string) =>
    charts.performanceOverTime.find((s) => s.groupId === groupId)?.points ?? []

  // Start on the first group that has something to show.
  const [picked, setPicked] = useState<string | null>(null)
  // A picked group that was disbanded since falls back to the default.
  const pickedId = groups.some((g) => g.id === picked) ? picked : null
  const groupId = pickedId ?? groups.find((g) => seriesFor(g.id).length > 0)?.id ?? groups[0]?.id
  const group = groups.find((g) => g.id === groupId)
  const points = group ? seriesFor(group.id) : []

  const emptyMessage = !group
    ? 'No groups yet. Create a group and record quest results to see its trend.'
    : points.length === 0
      ? `${group.name} has no rated quests yet. Record quest results to start its trend.`
      : null

  return (
    <ChartPanel
      title="Performance Over Time"
      description="Average rating on each quest, in the order results were recorded."
      emptyMessage={emptyMessage}
      action={
        groups.length > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <label htmlFor={selectId} className="text-ink-muted">
              Group
            </label>
            <select
              id={selectId}
              value={groupId}
              onChange={(e) => setPicked(e.target.value)}
              className="rounded-[3px] border border-frame bg-parchment-light px-2 py-1 text-ink"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        )
      }
    >
      {group && points.length > 0 && (
        <PerformanceTrendChart
          // Remount per group so the line redraws cleanly when switching.
          key={group.id}
          points={points}
          color={group.bannerColor}
          scoreThreshold={scoreThreshold}
          kind="group"
        />
      )}
    </ChartPanel>
  )
}
