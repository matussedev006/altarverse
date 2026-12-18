import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom'
import Brand from '../components/common/Brand'
import ReaderHeader from '../features/reader/components/ReaderHeader'
import ReaderIndex from '../features/reader/components/ReaderIndex'
import {
  defaultReaderPreferences,
  loadReaderPreferences,
  localReadingProgressRepository,
  isValidReadingProgress,
  saveReaderPreferences,
  type ReadingProgress,
  type ReaderPreferences,
} from '../features/reader/services/readerStorage'
import type {
  LibraryWork,
  PublicationChapter,
  PublicationVolume,
  ReaderFontScale,
  ReadingTheme,
} from '../types/content'
import { useWorkReading } from '../features/library/hooks/usePublicWork'
import { toDisplayLibraryWork } from '../features/library/services/works'
import { ApiError } from '../services/apiClient'

const readerFontScales: ReaderFontScale[] = [0, 1, 2, 3, 4]

interface ChapterEntry {
  chapter: PublicationChapter
  volume: PublicationVolume
  chapterNumber: number
  order: number
}

function isReaderNavigation(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'readerNavigation' in state &&
    state.readerNavigation === true
  )
}

function getResumeProgressFromNavigation(
  state: unknown,
  workId: string,
  chapterEntries: ChapterEntry[],
): ReadingProgress | null {
  if (
    typeof state !== 'object' ||
    state === null ||
    !('resumeProgress' in state)
  ) {
    return null
  }

  const progress = state.resumeProgress
  if (!isValidReadingProgress(progress, workId)) return null

  return chapterEntries.some((entry) => entry.chapter.id === progress.chapterId)
    ? progress
    : null
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback
}

function getScrollRatio(): number {
  const maximumScroll = document.documentElement.scrollHeight - window.innerHeight
  if (maximumScroll <= 0) return 0

  // A normalized document position remains meaningful across viewport sizes.
  return Math.min(1, Math.max(0, window.scrollY / maximumScroll))
}

function restoreScrollRatio(ratio: number): void {
  const maximumScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  window.scrollTo({ top: maximumScroll * ratio, behavior: 'auto' })
}

function ReaderError({
  work,
  title,
  description,
}: {
  work?: LibraryWork
  title: string
  description: string
}) {
  return (
    <div className="reader-app" data-reader-theme="light">
      <header className="reader-header reader-error-header">
        <Brand />
      </header>
      <main className="reader-error-content">
        <p className="eyebrow">Leitor AltarVerse</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <Link className="reader-back-link" to={work ? `/biblioteca/${work.id}` : '/biblioteca'}>
          <ArrowLeft size={17} aria-hidden="true" />
          {work ? 'Regressar aos detalhes da obra' : 'Regressar à Biblioteca'}
        </Link>
      </main>
    </div>
  )
}

