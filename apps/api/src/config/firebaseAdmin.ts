import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { config } from './env.ts'
import { getFirebaseAdminSettings } from './firebaseAdminSettings.ts'

const adminAppName = 'altarverse-admin'
const credentials = getFirebaseAdminSettings(config.nodeEnvironment)

function initializeFirebaseAdmin() {
  if (!credentials) {
    return null
  }

  const existingApp = getApps().find((app) => app.name === adminAppName)
  if (existingApp) {
    return existingApp
  }

  try {
    return initializeApp(
      {
        credential: cert({
          projectId: credentials.projectId,
          clientEmail: credentials.clientEmail,
          privateKey: credentials.privateKey.replace(/\\n/g, '\n'),
        }),
        projectId: credentials.projectId,
      },
      adminAppName,
    )
  } catch {
    throw new Error('Firebase Admin initialization failed. Check the credential configuration.')
  }
}

const firebaseAdminApp = initializeFirebaseAdmin()

export const firebaseAdminAuth = firebaseAdminApp ? getAuth(firebaseAdminApp) : null
