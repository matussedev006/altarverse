export const DEFAULT_DEV_API_URL = 'http://localhost:3000'

export function resolveApiOrigin(
  value: string | undefined,
  allowDevelopmentDefault = false,
): string {
  const candidate = value?.trim() || (allowDevelopmentDefault ? DEFAULT_DEV_API_URL : '')

  if (!candidate) {
    throw new Error(
      'VITE_API_URL is required. Set it to the backend origin in the frontend environment.',
    )
  }

  let url: URL

  try {
    url = new URL(candidate)
  } catch {
    throw new Error(
      'VITE_API_URL must be an absolute HTTP(S) origin without a path such as /api.',
    )
  }

  if (
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'VITE_API_URL must be an HTTP(S) origin without credentials, a path, a query, or a fragment.',
    )
  }

  return url.origin
}
