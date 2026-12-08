import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import AdventurerFormDialog from '../components/AdventurerForm'
import ChartPanel from '../components/ChartPanel'
import PerformanceTrendChart from '../components/charts/PerformanceTrendChart'
import { EpicBadge, QuestStatusBadge } from '../components/QuestBadges'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { inputClass } from '../components/ui/FormField'
import { EmptyState, ErrorState, LoadingState } from '../components/ui/States'
import StatusBadge from '../components/ui/StatusBadge'
import { useToast } from '../context/toastContext'
import { useAdventurer, useDismissAdventurer, useUpdateAdventurer } from '../hooks/useAdventurers'
import { useSettings } from '../hooks/useSettings'
import { isNotFound } from '../lib/api'
import { errorMessage } from '../lib/formErrors'
import { ADVENTURER_RISK_TEXT } from '../lib/format'
import { themeColor } from '../lib/themeColors'
import AtRiskBadge from '../components/ui/AtRiskBadge'
import type { AdventurerDetailResponse, AdventurerResponse, TrendPoint } from '../types'
import NotFoundPage from './NotFoundPage'
import PageTitle from '../components/PageTitle'

export default function AdventurerProfilePage() {
  const { adventurerId = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const adventurer = useAdventurer(adventurerId)
  const dismiss = useDismissAdventurer(adventurerId)
  const [dialog, setDialog] = useState<'edit' | 'dismiss' | null>(null)

  // Where the user came from (set by AdventurerTable links); used for Back and after dismissing.
  const from = (location.state as { from?: string } | null)?.from ?? '/adventurers'

  if (adventurer.isPending)
    return (
      <>
        <PageTitle title="Adventurer" />
        <LoadingState label="Loading adventurer…" />
      </>
    )
  if (isNotFound(adventurer.error)) return <NotFoundPage />
  if (adventurer.isError)
    return (
      <>
        <PageTitle title="Adventurer" />
        <ErrorState message={adventurer.error.message} onRetry={() => adventurer.refetch()} />
      </>
    )

  const a = adventurer.data

  const confirmDismiss = async () => {
    try {
      await dismiss.mutateAsync()
      toast.success(`${a.name} has been dismissed`)
      navigate(from, { replace: true })
    } catch (error) {
      toast.error(errorMessage(error))
      setDialog(null)
    }
  }

  return (
    <section>
      <PageTitle title={`${a.name} · Adventurers`} />
      <Link to={from} className="text-sm text-leather hover:underline">
        ← Back
      </Link>

      <div className="mt-3 rounded-lg border border-parchment-dark bg-white/60 p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-leather">{a.name}</h1>
              <StatusBadge status={a.status} />
              {a.isAtRisk && <AtRiskBadge reason={ADVENTURER_RISK_TEXT} />}
            </div>
            <p className="mt-1 text-ink-muted">
              Level {a.level} {a.adventurerClass}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setDialog('edit')}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => setDialog('dismiss')}>
              Dismiss Adventurer
            </Button>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Group">
            {a.group ? (
              <Link to={`/groups/${a.group.id}`} className="inline-flex items-center gap-2 text-leather hover:underline">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: a.group.bannerColor }} aria-hidden="true" />
                {a.group.name}
              </Link>
            ) : (
              <span className="text-ink-muted italic">Unassigned</span>
            )}
          </Detail>
          <Detail label="Class">{a.adventurerClass}</Detail>
          <Detail label="Performance Score">
            {a.performanceScore === null ? (
              <span className="text-ink-muted">No quests yet</span>
            ) : (
              <span>
                <span className="text-2xl font-bold">{a.performanceScore}</span>
                <span className="ml-1 text-xs font-normal text-ink-muted">
                  from {a.ratedQuestCount} {a.ratedQuestCount === 1 ? 'quest' : 'quests'}
                </span>
              </span>
            )}
          </Detail>
          <Detail label="Recruited">{new Date(a.createdAt).toLocaleDateString()}</Detail>
        </dl>
      </div>

      <div className="mt-6">
        <ScoreOverTime adventurer={a} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-2xl font-bold text-leather">Quest History</h2>
          <QuestHistory adventurer={a} />
        </div>
        {/* key resets the editor when saved notes change (e.g. after Edit) */}
        <NotesEditor key={a.notes} adventurer={a} />
      </div>

      <AdventurerFormDialog open={dialog === 'edit'} onClose={() => setDialog(null)} adventurer={a} />
      <ConfirmDialog
        open={dialog === 'dismiss'}
        title={`Dismiss ${a.name}?`}
        confirmLabel="Dismiss Adventurer"
        pendingText="Dismissing…"
        pending={dismiss.isPending}
        onConfirm={confirmDismiss}
        onCancel={() => setDialog(null)}
      >
        <p>
          <strong>{a.name}</strong> will be removed from the guild, and{' '}
          <strong>their quest results will also be removed</strong>.
        </p>
        <p className="text-sm text-ink-muted">This can't be undone.</p>
      </ConfirmDialog>
    </section>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  )
}

