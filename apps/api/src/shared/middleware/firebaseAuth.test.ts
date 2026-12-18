import { createServer, type Server } from 'node:http'
import express, { type RequestHandler } from 'express'
import type { DecodedIdToken } from 'firebase-admin/auth'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const validToken = [
  Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'test-key', typ: 'JWT' })).toString('base64url'),
  Buffer.from(JSON.stringify({ sub: 'firebase-user-1' })).toString('base64url'),
  'signature',
].join('.')
const projectId = 'altarverse-test-project'

let middleware: RequestHandler
let verifyIdToken: ReturnType<typeof createVerifier>
let createFirebaseAuthMiddleware: typeof import('./firebaseAuth.ts')['createFirebaseAuthMiddleware']
let requireFirebaseAuth: typeof import('./firebaseAuth.ts')['requireFirebaseAuth']
let authServer: Server
let apiServer: Server
let authBaseUrl: string
let apiBaseUrl: string

function createVerifier(decoded: DecodedIdToken) {
  return vi.fn(async (_token: string): Promise<DecodedIdToken> => decoded)
}

function decodedToken(overrides: Partial<DecodedIdToken> = {}): DecodedIdToken {
  return {
    aud: projectId,
    auth_time: 1_765_900_000,
    email: 'reader@example.test',
    email_verified: true,
    exp: 1_765_903_600,
    firebase: {
      identities: {},
      sign_in_provider: 'google.com',
    },
    iat: 1_765_900_000,
    iss: `https://securetoken.google.com/${projectId}`,
    sub: 'firebase-user-1',
    uid: 'firebase-user-1',
    ...overrides,
  }
}

function listen(server: Server): Promise<string> {
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      server.removeListener('error', reject)
      const address = server.address()
      if (!address || typeof address === 'string') {
        reject(new Error('Test server did not bind to a TCP port.'))
        return
      }
      resolve(`http://127.0.0.1:${address.port}`)
    })
  })
}

function close(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error)
        return
      }
      resolve()
    })
  })
}

async function requestProtected(authorization?: string): Promise<Response> {
  return fetch(`${authBaseUrl}/protected`, {
    headers: authorization ? { Authorization: authorization } : {},
  })
}

beforeAll(async () => {
  process.env.NODE_ENV = 'test'
  process.env.CORS_ORIGIN = 'http://localhost:5173'
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/altarverse_test'
  process.env.FIREBASE_PROJECT_ID = ''
  process.env.FIREBASE_CLIENT_EMAIL = ''
  process.env.FIREBASE_PRIVATE_KEY = ''

  const [firebaseAuthModule, apiModule] = await Promise.all([
    import('./firebaseAuth.ts'),
    import('../../app.ts'),
  ])
  createFirebaseAuthMiddleware = firebaseAuthModule.createFirebaseAuthMiddleware
  requireFirebaseAuth = firebaseAuthModule.requireFirebaseAuth

  const authTestApp = express()
  authTestApp.get(
    '/protected',
    (request, response, next) => middleware(request, response, next),
    (request, response) => response.json(request.auth),
  )

  authServer = createServer(authTestApp)
  apiServer = createServer(apiModule.app)
  ;[authBaseUrl, apiBaseUrl] = await Promise.all([listen(authServer), listen(apiServer)])
})

afterAll(async () => {
  await Promise.all([close(authServer), close(apiServer)])
})

afterEach(() => {
  vi.restoreAllMocks()
})

beforeEach(() => {
  verifyIdToken = createVerifier(decodedToken())
  middleware = createFirebaseAuthMiddleware({
    auth: { verifyIdToken },
    projectId,
  })
})

