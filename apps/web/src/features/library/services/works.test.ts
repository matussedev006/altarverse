import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../services/apiClient', () => ({
  apiGet: vi.fn(),
}))

import { apiGet } from '../../../services/apiClient'
import {
  getPublicWork,
  getWorkReading,
  listPublicWorks,
} from './works'

const publicWork = {
  id: 'work-1',
  title: 'Obra publicada',
  description: 'Resumo público.',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-02T10:00:00.000Z',
  currentPublishedVersion: {
    versionNumber: 1,
    publishedAt: '2026-01-02T10:00:00.000Z',
  },
  author: {
    id: 'author-1',
    createdAt: '2025-01-01T10:00:00.000Z',
  },
}

describe('works frontend services', () => {
  beforeEach(() => {
    vi.mocked(apiGet).mockReset()
  })

  it('requests a bounded public works page', async () => {
    vi.mocked(apiGet).mockResolvedValue({
      items: [publicWork],
      pagination: { limit: 20, nextCursor: null },
    })

    await listPublicWorks({ limit: 20 })

    expect(apiGet).toHaveBeenCalledWith('works?limit=20')
  })

  it('includes an exclusive cursor when loading a later page', async () => {
    vi.mocked(apiGet).mockResolvedValue({
      items: [],
      pagination: { limit: 20, nextCursor: null },
    })

    await listPublicWorks({ limit: 20, cursor: 'work-1' })

    expect(apiGet).toHaveBeenCalledWith('works?limit=20&cursor=work-1')
  })

  it('validates public detail identifiers', async () => {
    await expect(getPublicWork('invalid id')).rejects.toThrow(
      'O identificador da obra é inválido.',
    )
    expect(apiGet).not.toHaveBeenCalled()
  })

  it('requests reading content as authenticated', async () => {
    vi.mocked(apiGet).mockResolvedValue({
      work: publicWork,
      volumes: [],
      independentChapters: [],
    })

    await getWorkReading('work-1')

    expect(apiGet).toHaveBeenCalledWith(
      'works/work-1/reading',
      { authenticated: true },
    )
  })
})
