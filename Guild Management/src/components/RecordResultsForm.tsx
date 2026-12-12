import { zodResolver } from '@hookform/resolvers/zod'
import { useLayoutEffect } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { useToast } from '../context/toastContext'
import { useAdventurers } from '../hooks/useAdventurers'
import { useRecordResults } from '../hooks/useQuests'
import { ApiError } from '../lib/api'
import { errorMessage } from '../lib/formErrors'
import { QUEST_OUTCOMES, type AdventurerResponse, type QuestResponse } from '../types'
import Button from './ui/Button'
import FormDialog, { type FormDialogControls } from './ui/FormDialog'
import { inputClass } from './ui/FormField'
import { ErrorState, LoadingState } from './ui/States'

// Rules from docs/features/quests.md#recording-results. The server checks the same rules.
// A blank number input gives NaN; excluded rows have a disabled input, which gives undefined.
const resultsSchema = z.object({
  outcome: z.enum(QUEST_OUTCOMES, { error: 'Choose Completed or Failed' }),
  rows: z
    .array(
      z.object({
        adventurerId: z.string(),
        included: z.boolean(),
        rating: z.number().or(z.nan()).optional(),
      }),
    )
    .superRefine((rows, ctx) => {
      rows.forEach((row, index) => {
        if (!row.included) return
        const rating = row.rating
        const message =
          rating === undefined || Number.isNaN(rating)
            ? 'Enter a rating from 0 to 100'
            : !Number.isInteger(rating)
              ? 'Use a whole number'
              : rating < 0 || rating > 100
                ? 'Must be between 0 and 100'
                : null
        if (message) ctx.addIssue({ code: 'custom', path: [index, 'rating'], message })
      })
      if (!rows.some((row) => row.included)) {
        ctx.addIssue({ code: 'custom', path: [], message: 'Rate at least one adventurer who took part.' })
      }
    }),
})
type ResultsFormValues = z.infer<typeof resultsSchema>

interface Participant {
  adventurerId: string
  name: string
  detail: string
}

interface RecordResultsDialogProps {
  open: boolean
  onClose: () => void
  quest: QuestResponse
}

export default function RecordResultsDialog({ open, onClose, quest }: RecordResultsDialogProps) {
  const editing = quest.results.length > 0
  return (
    <FormDialog open={open} onClose={onClose} title={editing ? 'Edit Results' : 'Record Results'}>
      {(controls) => <RecordResultsLoader quest={quest} controls={controls} />}
    </FormDialog>
  )
}

/** Loads the assigned group's roster so every member who might have taken part is listed. */
function RecordResultsLoader({ quest, controls }: { quest: QuestResponse; controls: FormDialogControls }) {
  const roster = useAdventurers({ groupId: quest.groupId ?? undefined })
  if (!quest.groupId) return <RecordResultsFields quest={quest} roster={[]} controls={controls} />
  if (roster.isPending) return <LoadingState label="Loading the group's roster…" />
  if (roster.isError) return <ErrorState message={roster.error.message} onRetry={() => roster.refetch()} />
  return <RecordResultsFields quest={quest} roster={roster.data} controls={controls} />
}

/**
 * Who can be rated: the group's current members (minus Retired), plus anyone already
 * rated on this quest even if they've since left the group or retired.
 */
