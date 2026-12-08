import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router'

/**
 * Filters stored in the URL (docs/features/filtering.md), so a filtered view survives a
 * refresh and can be linked to. Each update replaces the history entry.
 *
 * URL updates apply asynchronously, so the latest requested params are tracked: two quick
 * changes (Group, then Status) build on each other instead of the second overwriting the first.
 */
export function useUrlFilters() {
  const [params, setParams] = useSearchParams()
  const pending = useRef<URLSearchParams | null>(null)
  useEffect(() => {
    pending.current = null
  }, [params])

  const update = (change: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(pending.current ?? params)
    change(next)
    pending.current = next
    setParams(next, { replace: true })
  }

  /** Sets one param; "" removes it. */
  const setParam = (key: string, value: string) =>
    update((next) => {
      if (value) next.set(key, value)
      else next.delete(key)
    })

  /** Removes the given params and keeps the rest (e.g. the Quest Board's tab). */
  const clearParams = (keys: readonly string[]) => update((next) => keys.forEach((key) => next.delete(key)))

  return { params, setParam, clearParams }
}
