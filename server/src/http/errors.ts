import { z } from 'zod'

/** An error that should reach the client with a specific status and message. */
export class HttpError extends Error {
  readonly status: number
  readonly fieldErrors?: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors?: Record<string, string[]>) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export const notFound = (what: string) => new HttpError(404, `${what} not found`)

/**
 * Parse an :id route param. Malformed IDs get the same 404 as missing records,
 * so the API never reveals whether an ID exists in another guild.
 */
export function parseId(value: string | undefined, what: string): string {
  const result = z.guid().safeParse(value)
  if (!result.success) throw notFound(what)
  return result.data
}
