import { Link, useNavigate } from 'react-router'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts'
import { formatPercent } from '../../lib/format'
import { themeColor } from '../../lib/themeColors'
import { useReducedMotion } from '../../lib/useReducedMotion'
import type { GroupCompletionPoint } from '../../types'
import ChartPanel from '../ChartPanel'

const ROW_HEIGHT = 64

/** Completion as a screen reader should hear it ("—" would be read as "dash"). */
const spoken = (percent: number | null) => (percent === null ? 'none ended' : `${percent}%`)

const SERIES = [
  { key: 'ordinaryCompletion', label: 'Ordinary', token: 'chart-ordinary' },
  { key: 'epicCompletion', label: 'Epic', token: 'chart-epic' },
] as const

/**
 * Chart 2 (docs/features/dashboard.md): ordinary vs. epic completion % per group as
 * paired horizontal bars, so it's clear which groups handle big quests well and which
 * only succeed at routine work. Clicking a bar opens that group.
 */
export default function GroupCompletionChart({ groups }: { groups: GroupCompletionPoint[] }) {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const hasData = groups.some((g) => g.ordinaryCompletion !== null || g.epicCompletion !== null)

  const emptyMessage =
    groups.length === 0
      ? 'No groups yet. Create a group and post quests to compare completion.'
      : !hasData
        ? 'No quests have ended yet. Completion shows once a quest is completed, failed, or past due.'
        : null

  const ink = themeColor('ink')
  const muted = themeColor('ink-muted')
  const grid = themeColor('parchment-dark')
  const colors = { ordinaryCompletion: themeColor('chart-ordinary'), epicCompletion: themeColor('chart-epic') }

  return (
    <ChartPanel
      title="Completion by Quest Type"
      description="Completed ÷ ended quests for each group, ordinary vs. epic. Click a bar to open the group."
      emptyMessage={emptyMessage}
    >
      <ul className="mb-2 flex flex-wrap gap-4 text-sm text-ink" aria-label="Legend">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="size-3 rounded-sm" style={{ backgroundColor: colors[s.key] }} aria-hidden="true" />
            {s.label}
          </li>
        ))}
      </ul>

      <div style={{ height: groups.length * ROW_HEIGHT + 40 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={groups}
            layout="vertical"
            margin={{ top: 4, right: 44, bottom: 4, left: 4 }}
            barCategoryGap={12}
            barGap={2}
            accessibilityLayer
            role="img"
            title="Bar chart: ordinary vs. epic quest completion by group"
            desc={`${groups
              .map((g) => `${g.name}: ordinary ${spoken(g.ordinaryCompletion)}, epic ${spoken(g.epicCompletion)}`)
              .join('; ')}.`}
          >
            <CartesianGrid horizontal={false} stroke={grid} />
            <XAxis
              type="number"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fill: muted, fontSize: 12 }}
              stroke={grid}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fill: ink, fontSize: 13 }}
              tickFormatter={(name: string) => (name.length > 16 ? `${name.slice(0, 15)}…` : name)}
              stroke={grid}
              tickLine={false}
            />
            <Tooltip cursor={{ fill: grid, fillOpacity: 0.4 }} content={(props) => <CompletionTooltip {...props} />} />
            {SERIES.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                fill={colors[s.key]}
                radius={[0, 4, 4, 0]}
                maxBarSize={20}
                isAnimationActive={!reduceMotion}
                cursor="pointer"
                onClick={(_, index) => navigate(`/groups/${groups[index].id}`)}
              >
                <LabelList
                  dataKey={s.key}
                  formatter={(v) => (typeof v === 'number' ? `${v}%` : '')}
                  position="right"
                  fill={ink}
                  fontSize={12}
                />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recharts draws nothing for a missing value, so say which bars are absent and why. */}
      {SERIES.map((s) => {
        const missing = groups.filter((g) => g[s.key] === null).map((g) => g.name)
        return (
          missing.length > 0 && (
            <p key={s.key} className="mt-1 text-sm text-ink-muted">
              No {s.label.toLowerCase()} quests ended yet: {missing.join(', ')}
            </p>
          )
        )
      })}

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-leather underline">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-xs tracking-wider text-ink-muted uppercase">
            <tr>
              <th className="py-1 font-medium">Group</th>
              <th className="py-1 text-right font-medium">Ordinary</th>
              <th className="py-1 text-right font-medium">Epic</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-frame-inner">
            {groups.map((g) => (
              <tr key={g.id}>
                <td className="py-1">
                  <Link to={`/groups/${g.id}`} className="text-leather underline">
                    {g.name}
                  </Link>
                </td>
                <td className="py-1 text-right tabular-nums">{formatPercent(g.ordinaryCompletion)}</td>
                <td className="py-1 text-right tabular-nums">{formatPercent(g.epicCompletion)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-1 text-xs text-ink-muted">— means no quest of that type has ended yet.</p>
      </details>
    </ChartPanel>
  )
}

function CompletionTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null
  const group = payload[0].payload as GroupCompletionPoint

  return (
    <div className="rounded-[3px] border border-frame bg-parchment-light px-3 py-2 text-sm shadow-md">
      <p className="flex items-center gap-2 font-bold text-ink">
        <span className="size-3 rounded-full" style={{ backgroundColor: group.bannerColor }} aria-hidden="true" />
        {group.name}
      </p>
      {SERIES.map((s) => (
        <p key={s.key} className="mt-1 flex items-center gap-2 text-ink">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: themeColor(s.token) }} aria-hidden="true" />
          {s.label}{' '}
          <span className="font-bold tabular-nums">
            {group[s.key] === null ? 'none ended' : `${group[s.key]}%`}
          </span>
        </p>
      ))}
      <p className="mt-1 text-xs text-ink-muted">Click to open the group</p>
    </div>
  )
}
