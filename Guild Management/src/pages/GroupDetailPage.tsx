import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import AdventurerFormDialog from '../components/AdventurerForm'
import AdventurerTable from '../components/AdventurerTable'
import GroupFormDialog from '../components/GroupForm'
import QuestCard from '../components/QuestCard'
import QuestFormDialog from '../components/QuestForm'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import { useToast } from '../context/toastContext'
import { useAdventurers } from '../hooks/useAdventurers'
import { useDisbandGroup, useGroup } from '../hooks/useGroups'
import { useQuests } from '../hooks/useQuests'
import { isNotFound } from '../lib/api'
import { errorMessage } from '../lib/formErrors'
import { formatPercent, groupRiskText } from '../lib/format'
import AtRiskBadge from '../components/ui/AtRiskBadge'
import Pennant from '../components/ui/Pennant'
import NotFoundPage from './NotFoundPage'
import PageTitle from '../components/PageTitle'

type OpenDialog = 'recruit' | 'edit' | 'disband' | 'quest' | null

export default function GroupDetailPage() {
  const { groupId = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const group = useGroup(groupId)
  const roster = useAdventurers({ groupId })
  const quests = useQuests({ groupId })
  const disband = useDisbandGroup(groupId)
  const [dialog, setDialog] = useState<OpenDialog>(null)

  if (group.isPending)
    return (
      <>
        <PageTitle title="Group" />
        <LoadingState label="Loading group…" />
      </>
    )
  if (isNotFound(group.error)) return <NotFoundPage />
  if (group.isError)
    return (
      <>
        <PageTitle title="Group" />
        <ErrorState message={group.error.message} onRetry={() => group.refetch()} />
      </>
    )

  const g = group.data
  const closeDialog = () => setDialog(null)
  const recruitButton = <Button onClick={() => setDialog('recruit')}>Recruit Adventurer</Button>
  const postQuestButton = <Button onClick={() => setDialog('quest')}>Post Quest</Button>

  const confirmDisband = async () => {
    try {
      await disband.mutateAsync()
      const moved = g.memberCount === 1 ? '1 member moved' : `${g.memberCount} members moved`
      toast.success(`${g.name} disbanded. ${moved} to Unassigned.`)
      navigate('/groups')
    } catch (error) {
      toast.error(errorMessage(error))
      closeDialog()
    }
  }

  return (
    <section>
      <PageTitle title={`${g.name} · Groups`} />
      <Link to="/groups" className="text-sm text-leather hover:underline">
        ← Back to Groups
      </Link>

      <div className="card relative mt-3">
        <Pennant color={g.bannerColor} />
        <div className="flex flex-col gap-4 p-5 md:flex-row md:items-start md:justify-between md:pr-12">
          <div>
            <div className="flex flex-wrap items-center gap-3 pr-8 md:pr-0">
              <h1 className="min-w-0 text-3xl font-bold wrap-anywhere text-leather">{g.name}</h1>
              {g.isAtRisk && <AtRiskBadge reason={groupRiskText(g.atRiskReasons)} />}
            </div>
            {g.description && <p className="mt-1 max-w-prose text-ink-muted">{g.description}</p>}
            {g.isAtRisk && <p className="mt-1 text-sm text-at-risk">{groupRiskText(g.atRiskReasons)}.</p>}
            <dl className="mt-4 grid grid-cols-3 gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:gap-6">
              <div>
                <dt className="text-xs tracking-wide text-ink-muted uppercase">Members</dt>
                <dd className="text-2xl font-bold">{g.memberCount}</dd>
              </div>
              <div title={g.averageScore === null ? 'No member has been rated yet' : "Average of non-retired members' scores"}>
                <dt className="text-xs tracking-wide text-ink-muted uppercase">Avg Score</dt>
                <dd className="text-2xl font-bold">{g.averageScore ?? '—'}</dd>
              </div>
              <div title={g.overallCompletion === null ? 'No quests have ended yet' : 'Completed ÷ ended quests'}>
                <dt className="text-xs tracking-wide text-ink-muted uppercase">Completion</dt>
                <dd className="text-2xl font-bold">{formatPercent(g.overallCompletion)}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-wide text-ink-muted uppercase">Ordinary</dt>
                <dd className="text-2xl font-bold">{formatPercent(g.ordinaryCompletion)}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-wide text-ink-muted uppercase">★ Epic</dt>
                <dd className="text-2xl font-bold">{formatPercent(g.epicCompletion)}</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-wrap gap-2">
            {recruitButton}
            <Button variant="secondary" onClick={() => setDialog('edit')}>
              Edit Group
            </Button>
            <Button variant="danger" onClick={() => setDialog('disband')}>
              Disband
            </Button>
          </div>
        </div>
      </div>

      <h2 className="mt-8 mb-3 text-2xl font-bold text-leather">Roster</h2>
      {roster.isPending ? (
        <LoadingState label="Loading roster…" />
      ) : roster.isError ? (
        <ErrorState message={roster.error.message} onRetry={() => roster.refetch()} />
      ) : roster.data.length === 0 ? (
        <EmptyState message="No adventurers in this group yet." action={recruitButton} />
      ) : (
        <AdventurerTable adventurers={roster.data} showGroup={false} />
      )}

      <div className="mt-8 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-leather">Quests</h2>
        {quests.data && quests.data.length > 0 && postQuestButton}
      </div>
      {quests.isPending ? (
        <LoadingState label="Loading quests…" />
      ) : quests.isError ? (
        <ErrorState message={quests.error.message} onRetry={() => quests.refetch()} />
      ) : quests.data.length === 0 ? (
        <EmptyState message="This group hasn't been sent on any quests yet." action={postQuestButton} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quests.data.map((quest) => (
            <li key={quest.id}>
              <QuestCard quest={quest} />
            </li>
          ))}
        </ul>
      )}

      <QuestFormDialog open={dialog === 'quest'} onClose={closeDialog} defaultGroupId={g.id} />
      <AdventurerFormDialog open={dialog === 'recruit'} onClose={closeDialog} defaultGroupId={g.id} />
      <GroupFormDialog open={dialog === 'edit'} onClose={closeDialog} group={g} />
      <ConfirmDialog
        open={dialog === 'disband'}
        title={`Disband ${g.name}?`}
        confirmLabel="Disband Group"
        pendingText="Disbanding…"
        pending={disband.isPending}
        onConfirm={confirmDisband}
        onCancel={closeDialog}
      >
        <p>
          {g.memberCount === 0
            ? 'This group has no members.'
            : `Its ${g.memberCount === 1 ? 'member' : `${g.memberCount} members`} will move to the Unassigned list. Nobody is removed from the guild.`}
        </p>
        <p className="text-sm text-ink-muted">This can't be undone.</p>
      </ConfirmDialog>
    </section>
  )
}
