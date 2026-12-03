import { zodResolver } from '@hookform/resolvers/zod'
import { useLayoutEffect } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import { useToast } from '../context/toastContext'
import { useGroups } from '../hooks/useGroups'
import { usePostQuest, useUpdateQuest } from '../hooks/useQuests'
import { todayIso } from '../lib/dates'
import { applyServerErrors, errorMessage } from '../lib/formErrors'
import {
  OPEN_QUEST_STATUSES,
  QUEST_DIFFICULTIES,
  QUEST_TYPES,
  type GroupResponse,
  type OpenQuestStatus,
  type QuestResponse,
} from '../types'
import Button from './ui/Button'
import FormDialog, { type FormDialogControls } from './ui/FormDialog'
import FormField, { inputClass } from './ui/FormField'
import { ErrorState, LoadingState } from './ui/States'

const MAX_STAGES = 50

// Rules from docs/features/quests.md. The server checks the same rules.
const questSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().trim().max(2000, 'Description must be 2000 characters or fewer'),
    type: z.enum(QUEST_TYPES),
    difficulty: z.enum(QUEST_DIFFICULTIES),
    dueDate: z.iso.date('Choose a due date'),
    groupId: z.string().min(1, 'Choose the group taking this quest'),
    status: z.enum(OPEN_QUEST_STATUSES),
    // "stageId", not "id": react-hook-form's field arrays use "id" for their own keys.
    stages: z.array(
      z.object({
        stageId: z.string().optional(),
        title: z.string().trim().min(1, 'Name this stage or remove it').max(120, 'Stage title must be 120 characters or fewer'),
      }),
    ),
  })
  .refine((quest) => quest.type !== 'Epic' || quest.stages.length > 0, {
    path: ['stages'],
    message: 'Epic quests need at least one stage. Add the first stage below.',
  })
type QuestFormValues = z.infer<typeof questSchema>
const FIELDS = ['title', 'description', 'type', 'difficulty', 'dueDate', 'groupId', 'status', 'stages'] as const

