import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from './api'

/** A readable message for a toast, whatever was thrown. */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong'
}

/**
 * Show the API's per-field validation errors next to the matching form fields
 * (e.g. { level: ["Level must be a positive number"] }).
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
) {
  if (!(error instanceof ApiError) || !error.fieldErrors) return
  for (const field of fields) {
    const messages = error.fieldErrors[field]
    if (messages?.length) setError(field, { type: 'server', message: messages[0] })
  }
}
