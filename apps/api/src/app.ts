import cors from 'cors'
import express from 'express'
import { config } from './config/env.ts'
import { healthRouter } from './modules/health/health.routes.ts'
import { worksRouter } from './modules/works/works.routes.ts'
import { errorHandler } from './shared/middleware/errorHandler.ts'

export const app = express()

const allowedOrigins = new Set(config.corsOrigins)

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true)
        return
      }
      callback(null, false)
    },
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)
app.use(express.json({ limit: '1mb' }))
app.use('/api', healthRouter)
app.use('/api', worksRouter)

app.use((_request, response) => {
  response.status(404).json({
    status: 'error',
    message: 'Route not found.',
  })
})

app.use(errorHandler)
