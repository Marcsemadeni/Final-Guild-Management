import { useState } from 'react'
import AdventurerFormDialog from '../components/AdventurerForm'
import AdventurerTable from '../components/AdventurerTable'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useAdventurers } from '../hooks/useAdventurers'

// Filter bar comes in roadmap step 10 (docs/features/filtering.md).
export default function AdventurersPage() {
  const adventurers = useAdventurers()
  const [formOpen, setFormOpen] = useState(false)

  const recruitButton = <Button onClick={() => setFormOpen(true)}>Recruit Adventurer</Button>

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-leather">All Adventurers</h1>
          <p className="mt-1 text-ink-muted">
            {adventurers.data
              ? `${adventurers.data.length} ${adventurers.data.length === 1 ? 'adventurer' : 'adventurers'} in the guild`
              : 'Everyone in the guild, across all groups.'}
          </p>
        </div>
        {recruitButton}
      </div>

      <div className="mt-6">
        {adventurers.isPending ? (
          <LoadingState label="Loading adventurers…" />
        ) : adventurers.isError ? (
          <ErrorState message={adventurers.error.message} onRetry={() => adventurers.refetch()} />
        ) : adventurers.data.length === 0 ? (
          <EmptyState message="No adventurers yet. Recruit your first adventurer." action={recruitButton} />
        ) : (
          <AdventurerTable adventurers={adventurers.data} />
        )}
      </div>

      <AdventurerFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </section>
  )
}
