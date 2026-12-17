// Runtime validation coverage for: API origin configuration and health connectivity.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resolveApiOrigin } from './apiUrl'

describe('resolveApiOrigin', () => {
  it('normalizes a valid backend origin', () => {
    expect(resolveApiOrigin('https://api.example.test/')).toBe('https://api.example.test')
  })

  it('uses the local backend default only when allowed', () => {
    expect(resolveApiOrigin(undefined, true)).toBe('http://localhost:3000')
    expect(() => resolveApiOrigin(undefined)).toThrow('VITE_API_URL is required')
  })

  it('rejects API paths to prevent appending /api twice', () => {
    expect(() => resolveApiOrigin('https://api.example.test/api')).toThrow(
      'without credentials, a path',
    )
  })
})

describe('checkApiHealth', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000')
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('returns a valid health response through the relative development proxy path', async () => {
    const fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'ok',
          service: 'altarverse-api',
          timestamp: '2026-06-01T10:00:00.000Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    const { checkApiHealth } = await import('../services/apiHealth')

    await expect(checkApiHealth()).resolves.toMatchObject({
      status: 'ok',
      service: 'altarverse-api',
    })
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/health',
      expect.objectContaining({ headers: { Accept: 'application/json' } }),
    )
  })

  it('reports network errors with connectivity guidance', async () => {
    vi.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'))
    const { checkApiHealth } = await import('../services/apiHealth')

    await expect(checkApiHealth()).rejects.toThrow('Verifique a URL, o proxy de desenvolvimento')
  })

  it('reports unsuccessful HTTP responses with their status code', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 503 }))
    const { checkApiHealth } = await import('../services/apiHealth')

    await expect(checkApiHealth()).rejects.toThrow('estado HTTP 503')
  })

  it('reports invalid JSON responses', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response('not json', { status: 200 }))
    const { checkApiHealth } = await import('../services/apiHealth')

    await expect(checkApiHealth()).rejects.toThrow('não é JSON válido')
  })

  it('rejects successful HTTP responses with an invalid health payload', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ status: 'down' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    const { checkApiHealth } = await import('../services/apiHealth')

    await expect(checkApiHealth()).rejects.toThrow('formato de health check inesperado')
  })
})