describe('Firebase ID token middleware', () => {
  it('rejects requests without Authorization', async () => {
    const response = await requestProtected()

    expect(response.status).toBe(401)
    expect(verifyIdToken).not.toHaveBeenCalled()
  })

  it('rejects non-Bearer authorization schemes', async () => {
    const response = await requestProtected('Basic abc123')

    expect(response.status).toBe(401)
    expect(verifyIdToken).not.toHaveBeenCalled()
  })

  it('rejects empty or malformed Bearer tokens', async () => {
    const emptyResponse = await requestProtected('Bearer ')
    const malformedResponse = await requestProtected('Bearer not-a-jwt')

    expect(emptyResponse.status).toBe(401)
    expect(malformedResponse.status).toBe(401)
    expect(verifyIdToken).not.toHaveBeenCalled()
  })

  it.each(['auth/invalid-id-token', 'auth/id-token-expired'])(
    'rejects Firebase token error %s',
    async (code) => {
      verifyIdToken.mockRejectedValue(Object.assign(new Error('private token detail'), { code }))

      const response = await requestProtected(`Bearer ${validToken}`)
      const body = await response.text()

      expect(response.status).toBe(401)
      expect(body).not.toContain('private token detail')
    },
  )

  it('treats a well-formed Firebase token rejected by the verifier as unauthorized', async () => {
    verifyIdToken.mockRejectedValue(
      Object.assign(new Error('Firebase ID token has incorrect signature.'), {
        code: 'auth/argument-error',
      }),
    )

    const response = await requestProtected(`Bearer ${validToken}`)

    expect(response.status).toBe(401)
  })

  it('rejects tokens issued for a different Firebase project', async () => {
    verifyIdToken = createVerifier(decodedToken({ aud: 'another-project' }))
    middleware = createFirebaseAuthMiddleware({
      auth: { verifyIdToken },
      projectId,
    })

    const response = await requestProtected(`Bearer ${validToken}`)

    expect(response.status).toBe(401)
  })

  it('accepts a valid token and attaches only verified identity claims', async () => {
    const response = await requestProtected(`Bearer ${validToken}`)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      uid: 'firebase-user-1',
      email: 'reader@example.test',
      emailVerified: true,
      authTime: 1_765_900_000,
    })
    expect(verifyIdToken).toHaveBeenCalledWith(validToken)
  })

  it('returns 503 when Firebase Admin is not configured', async () => {
    middleware = requireFirebaseAuth

    const response = await requestProtected(`Bearer ${validToken}`)

    expect(response.status).toBe(503)
  })

  it('still returns 401 for a missing token when Firebase Admin is not configured', async () => {
    middleware = requireFirebaseAuth

    const response = await requestProtected()

    expect(response.status).toBe(401)
  })

  it('returns 503 for a transient Firebase verification failure', async () => {
    verifyIdToken.mockRejectedValue(
      Object.assign(new Error('private network detail'), { code: 'app/network-error' }),
    )
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const response = await requestProtected(`Bearer ${validToken}`)

    expect(response.status).toBe(503)
    expect(await response.text()).not.toContain('private network detail')
    expect(warning).toHaveBeenCalledWith(
      'Firebase ID token verification is temporarily unavailable.',
    )
    warning.mockRestore()
  })

  it('returns 503 when Firebase signing keys cannot be fetched', async () => {
    verifyIdToken.mockRejectedValue(
      Object.assign(
        new Error('Error fetching Json Web Keys: connection unavailable'),
        { code: 'auth/argument-error' },
      ),
    )
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const response = await requestProtected(`Bearer ${validToken}`)

    expect(response.status).toBe(503)
    expect(await response.text()).not.toContain('connection unavailable')
    warning.mockRestore()
  })

  it('returns a generic 500 for unexpected verification failures', async () => {
    verifyIdToken.mockRejectedValue(new Error('private Firebase detail'))
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {})

    const response = await requestProtected(`Bearer ${validToken}`)

    expect(response.status).toBe(500)
    expect(await response.text()).not.toContain('private Firebase detail')
    expect(errorLog).toHaveBeenCalledWith(
      'Firebase ID token verification failed unexpectedly.',
    )
    errorLog.mockRestore()
  })
})

describe('public API health and CORS', () => {
  it('keeps GET /api/health public', async () => {
    const response = await fetch(`${apiBaseUrl}/api/health`)

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      status: 'ok',
      service: 'altarverse-api',
    })
  })

  it('allows Authorization preflight from configured origins only', async () => {
    const allowed = await fetch(`${apiBaseUrl}/api/health`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization',
      },
    })
    const denied = await fetch(`${apiBaseUrl}/api/health`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://unauthorized.example.test',
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'authorization',
      },
    })

    expect(allowed.status).toBe(204)
    expect(allowed.headers.get('access-control-allow-origin')).toBe('http://localhost:5173')
    expect(allowed.headers.get('access-control-allow-headers')?.toLowerCase()).toContain(
      'authorization',
    )
    expect(denied.headers.get('access-control-allow-origin')).toBeNull()
  })
})
