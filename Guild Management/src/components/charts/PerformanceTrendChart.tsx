import { useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts'
import { themeColor } from '../../lib/themeColors'
import type { TrendPoint } from '../../types'

const DAY = 24 * 60 * 60 * 1000
/** How close (in pixels) the mouse must be to a point before its details show. */
const HOVER_RADIUS = 24

type Point = TrendPoint & { ratingCount?: number }
type PlotPoint = Point & { time: number }

interface PerformanceTrendChartProps {
  /** Rated quests, any order; sorted oldest first here */
  points: Point[]
  /** Line color: the group's banner color */
  color: string
  /** Draws the at-risk line when given */
  scoreThreshold?: number
  /** "group" points are averages of several ratings; "adventurer" points are one rating */
  kind: 'group' | 'adventurer'
}

const shortDate = (time: number) => new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/**
 * Chart 3 (docs/features/dashboard.md): performance over time, one point per rated quest
 * ordered by when its results were recorded. Used on the dashboard (a group's average
 * rating per quest) and on adventurer profiles (their own rating per quest).
 * Callers wrap it in ChartPanel and handle the no-points case.
 */
export default function PerformanceTrendChart({ points, color, scoreThreshold, kind }: PerformanceTrendChartProps) {
  const data: PlotPoint[] = points
    .map((p) => ({ ...p, time: new Date(p.completedAt).getTime() }))
    .sort((a, b) => a.time - b.time)

  const muted = themeColor('ink-muted')
  const grid = themeColor('parchment-dark')
  const atRisk = themeColor('at-risk')
  const epic = themeColor('chart-epic')
  // Ring around each marker so it separates from the line (dataviz mark spec).
  const surface = themeColor('parchment')

  // A day of padding each side keeps a single point (or the first/last) off the chart edge.
  const domain: [number, number] = [data[0].time - DAY, data[data.length - 1].time + DAY]
  const ticks = data.length <= 6 ? data.map((p) => p.time) : undefined
  const hasEpic = data.some((p) => p.type === 'Epic')
  const valueName = kind === 'group' ? 'Average rating' : 'Rating'

  // Recharts picks the point nearest the mouse along the x-axis only, so a mouse in an
  // empty stretch between two far-apart points would still show one of them. Track
  // whether the mouse is actually near that point: null = mouse not over the chart
  // (leave the tooltip alone so keyboard navigation still works), false = hide it.
  const chartRef = useRef<HTMLDivElement>(null)
  const [mouseNear, setMouseNear] = useState<boolean | null>(null)
  const hideHover = mouseNear === false

  const handleMouseMove = (state: { activeTooltipIndex?: unknown }, event: React.MouseEvent) => {
    const index = state.activeTooltipIndex
    const dot =
      index === undefined || index === null
        ? null
        : chartRef.current?.querySelector(`[data-trend-dot="${String(index)}"]`)
    if (!dot) {
      setMouseNear(false)
      return
    }
    const box = dot.getBoundingClientRect()
    const dx = event.clientX - (box.left + box.width / 2)
    const dy = event.clientY - (box.top + box.height / 2)
    setMouseNear(Math.hypot(dx, dy) <= HOVER_RADIUS)
  }

  return (
    <div>
      <ul className="mb-2 flex flex-wrap gap-4 text-sm text-ink" aria-label="Key">
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-5" style={{ backgroundColor: color }} aria-hidden="true" />
          {kind === 'group' ? 'Average rating per quest' : 'Rating per quest'}
        </li>
        {hasEpic && (
          <li className="flex items-center gap-2">
            <span className="size-3 rotate-45" style={{ backgroundColor: epic }} aria-hidden="true" />
            Epic quest (counts double in scores)
          </li>
        )}
      </ul>

      <div className="h-64" ref={chartRef}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 16, right: 16, bottom: 4, left: -16 }}
            accessibilityLayer
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setMouseNear(null)}
            role="img"
            title={`Line chart: ${kind === 'group' ? 'average rating' : 'rating'} on each quest over time`}
            desc={`${data
              .map((p) => `${shortDate(p.time)}, ${p.title}${p.type === 'Epic' ? ' (epic)' : ''}: ${p.rating}`)
              .join('; ')}.${scoreThreshold !== undefined ? ` Minimum score ${scoreThreshold}.` : ''}`}
          >
            <CartesianGrid vertical={false} stroke={grid} />
            <XAxis
              dataKey="time"
              type="number"
              scale="time"
              domain={domain}
              ticks={ticks}
              tickCount={5}
              tickFormatter={shortDate}
              tick={{ fill: muted, fontSize: 12 }}
              stroke={grid}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: muted, fontSize: 12 }}
              stroke={grid}
              tickLine={false}
            />
            <Tooltip
              active={hideHover ? false : undefined}
              cursor={hideHover ? false : { stroke: grid, strokeWidth: 1 }}
              content={(props) => <TrendTooltip {...props} kind={kind} scoreThreshold={scoreThreshold} />}
            />
            {scoreThreshold !== undefined && (
              <ReferenceLine
                y={scoreThreshold}
                stroke={atRisk}
                strokeWidth={2}
                strokeDasharray="6 4"
                label={{ value: `Min ${scoreThreshold}`, position: 'insideBottomRight', fill: atRisk, fontSize: 12 }}
              />
            )}
            <Line
              dataKey="rating"
              name={valueName}
              type="linear"
              stroke={color}
              strokeWidth={2}
              isAnimationActive={false}
              dot={(props) => <TrendDot key={props.index} {...props} color={color} epic={epic} surface={surface} />}
              activeDot={(props) =>
                hideHover ? (
                  <g key={props.index} />
                ) : (
                  <TrendDot key={props.index} {...props} color={color} epic={epic} surface={surface} active />
                )
              }
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {data.length === 1 && (
        <p className="mt-1 text-sm text-ink-muted">Only one rated quest so far. A trend appears after the next one.</p>
      )}

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-leather underline">View as table</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-xs tracking-wider text-ink-muted uppercase">
            <tr>
              <th className="py-1 font-medium">Date</th>
              <th className="py-1 font-medium">Quest</th>
              <th className="py-1 text-right font-medium">{valueName}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-frame-inner">
            {data.map((p) => {
              const below = scoreThreshold !== undefined && p.rating < scoreThreshold
              return (
                <tr key={p.questId}>
                  <td className="py-1 whitespace-nowrap">{new Date(p.time).toLocaleDateString()}</td>
                  <td className="py-1">
                    <Link to={`/quests/${p.questId}`} className="text-leather underline">
                      {p.title}
                    </Link>
                    {p.type === 'Epic' && <span className="ml-1 text-xs text-ink-muted">(Epic)</span>}
                  </td>
                  <td className={`py-1 text-right tabular-nums ${below ? 'font-bold text-at-risk' : ''}`}>
                    {p.rating}
                    {below && ' (below minimum)'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </details>
    </div>
  )
}

interface TrendDotProps {
  cx?: number
  cy?: number
  payload?: PlotPoint
  index?: number
  color: string
  epic: string
  surface: string
  active?: boolean
}

/** Ordinary quests are round dots in the line color; epic quests are gold diamonds. */
function TrendDot({ cx, cy, payload, index, color, epic, surface, active }: TrendDotProps) {
  if (cx === undefined || cy === undefined || !payload) return null
  // The resting dots are tagged so the chart can measure the mouse's distance to them.
  const tag = active ? undefined : index
  if (payload.type === 'Epic') {
    const r = active ? 8 : 6.5
    return (
      <polygon
        points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
        fill={epic}
        stroke={surface}
        strokeWidth={2}
        data-trend-dot={tag}
      />
    )
  }
  return <circle cx={cx} cy={cy} r={active ? 6 : 4.5} fill={color} stroke={surface} strokeWidth={2} data-trend-dot={tag} />
}

function TrendTooltip({
  active,
  payload,
  kind,
  scoreThreshold,
}: TooltipContentProps & { kind: 'group' | 'adventurer'; scoreThreshold?: number }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload as PlotPoint
  const below = scoreThreshold !== undefined && p.rating < scoreThreshold

  return (
    <div className="max-w-60 rounded-[3px] border border-frame bg-parchment-light px-3 py-2 text-sm shadow-md">
      <p className="font-bold text-ink">{p.title}</p>
      <p className="text-xs text-ink-muted">
        {new Date(p.time).toLocaleDateString()} · {p.type === 'Epic' ? 'Epic (counts double)' : 'Ordinary'}
      </p>
      <p className="mt-1 text-ink">
        {kind === 'group' ? 'Average rating' : 'Rating'} <span className="font-bold tabular-nums">{p.rating}</span>
        {kind === 'group' && p.ratingCount !== undefined && (
          <span className="text-xs text-ink-muted">
            {' '}
            from {p.ratingCount} {p.ratingCount === 1 ? 'adventurer' : 'adventurers'}
          </span>
        )}
      </p>
      {below && <p className="mt-1 font-medium text-at-risk">⚠ Below the minimum of {scoreThreshold}</p>}
    </div>
  )
}
