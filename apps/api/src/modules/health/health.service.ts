import { pingDatabase } from './health.repository.ts'

export function getApiHealthStatus() {
  return {
    status: 'ok' as const,
    service: 'altarverse-api',
    timestamp: new Date().toISOString(),
  }
}

export async function verifyDatabaseConnectivity(): Promise<void> {
  await pingDatabase()
}
