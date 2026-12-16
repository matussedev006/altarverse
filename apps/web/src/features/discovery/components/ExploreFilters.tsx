import { Search, X } from 'lucide-react'
import type { ExploreTheme } from '../data/exploreContent'

export type ExploreTypeFilter = 'all' | 'work' | 'reflection' | 'author'

interface ExploreFiltersProps {
  search: string
  selectedTheme: string
  selectedType: ExploreTypeFilter
  themes: ExploreTheme[]
  onSearchChange: (value: string) => void
  onThemeChange: (theme: string) => void
  onTypeChange: (type: ExploreTypeFilter) => void
}

const typeFilters: { value: ExploreTypeFilter; label: string }[] = [
  { value: 'all', label: 'Tudo' },
  { value: 'work', label: 'Obras' },
  { value: 'reflection', label: 'Reflexões' },
  { value: 'author', label: 'Autores' },
]

export default function ExploreFilters({
  search,
  selectedTheme,
  selectedType,
  themes,
  onSearchChange,
  onThemeChange,
  onTypeChange,
}: ExploreFiltersProps) {
  return (
    <div className="explore-filters">
      <div className="library-search" role="search">
        <label htmlFor="explore-search">Pesquisar conteúdos</label>
        <div className="library-search-control">
          <Search size={20} aria-hidden="true" />
          <input
            id="explore-search"
            type="search"
            value={search}
            placeholder="Título, descrição ou autor"
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {search ? (
            <button type="button" aria-label="Limpar pesquisa" onClick={() => onSearchChange('')}>
              <X size={18} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="explore-type-filters" role="group" aria-label="Filtrar por tipo de conteúdo">
        {typeFilters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            className={selectedType === filter.value ? 'selected' : ''}
            aria-pressed={selectedType === filter.value}
            onClick={() => onTypeChange(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="explore-theme-section">
        <p className="eyebrow">Descobrir por tema</p>
        <div className="explore-theme-list" role="group" aria-label="Filtrar por tema">
          <button
            type="button"
            className={selectedTheme === 'Todos' ? 'selected' : ''}
            aria-pressed={selectedTheme === 'Todos'}
            onClick={() => onThemeChange('Todos')}
          >
            Todos os temas
          </button>
          {themes.map((theme) => (
            <button
              key={theme.label}
              type="button"
              className={selectedTheme === theme.label ? 'selected' : ''}
              aria-pressed={selectedTheme === theme.label}
              onClick={() => onThemeChange(theme.label)}
            >
              {theme.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
