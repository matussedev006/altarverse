import { createServer, type Server } from 'node:http'
import express, { type RequestHandler } from 'express'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DecodedIdToken } from 'firebase-admin/auth'
import type { AuthenticatedIdentity } from '../../shared/types/authenticatedIdentity.ts'
import type { PublicWorkReadingRecord } from './works.repository.ts'

const { repository, firebaseAdminAuth } = vi.hoisted(() => ({
  repository: {
    findPublicWorks: vi.fn(),
    findPublicWorkById: vi.fn(),
    findPublishedWorkForReading: vi.fn(),
  },
  firebaseAdminAuth: {
    verifyIdToken: vi.fn(),
  },
}))

vi.mock('./works.repository.ts', () => repository)
vi.mock('../../config/firebaseAdmin.ts', () => ({ firebaseAdminAuth }))
vi.mock('../../config/firebaseAdminSettings.ts', () => ({
  getFirebaseAdminSettings: () => ({ projectId: 'altarverse-test-project' }),
}))

let createWorksRouter: typeof import('./works.routes.ts')['createWorksRouter']
let requireFirebaseAuth: typeof import('../../shared/middleware/firebaseAuth.ts')['requireFirebaseAuth']
let publicServer: Server
let authenticatedServer: Server
let publicBaseUrl: string
let authenticatedBaseUrl: string
let observedIdentities: Array<AuthenticatedIdentity | undefined>

const timestamp = new Date('2026-12-17T10:00:00.000Z')
const projectId = 'altarverse-test-project'
const validToken = [
  Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'test-key', typ: 'JWT' })).toString('base64url'),
  Buffer.from(JSON.stringify({ sub: 'reader-1' })).toString('base64url'),
  'signature',
].join('.')

function decodedToken(): DecodedIdToken {
  return {
    aud: projectId,
    auth_time: 1_765_900_000,
    email: 'reader@example.test',
    email_verified: true,
    exp: 1_765_903_600,
    firebase: {
      identities: {},
      sign_in_provider: 'password',
    },
    iat: 1_765_900_000,
    iss: `https://securetoken.google.com/${projectId}`,
    sub: 'reader-1',
    uid: 'reader-1',
  }
}

