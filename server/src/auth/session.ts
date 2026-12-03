import type { CookieOptions, RequestHandler, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../env.js'
import { HttpError } from '../http/errors.js'

/** Name of the HTTP-only cookie that holds the signed session token. */
export const SESSION_COOKIE = 'guild_session'

const SESSION_DAYS = 7

const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it
  sameSite: 'lax', // not sent on cross-site POSTs (basic CSRF protection)
  secure: env.isProduction, // HTTPS only in production; dev runs on plain http://localhost
  path: '/',
}

interface SessionPayload {
  /** guild_masters.id */
  sub: string
  guildId: string
}

declare global {
  namespace Express {
    interface Locals {
      /** The logged-in guild master. Set by requireAuth. */
      guildMasterId: string
      /** The guild every query is scoped to. Set by requireAuth. */
      guildId: string
    }
  }
}

/** Sign a session token and set it as the session cookie. */
export function startSession(res: Response, guildMasterId: string, guildId: string) {
  const token = jwt.sign({ guildId } satisfies Omit<SessionPayload, 'sub'>, env.JWT_SECRET, {
    subject: guildMasterId,
    expiresIn: `${SESSION_DAYS}d`,
  })
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 })
}

export function endSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions)
}

function readSession(token: unknown): SessionPayload | null {
  if (typeof token !== 'string' || !token) return null
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] })
    if (typeof payload === 'string' || typeof payload.sub !== 'string' || typeof payload.guildId !== 'string') {
      return null
    }
    return { sub: payload.sub, guildId: payload.guildId }
  } catch {
    return null // expired, tampered with, or signed with another secret
  }
}

/**
 * Rejects the request with 401 unless it carries a valid session cookie, then sets
 * res.locals.guildMasterId and res.locals.guildId. Every route mounted after this is
 * scoped to the caller's own guild.
 */
export const requireAuth: RequestHandler = (req, res, next) => {
  const session = readSession(req.cookies?.[SESSION_COOKIE])
  if (!session) throw new HttpError(401, 'Please log in to continue')
  res.locals.guildMasterId = session.sub
  res.locals.guildId = session.guildId
  next()
}
