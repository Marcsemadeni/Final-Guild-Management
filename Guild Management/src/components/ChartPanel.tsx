import type { ReactNode } from 'react'
import { LoadingState } from './ui/States'

interface ChartPanelProps {
  title: string
  /** One line under the title saying how to read the chart */
  description?: ReactNode
  isLoading?: boolean
  /** Message shown instead of the chart when there's nothing to plot */
  emptyMessage?: string | null
  /** Optional control (e.g. a group picker) shown beside the title */
  action?: ReactNode
  children: ReactNode
}

/** A titled card around one chart, with its own loading and empty states. */
export default function ChartPanel({ title, description, isLoading, emptyMessage, action, children }: ChartPanelProps) {
  return (
    <div className="min-w-0 rounded-lg border border-parchment-dark bg-white/60 p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-leather">{title}</h2>
          {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
        </div>
        {action}
      </div>

      <div className="mt-4">
        {isLoading ? (
          <LoadingState label="Drawing the chart…" />
        ) : emptyMessage ? (
          <p className="rounded border border-dashed border-leather/40 px-4 py-10 text-center text-ink-muted">
            {emptyMessage}
          </p>
        ) : (
          children
        )}
      </div>
    </div>
  )
}
