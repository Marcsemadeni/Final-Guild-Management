import type { RequestHandler } from 'express'

/** The seeded demo guild (src/db/seed.sql), "The Gilded Griffins". */
export const DEMO_GUILD_ID = '00000000-0000-4000-8000-000000000010'

declare global {
  namespace Express {
    interface Locals {
      /** The guild every query is scoped to. */
      guildId: string
    }
  }
}

/**
 * Decides which guild the request belongs to.
 *
 * TODO (roadmap step 2): read the guild from the session cookie and respond 401 when
 * there is none. Until login exists, every request uses the demo guild. Routes already
 * scope every query by res.locals.guildId, so only this function will change.
 */
export const currentGuild: RequestHandler = (_req, res, next) => {
  res.locals.guildId = DEMO_GUILD_ID
  next()
}
