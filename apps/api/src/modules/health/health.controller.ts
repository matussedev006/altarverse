import type { RequestHandler } from 'express'
import {
  getApiHealthStatus,
  verifyDatabaseConnectivity,
} from './health.service.ts'

export const getHealth: RequestHandler = (_request, response) => {
  response.status(200).json(getApiHealthStatus())
}

export const getDatabaseHealth: RequestHandler = async (_request, response) => {
  try {
    await verifyDatabaseConnectivity()
    response.status(200).json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error('Database connectivity check failed.', error)
    response.status(503).json({
      status: 'error',
      database: 'unavailable',
      message: 'Database connectivity check failed.',
    })
  }
}
