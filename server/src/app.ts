import express from 'express'
import { currentGuild } from './auth/currentGuild.js'
import { apiNotFound, errorHandler } from './http/errorHandler.js'
import { adventurersRouter } from './routes/adventurers.js'
import { groupsRouter } from './routes/groups.js'

export const app = express()

app.disable('x-powered-by')
app.use(express.json())

// In development the Vite dev server proxies /api here, so the browser sees one
// origin and no CORS setup is needed (see docs/architecture.md).
const api = express.Router()
api.get('/health', (_req, res) => {
  res.json({ ok: true })
})
api.use(currentGuild)
api.use('/groups', groupsRouter)
api.use('/adventurers', adventurersRouter)
api.use(apiNotFound)

app.use('/api', api)
app.use(errorHandler)
