import {
  publicWorkResponseSchema,
  publicWorksListResponseSchema,
  workReadingResponseSchema,
  type PublicWorkResponse,
  type PublicWorksListQuery,
  type PublicWorksListResponse,
  type WorkReadingChapter,
  type WorkReadingResponse,
} from '@altarverse/contracts'
import { WorkVersionStatus } from '../../generated/prisma/enums.ts'
import {
  findPublicWorkById,
  findPublicWorks,
  findPublishedWorkForReading,
  type PublicWorkRecord,
  type PublicWorkReadingRecord,
} from './works.repository.ts'

type PublicWorkSource = PublicWorkRecord | PublicWorkReadingRecord

function toPublicWork(record: PublicWorkSource): PublicWorkResponse | null {
  const version = record.currentPublishedVersion
  if (
    record.archivedAt !== null ||
    !version ||
    !record.currentPublishedVersionId ||
    version.id !== record.currentPublishedVersionId ||
    version.workId !== record.id ||
    version.publicationStatus !== WorkVersionStatus.PUBLISHED
  ) {
    return null
  }

  return publicWorkResponseSchema.parse({
    id: record.id,
    title: record.title,
    description: record.description,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    currentPublishedVersion: {
      versionNumber: version.versionNumber,
      publishedAt: version.publishedAt?.toISOString() ?? null,
    },
    author: {
      id: record.authorProfile.id,
      createdAt: record.authorProfile.createdAt.toISOString(),
    },
  })
}

function comparePosition(
  left: { id: string; position: number },
  right: { id: string; position: number },
): number {
  return left.position - right.position || left.id.localeCompare(right.id)
}

function toReadingChapter(chapter: {
  id: string
  title: string
  position: number
  content: string
}): WorkReadingChapter {
  return {
    id: chapter.id,
    title: chapter.title,
    position: chapter.position,
    content: chapter.content,
  }
}

export async function listPublicWorks(
  query: PublicWorksListQuery,
): Promise<PublicWorksListResponse> {
  const records = await findPublicWorks(query)
  const items: PublicWorkResponse[] = []

  for (const record of records) {
    const item = toPublicWork(record)
    if (item) items.push(item)
  }

  const hasMore = items.length > query.limit
  const pageItems = items.slice(0, query.limit)

  return publicWorksListResponseSchema.parse({
    items: pageItems,
    pagination: {
      limit: query.limit,
      nextCursor: hasMore ? pageItems.at(-1)?.id ?? null : null,
    },
  })
}

export async function getPublicWork(
  workId: string,
): Promise<PublicWorkResponse | null> {
  const record = await findPublicWorkById(workId)
  return record ? toPublicWork(record) : null
}

export async function getPublicWorkReading(
  workId: string,
): Promise<WorkReadingResponse | null> {
  const record = await findPublishedWorkForReading(workId)
  if (!record) return null

  const work = toPublicWork(record)
  const version = record.currentPublishedVersion
  if (!work || !version) return null

  return workReadingResponseSchema.parse({
    work,
    volumes: [...version.volumes].sort(comparePosition).map((volume) => ({
      id: volume.id,
      title: volume.title,
      position: volume.position,
      chapters: [...volume.chapters].sort(comparePosition).map(toReadingChapter),
    })),
    independentChapters: [...version.chapters]
      .sort(comparePosition)
      .map(toReadingChapter),
  })
}
