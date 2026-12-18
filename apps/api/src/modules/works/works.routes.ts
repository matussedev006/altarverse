import { Router, type RequestHandler } from 'express'
import { requireFirebaseAuth } from '../../shared/middleware/firebaseAuth.ts'
import { getWork, getWorkReading, listWorks } from './works.controller.ts'

export function createWorksRouter(
  authMiddleware: RequestHandler = requireFirebaseAuth,
): Router {
  const router = Router()

  router.get('/works', listWorks)
  router.get('/works/:workId/reading', authMiddleware, getWorkReading)
  router.get('/works/:workId', getWork)

  return router
}

export const worksRouter = createWorksRouter()
