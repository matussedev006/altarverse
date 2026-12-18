export interface FeaturedWork {
  id: number
  title: string
  author: string
  category: string
  description: string
  accent: 'green' | 'blue' | 'gold'
  coverMark: string
}

export type ReflectionCategory =
  | 'Esperança'
  | 'Vida quotidiana'
  | 'Descanso'
  | 'Oração'
  | 'Comunidade'
  | 'Palavra'

export interface ReflectionAuthor {
  id: number
  name: string
  photo: string
}

interface ReflectionBase {
  id: string
  title: string
  author: ReflectionAuthor
  excerpt: string
  publishedAt: string
  category: ReflectionCategory
}

export type Reflection =
  | (ReflectionBase & {
      type: 'written'
      fullContent: string[]
    })
  | (ReflectionBase & {
      type: 'audio'
      duration: string
      audioUrl?: string
    })

export type ReflectionTypeFilter = 'all' | Reflection['type']

export interface DemonstrationAuthor {
  id: number
  name: string
  biography: string
  works: number
  photo: string
  tone: 'green' | 'blue' | 'gold'
}

export type LibraryCategory =
  | 'Devocionais'
  | 'Testemunhos'
  | 'Estudos bíblicos'
  | 'Poesia cristã'
  | 'Histórias'
  | 'Reflexões e ensaios'

export interface LibraryWork {
  id: string
  title: string
  author: DemonstrationAuthor
  category: LibraryCategory | string
  description: string
  keywords: string[]
  featured: boolean
  coverTheme: 'green' | 'blue' | 'gold' | 'sage'
  coverTitle: string
  coverSubtitle: string
  language: string
  publicationStatus?: 'Publicado' | 'Em preparação'
  publishedAt?: string
  volumes: PublicationVolume[]
}

export interface PublicationVolume {
  id: string
  title: string
  chapters: PublicationChapter[]
}

export interface PublicationChapter {
  id: string
  title: string
  content: string[]
}

export type ReadingTheme = 'light' | 'dark' | 'sepia'
export type ReaderFontScale = 0 | 1 | 2 | 3 | 4
