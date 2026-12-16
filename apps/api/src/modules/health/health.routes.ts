import { Router } from 'express'
import { config } from '../../config/env.ts'
import { getDatabaseHealth, getHealth } from './health.controller.ts'

export const healthRouter = Router()

healthRouter.get('/health', getHealth)

if (config.nodeEnvironment !== 'production') {
  healthRouter.get('/health/database', getDatabaseHealth)
}
