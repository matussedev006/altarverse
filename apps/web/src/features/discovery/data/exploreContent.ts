import { communityAuthors } from '../../community/data/communityAuthors'
import { libraryWorks } from '../../library/data/works'
import { reflections } from '../../reflections/data/reflections'
import type { CommunityAuthorProfile } from '../../community/data/communityAuthors'
import type { LibraryWork, Reflection } from '../../../types/content'

interface ExploreContentBase {
  id: string
  title: string
  description: string
  authorName: string
  authorPhoto: string
  category: string
  href: string
  searchableText: string
}

export type ExploreContent =
  | (ExploreContentBase & {
      type: 'work'
      publishedAt: string
      work: LibraryWork
    })
  | (ExploreContentBase & {
      type: 'reflection'
      publishedAt: string
      reflection: Reflection
    })
  | (ExploreContentBase & {
      type: 'author'
      author: CommunityAuthorProfile
    })

export type PublishedExploreContent = Extract<
  ExploreContent,
  { type: 'work' | 'reflection' }
>

export interface ExploreTheme {
  label: string
  terms: string[]
}

const works: ExploreContent[] = libraryWorks
  .filter((work): work is LibraryWork & { publishedAt: string } =>
    work.publicationStatus !== 'Em preparação' && Boolean(work.publishedAt),
  )
  .map((work) => ({
    id: `work-${work.id}`,
    type: 'work',
    title: work.title,
    description: work.description,
    authorName: work.author.name,
    authorPhoto: work.author.photo,
    category: work.category,
    href: `/biblioteca/${work.id}`,
    publishedAt: work.publishedAt,
    searchableText: [
      work.title,
      work.description,
      work.author.name,
      work.category,
      ...work.keywords,
    ].join(' '),
    work,
  }))

const reflectionContent: ExploreContent[] = reflections.map((reflection) => ({
  id: `reflection-${reflection.id}`,
  type: 'reflection',
  title: reflection.title,
  description: reflection.excerpt,
  authorName: reflection.author.name,
  authorPhoto: reflection.author.photo,
  category: reflection.category,
  href: `/reflexoes#reflexion-${reflection.id}`,
  publishedAt: reflection.publishedAt,
  searchableText: [
    reflection.title,
    reflection.excerpt,
    reflection.author.name,
    reflection.category,
    ...(reflection.type === 'written' ? reflection.fullContent : []),
  ].join(' '),
  reflection,
}))

const authorContent: ExploreContent[] = communityAuthors.map((author) => ({
  id: `author-${author.id}`,
  type: 'author',
  title: author.name,
  description: author.biography,
  authorName: author.name,
  authorPhoto: author.photo,
  category: 'Autor da comunidade',
  href: `/comunidade#author-${author.id}`,
  searchableText: [author.name, author.biography, ...author.interests].join(' '),
  author,
}))

export const exploreContent: ExploreContent[] = [
  ...works,
  ...reflectionContent,
  ...authorContent,
]

export const exploreThemes: ExploreTheme[] = [
  {
    label: 'Fé e espiritualidade',
    terms: ['fé', 'espiritual', 'oração', 'esperança', 'bíblia', 'palavra', 'devocional', 'graça'],
  },
  {
    label: 'Vida cristã',
    terms: ['vida', 'quotidiana', 'comunidade', 'acolhimento', 'descanso', 'pertença', 'presença', 'família'],
  },
  {
    label: 'Família e relacionamentos',
    terms: ['família', 'relacionamento', 'acolhimento', 'pertença', 'mesa partilhada'],
  },
  {
    label: 'Testemunhos',
    terms: ['testemunho', 'perseverança', 'renovação', 'provas'],
  },
  {
    label: 'Crescimento espiritual',
    terms: ['crescimento', 'formação espiritual', 'estudo', 'leitura atenta', 'prática da palavra'],
  },
]

function containsThemeTerm(item: ExploreContent, terms: string[]): boolean {
  const searchableText = item.searchableText.toLocaleLowerCase('pt-PT')
  return terms.some((term) => searchableText.includes(term.toLocaleLowerCase('pt-PT')))
}

export const availableExploreThemes = exploreThemes.filter((theme) =>
  exploreContent.some((item) => containsThemeTerm(item, theme.terms)),
)

export function getExploreHighlights(): ExploreContent[] {
  const highlightIds = [
    'work-luzes-no-caminho',
    'reflection-esperanca-distante',
    'author-1',
  ]
  return highlightIds
    .map((id) => exploreContent.find((item) => item.id === id))
    .filter((item): item is ExploreContent => item !== undefined)
}

export function getRecentExploreContent(): PublishedExploreContent[] {
  return exploreContent
    .filter(
      (item): item is PublishedExploreContent => item.type !== 'author',
    )
    .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))
}

export function matchesExploreTheme(item: ExploreContent, theme: ExploreTheme): boolean {
  return containsThemeTerm(item, theme.terms)
}
