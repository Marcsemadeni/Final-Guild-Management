import type { AdventurerStatus } from '../../types'

const styles: Record<AdventurerStatus, string> = {
  Active: 'bg-success/15 text-success',
  Resting: 'bg-leather/15 text-leather',
  Injured: 'bg-epic-gold/20 text-ink',
  Retired: 'bg-ink-muted/15 text-ink-muted',
}

/** Colored label that always includes text, so meaning doesn't rely on color alone. */
export default function StatusBadge({ status }: { status: AdventurerStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  )
}