function NotesEditor({ adventurer }: { adventurer: AdventurerResponse }) {
  const toast = useToast()
  const update = useUpdateAdventurer(adventurer.id)
  const [notes, setNotes] = useState(adventurer.notes)
  const changed = notes !== adventurer.notes

  const save = async () => {
    try {
      await update.mutateAsync({
        name: adventurer.name,
        adventurerClass: adventurer.adventurerClass,
        level: adventurer.level,
        groupId: adventurer.groupId,
        status: adventurer.status,
        notes,
      })
      toast.success('Notes saved')
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <div>
      <h2 className="mb-3 text-2xl font-bold text-leather">
        <label htmlFor="adv-notes">Guild Master's Notes</label>
      </h2>
      <textarea
        id="adv-notes"
        rows={6}
        value={notes}
        maxLength={5000}
        onChange={(event) => setNotes(event.target.value)}
        className={inputClass}
        placeholder="Anything worth remembering about this adventurer…"
      />
      <div className="mt-2 flex justify-end gap-2">
        {changed && (
          <Button variant="secondary" onClick={() => setNotes(adventurer.notes)} disabled={update.isPending}>
            Undo
          </Button>
        )}
        <Button onClick={save} disabled={!changed} pending={update.isPending}>
          Save Notes
        </Button>
      </div>
    </div>
  )
}

/** Every quest this adventurer was rated on, newest first. Epic ratings count double. */
/** The dashboard's performance-over-time chart, for this adventurer's own ratings. */
function ScoreOverTime({ adventurer }: { adventurer: AdventurerDetailResponse }) {
  const settings = useSettings()
  const points: TrendPoint[] = adventurer.questHistory.flatMap(({ questId, title, type, completedAt, rating }) =>
    completedAt === null ? [] : [{ questId, title, type, completedAt, rating }],
  )

  return (
    <ChartPanel
      title="Score Over Time"
      description="Their rating on each quest, in the order results were recorded."
      emptyMessage={points.length === 0 ? 'No rated quests yet. Their trend appears once results are recorded.' : null}
    >
      {points.length > 0 && (
        <PerformanceTrendChart
          points={points}
          color={adventurer.group?.bannerColor ?? themeColor('leather')}
          scoreThreshold={settings.data?.scoreThreshold}
          kind="adventurer"
        />
      )}
    </ChartPanel>
  )
}

function QuestHistory({ adventurer }: { adventurer: AdventurerDetailResponse }) {
  if (adventurer.questHistory.length === 0) {
    return <EmptyState message={`${adventurer.name} hasn't been rated on any quests yet.`} />
  }
  return (
    <div>
      <ul className="divide-y divide-parchment-dark rounded-lg border border-parchment-dark bg-white/60 shadow-sm">
        {adventurer.questHistory.map((entry) => (
          <li key={entry.questId} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <Link to={`/quests/${entry.questId}`} className="font-medium text-leather hover:underline">
                {entry.title}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                {entry.type === 'Epic' && <EpicBadge />}
                <QuestStatusBadge status={entry.status} />
                {entry.completedAt && <span>{new Date(entry.completedAt).toLocaleDateString()}</span>}
              </div>
            </div>
            <div className="shrink-0 text-right">
              <span className="text-xl font-bold tabular-nums">{entry.rating}</span>
              <span className="text-xs text-ink-muted">/100</span>
              {entry.type === 'Epic' && <p className="text-xs text-ink-muted">counts ×2</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
