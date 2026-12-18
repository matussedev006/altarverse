import { idSchema, publicWorksListQuerySchema } from '@altarverse/contracts'
import type { RequestHandler } from 'express'
import {
  getPublicWork,
  getPublicWorkReading,
  listPublicWorks,
} from './works.service.ts'

export const listWorks: RequestHandler = async (request, response, next) => {
  const query = publicWorksListQuerySchema.safeParse(request.query)
  if (!query.success) {
    response.status(400).json({
      status: 'error',
      message: 'Invalid pagination parameters.',
    })
    return
  }

  try {
    response.status(200).json(await listPublicWorks(query.data))
  } catch (error) {
    next(error)
  }
}

export const getWork: RequestHandler = async (request, response, next) => {
  const workId = idSchema.safeParse(request.params.workId)
  if (!workId.success) {
    response.status(400).json({
      status: 'error',
      message: 'Invalid work identifier.',
    })
    return
  }

  try {
    const work = await getPublicWork(workId.data)
    if (!work) {
      response.status(404).json({
        status: 'error',
        message: 'Work not found.',
      })
      return
    }

    response.status(200).json(work)
  } catch (error) {
    next(error)
  }
}

export const getWorkReading: RequestHandler = async (request, response, next) => {
  const workId = idSchema.safeParse(request.params.workId)
  if (!workId.success) {
    response.status(400).json({
      status: 'error',
      message: 'Invalid work identifier.',
    })
    return
  }

  try {
    const reading = await getPublicWorkReading(workId.data)
    if (!reading) {
      response.status(404).json({
        status: 'error',
        message: 'Work not found.',
      })
      return
    }

    response.status(200).json(reading)
  } catch (error) {
    next(error)
  }
}
