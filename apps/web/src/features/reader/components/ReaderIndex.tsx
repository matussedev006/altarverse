import { useState } from 'react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'
import type { PublicationVolume } from '../../../types/content'

interface ReaderIndexProps {
  workId: string
  volumes: PublicationVolume[]
  currentChapterId: string
  open: boolean
  onClose: () => void
  onSelectChapter: (chapterId: string) => void
}

export default function ReaderIndex({
  workId,
  volumes,
  currentChapterId,
  open,
  onClose,
  onSelectChapter,
}: ReaderIndexProps) {
  const [expandedVolumes, setExpandedVolumes] = useState(
    () => new Set(volumes.map((volume) => volume.id)),
  )

  function toggleVolume(volumeId: string) {
    setExpandedVolumes((current) => {
      const next = new Set(current)
      if (next.has(volumeId)) next.delete(volumeId)
      else next.add(volumeId)
      return next
    })
  }

  return (
    <aside
      className="reader-index"
      id="reader-index"
      aria-label="Índice da obra"
      aria-hidden={!open}
      hidden={!open}
    >
      <div className="reader-index-heading">
        <div>
          <p className="eyebrow">Navegar pela publicação</p>
          <h2>Índice</h2>
        </div>
        <button type="button" aria-label="Fechar índice" onClick={onClose}>
          <X size={19} aria-hidden="true" />
        </button>
      </div>
      <div className="reader-index-volumes">
        {volumes.map((volume) => {
          const expanded = expandedVolumes.has(volume.id)
          const listId = `reader-${workId}-${volume.id}`

          return (
            <details className="reader-index-volume" key={volume.id} open={expanded}>
              <summary
                aria-controls={listId}
                onClick={(event) => {
                  event.preventDefault()
                  toggleVolume(volume.id)
                }}
              >
                <span className="reader-volume-chevron" aria-hidden="true">
                  {expanded ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
                </span>
                {volume.title}
              </summary>
              <ol id={listId}>
                {volume.chapters.map((chapter, index) => (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      aria-current={chapter.id === currentChapterId ? 'page' : undefined}
                      onClick={() => onSelectChapter(chapter.id)}
                    >
                      <span>Capítulo {index + 1}</span>
                      <span>{chapter.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </details>
          )
        })}
      </div>
    </aside>
  )
}
