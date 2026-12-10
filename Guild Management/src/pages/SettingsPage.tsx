import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Button from '../components/ui/Button'
import FormField, { inputClass } from '../components/ui/FormField'
import { ErrorState, LoadingState } from '../components/ui/States'
import { useToast } from '../context/toastContext'
import { useSaveSettings, useSettings } from '../hooks/useSettings'
import { applyServerErrors, errorMessage } from '../lib/formErrors'
import type { Thresholds } from '../types'
import PageTitle from '../components/PageTitle'
import PageHeading from '../components/PageHeading'

const DEFAULTS: Thresholds = { scoreThreshold: 60, completionThreshold: 50 }

// Rules from docs/features/at-risk.md#validation. The server checks the same rules.
// A blank number input gives NaN, so "required" is checked separately from the range.
const threshold = (label: string, max: string) =>
  z
    .number()
    .or(z.nan())
    .superRefine((value, ctx) => {
      const message = Number.isNaN(value)
        ? `${label} is required`
        : !Number.isInteger(value)
          ? 'Use a whole number'
          : value < 0
            ? `${label} can't be negative`
            : value > 100
              ? `${label} can't be over ${max}`
              : null
      if (message) ctx.addIssue({ code: 'custom', message })
    })

const settingsSchema = z.object({
  scoreThreshold: threshold('Minimum performance score', '100'),
  completionThreshold: threshold('Minimum completion', '100%'),
})
type SettingsValues = z.infer<typeof settingsSchema>
const FIELDS = ['scoreThreshold', 'completionThreshold'] as const

export default function SettingsPage() {
  const settings = useSettings()

  return (
    <section>
      <PageTitle title="Settings" />
      <PageHeading>Settings</PageHeading>
      <p className="mt-1 text-ink-muted">How your guild is run.</p>

      <div className="mt-6 max-w-xl rounded-lg border border-parchment-dark bg-white/60 p-5 shadow-sm">
        <h2 className="text-2xl font-bold text-leather">Warning Signs</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Anyone below these minimums gets an <strong className="text-at-risk">⚠ At Risk</strong> badge and appears in the
          dashboard's At Risk panel.
        </p>

        <div className="mt-5">
          {settings.isPending ? (
            <LoadingState label="Loading settings…" />
          ) : settings.isError ? (
            <ErrorState message={settings.error.message} onRetry={() => settings.refetch()} />
          ) : (
            // key: start fresh from the saved values whenever they change
            <WarningSignsForm key={`${settings.data.scoreThreshold}-${settings.data.completionThreshold}`} saved={settings.data} />
          )}
        </div>
      </div>
    </section>
  )
}

function WarningSignsForm({ saved }: { saved: Thresholds }) {
  const toast = useToast()
  const save = useSaveSettings()

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: saved,
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await save.mutateAsync(values)
      toast.success('Warning signs saved. At Risk badges are updated.')
    } catch (error) {
      // Entered values stay in the form.
      applyServerErrors(error, setError, FIELDS)
      toast.error(errorMessage(error))
    }
  })

  const atDefaults =
    saved.scoreThreshold === DEFAULTS.scoreThreshold && saved.completionThreshold === DEFAULTS.completionThreshold

  const numberField = (name: (typeof FIELDS)[number], id: string, suffix: string) => (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={100}
        step={1}
        className={`${inputClass} w-28 text-right`}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${id}-error` : undefined}
        {...register(name, { valueAsNumber: true })}
      />
      <span className="text-ink-muted">{suffix}</span>
    </div>
  )

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <FormField
        label="Minimum performance score"
        htmlFor="settings-score"
        error={errors.scoreThreshold?.message}
        hint="Applies to adventurers' scores and to group average scores. 0–100."
      >
        {numberField('scoreThreshold', 'settings-score', 'out of 100')}
      </FormField>

      <FormField
        label="Minimum quest completion"
        htmlFor="settings-completion"
        error={errors.completionThreshold?.message}
        hint="Applies to each group's overall completion percentage. 0–100%."
      >
        {numberField('completionThreshold', 'settings-completion', '%')}
      </FormField>

      <div className="flex flex-col-reverse gap-2 border-t border-parchment-dark pt-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="secondary"
          disabled={atDefaults && !isDirty}
          onClick={() => reset(DEFAULTS, { keepDefaultValues: true })}
        >
          Use defaults ({DEFAULTS.scoreThreshold} / {DEFAULTS.completionThreshold}%)
        </Button>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {isDirty && (
            <Button variant="secondary" onClick={() => reset(saved)} disabled={save.isPending}>
              Undo changes
            </Button>
          )}
          <Button type="submit" disabled={!isDirty} pending={save.isPending}>
            Save Warning Signs
          </Button>
        </div>
      </div>
    </form>
  )
}
