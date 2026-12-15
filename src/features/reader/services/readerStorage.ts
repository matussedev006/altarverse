import type { ReadingTheme, ReaderFontScale } from '../../../types/content'

export interface ReadingProgress {
  workId: string
  chapterId: string
  scrollRatio: number
  updatedAt: string
}

export interface ReadingProgressRepository {
  get(workId: string): Promise<ReadingProgress | null>
  save(progress: ReadingProgress): Promise<void>
}

export interface ReaderPreferences {
  theme: ReadingTheme
  fontScale: ReaderFontScale
}

export const defaultReaderPreferences: ReaderPreferences = {
  theme: 'light',
  fontScale: 2,
}

const preferencesKey = 'altarverse:reader-preferences:v1'
const progressKey = (workId: string) =>
  `altarverse:reading-progress:v1:${encodeURIComponent(workId)}`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isReaderTheme(value: unknown): value is ReadingTheme {
  return value === 'light' || value === 'dark' || value === 'sepia'
}

function isReaderFontScale(value: unknown): value is ReaderFontScale {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0 && value <= 4
}

function parseJson(value: string, label: string): unknown {
  try {
    return JSON.parse(value) as unknown
  } catch (error) {
    throw new Error(`Não foi possível interpretar ${label} guardado localmente.`, { cause: error })
  }
}

export function loadReaderPreferences(): ReaderPreferences {
  let stored: string | null
  try {
    stored = localStorage.getItem(preferencesKey)
  } catch (error) {
    throw new Error('Não foi possível aceder às preferências locais do leitor.', { cause: error })
  }

  if (stored === null) return defaultReaderPreferences

  const parsed = parseJson(stored, 'as preferências')
  if (
    !isRecord(parsed) ||
    !isReaderTheme(parsed.theme) ||
    !isReaderFontScale(parsed.fontScale)
  ) {
    throw new Error('As preferências locais do leitor têm um formato inválido.')
  }

  return { theme: parsed.theme, fontScale: parsed.fontScale }
}

export function saveReaderPreferences(preferences: ReaderPreferences): void {
  try {
    localStorage.setItem(preferencesKey, JSON.stringify(preferences))
  } catch (error) {
    throw new Error('Não foi possível guardar as preferências do leitor.', { cause: error })
  }
}

export function isValidReadingProgress(value: unknown, workId: string): value is ReadingProgress {
  return (
    isRecord(value) &&
    value.workId === workId &&
    typeof value.chapterId === 'string' &&
    typeof value.scrollRatio === 'number' &&
    Number.isFinite(value.scrollRatio) &&
    value.scrollRatio >= 0 &&
    value.scrollRatio <= 1 &&
    typeof value.updatedAt === 'string'
  )
}

export const localReadingProgressRepository: ReadingProgressRepository = {
  async get(workId) {
    let stored: string | null
    try {
      stored = localStorage.getItem(progressKey(workId))
    } catch (error) {
      throw new Error('Não foi possível carregar o progresso de leitura local.', { cause: error })
    }

    if (stored === null) return null

    const parsed = parseJson(stored, 'o progresso de leitura')
    if (!isValidReadingProgress(parsed, workId)) {
      throw new Error('O progresso de leitura local tem um formato inválido.')
    }
    return parsed
  },

  async save(progress) {
    try {
      localStorage.setItem(progressKey(progress.workId), JSON.stringify(progress))
    } catch (error) {
      throw new Error('Não foi possível guardar o progresso de leitura local.', { cause: error })
    }
  },
}