function participantsFor(quest: QuestResponse, roster: AdventurerResponse[]): Participant[] {
  const byId = new Map<string, Participant>()
  for (const member of roster) {
    if (member.status === 'Retired') continue
    byId.set(member.id, {
      adventurerId: member.id,
      name: member.name,
      detail: `${member.adventurerClass} · ${member.status}`,
    })
  }
  for (const result of quest.results) {
    if (!byId.has(result.adventurerId)) {
      byId.set(result.adventurerId, {
        adventurerId: result.adventurerId,
        name: result.name,
        detail: `${result.adventurerClass} · no longer in this group`,
      })
    }
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
}

function RecordResultsFields({
  quest,
  roster,
  controls,
}: {
  quest: QuestResponse
  roster: AdventurerResponse[]
  controls: FormDialogControls
}) {
  const toast = useToast()
  const record = useRecordResults(quest.id)
  const editing = quest.results.length > 0
  const participants = participantsFor(quest, roster)
  const ratingFor = new Map(quest.results.map((r) => [r.adventurerId, r.rating]))

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ResultsFormValues>({
    resolver: zodResolver(resultsSchema),
    defaultValues: {
      outcome: quest.status === 'Failed' ? 'Failed' : 'Completed',
      rows: participants.map((p) => ({
        adventurerId: p.adventurerId,
        // First time: everyone listed took part. Editing: whoever was rated before.
        included: editing ? ratingFor.has(p.adventurerId) : true,
        rating: ratingFor.get(p.adventurerId) ?? Number.NaN,
      })),
    },
  })
  const rows = useFieldArray({ control, name: 'rows' })
  const watchedRows = useWatch({ control, name: 'rows' })

  const { onDirtyChange } = controls
  // Layout effect: report before the next key press (e.g. Escape) is handled.
  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await record.mutateAsync({
        outcome: values.outcome,
        ratings: values.rows
          .filter((row) => row.included)
          .map((row) => ({ adventurerId: row.adventurerId, rating: row.rating as number })),
      })
      toast.success(editing ? 'Quest results updated' : 'Quest results recorded')
      controls.close()
    } catch (error) {
      // Entered ratings stay in the form so nothing has to be retyped.
      const fieldMessage =
        error instanceof ApiError ? (error.fieldErrors?.ratings?.[0] ?? error.fieldErrors?.outcome?.[0]) : undefined
      setError('root.server', { message: fieldMessage ?? errorMessage(error) })
      toast.error(errorMessage(error))
    }
  })

  if (participants.length === 0) {
    return (
      <div className="space-y-4">
        <p>
          {quest.groupId
            ? `${quest.group?.name ?? 'This group'} has no active members to rate. Recruit adventurers into the group first.`
            : "This quest's group was disbanded. Assign it to a group (Edit Quest) before recording results."}
        </p>
        <div className="flex justify-end">
          <Button variant="secondary" onClick={controls.close}>
            Close
          </Button>
        </div>
      </div>
    )
  }

  const rowsError = errors.rows?.message ?? errors.rows?.root?.message
  const includedCount = watchedRows?.filter((row) => row.included).length ?? 0

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {errors.root?.server?.message && (
        <p role="alert" className="rounded border border-at-risk/40 bg-at-risk/10 px-3 py-2 text-sm text-at-risk">
          {errors.root.server.message}
        </p>
      )}

      <fieldset>
        <legend className="mb-1 block text-sm font-medium text-ink">Outcome</legend>
        <div className="grid grid-cols-2 gap-2">
          {QUEST_OUTCOMES.map((outcome) => (
            <label
              key={outcome}
              className={[
                'flex cursor-pointer items-center gap-2 rounded border p-3 font-semibold has-[:checked]:ring-2',
                outcome === 'Completed'
                  ? 'border-success/40 has-[:checked]:bg-success/10 has-[:checked]:ring-success/50'
                  : 'border-at-risk/40 has-[:checked]:bg-at-risk/10 has-[:checked]:ring-at-risk/50',
              ].join(' ')}
            >
              <input type="radio" value={outcome} className="accent-leather" {...register('outcome')} />
              {outcome === 'Completed' ? '✓ Completed' : '✗ Failed'}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset aria-describedby={rowsError ? 'results-rows-error' : undefined}>
        <legend className="mb-1 block text-sm font-medium text-ink">Ratings (0–100)</legend>
        <p className="mb-2 text-xs text-ink-muted">
          Uncheck anyone who didn't take part. {quest.type === 'Epic' && 'Epic ratings count double toward scores.'}
        </p>

        <ul className="divide-y divide-frame-inner rounded-[3px] border border-frame-inner bg-parchment-light">
          {rows.fields.map((field, index) => {
            const participant = participants[index]
            const included = watchedRows?.[index]?.included ?? true
            const checkboxId = `result-include-${index}`
            const ratingId = `result-rating-${index}`
            const error = errors.rows?.[index]?.rating?.message
            return (
              <li key={field.id} className="px-3 py-2">
                <div className="flex items-center gap-3">
                  <input
                    id={checkboxId}
                    type="checkbox"
                    className="size-5 shrink-0 accent-leather"
                    {...register(`rows.${index}.included`)}
                  />
                  <label htmlFor={checkboxId} className="min-w-0 flex-1 cursor-pointer">
                    <span className={`block truncate font-medium ${included ? '' : 'text-ink-muted line-through'}`}>
                      {participant.name}
                    </span>
                    <span className="block truncate text-xs text-ink-muted">{participant.detail}</span>
                  </label>
                  <div className="flex shrink-0 items-center gap-1">
                    <input
                      id={ratingId}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100}
                      step={1}
                      disabled={!included}
                      aria-label={`${participant.name}'s rating`}
                      aria-invalid={!!error}
                      aria-describedby={error ? `${ratingId}-error` : undefined}
                      className={`${inputClass} w-20 text-right disabled:opacity-40`}
                      {...register(`rows.${index}.rating`, { valueAsNumber: true })}
                    />
                    <span className="text-xs text-ink-muted">/100</span>
                  </div>
                </div>
                {error && included && (
                  <p id={`${ratingId}-error`} role="alert" className="mt-1 text-right text-sm text-at-risk">
                    {error}
                  </p>
                )}
              </li>
            )
          })}
        </ul>

        {rowsError && (
          <p id="results-rows-error" role="alert" className="mt-2 text-sm text-at-risk">
            {rowsError}
          </p>
        )}
        {editing && (
          <p className="mt-2 text-xs text-ink-muted">Unchecking someone removes their rating for this quest.</p>
        )}
      </fieldset>

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
        <Button variant="secondary" onClick={controls.requestClose} disabled={record.isPending}>
          Cancel
        </Button>
        <Button type="submit" pending={record.isPending}>
          {editing ? 'Save Results' : `Record Results${includedCount ? ` (${includedCount})` : ''}`}
        </Button>
      </div>
    </form>
  )
}
