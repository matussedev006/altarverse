import { beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  PublicWorkRecord,
  PublicWorkReadingRecord,
} from './works.repository.ts'

const repository = vi.hoisted(() => ({
  findPublicWorks: vi.fn(),
  findPublicWorkById: vi.fn(),
  findPublishedWorkForReading: vi.fn(),
}))

vi.mock('./works.repository.ts', () => repository)

import {
  getPublicWork,
  getPublicWorkReading,
  listPublicWorks,
} from './works.service.ts'

const timestamp = new Date('2026-12-17T10:00:00.000Z')

function makeWork(
  options: {
    id?: string
    archivedAt?: Date | null
    currentVersion?: Partial<
      NonNullable<PublicWorkRecord['currentPublishedVersion']>
    > | null
    currentPublishedVersionId?: string | null
  } = {},
): PublicWorkRecord {
  const id = options.id ?? 'work-1'
  const version = options.currentVersion === null
    ? null
    : {
        id: `${id}-version-1`,
        workId: id,
        publicationStatus: 'PUBLISHED' as const,
        versionNumber: 1,
        publishedAt: timestamp,
        ...options.currentVersion,
      }

  return {
    id,
    currentPublishedVersionId: options.currentPublishedVersionId === undefined
      ? version?.id ?? null
      : options.currentPublishedVersionId,
    title: 'A obra',
    description: 'Descrição pública.',
    archivedAt: options.archivedAt ?? null,
    createdAt: timestamp,
    updatedAt: timestamp,
    authorProfile: {
      id: `${id}-author`,
      createdAt: timestamp,
    },
    currentPublishedVersion: version,
  }
}

function makeReadingWork(): PublicWorkReadingRecord {
  const work = makeWork()
  const version = work.currentPublishedVersion
  if (!version) throw new Error('Test fixture requires a current version.')

  return {
    ...work,
    currentPublishedVersion: {
      ...version,
      volumes: [
        {
          id: 'volume-2',
          title: 'Volume 2',
          position: 2,
          chapters: [{
            id: 'volume-2-chapter-2',
            title: 'Capítulo 2',
            position: 2,
            content: 'Texto do capítulo 2.',
          }, {
            id: 'volume-2-chapter-1',
            title: 'Capítulo 1',
            position: 1,
            content: 'Texto do capítulo 1.',
          }],
        },
        {
          id: 'volume-1',
          title: 'Volume 1',
          position: 1,
          chapters: [{
            id: 'volume-1-chapter-1',
            title: 'Capítulo 1',
            position: 1,
            content: 'Texto do volume 1.',
          }],
        },
      ],
      chapters: [{
        id: 'independent-2',
        title: 'Capítulo independente 2',
        position: 2,
        content: 'Texto independente 2.',
      }, {
        id: 'independent-1',
        title: 'Capítulo independente 1',
        position: 1,
        content: 'Texto independente 1.',
      }],
    },
  }
}

describe('works service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('filters archived, unpublished, and inconsistent work references', async () => {
    repository.findPublicWorks.mockResolvedValue([
      makeWork({ id: 'visible' }),
      makeWork({ id: 'archived', archivedAt: timestamp }),
      makeWork({ id: 'no-version', currentVersion: null }),
      makeWork({
        id: 'wrong-work',
        currentVersion: { workId: 'another-work' },
      }),
      makeWork({
        id: 'wrong-pointer',
        currentPublishedVersionId: 'different-version',
      }),
      makeWork({
        id: 'in-review',
        currentVersion: { publicationStatus: 'PENDING_REVIEW' },
      }),
    ])

    const response = await listPublicWorks({ limit: 20 })

    expect(response.items.map((item) => item.id)).toEqual(['visible'])
    expect(response.items[0]).not.toHaveProperty('currentPublishedVersionId')
    expect(response.items[0].currentPublishedVersion).not.toHaveProperty('publicationStatus')
    expect(response.items[0].author).not.toHaveProperty('firebaseUid')
    expect(response.items[0]).not.toHaveProperty('chapters')
  })

  it('returns a stable cursor after a bounded page', async () => {
    repository.findPublicWorks.mockResolvedValue([
      makeWork({ id: 'work-a' }),
      makeWork({ id: 'work-b' }),
      makeWork({ id: 'work-c' }),
    ])

    const response = await listPublicWorks({ limit: 2, cursor: 'work-before' })

    expect(repository.findPublicWorks).toHaveBeenCalledWith({
      limit: 2,
      cursor: 'work-before',
    })
    expect(response.items.map((item) => item.id)).toEqual(['work-a', 'work-b'])
    expect(response.pagination).toEqual({ limit: 2, nextCursor: 'work-b' })
  })

  it('hides unavailable works for public detail lookups', async () => {
    repository.findPublicWorkById.mockResolvedValue(
      makeWork({ id: 'archived', archivedAt: timestamp }),
    )

    await expect(getPublicWork('archived')).resolves.toBeNull()
  })

  it('returns only published reading content with sorted, separate sequences', async () => {
    repository.findPublishedWorkForReading.mockResolvedValue(makeReadingWork())

    const response = await getPublicWorkReading('work-1')

    expect(response?.volumes.map((volume) => volume.id)).toEqual([
      'volume-1',
      'volume-2',
    ])
    expect(response?.volumes[1].chapters.map((chapter) => chapter.position)).toEqual([1, 2])
    expect(response?.independentChapters.map((chapter) => chapter.position)).toEqual([1, 2])
    expect(response).not.toHaveProperty('versions')
    expect(response?.work.currentPublishedVersion).not.toHaveProperty('publicationStatus')
  })

  it.each([
    'DRAFT',
    'PENDING_REVIEW',
    'CHANGES_REQUESTED',
    'REJECTED',
    'ARCHIVED',
  ] as const)(
    'does not serve reading content with current status %s',
    async (publicationStatus) => {
      const work = makeReadingWork()
      const version = work.currentPublishedVersion
      if (!version) throw new Error('Test fixture requires a current version.')
      repository.findPublishedWorkForReading.mockResolvedValue({
        ...work,
        currentPublishedVersion: { ...version, publicationStatus },
      })

      await expect(getPublicWorkReading('work-1')).resolves.toBeNull()
    },
  )
})
