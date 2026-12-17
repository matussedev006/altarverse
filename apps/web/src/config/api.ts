import { resolveApiOrigin } from './apiUrl'

const apiOrigin = resolveApiOrigin(import.meta.env.VITE_API_URL, import.meta.env.DEV)

export const apiHealthUrl = import.meta.env.DEV
  ? '/api/health'
  : new URL('/api/health', `${apiOrigin}/`).toString()
