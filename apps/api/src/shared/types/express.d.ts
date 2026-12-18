import type { AuthenticatedIdentity } from './authenticatedIdentity.ts'

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticatedIdentity
    }
  }
}

export {}
