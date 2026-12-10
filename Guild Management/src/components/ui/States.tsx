import type { ReactNode } from 'react'
import Button from './Button'

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-12 text-ink-muted">
      <span
        className="size-5 animate-spin rounded-full motion-reduce:animate-none border-2 border-leather border-t-transparent"
        aria-hidden="true"
      />
      {label}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-[3px] border border-at-risk/40 bg-at-risk/10 p-4 text-ink">
      <p className="font-medium text-at-risk">Couldn't load this.</p>
      <p className="mt-1 text-sm">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

/** Shown instead of a blank space when a list has no items. */
export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="rounded-[3px] border border-dashed border-frame bg-parchment-light/60 px-6 py-12 text-center">
      <p className="text-ink-muted">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
