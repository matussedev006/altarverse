import { demonstrationAuthors } from './authors'
import { libraryWorks } from '../../library/data/works'
import { reflections } from '../../reflections/data/reflections'

export interface CommunityPublication {
  id: string
  title: string
  type: 'Obra' | 'Reflexão escrita' | 'Reflexão em áudio'
  href: string
  publishedAt?: string
}

export interface CommunityAuthorProfile {
  id: number
  name: string
  photo: string
  biography: string
  location?: string
  interests: string[]
  workCount: number
  reflectionCount: number
  publications: CommunityPublication[]
  featured: boolean
}

const profileDetails: Record<number, { interests: string[]; featured: boolean }> = {
  1: {
    interests: ['Esperança', 'Formação espiritual', 'Vida comunitária'],
    featured: true,
  },
  2: {
    interests: ['Fé', 'Testemunhos', 'Estudos bíblicos'],
    featured: true,
  },
  3: {
    interests: ['Poesia cristã', 'Graça', 'Memória'],
    featured: true,
  },
}

const establishedAuthors: CommunityAuthorProfile[] = demonstrationAuthors.map((author) => {
  const details = profileDetails[author.id]
  const works = libraryWorks.filter(
    (work) => work.author.id === author.id && work.publicationStatus !== 'Em preparação',
  )
  const authorReflections = reflections
    .filter((reflection) => reflection.author.id === author.id)
    .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))

  const publications: CommunityPublication[] = [
    ...authorReflections.slice(0, 2).map((reflection) => ({
      id: `reflection-${reflection.id}`,
      title: reflection.title,
      type: reflection.type === 'written' ? 'Reflexão escrita' as const : 'Reflexão em áudio' as const,
      href: `/reflexoes#reflexion-${reflection.id}`,
      publishedAt: reflection.publishedAt,
    })),
    ...works.slice(0, 2).map((work) => ({
      id: `work-${work.id}`,
      title: work.title,
      type: 'Obra' as const,
      href: `/biblioteca/${work.id}`,
    })),
  ]

  return {
    id: author.id,
    name: author.name,
    photo: author.photo,
    biography: author.biography,
    interests: details.interests,
    workCount: works.length,
    reflectionCount: authorReflections.length,
    publications,
    featured: details.featured,
  }
})

export const communityAuthors: CommunityAuthorProfile[] = [
  ...establishedAuthors,
  {
    id: 4,
    name: 'Rui C. — Perfil demonstrativo',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    biography: 'Interessa-se pela oração, pela escuta e por práticas de contemplação.',
    interests: ['Oração', 'Escuta', 'Contemplação'],
    workCount: 0,
    reflectionCount: 0,
    publications: [],
    featured: false,
  },
]