function makeReadingWork(): PublicWorkReadingRecord {
  const version = {
    id: 'version-1',
    workId: 'work-1',
    publicationStatus: 'PUBLISHED' as const,
    versionNumber: 1,
    publishedAt: timestamp,
    volumes: [{
      id: 'volume-1',
      title: 'Volume 1',
      position: 0,
      chapters: [{
        id: 'chapter-1',
        title: 'Capítulo 1',
        position: 0,
        content: 'Texto do capítulo.',
      }],
    }],
    chapters: [{
      id: 'independent-1',
      title: 'Capítulo independente',
      position: 0,
      content: 'Texto independente.',
    }],
  }

  return {
    id: 'work-1',
    currentPublishedVersionId: version.id,
    title: 'Obra',
    description: 'Descrição pública.',
    archivedAt: null,
    createdAt: timestamp,
    updatedAt: timestamp,
    authorProfile: {
      id: 'author-1',
      createdAt: timestamp,
    },
    currentPublishedVersion: version,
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

function createTestApp(authMiddleware?: RequestHandler) {
  const app = express()
  app.use('/api', createWorksRouter(authMiddleware))
  return app
}

beforeAll(async () => {
  process.env.NODE_ENV = 'test'
  process.env.CORS_ORIGIN = 'http://localhost:5173'
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/altarverse_test'
  process.env.FIREBASE_PROJECT_ID = projectId
  process.env.FIREBASE_CLIENT_EMAIL = ''
  process.env.FIREBASE_PRIVATE_KEY = ''

  const [routes, authModule] = await Promise.all([
    import('./works.routes.ts'),
    import('../../shared/middleware/firebaseAuth.ts'),
  ])
  createWorksRouter = routes.createWorksRouter
  requireFirebaseAuth = authModule.requireFirebaseAuth

  observedIdentities = []
  const authWithIdentityProbe: RequestHandler = (request, response, next) =>
    requireFirebaseAuth(request, response, (error) => {
      if (error) {
        next(error)
        return
      }

      observedIdentities.push(request.auth)
      next()
    })

  publicServer = createServer(createTestApp())
  authenticatedServer = createServer(createTestApp(authWithIdentityProbe))
  ;[publicBaseUrl, authenticatedBaseUrl] = await Promise.all([
    listen(publicServer),
    listen(authenticatedServer),
  ])
})

afterAll(async () => {
  await Promise.all([close(publicServer), close(authenticatedServer)])
})

beforeEach(() => {
  vi.clearAllMocks()
  observedIdentities = []
  firebaseAdminAuth.verifyIdToken.mockResolvedValue(decodedToken())
  repository.findPublicWorks.mockResolvedValue([])
  repository.findPublicWorkById.mockResolvedValue(null)
  repository.findPublishedWorkForReading.mockResolvedValue(null)
})

describe('works HTTP endpoints', () => {
  it('lists works with bounded cursor parameters', async () => {
    const response = await fetch(`${publicBaseUrl}/api/works?limit=2&cursor=work-before`)

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      items: [],
      pagination: { limit: 2, nextCursor: null },
    })
    expect(repository.findPublicWorks).toHaveBeenCalledWith({
      limit: 2,
      cursor: 'work-before',
    })
  })

  it('rejects pagination limits above the shared maximum', async () => {
    const response = await fetch(`${publicBaseUrl}/api/works?limit=51`)

    expect(response.status).toBe(400)
    expect(repository.findPublicWorks).not.toHaveBeenCalled()
  })

  it.each([
    ['empty', ''],
    ['overlong', 'a'.repeat(129)],
    ['malformed', 'work.id'],
  ])('rejects an %s cursor with HTTP 400', async (_label, cursor) => {
    const response = await fetch(
      `${publicBaseUrl}/api/works?cursor=${encodeURIComponent(cursor)}`,
    )

    expect(response.status).toBe(400)
    expect(repository.findPublicWorks).not.toHaveBeenCalled()
  })

  it('allows a syntactically valid cursor with no matching work', async () => {
    const response = await fetch(
      `${publicBaseUrl}/api/works?cursor=work-not-found`,
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      items: [],
      pagination: { limit: 20, nextCursor: null },
    })
    expect(repository.findPublicWorks).toHaveBeenCalledWith({
      limit: 20,
      cursor: 'work-not-found',
    })
  })

  it('returns 400 for invalid work IDs on detail and reading routes', async () => {
    const detailResponse = await fetch(`${publicBaseUrl}/api/works/work.invalid`)
    const readingResponse = await fetch(
      `${authenticatedBaseUrl}/api/works/work.invalid/reading`,
      { headers: { Authorization: `Bearer ${validToken}` } },
    )

    expect(detailResponse.status).toBe(400)
    expect(readingResponse.status).toBe(400)
    expect(repository.findPublicWorkById).not.toHaveBeenCalled()
    expect(repository.findPublishedWorkForReading).not.toHaveBeenCalled()
  })

  it('returns public metadata without chapter contents', async () => {
    repository.findPublicWorkById.mockResolvedValue(makeReadingWork())

    const response = await fetch(`${publicBaseUrl}/api/works/work-1`)
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.currentPublishedVersion).toEqual({
      versionNumber: 1,
      publishedAt: timestamp.toISOString(),
    })
    expect(body).not.toHaveProperty('currentPublishedVersionId')
    expect(body).not.toHaveProperty('publicationStatus')
    expect(body).not.toHaveProperty('volumes')
    expect(body).not.toHaveProperty('chapters')
    expect(body.author).not.toHaveProperty('firebaseUid')
  })

  it('returns 404 for unavailable detail requests', async () => {
    const response = await fetch(`${publicBaseUrl}/api/works/work-1`)

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({
      status: 'error',
      message: 'Work not found.',
    })
  })

  it('requires Firebase authentication before reading content', async () => {
    const response = await fetch(`${publicBaseUrl}/api/works/work-1/reading`)

    expect(response.status).toBe(401)
    expect(firebaseAdminAuth.verifyIdToken).not.toHaveBeenCalled()
    expect(repository.findPublishedWorkForReading).not.toHaveBeenCalled()
  })

  it('rejects an invalid Firebase token before reading content', async () => {
    firebaseAdminAuth.verifyIdToken.mockRejectedValue(
      Object.assign(new Error('invalid test token'), {
        code: 'auth/invalid-id-token',
      }),
    )

    const response = await fetch(`${authenticatedBaseUrl}/api/works/work-1/reading`, {
      headers: { Authorization: `Bearer ${validToken}` },
    })

    expect(response.status).toBe(401)
    expect(repository.findPublishedWorkForReading).not.toHaveBeenCalled()
    expect(observedIdentities).toEqual([])
  })

  it('accepts a mock-verified token and exposes verified identity before the controller', async () => {
    repository.findPublishedWorkForReading.mockResolvedValue(makeReadingWork())

    const response = await fetch(`${authenticatedBaseUrl}/api/works/work-1/reading`, {
      headers: { Authorization: `Bearer ${validToken}` },
    })
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(firebaseAdminAuth.verifyIdToken).toHaveBeenCalledWith(validToken)
    expect(observedIdentities).toEqual([{
      uid: 'reader-1',
      email: 'reader@example.test',
      emailVerified: true,
      authTime: 1_765_900_000,
    }])
    expect(body.volumes[0].chapters[0].content).toBe('Texto do capítulo.')
    expect(body.independentChapters[0].content).toBe('Texto independente.')
  })

  it('hides a reading result if the current version is not published', async () => {
    const work = makeReadingWork()
    repository.findPublishedWorkForReading.mockResolvedValue({
      ...work,
      currentPublishedVersion: {
        ...work.currentPublishedVersion,
        publicationStatus: 'PENDING_REVIEW',
      },
    })

    const response = await fetch(`${authenticatedBaseUrl}/api/works/work-1/reading`, {
      headers: { Authorization: `Bearer ${validToken}` },
    })

    expect(response.status).toBe(404)
  })
})
