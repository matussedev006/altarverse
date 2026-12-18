import { describe, expect, it } from 'vitest'
import { getFirebaseAdminSettings } from './firebaseAdminSettings.ts'

describe('Firebase Admin environment settings', () => {
  it('allows missing credentials in development', () => {
    expect(getFirebaseAdminSettings('development', {})).toBeUndefined()
  })

  it('requires all credentials in production without exposing values', () => {
    expect(() => getFirebaseAdminSettings('production', {})).toThrow(
      'Firebase Admin credentials are required in production.',
    )
  })

  it('rejects partial credentials in every environment', () => {
    expect(() =>
      getFirebaseAdminSettings('development', {
        FIREBASE_PROJECT_ID: 'test-project',
      }),
    ).toThrow('Firebase Admin credentials must be configured together.')
  })

  it('returns a complete credential set without logging or transforming it', () => {
    expect(getFirebaseAdminSettings('development', {
      FIREBASE_PROJECT_ID: 'test-project',
      FIREBASE_CLIENT_EMAIL: 'admin@test-project.iam.gserviceaccount.com',
      FIREBASE_PRIVATE_KEY: 'test-private-key',
    })).toEqual({
      projectId: 'test-project',
      clientEmail: 'admin@test-project.iam.gserviceaccount.com',
      privateKey: 'test-private-key',
    })
  })
})
