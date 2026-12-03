import { Link } from 'react-router'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'danger'
  /** Where clicking the card goes; "#id" scrolls to a section on the same page. */
  to?: string
}

/** One summary number at the top of the dashboard. */
export default function StatCard({ label, value, hint, tone = 'default', to }: StatCardProps) {
  const body = (
    <>
      <p className="text-sm text-ink-muted">{label}</p>
      <p className={`mt-1 text-3xl font-bold tabular-nums ${tone === 'danger' ? 'text-at-risk' : 'text-ink'}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </>
  )
  const className = `block h-full rounded-lg border bg-white/60 p-4 shadow-sm ${
    tone === 'danger' ? 'border-at-risk/50' : 'border-parchment-dark'
  }`

  if (!to) return <div className={className}>{body}</div>
  if (to.startsWith('#')) {
    return (
      <a href={to} className={`${className} transition hover:shadow-md`}>
        {body}
      </a>
    )
  }
  return (
    <Link to={to} className={`${className} transition hover:shadow-md`}>
      {body}
    </Link>
  )
}
