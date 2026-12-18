import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../config/firebase', () => ({
  firebaseAuth: { currentUser: null },
}))

import { apiGet } from './apiClient'

describe('apiGet', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('requests public endpoints without an authorization header', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    await expect(apiGet('works')).resolves.toEqual({ ok: true })

    const [, init] = vi.mocked(fetch).mock.calls[0]
    expect((init?.headers as Headers).get('Authorization')).toBeNull()
  })

  it('rejects authenticated requests without a Firebase user', async () => {
    await expect(apiGet('works/work-1/reading', { authenticated: true }))
      .rejects.toMatchObject({
        status: 401,
      })
  })
})
