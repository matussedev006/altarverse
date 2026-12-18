import { createServer } from 'node:http'
import './config/firebaseAdmin.ts'
import { app } from './app.ts'
import { config } from './config/env.ts'
import { prisma } from './db/prisma.ts'

const server = createServer(app)

async function disconnectDatabase(): Promise<void> {
  try {
    await prisma.$disconnect()
  } catch (error) {
    console.error('Database disconnection failed.', error)
    process.exitCode = 1
  }
}

server.on('error', (error: NodeJS.ErrnoException) => {
  console.error('API server failed to start.', error.message)
  process.exitCode = 1
  void disconnectDatabase()
})

function shutdown(signal: NodeJS.Signals): void {
  console.info(`Received ${signal}; shutting down the API server.`)
  server.close((error) => {
    if (error) {
      console.error('API server shutdown failed.', error.message)
      process.exitCode = 1
    }
    void disconnectDatabase()
  })
}

async function startServer(): Promise<void> {
  try {
    await prisma.$connect()
    await prisma.$queryRaw`SELECT 1`
    console.info('API database connection established.')
    server.listen(config.port, () => {
      console.info(`AltarVerse API listening on port ${config.port}.`)
      process.once('SIGINT', () => shutdown('SIGINT'))
      process.once('SIGTERM', () => shutdown('SIGTERM'))
    })
  } catch (error) {
    console.error('API server failed to start because the database connection failed.', error)
    await disconnectDatabase()
    process.exitCode = 1
  }
}

void startServer()
