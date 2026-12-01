import { zodResolver } from '@hookform/resolvers/zod'
import { useLayoutEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useToast } from '../context/toastContext'
import { useCreateGroup, useUpdateGroup } from '../hooks/useGroups'
import { applyServerErrors, errorMessage } from '../lib/formErrors'
import type { GroupResponse } from '../types'
import Button from './ui/Button'
import FormDialog, { type FormDialogControls } from './ui/FormDialog'
import FormField, { inputClass } from './ui/FormField'

const groupSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Name must be 80 characters or fewer'),
  description: z.string().trim().max(500, 'Description must be 500 characters or fewer'),
  bannerColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Pick a banner color'),
})
type GroupFormValues = z.infer<typeof groupSchema>
const FIELDS = ['name', 'description', 'bannerColor'] as const

interface GroupFormDialogProps {
  open: boolean
  onClose: () => void
  /** Omit to form a new group; pass a group to edit it. */
  group?: GroupResponse
}

export default function GroupFormDialog({ open, onClose, group }: GroupFormDialogProps) {
  return (
    <FormDialog open={open} onClose={onClose} title={group ? 'Edit Group' : 'Form New Group'}>
      {(controls) => <GroupForm group={group} controls={controls} />}
    </FormDialog>
  )
}

function GroupForm({ group, controls }: { group?: GroupResponse; controls: FormDialogControls }) {
  const toast = useToast()
  const createGroup = useCreateGroup()
  const updateGroup = useUpdateGroup(group?.id ?? '')
  const mutation = group ? updateGroup : createGroup

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<GroupFormValues>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      name: group?.name ?? '',
      description: group?.description ?? '',
      bannerColor: group?.bannerColor ?? '#5c3a21',
    },
  })

  const { onDirtyChange } = controls
  // Layout effect: report before the next key press (e.g. Escape) is handled.
  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await mutation.mutateAsync(values)
      toast.success(group ? `${saved.name} updated` : `${saved.name} has been formed`)
      controls.close()
    } catch (error) {
      // Entered values stay in the form so nothing has to be retyped.
      applyServerErrors(error, setError, FIELDS)
      toast.error(errorMessage(error))
    }
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField label="Name" htmlFor="group-name" error={errors.name?.message}>
        <input
          id="group-name"
          className={inputClass}
          autoComplete="off"
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'group-name-error' : undefined}
          {...register('name')}
        />
      </FormField>

      <FormField label="Description" htmlFor="group-description" error={errors.description?.message}>
        <textarea
          id="group-description"
          rows={3}
          className={inputClass}
          aria-invalid={!!errors.description}
          aria-describedby={errors.description ? 'group-description-error' : undefined}
          {...register('description')}
        />
      </FormField>

      <FormField
        label="Banner color"
        htmlFor="group-banner"
        error={errors.bannerColor?.message}
        hint="Shown on the group's card and in charts."
      >
        <input
          id="group-banner"
          type="color"
          className="h-10 w-20 cursor-pointer rounded border border-leather/30 bg-white/70 p-1"
          aria-invalid={!!errors.bannerColor}
          {...register('bannerColor')}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={controls.requestClose} disabled={mutation.isPending}>
          Cancel
        </Button>
        <Button type="submit" pending={mutation.isPending}>
          {group ? 'Save Changes' : 'Form Group'}
        </Button>
      </div>
    </form>
  )
}
