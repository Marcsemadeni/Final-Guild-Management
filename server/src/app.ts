import cookieParser from 'cookie-parser'
import express from 'express'
import { requireAuth } from './auth/session.js'
import { apiNotFound, errorHandler } from './http/errorHandler.js'
import { adventurersRouter } from './routes/adventurers.js'
import { authRouter } from './routes/auth.js'
import { dashboardRouter } from './routes/dashboard.js'
import { groupsRouter } from './routes/groups.js'
import { questsRouter } from './routes/quests.js'
import { settingsRouter } from './routes/settings.js'

export const app = express()

app.disable('x-powered-by')
app.use(express.json())
app.use(cookieParser())

// In development the Vite dev server proxies /api here, so the browser sees one
// origin: the session cookie is first-party and no CORS setup is needed
// (see docs/risks.md#1-cookie-based-authentication).
const api = express.Router()
api.get('/health', (_req, res) => {
  res.json({ ok: true })
})
api.use('/auth', authRouter)

// Everything below requires a logged-in guild master and is scoped to their guild.
api.use(requireAuth)
api.use('/groups', groupsRouter)
api.use('/adventurers', adventurersRouter)
api.use('/quests', questsRouter)
api.use('/settings', settingsRouter)
api.use('/dashboard', dashboardRouter)
api.use(apiNotFound)

app.use('/api', api)
app.use(errorHandler)
