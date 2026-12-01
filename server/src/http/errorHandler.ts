import type { ErrorRequestHandler, RequestHandler } from 'express'
import { z } from 'zod'
import { HttpError } from './errors.js'

/** Error response body: { message, fieldErrors? }. See docs/api.md. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ message: 'Invalid input', fieldErrors: z.flattenError(err).fieldErrors })
    return
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, fieldErrors: err.fieldErrors })
    return
  }

  // Malformed JSON body and similar errors from express.json()
  if (typeof err?.status === 'number' && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ message: err.expose ? err.message : 'Bad request' })
    return
  }

  // Postgres constraint/format errors that slipped past validation
  if (err?.code === '23514' || err?.code === '22P02' || err?.code === '23502') {
    res.status(400).json({ message: 'Invalid input' })
    return
  }

  console.error(err)
  res.status(500).json({ message: 'Something went wrong on the server' })
}

export const apiNotFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `No API route for ${req.method} ${req.originalUrl}` })
}
