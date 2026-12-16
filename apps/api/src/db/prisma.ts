import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaClient } from '../generated/prisma/client.ts'
import { config } from '../config/env.ts'

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient
}

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaNeon({ connectionString: config.databaseUrl })
  return new PrismaClient({ adapter })
}

export const prisma =
  config.nodeEnvironment === 'production'
    ? createPrismaClient()
    : (globalForPrisma.prisma ??= createPrismaClient())
