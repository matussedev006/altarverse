import type { LibraryWork } from '../../../types/content'

interface LibraryWorkCoverProps {
  work: LibraryWork
  className?: string
}

export default function LibraryWorkCover({ work, className = '' }: LibraryWorkCoverProps) {
  return (
    <div
      className={`library-work-cover library-cover-${work.coverTheme} ${className}`.trim()}
      role="img"
      aria-label={`Capa demonstrativa da obra ${work.title}`}
    >
      <span className="library-cover-category">{work.category}</span>
      <div className="library-cover-composition" aria-hidden="true">
        <span className="library-cover-rule" />
        <strong>{work.coverTitle}</strong>
        <small>{work.coverSubtitle}</small>
      </div>
      <span className="library-cover-mark" aria-hidden="true">AV</span>
    </div>
  )
}
