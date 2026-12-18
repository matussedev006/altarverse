import { beforeEach, describe, expect, it, vi } from 'vitest'

const prismaWork = vi.hoisted(() => ({
  findMany: vi.fn(),
  findFirst: vi.fn(),
}))

vi.mock('../../db/prisma.ts', () => ({
  prisma: {
    work: prismaWork,
  },
}))

import {
  findPublicWorkById,
  findPublicWorks,
  findPublishedWorkForReading,
} from './works.repository.ts'

describe('works repository public queries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    prismaWork.findMany.mockResolvedValue([])
    prismaWork.findFirst.mockResolvedValue(null)
  })

  it('filters archived works and requires a published current version', async () => {
    await findPublicWorks({ limit: 20 })

    expect(prismaWork.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        archivedAt: null,
        currentPublishedVersionId: { not: null },
        currentPublishedVersion: {
          is: { publicationStatus: 'PUBLISHED' },
        },
      }),
    }))
  })

  it('uses bounded keyset pagination and a stable order', async () => {
    await findPublicWorks({ limit: 25, cursor: 'work-previous' })

    expect(prismaWork.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ id: { gt: 'work-previous' } }),
      orderBy: { id: 'asc' },
      take: 26,
    }))
  })

  it('selects only public metadata for list and detail queries', async () => {
    await findPublicWorkById('work-1')

    const [query] = prismaWork.findFirst.mock.calls[0]
    expect(query.where).toMatchObject({
      id: 'work-1',
      archivedAt: null,
      currentPublishedVersion: {
        is: { publicationStatus: 'PUBLISHED' },
      },
    })
    expect(query.select).not.toHaveProperty('chapters')
    expect(query.select).not.toHaveProperty('reviewAssignments')
    expect(query.select.authorProfile.select).toEqual({
      id: true,
      createdAt: true,
    })
  })

  it('orders reading content and selects direct chapters separately', async () => {
    await findPublishedWorkForReading('work-1')

    const [query] = prismaWork.findFirst.mock.calls[0]
    const version = query.select.currentPublishedVersion.select
    expect(version.volumes.orderBy).toEqual([
      { position: 'asc' },
      { id: 'asc' },
    ])
    expect(version.volumes.select.chapters.orderBy).toEqual([
      { position: 'asc' },
      { id: 'asc' },
    ])
    expect(version.chapters).toMatchObject({
      where: { volumeId: null },
      orderBy: [{ position: 'asc' }, { id: 'asc' }],
    })
    expect(version).not.toHaveProperty('reviewAssignments')
  })
})
