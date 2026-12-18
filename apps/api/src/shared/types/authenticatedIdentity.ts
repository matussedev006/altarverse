export interface AuthenticatedIdentity {
  uid: string
  email?: string
  emailVerified: boolean
  authTime?: number
}
