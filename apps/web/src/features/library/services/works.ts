import {
  idSchema,
  publicWorkResponseSchema,
  publicWorksListResponseSchema,
  workReadingResponseSchema,
  type PublicWorkResponse,
  type PublicWorksListQuery,
} from '@altarverse/contracts'
import { apiGet } from '../../../services/apiClient'
import type { LibraryWork } from '../../../types/content'

export function toDisplayLibraryWork(work: PublicWorkResponse): LibraryWork {
  return {
    id: work.id,
    title: work.title,
    author: {
      id: 0,
      name: `Perfil público ${work.author.id}`,
      biography: 'A apresentação pública detalhada deste autor ainda não está disponível.',
      works: 0,
      photo: '',
      tone: 'green',
    },
    category: 'Obras publicadas',
    description: work.description,
    keywords: [],
    featured: false,
    coverTheme: 'green',
    coverTitle: work.title,
    coverSubtitle: 'Obra publicada',
    language: 'Não especificado',
    publicationStatus: 'Publicado',
    publishedAt: work.currentPublishedVersion.publishedAt ?? work.createdAt,
    volumes: [],
  }
}

export async function listPublicWorks(
  query: PublicWorksListQuery = { limit: 20 },
) {
  const parameters = new URLSearchParams({ limit: String(query.limit ?? 20) })
  if (query.cursor) parameters.set('cursor', query.cursor)

  const response = await apiGet(`works?${parameters.toString()}`)
  return publicWorksListResponseSchema.parse(response)
}

export async function getPublicWork(workId: string) {
  const validatedId = idSchema.safeParse(workId)
  if (!validatedId.success) {
    throw new Error('O identificador da obra é inválido.')
  }

  const response = await apiGet(`works/${encodeURIComponent(validatedId.data)}`)
  return publicWorkResponseSchema.parse(response)
}

export async function getWorkReading(workId: string) {
  const validatedId = idSchema.safeParse(workId)
  if (!validatedId.success) {
    throw new Error('O identificador da obra é inválido.')
  }

  const response = await apiGet(
    `works/${encodeURIComponent(validatedId.data)}/reading`,
    { authenticated: true },
  )
  return workReadingResponseSchema.parse(response)
}