function inAWeek() {
  const [y, m, d] = todayIso().split('-').map(Number)
  const date = new Date(y, m - 1, d + 7)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

interface QuestFormDialogProps {
  open: boolean
  onClose: () => void
  /** Omit to post a new quest; pass a quest to edit it. */
  quest?: QuestResponse
  /** Pre-selected type when posting from the Epic tab. */
  defaultType?: QuestFormValues['type']
  /** Pre-selected group when posting from a group page. */
  defaultGroupId?: string
}

export default function QuestFormDialog({ open, onClose, quest, defaultType, defaultGroupId }: QuestFormDialogProps) {
  return (
    <FormDialog open={open} onClose={onClose} title={quest ? 'Edit Quest' : 'Post New Quest'}>
      {(controls) => (
        <QuestForm quest={quest} defaultType={defaultType} defaultGroupId={defaultGroupId} controls={controls} />
      )}
    </FormDialog>
  )
}

interface QuestFormProps {
  quest?: QuestResponse
  defaultType?: QuestFormValues['type']
  defaultGroupId?: string
  controls: FormDialogControls
}

/** Waits for the group list, since every quest must be assigned to a group. */
function QuestForm(props: QuestFormProps) {
  const groups = useGroups()
  if (groups.isPending) return <LoadingState label="Loading groups…" />
  if (groups.isError) return <ErrorState message={groups.error.message} onRetry={() => groups.refetch()} />
  if (groups.data.length === 0) {
    return (
      <div className="space-y-4">
        <p>Every quest is assigned to a group, and your guild doesn't have any groups yet.</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={props.controls.close}>
            Cancel
          </Button>
          <Link
            to="/groups"
            onClick={props.controls.close}
            className="inline-flex items-center justify-center rounded bg-leather px-4 py-2 text-sm font-medium text-parchment hover:bg-leather/90"
          >
            Form a Group First
          </Link>
        </div>
      </div>
    )
  }
  return <QuestFormFields {...props} groups={groups.data} />
}

function QuestFormFields({ quest, defaultType, defaultGroupId, controls, groups }: QuestFormProps & { groups: GroupResponse[] }) {
  const toast = useToast()
  const post = usePostQuest()
  const update = useUpdateQuest(quest?.id ?? '')
  const mutation = quest ? update : post
  // Completed/Failed quests keep their outcome; it's changed by editing results instead.
  const ended = quest?.status === 'Completed' || quest?.status === 'Failed'

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<QuestFormValues>({
    resolver: zodResolver(questSchema),
    defaultValues: {
      title: quest?.title ?? '',
      description: quest?.description ?? '',
      type: quest?.type ?? defaultType ?? 'Ordinary',
      difficulty: quest?.difficulty ?? 'Medium',
      dueDate: quest?.dueDate ?? inAWeek(),
      groupId: quest ? (quest.groupId ?? '') : (defaultGroupId ?? ''),
      status: quest && !ended ? (quest.status as OpenQuestStatus) : 'Not Started',
      stages: quest?.stages.map((stage) => ({ stageId: stage.id, title: stage.title })) ?? [],
    },
  })
  const stages = useFieldArray({ control, name: 'stages' })
  const isEpic = useWatch({ control, name: 'type' }) === 'Epic'

  const { onDirtyChange } = controls
  // Layout effect: report before the next key press (e.g. Escape) is handled.
  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await mutation.mutateAsync({
        ...values,
        stages: values.type === 'Epic' ? values.stages.map((s) => ({ id: s.stageId, title: s.title })) : [],
      })
      toast.success(quest ? `${saved.title} updated` : `${saved.title} posted to the Quest Board`)
      controls.close()
    } catch (error) {
      // Entered values stay in the form so nothing has to be retyped.
      applyServerErrors(error, setError, FIELDS)
      toast.error(errorMessage(error))
    }
  })

  const fieldProps = (name: (typeof FIELDS)[number], id: string) => ({
    id,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `${id}-error` : undefined,
  })
  const stagesError = errors.stages?.message ?? errors.stages?.root?.message
  const typeChoice = (type: QuestFormValues['type']) =>
    type === 'Epic' ? 'A larger, multi-stage quest with a stage checklist.' : 'A single task.'

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <fieldset>
        <legend className="mb-1 block text-sm font-medium text-ink">Quest type</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {QUEST_TYPES.map((type) => (
            <label
              key={type}
              className={[
                'flex cursor-pointer gap-2 rounded border p-3 has-[:checked]:ring-2',
                type === 'Epic'
                  ? 'border-epic-gold has-[:checked]:bg-epic-gold/15 has-[:checked]:ring-epic-gold'
                  : 'border-leather/30 has-[:checked]:bg-parchment-dark has-[:checked]:ring-leather/40',
              ].join(' ')}
            >
              <input type="radio" value={type} className="mt-1 accent-leather" {...register('type')} />
              <span>
                <span className="block font-semibold">{type === 'Epic' ? '★ Epic' : 'Ordinary'}</span>
                <span className="block text-xs text-ink-muted">{typeChoice(type)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <FormField label="Title" htmlFor="quest-title" error={errors.title?.message}>
        <input className={inputClass} autoComplete="off" {...fieldProps('title', 'quest-title')} {...register('title')} />
      </FormField>

      <FormField label="Description" htmlFor="quest-description" error={errors.description?.message}>
        <textarea
          rows={3}
          className={inputClass}
          {...fieldProps('description', 'quest-description')}
          {...register('description')}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Assigned group" htmlFor="quest-group" error={errors.groupId?.message}>
          <select className={inputClass} {...fieldProps('groupId', 'quest-group')} {...register('groupId')}>
            <option value="" disabled>
              Choose a group…
            </option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Difficulty" htmlFor="quest-difficulty" error={errors.difficulty?.message}>
          <select className={inputClass} {...fieldProps('difficulty', 'quest-difficulty')} {...register('difficulty')}>
            {QUEST_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Due date" htmlFor="quest-due" error={errors.dueDate?.message}>
          <input type="date" className={inputClass} {...fieldProps('dueDate', 'quest-due')} {...register('dueDate')} />
        </FormField>

        {ended ? (
          <div>
            <p className="mb-1 block text-sm font-medium text-ink">Status</p>
            <p className="py-2 text-sm text-ink-muted">{quest?.status}. Set by its recorded results.</p>
          </div>
        ) : (
          <FormField label="Status" htmlFor="quest-status" error={errors.status?.message}>
            <select className={inputClass} {...fieldProps('status', 'quest-status')} {...register('status')}>
              {OPEN_QUEST_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </FormField>
        )}
      </div>

      {isEpic && (
        <fieldset
          className="rounded border border-epic-gold/70 bg-epic-gold/5 p-3"
          aria-describedby={stagesError ? 'quest-stages-error' : undefined}
        >
          <legend className="px-1 text-sm font-medium text-ink">Stages</legend>
          <p className="mb-3 text-xs text-ink-muted">
            Add the quest's stages in order. They're checked off on the quest's page as the group finishes them.
          </p>

          {stages.fields.length > 0 && (
            <ol className="mb-3 space-y-2">
              {stages.fields.map((field, index) => {
                const id = `quest-stage-${index}`
                const error = errors.stages?.[index]?.title?.message
                return (
                  <li key={field.id}>
                    <div className="flex items-center gap-2">
                      <label htmlFor={id} className="w-6 shrink-0 text-right text-sm text-ink-muted">
                        {index + 1}.
                      </label>
                      <input
                        id={id}
                        className={inputClass}
                        autoComplete="off"
                        placeholder="e.g. Find the dragon's lair"
                        aria-label={`Stage ${index + 1} title`}
                        aria-invalid={!!error}
                        aria-describedby={error ? `${id}-error` : undefined}
                        {...register(`stages.${index}.title`)}
                      />
                      <div className="flex shrink-0">
                        <IconButton
                          label={`Move stage ${index + 1} up`}
                          disabled={index === 0}
                          onClick={() => stages.move(index, index - 1)}
                        >
                          ↑
                        </IconButton>
                        <IconButton
                          label={`Move stage ${index + 1} down`}
                          disabled={index === stages.fields.length - 1}
                          onClick={() => stages.move(index, index + 1)}
                        >
                          ↓
                        </IconButton>
                        <IconButton label={`Remove stage ${index + 1}`} onClick={() => stages.remove(index)}>
                          ✕
                        </IconButton>
                      </div>
                    </div>
                    {error && (
                      <p id={`${id}-error`} role="alert" className="mt-1 ml-8 text-sm text-at-risk">
                        {error}
                      </p>
                    )}
                  </li>
                )
              })}
            </ol>
          )}

          {stagesError && (
            <p id="quest-stages-error" role="alert" className="mb-3 text-sm text-at-risk">
              {stagesError}
            </p>
          )}

          <Button
            variant="secondary"
            disabled={stages.fields.length >= MAX_STAGES}
            onClick={() => stages.append({ title: '' })}
          >
            + Add Stage
          </Button>
          {quest && quest.type === 'Epic' && (
            <p className="mt-2 text-xs text-ink-muted">Renamed or moved stages keep their checkmarks.</p>
          )}
        </fieldset>
      )}

      {quest?.type === 'Epic' && !isEpic && (
        <p role="status" className="rounded border border-epic-gold bg-epic-gold/15 p-3 text-sm">
          Saving as an ordinary quest removes its {quest.stageCount} {quest.stageCount === 1 ? 'stage' : 'stages'}.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={controls.requestClose} disabled={mutation.isPending}>
          Cancel
        </Button>
        <Button type="submit" pending={mutation.isPending}>
          {quest ? 'Save Changes' : 'Post Quest'}
        </Button>
      </div>
    </form>
  )
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="size-9 rounded text-ink-muted hover:bg-parchment-dark hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
    >
      {children}
    </button>
  )
}
