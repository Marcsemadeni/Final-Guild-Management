import type { ReactNode } from 'react'

export const inputClass =
  'w-full rounded border border-leather/30 bg-white/70 px-3 py-2 text-ink focus:border-leather focus:outline-none focus:ring-2 focus:ring-leather/30 aria-[invalid=true]:border-at-risk aria-[invalid=true]:ring-at-risk/30'

interface FormFieldProps {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  children: ReactNode
}

/** Label + input + the validation message right beside the field. */
export default function FormField({ label, htmlFor, error, hint, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1 text-sm text-at-risk">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>
      )}
    </div>
  )
}
