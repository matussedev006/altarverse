import { BookOpen, List, Minus, Moon, Plus, RotateCcw, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from '../../../components/common/Brand'
import type { LibraryWork, ReadingTheme, ReaderFontScale } from '../../../types/content'

interface ReaderHeaderProps {
  work: LibraryWork
  indexOpen: boolean
  theme: ReadingTheme
  fontScale: ReaderFontScale
  onToggleIndex: () => void
  onThemeChange: (theme: ReadingTheme) => void
  onDecreaseFont: () => void
  onResetFont: () => void
  onIncreaseFont: () => void
  onNavigateAway: () => void
}

const themes: { value: ReadingTheme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'sepia', label: 'Sépia', icon: BookOpen },
]

export default function ReaderHeader({
  work,
  indexOpen,
  theme,
  fontScale,
  onToggleIndex,
  onThemeChange,
  onDecreaseFont,
  onResetFont,
  onIncreaseFont,
  onNavigateAway,
}: ReaderHeaderProps) {
  return (
    <header className="reader-header">
      <div className="reader-header-main">
        <Brand onClick={onNavigateAway} />
        <div className="reader-work-identity">
          <Link
            to={`/biblioteca/${work.id}`}
            aria-label="Regressar aos detalhes da obra"
            onClick={onNavigateAway}
          >
            Detalhes da obra
          </Link>
          <span title={`${work.title} — ${work.author.name}`}>
            {work.title} <span aria-hidden="true">·</span> {work.author.name}
          </span>
        </div>
        <button
          className="reader-index-toggle"
          type="button"
          aria-expanded={indexOpen}
          aria-controls="reader-index"
          onClick={onToggleIndex}
        >
          <List size={18} aria-hidden="true" />
          <span>Índice</span>
        </button>
      </div>
      <div className="reader-tools">
        <div className="reader-font-controls" role="group" aria-label="Tamanho do texto">
          <button
            type="button"
            aria-label="Diminuir tamanho do texto"
            disabled={fontScale === 0}
            onClick={onDecreaseFont}
          >
            <Minus size={16} aria-hidden="true" />
            <span>A</span>
          </button>
          <button
            type="button"
            aria-label="Restaurar tamanho inicial do texto"
            onClick={onResetFont}
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Aumentar tamanho do texto"
            disabled={fontScale === 4}
            onClick={onIncreaseFont}
          >
            <span>A</span>
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="reader-theme-controls" role="group" aria-label="Tema de leitura">
          {themes.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={theme === value}
              aria-label={`Tema ${label.toLocaleLowerCase('pt-PT')}`}
              onClick={() => onThemeChange(value)}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
