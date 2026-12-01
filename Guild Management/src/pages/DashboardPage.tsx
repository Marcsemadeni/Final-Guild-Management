// Placeholder. Real dashboard comes in roadmap step 11 (docs/features/dashboard.md).
const statCards = ['Adventurers', 'Groups', 'Guild Completion', 'At Risk']

export default function DashboardPage() {
  return (
    <section>
      <h1 className="text-3xl font-bold text-leather">Dashboard</h1>
      <p className="mt-1 text-ink-muted">Guild-wide overview.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((label) => (
          <div key={label} className="rounded-lg border border-parchment-dark bg-white/60 p-4 shadow-sm">
            <p className="text-sm text-ink-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold">—</p>
          </div>
        ))}
      </div>
    </section>
  )
}