export default function LeitorObra() {
  const { workId, chapterId } = useParams<{ workId: string; chapterId: string }>()
  const location = useLocation()
  const navigationType = useNavigationType()
  const navigate = useNavigate()
  const { reading, loading, error } = useWorkReading(workId)
  const work = reading ? toDisplayLibraryWork(reading.work) : undefined
  const readingVolumes = useMemo<PublicationVolume[]>(() => {
    if (!reading) return []

    const volumes: PublicationVolume[] = reading.volumes.map((volume) => ({
      id: volume.id,
      title: volume.title,
      chapters: volume.chapters.map((chapter) => ({
        id: chapter.id,
        title: chapter.title,
        content: [chapter.content],
      })),
    }))

    if (reading.independentChapters.length > 0) {
      volumes.push({
        id: 'independent-chapters',
        title: 'Capítulos independentes',
        chapters: reading.independentChapters.map((chapter) => ({
          id: chapter.id,
          title: chapter.title,
          content: [chapter.content],
        })),
      })
    }

    return volumes
  }, [reading])
  if (work && reading) work.volumes = readingVolumes

  const chapterEntries = useMemo<ChapterEntry[]>(
    () =>
      work
        ? readingVolumes.flatMap((volume) =>
            volume.chapters.map((chapter, index) => ({
              chapter,
              volume,
              chapterNumber: index + 1,
              order: 0,
            })),
          ).map((entry, index) => ({ ...entry, order: index }))
        : [],
    [readingVolumes, work],
  )
  const currentEntry =
    chapterId === '_'
      ? chapterEntries[0]
      : chapterEntries.find((entry) => entry.chapter.id === chapterId)
  const sameVolumeEntries = currentEntry
    ? chapterEntries.filter((entry) => entry.volume.id === currentEntry.volume.id)
    : []
  const sameVolumeIndex = currentEntry
    ? sameVolumeEntries.findIndex((entry) => entry.chapter.id === currentEntry.chapter.id)
    : -1
  const previousEntry =
    sameVolumeIndex > 0 ? sameVolumeEntries[sameVolumeIndex - 1] : undefined
  const nextEntry =
    sameVolumeIndex >= 0 && sameVolumeIndex < sameVolumeEntries.length - 1
      ? sameVolumeEntries[sameVolumeIndex + 1]
      : undefined
  const [initialSettings] = useState(() => {
    try {
      return { preferences: loadReaderPreferences(), error: '' }
    } catch (error) {
      return {
        preferences: defaultReaderPreferences,
        error: getErrorMessage(error, 'Não foi possível carregar as preferências do leitor.'),
      }
    }
  })
  const [preferences, setPreferences] = useState<ReaderPreferences>(initialSettings.preferences)
  const [indexOpen, setIndexOpen] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [resumeProgress, setResumeProgress] = useState<ReadingProgress | null>(null)
  const [storageMessage, setStorageMessage] = useState(initialSettings.error)

  const persistProgress = useCallback(async (
    currentWorkId: string,
    currentChapterId: string,
    scrollRatio: number,
  ) => {
    try {
      await localReadingProgressRepository.save({
        workId: currentWorkId,
        chapterId: currentChapterId,
        scrollRatio,
        updatedAt: new Date().toISOString(),
      })
      setStorageMessage('')
    } catch (error) {
      setStorageMessage(getErrorMessage(error, 'Não foi possível guardar o progresso de leitura.'))
    }
  }, [])

  useEffect(() => {
    if (!work || !currentEntry) return
    let active = true
    const activeWork = work
    const activeEntry = currentEntry
    const intentionalNavigation = isReaderNavigation(location.state)
    const navigationResume =
      navigationType === 'PUSH'
        ? getResumeProgressFromNavigation(location.state, activeWork.id, chapterEntries)
        : null

    async function restoreProgress() {
      try {
        const saved =
          navigationResume ?? await localReadingProgressRepository.get(activeWork.id)
        if (!active) return

        const savedEntry = saved
          ? chapterEntries.find((entry) => entry.chapter.id === saved.chapterId)
          : undefined
        if (saved && savedEntry && saved.chapterId === activeEntry.chapter.id) {
          setScrollProgress(saved.scrollRatio)
          setResumeProgress(null)
          requestAnimationFrame(() => restoreScrollRatio(saved.scrollRatio))
          return
        }

        if (saved && savedEntry && !intentionalNavigation) {
          setResumeProgress(saved)
          window.scrollTo({ top: 0, behavior: 'auto' })
          return
        }

        setResumeProgress(null)
        setScrollProgress(0)
        window.scrollTo({ top: 0, behavior: 'auto' })
        await persistProgress(activeWork.id, activeEntry.chapter.id, 0)
      } catch (error) {
        if (active) {
          setStorageMessage(getErrorMessage(error, 'Não foi possível carregar o progresso de leitura.'))
        }
      }
    }

    void restoreProgress()
    return () => {
      active = false
    }
  }, [
    chapterEntries,
    currentEntry,
    location.state,
    navigationType,
    persistProgress,
    work,
  ])

  useEffect(() => {
    if (!work || !currentEntry) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let latestRatio = getScrollRatio()

    const savePosition = () => {
      latestRatio = getScrollRatio()
      setScrollProgress(latestRatio)
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        void persistProgress(work.id, currentEntry.chapter.id, latestRatio)
      }, 500)
    }

    const flushPosition = () => {
      if (timer) clearTimeout(timer)
      void persistProgress(work.id, currentEntry.chapter.id, latestRatio)
    }

    window.addEventListener('scroll', savePosition, { passive: true })
    window.addEventListener('pagehide', flushPosition)
    return () => {
      window.removeEventListener('scroll', savePosition)
      window.removeEventListener('pagehide', flushPosition)
      if (timer) clearTimeout(timer)
    }
  }, [currentEntry, persistProgress, work])

  const updatePreferences = useCallback((next: ReaderPreferences) => {
    setPreferences(next)
    try {
      saveReaderPreferences(next)
      setStorageMessage('')
    } catch (error) {
      setStorageMessage(getErrorMessage(error, 'Não foi possível guardar as preferências do leitor.'))
    }
  }, [])

  const changeTheme = useCallback((theme: ReadingTheme) => {
    updatePreferences({ ...preferences, theme })
  }, [preferences, updatePreferences])

  const changeFontScale = useCallback((fontScale: ReaderPreferences['fontScale']) => {
    updatePreferences({ ...preferences, fontScale })
  }, [preferences, updatePreferences])

  const navigateToChapter = useCallback(async (targetChapterId: string) => {
    if (!work || !currentEntry) return
    await persistProgress(
      work.id,
      currentEntry.chapter.id,
      getScrollRatio(),
    )
    setResumeProgress(null)
    setIndexOpen(false)
    navigate(`/biblioteca/${work.id}/ler/${targetChapterId}`, {
      state: { readerNavigation: true },
    })
  }, [currentEntry, navigate, persistProgress, work])

  if (loading) {
    return (
      <ReaderError
        title="A carregar a obra…"
        description="Estamos a obter a versão publicada para leitura."
      />
    )
  }

  if (error) {
    const message =
      error instanceof ApiError && error.status === 401
        ? 'A sua sessão não permite esta leitura. Inicie sessão novamente.'
        : error instanceof ApiError && error.status === 404
          ? 'Esta obra não está publicada ou já não está disponível.'
          : error instanceof Error
            ? error.message
            : 'Não foi possível carregar o conteúdo da obra.'
    return (
      <ReaderError
        title="Não foi possível abrir a leitura."
        description={message}
      />
    )
  }

  if (!work) {
    return (
      <ReaderError
        title="Não encontrámos esta obra."
        description="A obra indicada não está disponível na Biblioteca."
      />
    )
  }

  if (!currentEntry) {
    return (
      <ReaderError
        work={work}
        title="Não encontrámos este capítulo."
        description="O capítulo indicado não existe nesta publicação."
      />
    )
  }

  const progressPercent = Math.round(scrollProgress * 100)
  const fontScaleIndex = readerFontScales.indexOf(preferences.fontScale)
  const savedChapter = resumeProgress
    ? chapterEntries.find((entry) => entry.chapter.id === resumeProgress.chapterId)
    : undefined

  return (
    <div
      className="reader-app"
      data-reader-theme={preferences.theme}
      data-reader-size={preferences.fontScale}
    >
      <ReaderHeader
        work={work}
        indexOpen={indexOpen}
        theme={preferences.theme}
        fontScale={preferences.fontScale}
        onToggleIndex={() => setIndexOpen((open) => !open)}
        onThemeChange={changeTheme}
        onDecreaseFont={() => changeFontScale(readerFontScales[Math.max(0, fontScaleIndex - 1)])}
        onResetFont={() => changeFontScale(defaultReaderPreferences.fontScale)}
        onIncreaseFont={() => changeFontScale(readerFontScales[Math.min(4, fontScaleIndex + 1)])}
        onNavigateAway={() => {
          void persistProgress(work.id, currentEntry.chapter.id, getScrollRatio())
        }}
      />
      <div className="reader-progress-wrap">
        <progress
          className="reader-progress"
          value={progressPercent}
          max={100}
          aria-label={`Progresso aproximado neste capítulo: ${progressPercent}%`}
        />
      </div>

      <ReaderIndex
        key={work.id}
        workId={work.id}
        volumes={work.volumes}
        currentChapterId={currentEntry.chapter.id}
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        onSelectChapter={(targetChapterId) => void navigateToChapter(targetChapterId)}
      />

      <main className="reader-main">
        <article className="reader-column">
          <header className="reader-chapter-heading">
            <p className="reader-volume-label">{currentEntry.volume.title}</p>
            <p className="eyebrow">Capítulo {currentEntry.chapterNumber}</p>
            <h1>{currentEntry.chapter.title}</h1>
            <p className="reader-byline">{work.title} <span aria-hidden="true">·</span> {work.author.name}</p>
          </header>

          {storageMessage ? (
            <p className="reader-storage-message" role="status">{storageMessage}</p>
          ) : null}

          {savedChapter ? (
            <div className="reader-resume" role="status">
              <p>
                O seu progresso anterior está em {savedChapter.volume.title}, capítulo{' '}
                {savedChapter.chapterNumber}: {savedChapter.chapter.title}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setResumeProgress(null)
                  navigate(`/biblioteca/${work.id}/ler/${savedChapter.chapter.id}`, {
                    state: { readerNavigation: true, resumeProgress },
                  })
                }}
              >
                Retomar leitura
              </button>
            </div>
          ) : null}

          <div className="reader-prose">
            {currentEntry.chapter.content.map((paragraph, index) => (
              <p key={`${currentEntry.chapter.id}-paragraph-${index}`}>{paragraph}</p>
            ))}
          </div>

          <nav className="reader-chapter-navigation" aria-label="Navegação entre capítulos">
            <button
              type="button"
              disabled={!previousEntry}
              onClick={() => previousEntry && void navigateToChapter(previousEntry.chapter.id)}
            >
              <ArrowLeft size={17} aria-hidden="true" />
              <span>
                <small>Capítulo anterior</small>
                <strong>{previousEntry?.chapter.title ?? 'Início da obra'}</strong>
              </span>
            </button>
            <button
              type="button"
              disabled={!nextEntry}
              onClick={() => nextEntry && void navigateToChapter(nextEntry.chapter.id)}
            >
              <span>
                <small>Capítulo seguinte</small>
                <strong>{nextEntry?.chapter.title ?? 'Fim da obra'}</strong>
              </span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </nav>
        </article>
      </main>
    </div>
  )
}
