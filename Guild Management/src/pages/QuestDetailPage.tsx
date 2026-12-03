import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { DifficultyBadge, QuestBadges } from '../components/QuestBadges'
import QuestFormDialog from '../components/QuestForm'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ProgressBar from '../components/ui/ProgressBar'
import { ErrorState, LoadingState } from '../components/ui/States'
import { useToast } from '../context/toastContext'
import { useDeleteQuest, useQuest, useToggleStage } from '../hooks/useQuests'
import { isNotFound } from '../lib/api'
import { formatDueDate } from '../lib/dates'
import { errorMessage } from '../lib/formErrors'
import type { QuestResponse } from '../types'
import NotFoundPage from './NotFoundPage'

type OpenDialog = 'edit' | 'delete' | null

export default function QuestDetailPage() {
  const { questId = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const quest = useQuest(questId)
  const deleteQuest = useDeleteQuest(questId)
  const [dialog, setDialog] = useState<OpenDialog>(null)

  if (quest.isPending) return <LoadingState label="Loading quest…" />
  if (isNotFound(quest.error)) return <NotFoundPage />
  if (quest.isError) return <ErrorState message={quest.error.message} onRetry={() => quest.refetch()} />

  const q = quest.data
  const epic = q.type === 'Epic'
  const boardLink = epic ? '/quests?type=Epic' : '/quests'
  const closeDialog = () => setDialog(null)

  const confirmDelete = async () => {
    try {
      await deleteQuest.mutateAsync()
      toast.success(`${q.title} removed from the Quest Board`)
      navigate(boardLink)
    } catch (error) {
      toast.error(errorMessage(error))
      closeDialog()
    }
  }

  return (
    <section>
      <Link to={boardLink} className="text-sm text-leather hover:underline">
        ← Back to the Quest Board
      </Link>

      <div
        className={[
          'mt-3 rounded-lg bg-white/60 p-5 shadow-sm',
          epic ? 'border-2 border-epic-gold' : 'border border-parchment-dark',
        ].join(' ')}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold text-leather">{q.title}</h1>
            <div className="mt-2">
              <QuestBadges quest={q} />
            </div>
            {q.description && <p className="mt-3 max-w-prose whitespace-pre-line text-ink">{q.description}</p>}
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setDialog('edit')}>
              Edit Quest
            </Button>
            <Button variant="danger" onClick={() => setDialog('delete')}>
              Delete
            </Button>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-parchment-dark pt-4 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-ink-muted">Assigned group</dt>
            <dd className="mt-0.5">
              {q.group ? (
                <Link to={`/groups/${q.group.id}`} className="inline-flex items-center gap-1.5 font-medium text-leather hover:underline">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: q.group.bannerColor }} aria-hidden="true" />
                  {q.group.name}
                </Link>
              ) : (
                <span className="text-ink-muted italic">No group (disbanded)</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Difficulty</dt>
            <dd className="mt-0.5">
              <DifficultyBadge difficulty={q.difficulty} />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Due</dt>
            <dd className={`mt-0.5 font-medium ${q.isOverdue ? 'text-at-risk' : ''}`}>
              {formatDueDate(q.dueDate)}
              {q.isOverdue && <span className="sr-only"> (overdue)</span>}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Type</dt>
            <dd className="mt-0.5 font-medium">{epic ? '★ Epic' : 'Ordinary'}</dd>
          </div>
        </dl>
      </div>

      {epic && <StageChecklist quest={q} />}

      <QuestFormDialog open={dialog === 'edit'} onClose={closeDialog} quest={q} />
      <ConfirmDialog
        open={dialog === 'delete'}
        title={`Delete ${q.title}?`}
        confirmLabel="Delete Quest"
        pendingText="Deleting…"
        pending={deleteQuest.isPending}
        onConfirm={confirmDelete}
        onCancel={closeDialog}
      >
        <p>
          The quest{epic ? ', its stages,' : ''} and any ratings recorded for it will be removed from the guild's
          records.
        </p>
        <p className="text-sm text-ink-muted">This can't be undone.</p>
      </ConfirmDialog>
    </section>
  )
}

/** Epic quest stages. Checking or unchecking saves immediately; a mistaken check can be undone. */
function StageChecklist({ quest }: { quest: QuestResponse }) {
  const toast = useToast()
  const toggle = useToggleStage(quest.id)
  // Progress from the (optimistically updated) stage list, so the bar moves with the click.
  const done = quest.stages.filter((s) => s.isComplete).length
  const total = quest.stages.length

  const onToggle = (stageId: string, title: string, isComplete: boolean) =>
    toggle.mutate(
      { stageId, isComplete },
      { onError: (error) => toast.error(`Couldn't update "${title}": ${errorMessage(error)}`) },
    )

  return (
    <div className="mt-6 rounded-lg border-2 border-epic-gold bg-white/60 p-5 shadow-sm">
      <h2 className="text-2xl font-bold text-leather">Stages</h2>
      <div className="mt-3 max-w-md">
        <ProgressBar
          tone="epic"
          label="Stage progress"
          value={total ? (done / total) * 100 : 0}
          caption={`${done} of ${total} stages complete`}
        />
      </div>

      <ol className="mt-4 space-y-1">
        {quest.stages.map((stage, index) => (
          <li key={stage.id}>
            <label className="flex cursor-pointer items-center gap-3 rounded px-2 py-2 hover:bg-parchment-dark/60">
              <input
                type="checkbox"
                checked={stage.isComplete}
                onChange={(event) => onToggle(stage.id, stage.title, event.target.checked)}
                className="size-5 shrink-0 accent-leather"
              />
              <span className="w-6 text-right text-sm text-ink-muted">{index + 1}.</span>
              <span className={stage.isComplete ? 'text-ink-muted line-through' : 'text-ink'}>{stage.title}</span>
            </label>
          </li>
        ))}
      </ol>
    </div>
  )
}
