import { useState } from 'react'
import GroupCard from '../components/GroupCard'
import GroupFormDialog from '../components/GroupForm'
import Button from '../components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useGroups } from '../hooks/useGroups'
import PageTitle from '../components/PageTitle'
import PageHeading from '../components/PageHeading'

export default function GroupsPage() {
  const groups = useGroups()
  const [formOpen, setFormOpen] = useState(false)

  const formButton = <Button onClick={() => setFormOpen(true)}>Form New Group</Button>

  return (
    <section>
      <PageTitle title="Groups" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <PageHeading>Groups</PageHeading>
          <p className="mt-1 text-ink-muted">Your guild's adventuring parties.</p>
        </div>
        {formButton}
      </div>

      <div className="mt-6">
        {groups.isPending ? (
          <LoadingState label="Loading groups…" />
        ) : groups.isError ? (
          <ErrorState message={groups.error.message} onRetry={() => groups.refetch()} />
        ) : groups.data.length === 0 ? (
          <EmptyState message="No groups yet. Form your first group." action={formButton} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {groups.data.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        )}
      </div>

      <GroupFormDialog open={formOpen} onClose={() => setFormOpen(false)} />
    </section>
  )
}
