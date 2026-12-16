import { createServer } from 'node:http'
import { app } from './app.ts'
import { config } from './config/env.ts'

const server = createServer(app)

server.on('error', (error: NodeJS.ErrnoException) => {
  console.error('API server failed to start.', error.message)
  process.exitCode = 1
})

server.listen(config.port, () => {
  console.info(`AltarVerse API listening on port ${config.port}.`)
})

function shutdown(signal: NodeJS.Signals): void {
  console.info(`Received ${signal}; shutting down the API server.`)
  server.close((error) => {
    if (error) {
      console.error('API server shutdown failed.', error.message)
      process.exitCode = 1
    }
  })
}

process.once('SIGINT', () => shutdown('SIGINT'))
process.once('SIGTERM', () => shutdown('SIGTERM'))
