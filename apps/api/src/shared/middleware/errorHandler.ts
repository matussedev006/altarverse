import type { ErrorRequestHandler } from 'express'

function getStatusCode(error: unknown): number {
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 600
  ) {
    return error.status
  }
  return 500
}

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error)
    return
  }

  const statusCode = getStatusCode(error)
  if (statusCode >= 500) {
    console.error('Unhandled API error.', error)
  }

  response.status(statusCode).json({
    status: 'error',
    message: statusCode >= 500 ? 'Internal server error.' : 'Request could not be processed.',
  })
}
