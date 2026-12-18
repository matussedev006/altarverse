import type { PublicWorksListQuery } from '@altarverse/contracts'
import { WorkVersionStatus } from '../../generated/prisma/enums.ts'
import type { Prisma } from '../../generated/prisma/client.ts'
import { prisma } from '../../db/prisma.ts'

const publicWorkFilter = {
  archivedAt: null,
  currentPublishedVersionId: { not: null },
  currentPublishedVersion: {
    is: { publicationStatus: WorkVersionStatus.PUBLISHED },
  },
} satisfies Prisma.WorkWhereInput

const publicWorkSelect = {
  id: true,
  currentPublishedVersionId: true,
  title: true,
  description: true,
  archivedAt: true,
  createdAt: true,
  updatedAt: true,
  authorProfile: {
    select: {
      id: true,
      createdAt: true,
    },
  },
  currentPublishedVersion: {
    select: {
      id: true,
      workId: true,
      publicationStatus: true,
      versionNumber: true,
      publishedAt: true,
    },
  },
} satisfies Prisma.WorkSelect

const readingWorkSelect = {
  ...publicWorkSelect,
  currentPublishedVersion: {
    select: {
      id: true,
      workId: true,
      publicationStatus: true,
      versionNumber: true,
      publishedAt: true,
      volumes: {
        orderBy: [{ position: 'asc' }, { id: 'asc' }],
        select: {
          id: true,
          title: true,
          position: true,
          chapters: {
            orderBy: [{ position: 'asc' }, { id: 'asc' }],
            select: {
              id: true,
              title: true,
              position: true,
              content: true,
            },
          },
        },
      },
      chapters: {
        where: { volumeId: null },
        orderBy: [{ position: 'asc' }, { id: 'asc' }],
        select: {
          id: true,
          title: true,
          position: true,
          content: true,
        },
      },
    },
  },
} satisfies Prisma.WorkSelect

export type PublicWorkRecord = Prisma.WorkGetPayload<{
  select: typeof publicWorkSelect
}>

export type PublicWorkReadingRecord = Prisma.WorkGetPayload<{
  select: typeof readingWorkSelect
}>

export async function findPublicWorks(
  query: PublicWorksListQuery,
): Promise<PublicWorkRecord[]> {
  const where: Prisma.WorkWhereInput = {
    ...publicWorkFilter,
    ...(query.cursor ? { id: { gt: query.cursor } } : {}),
  }

  return prisma.work.findMany({
    where,
    orderBy: { id: 'asc' },
    take: query.limit + 1,
    select: publicWorkSelect,
  })
}

export async function findPublicWorkById(
  workId: string,
): Promise<PublicWorkRecord | null> {
  return prisma.work.findFirst({
    where: {
      ...publicWorkFilter,
      id: workId,
    },
    select: publicWorkSelect,
  })
}

export async function findPublishedWorkForReading(
  workId: string,
): Promise<PublicWorkReadingRecord | null> {
  return prisma.work.findFirst({
    where: {
      ...publicWorkFilter,
      id: workId,
    },
    select: readingWorkSelect,
  })
}
