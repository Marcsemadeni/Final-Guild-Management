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
      <p className="text-xs font-medium tracking-wider text-ink-muted uppercase">{label}</p>
      <p className={`mt-1 text-3xl font-bold tabular-nums ${tone === 'danger' ? 'text-at-risk' : 'text-ink'}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </>
  )
  const className = `block h-full p-4 ${tone === 'danger' ? 'card-risk' : 'card'}`

  if (!to) return <div className={className}>{body}</div>
  if (to.startsWith('#')) {
    return (
      <a href={to} className={`${className} transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0`}>
        {body}
      </a>
    )
  }
  return (
    <Link to={to} className={`${className} transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0`}>
      {body}
    </Link>
  )
}
