import { resolveApiOrigin } from './apiUrl'

const apiOrigin = resolveApiOrigin(import.meta.env.VITE_API_URL, import.meta.env.DEV)

export const apiBaseUrl = import.meta.env.DEV ? '/api' : `${apiOrigin}/api`

export function getApiUrl(path: string): string {
  const normalizedPath = path.replace(/^\/+/, '')
  return apiBaseUrl.startsWith('/')
    ? `${apiBaseUrl}/${normalizedPath}`
    : new URL(normalizedPath, `${apiBaseUrl}/`).toString()
}

export const apiHealthUrl = getApiUrl('health')
