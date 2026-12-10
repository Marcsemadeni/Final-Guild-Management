import { Link, useNavigate } from 'react-router'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Rectangle,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type BarShapeProps,
  type TooltipContentProps,
} from 'recharts'
import { themeColor } from '../../lib/themeColors'
import { useReducedMotion } from '../../lib/useReducedMotion'
import type { GroupScorePoint } from '../../types'
import ChartPanel from '../ChartPanel'

interface GroupScoreChartProps {
  groups: GroupScorePoint[]
  /** Minimum performance score from Settings; drawn as the at-risk line */
  scoreThreshold: number
}

type ScoredGroup = GroupScorePoint & { averageScore: number }

const ROW_HEIGHT = 44

/**
 * Chart 1 (docs/features/dashboard.md): average performance score per group as
 * horizontal bars in each group's banner color, with the at-risk threshold as a
 * dashed line. Clicking a bar opens that group.
 */
export default function GroupScoreChart({ groups, scoreThreshold }: GroupScoreChartProps) {
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const scored = groups.filter((g): g is ScoredGroup => g.averageScore !== null)
  const unscored = groups.filter((g) => g.averageScore === null)

  const emptyMessage =
    groups.length === 0
      ? 'No groups yet. Create a group to see how it performs.'
      : scored.length === 0
        ? 'No group has rated quests yet. Record quest results to see average scores.'
        : null

  const ink = themeColor('ink')
  const muted = themeColor('ink-muted')
  const grid = themeColor('parchment-dark')
  const atRisk = themeColor('at-risk')

  return (
    <ChartPanel
      title="Average Score by Group"
      description={
        <>
          Groups left of the dashed line are below the minimum score of {scoreThreshold}. Click a bar to open the
          group.
        </>
      }
      emptyMessage={emptyMessage}
    >
      <div style={{ height: scored.length * ROW_HEIGHT + 60 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={scored}
            layout="vertical"
            margin={{ top: 20, right: 36, bottom: 4, left: 4 }}
            barCategoryGap={8}
            accessibilityLayer
            // Screen readers get a name and one-sentence summary instead of raw SVG text.
            role="img"
            title="Bar chart: average performance score by group"
            desc={`Minimum score ${scoreThreshold}. ${scored
              .map((g) => `${g.name} ${g.averageScore}${g.averageScore < scoreThreshold ? ' (below minimum)' : ''}`)
              .join(', ')}.`}
          >
            <CartesianGrid horizontal={false} stroke={grid} />
            <XAxis
              type="number"
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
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
            <Tooltip
              cursor={{ fill: grid, fillOpacity: 0.4 }}
              content={(props) => <ScoreTooltip {...props} scoreThreshold={scoreThreshold} />}
            />
            <Bar
              dataKey="averageScore"
              name="Average score"
              maxBarSize={28}
              isAnimationActive={!reduceMotion}
              cursor="pointer"
              onClick={(_, index) => navigate(`/groups/${scored[index].id}`)}
              shape={(props: BarShapeProps) => (
                <Rectangle {...props} fill={(props.payload as ScoredGroup).bannerColor} radius={[0, 4, 4, 0]} />
              )}
            >
              <LabelList dataKey="averageScore" position="right" fill={ink} fontSize={13} fontWeight={600} />
            </Bar>
            <ReferenceLine
              x={scoreThreshold}
              stroke={atRisk}
              strokeWidth={2}
              strokeDasharray="6 4"
              label={{ value: `Min ${scoreThreshold}`, position: 'top', fill: atRisk, fontSize: 12 }}
              ifOverflow="extendDomain"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {unscored.length > 0 && (
        <p className="mt-2 text-sm text-ink-muted">
          No ratings yet: {unscored.map((g) => g.name).join(', ')}
        </p>
      )}

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-leather underline">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-xs tracking-wider text-ink-muted uppercase">
            <tr>
              <th className="py-1 font-medium">Group</th>
              <th className="py-1 text-right font-medium">Average score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-frame-inner">
            {groups.map((g) => {
              const below = g.averageScore !== null && g.averageScore < scoreThreshold
              return (
                <tr key={g.id}>
                  <td className="py-1">
                    <Link to={`/groups/${g.id}`} className="text-leather underline">
                      {g.name}
                    </Link>
                  </td>
                  <td className={`py-1 text-right tabular-nums ${below ? 'font-bold text-at-risk' : ''}`}>
                    {g.averageScore ?? 'No ratings'}
                    {below && ' (below minimum)'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </details>
    </ChartPanel>
  )
}

function ScoreTooltip({
  active,
  payload,
  scoreThreshold,
}: TooltipContentProps & { scoreThreshold: number }) {
  if (!active || !payload?.length) return null
  const group = payload[0].payload as ScoredGroup
  const below = group.averageScore < scoreThreshold

  return (
    <div className="rounded-[3px] border border-frame bg-parchment-light px-3 py-2 text-sm shadow-md">
      <p className="flex items-center gap-2 font-bold text-ink">
        <span className="size-3 rounded-full" style={{ backgroundColor: group.bannerColor }} aria-hidden="true" />
        {group.name}
      </p>
      <p className="mt-1 text-ink">
        Average score <span className="font-bold tabular-nums">{group.averageScore}</span>
      </p>
      {below && <p className="mt-1 font-medium text-at-risk">⚠ Below the minimum of {scoreThreshold}</p>}
      <p className="mt-1 text-xs text-ink-muted">Click to open the group</p>
    </div>
  )
}
