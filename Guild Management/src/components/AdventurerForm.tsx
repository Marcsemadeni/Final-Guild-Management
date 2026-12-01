import { zodResolver } from '@hookform/resolvers/zod'
import { useLayoutEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useToast } from '../context/toastContext'
import { useRecruitAdventurer, useUpdateAdventurer } from '../hooks/useAdventurers'
import { useGroups } from '../hooks/useGroups'
import { applyServerErrors, errorMessage } from '../lib/formErrors'
import { ADVENTURER_STATUSES, SUGGESTED_CLASSES, type AdventurerResponse, type GroupResponse } from '../types'
import Button from './ui/Button'
import FormDialog, { type FormDialogControls } from './ui/FormDialog'
import FormField, { inputClass } from './ui/FormField'
import { ErrorState, LoadingState } from './ui/States'

// Rules from docs/features/adventurers.md. The server checks the same rules.
const adventurerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name must be 100 characters or fewer'),
  adventurerClass: z.string().trim().min(1, 'Class is required').max(50, 'Class must be 50 characters or fewer'),
  level: z
    .number({ error: 'Level is required' })
    .int('Level must be a whole number')
    .positive('Level must be a positive number')
    .max(999, 'Level must be 999 or lower'),
  /** "" means Unassigned */
  groupId: z.string(),
  status: z.enum(ADVENTURER_STATUSES),
})
type AdventurerFormValues = z.infer<typeof adventurerSchema>
const FIELDS = ['name', 'adventurerClass', 'level', 'groupId', 'status'] as const

interface AdventurerFormDialogProps {
  open: boolean
  onClose: () => void
  /** Omit to recruit; pass an adventurer to edit them. */
  adventurer?: AdventurerResponse
  /** Pre-selected group when recruiting from a group page. */
  defaultGroupId?: string
}

export default function AdventurerFormDialog({ open, onClose, adventurer, defaultGroupId }: AdventurerFormDialogProps) {
  return (
    <FormDialog open={open} onClose={onClose} title={adventurer ? 'Edit Adventurer' : 'Recruit Adventurer'}>
      {(controls) => <AdventurerForm adventurer={adventurer} defaultGroupId={defaultGroupId} controls={controls} />}
    </FormDialog>
  )
}

interface AdventurerFormProps {
  adventurer?: AdventurerResponse
  defaultGroupId?: string
  controls: FormDialogControls
}

/** Waits for the group list so the Group dropdown can show the right selection. */
function AdventurerForm(props: AdventurerFormProps) {
  const groups = useGroups()
  if (groups.isPending) return <LoadingState label="Loading groups…" />
  if (groups.isError) return <ErrorState message={groups.error.message} onRetry={() => groups.refetch()} />
  return <AdventurerFormFields {...props} groups={groups.data} />
}

function AdventurerFormFields({
  adventurer,
  defaultGroupId,
  controls,
  groups,
}: AdventurerFormProps & { groups: GroupResponse[] }) {
  const toast = useToast()
  const recruit = useRecruitAdventurer()
  const update = useUpdateAdventurer(adventurer?.id ?? '')
  const mutation = adventurer ? update : recruit

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<AdventurerFormValues>({
    resolver: zodResolver(adventurerSchema),
    defaultValues: {
      name: adventurer?.name ?? '',
      adventurerClass: adventurer?.adventurerClass ?? '',
      level: adventurer?.level ?? 1,
      groupId: adventurer ? (adventurer.groupId ?? '') : (defaultGroupId ?? ''),
      status: adventurer?.status ?? 'Active',
    },
  })

  const { onDirtyChange } = controls
  // Layout effect: report before the next key press (e.g. Escape) is handled.
  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await mutation.mutateAsync({
        ...values,
        groupId: values.groupId || null,
        notes: adventurer?.notes ?? '',
      })
      toast.success(adventurer ? `${saved.name} updated` : `${saved.name} recruited`)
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

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Name" htmlFor="adv-name" error={errors.name?.message}>
        <input className={inputClass} autoComplete="off" {...fieldProps('name', 'adv-name')} {...register('name')} />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Class" htmlFor="adv-class" error={errors.adventurerClass?.message}>
          <input
            className={inputClass}
            list="adv-class-options"
            autoComplete="off"
            placeholder="e.g. Warrior"
            {...fieldProps('adventurerClass', 'adv-class')}
            {...register('adventurerClass')}
          />
          <datalist id="adv-class-options">
            {SUGGESTED_CLASSES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormField>

        <FormField label="Level" htmlFor="adv-level" error={errors.level?.message}>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            className={inputClass}
            {...fieldProps('level', 'adv-level')}
            {...register('level', { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Group" htmlFor="adv-group" error={errors.groupId?.message}>
          <select className={inputClass} {...fieldProps('groupId', 'adv-group')} {...register('groupId')}>
            <option value="">Unassigned</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Status" htmlFor="adv-status" error={errors.status?.message}>
          <select className={inputClass} {...fieldProps('status', 'adv-status')} {...register('status')}>
            {ADVENTURER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={controls.requestClose} disabled={mutation.isPending}>
          Cancel
        </Button>
        <Button type="submit" pending={mutation.isPending}>
          {adventurer ? 'Save Changes' : 'Recruit'}
        </Button>
      </div>
    </form>
  )
}
