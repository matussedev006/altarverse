import { getFirebaseAdminSettings } from './firebaseAdminSettings.ts'

const supportedNodeEnvironments = ['development', 'test', 'production'] as const

type NodeEnvironment = (typeof supportedNodeEnvironments)[number]

function parseNodeEnvironment(value: string | undefined): NodeEnvironment {
  const environment = value ?? 'development'
  if (!supportedNodeEnvironments.includes(environment as NodeEnvironment)) {
    throw new Error(
      `Invalid NODE_ENV value. Use one of: ${supportedNodeEnvironments.join(', ')}.`,
    )
  }
  return environment as NodeEnvironment
}

function parsePort(value: string | undefined): number {
  if (value === undefined) return 3000

  const port = Number(value)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.')
  }
  return port
}

function parseCorsOrigins(value: string | undefined): string[] {
  if (!value?.trim()) {
    throw new Error(
      'Missing required environment variable CORS_ORIGIN. Set one or more explicit HTTP(S) origins.',
    )
  }

  const entries = value.split(',').map((entry) => entry.trim())
  if (entries.some((entry) => entry.length === 0)) {
    throw new Error('CORS_ORIGIN must be a comma-separated list of explicit origins.')
  }
  if (entries.includes('*')) {
    throw new Error('CORS_ORIGIN does not allow the wildcard origin "*".')
  }

  const origins = entries.map((entry) => {
    let url: URL
    try {
      url = new URL(entry)
    } catch {
      throw new Error(`Invalid origin in CORS_ORIGIN: ${entry}`)
    }

    const validProtocol = url.protocol === 'http:' || url.protocol === 'https:'
    if (
      !validProtocol ||
      url.username.length > 0 ||
      url.password.length > 0 ||
      url.pathname !== '/' ||
      url.search.length > 0 ||
      url.hash.length > 0
    ) {
      throw new Error(`CORS_ORIGIN entries must be HTTP(S) origins without paths: ${entry}`)
    }

    return url.origin
  })

  return [...new Set(origins)]
}

function parseDatabaseUrl(value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error('Missing required environment variable DATABASE_URL.')
  }

  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.')
  }

  if (
    (url.protocol !== 'postgres:' && url.protocol !== 'postgresql:') ||
    !url.hostname ||
    !url.pathname.slice(1)
  ) {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.')
  }

  return value
}

const nodeEnvironment = parseNodeEnvironment(process.env.NODE_ENV)
getFirebaseAdminSettings(nodeEnvironment)

export const config = {
  port: parsePort(process.env.PORT),
  nodeEnvironment,
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  databaseUrl: parseDatabaseUrl(process.env.DATABASE_URL),
}
