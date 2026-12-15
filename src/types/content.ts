export interface FeaturedWork {
  id: number
  title: string
  author: string
  category: string
  description: string
  accent: 'green' | 'blue' | 'gold'
  coverMark: string
}

export interface Reflection {
  id: number
  title: string
  author: string
  excerpt: string
  date: string
  category: string
  audio?: boolean
}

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
  category: LibraryCategory
  description: string
  keywords: string[]
  featured: boolean
  coverTheme: 'green' | 'blue' | 'gold' | 'sage'
  coverTitle: string
  coverSubtitle: string
  language: string
  publicationStatus?: 'Publicado' | 'Em preparação'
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
