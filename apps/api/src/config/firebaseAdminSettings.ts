export type FirebaseNodeEnvironment = 'development' | 'test' | 'production'

export interface FirebaseAdminSettings {
  projectId: string
  clientEmail: string
  privateKey: string
}

export function getFirebaseAdminSettings(
  nodeEnvironment: FirebaseNodeEnvironment,
  environment: NodeJS.ProcessEnv = process.env,
): FirebaseAdminSettings | undefined {
  const projectId = environment.FIREBASE_PROJECT_ID?.trim() || undefined
  const clientEmail = environment.FIREBASE_CLIENT_EMAIL?.trim() || undefined
  const privateKey = environment.FIREBASE_PRIVATE_KEY?.trim() || undefined
  const credentials = [projectId, clientEmail, privateKey]
  const configuredValues = credentials.filter((value) => value !== undefined).length

  if (nodeEnvironment === 'production' && configuredValues !== credentials.length) {
    throw new Error('Firebase Admin credentials are required in production.')
  }

  if (configuredValues !== 0 && configuredValues !== credentials.length) {
    throw new Error('Firebase Admin credentials must be configured together.')
  }

  return projectId && clientEmail && privateKey
    ? { projectId, clientEmail, privateKey }
    : undefined
}
