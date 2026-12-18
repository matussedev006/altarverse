import type { DecodedIdToken } from 'firebase-admin/auth'
import type { RequestHandler, Response } from 'express'
import { config } from '../../config/env.ts'
import { firebaseAdminAuth } from '../../config/firebaseAdmin.ts'
import { getFirebaseAdminSettings } from '../../config/firebaseAdminSettings.ts'
import type { AuthenticatedIdentity } from '../types/authenticatedIdentity.ts'

interface FirebaseTokenVerifier {
  verifyIdToken(token: string): Promise<DecodedIdToken>
}

interface FirebaseAuthMiddlewareOptions {
  auth: FirebaseTokenVerifier | null
  projectId: string | undefined
}

const invalidTokenErrorCodes = new Set([
  'auth/argument-error',
  'auth/id-token-expired',
  'auth/id-token-revoked',
  'auth/invalid-id-token',
])

const unavailableErrorCodes = new Set([
  'app/network-error',
  'auth/network-request-failed',
  'ECONNRESET',
  'ECONNREFUSED',
  'EAI_AGAIN',
  'ENETUNREACH',
  'EHOSTUNREACH',
  'ETIMEDOUT',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_SOCKET',
])

const publicKeyFetchFailurePrefix = 'Error fetching Json Web Keys:'

function getErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || !('code' in error)) {
    return undefined
  }
  return typeof error.code === 'string' ? error.code : undefined
}

function isPublicKeyFetchFailure(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string' &&
    error.message.startsWith(publicKeyFetchFailurePrefix)
  )
}

function isWellFormedJwt(token: string): boolean {
  const segments = token.split('.')
  if (segments.length !== 3 || segments.some((segment) => segment.length === 0)) {
    return false
  }

  try {
    const header: unknown = JSON.parse(Buffer.from(segments[0], 'base64url').toString('utf8'))
    const payload: unknown = JSON.parse(Buffer.from(segments[1], 'base64url').toString('utf8'))
    return (
      typeof header === 'object' &&
      header !== null &&
      !Array.isArray(header) &&
      typeof payload === 'object' &&
      payload !== null &&
      !Array.isArray(payload)
    )
  } catch {
    return false
  }
}

function unauthorized(response: Response, message: string): void {
  response.status(401).json({ status: 'error', message })
}

function unavailable(response: Response): void {
  response.status(503).json({
    status: 'error',
    message: 'Authentication service unavailable.',
  })
}

function toIdentity(decoded: DecodedIdToken): AuthenticatedIdentity {
  const identity: AuthenticatedIdentity = {
    uid: decoded.uid,
    emailVerified: decoded.email_verified === true,
  }

  if (typeof decoded.email === 'string') {
    identity.email = decoded.email
  }
  if (typeof decoded.auth_time === 'number') {
    identity.authTime = decoded.auth_time
  }

  return identity
}

export function createFirebaseAuthMiddleware({
  auth,
  projectId,
}: FirebaseAuthMiddlewareOptions): RequestHandler {
  return async (request, response, next) => {
    const authorization = request.get('authorization')
    const match = authorization?.match(/^Bearer ([^\s]+)$/i)

    if (!match) {
      unauthorized(response, 'A valid Bearer token is required.')
      return
    }

    const token = match[1]
    if (
      !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token) ||
      !isWellFormedJwt(token)
    ) {
      unauthorized(response, 'A valid Bearer token is required.')
      return
    }

    if (!auth || !projectId) {
      unavailable(response)
      return
    }

    try {
      const decoded = await auth.verifyIdToken(token)
      if (decoded.aud !== projectId || !decoded.uid) {
        unauthorized(response, 'The authentication token is invalid.')
        return
      }

      request.auth = toIdentity(decoded)
      next()
    } catch (error) {
      const code = getErrorCode(error)

      if (code === 'auth/argument-error' && isPublicKeyFetchFailure(error)) {
        console.warn('Firebase signing keys could not be retrieved.')
        unavailable(response)
        return
      }

      if (code && invalidTokenErrorCodes.has(code)) {
        unauthorized(response, 'The authentication token is invalid or expired.')
        return
      }

      if (code && unavailableErrorCodes.has(code)) {
        console.warn('Firebase ID token verification is temporarily unavailable.')
        unavailable(response)
        return
      }

      console.error('Firebase ID token verification failed unexpectedly.')
      response.status(500).json({
        status: 'error',
        message: 'Internal server error.',
      })
    }
  }
}

export const requireFirebaseAuth = createFirebaseAuthMiddleware({
  auth: firebaseAdminAuth,
  projectId: getFirebaseAdminSettings(config.nodeEnvironment)?.projectId,
})
