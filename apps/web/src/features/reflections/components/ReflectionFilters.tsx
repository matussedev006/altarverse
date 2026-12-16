import { Search, X } from 'lucide-react'
import type {
  ReflectionCategory,
  ReflectionTypeFilter,
} from '../../../types/content'
import { reflectionCategories } from '../data/reflections'

interface ReflectionFiltersProps {
  search: string
  selectedCategory: 'Todas' | ReflectionCategory
  selectedType: ReflectionTypeFilter
  onSearchChange: (value: string) => void
  onCategoryChange: (category: 'Todas' | ReflectionCategory) => void
  onTypeChange: (type: ReflectionTypeFilter) => void
}

const typeFilters: { value: ReflectionTypeFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'written', label: 'Escrita' },
  { value: 'audio', label: 'Áudio' },
]

export default function ReflectionFilters({
  search,
  selectedCategory,
  selectedType,
  onSearchChange,
  onCategoryChange,
  onTypeChange,
}: ReflectionFiltersProps) {
  return (
    <section className="reflection-filters" aria-label="Pesquisar e filtrar reflexões">
      <div className="library-search" role="search">
        <label htmlFor="reflection-search">Pesquisar reflexões</label>
        <div className="library-search-control">
          <Search size={20} aria-hidden="true" />
          <input
            id="reflection-search"
            type="search"
            value={search}
            placeholder="Título, conteúdo ou autor"
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {search ? (
            <button
              type="button"
              aria-label="Limpar pesquisa"
              onClick={() => onSearchChange('')}
            >
              <X size={18} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="reflection-filter-groups">
        <div className="reflection-filter-group" role="group" aria-label="Filtrar por categoria">
          <span className="reflection-filter-label">Categoria</span>
          <div className="library-categories">
            {reflectionCategories.map((category) => (
              <button
                key={category}
                type="button"
                className={selectedCategory === category ? 'selected' : ''}
                aria-pressed={selectedCategory === category}
                onClick={() => onCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="reflection-filter-group" role="group" aria-label="Filtrar por tipo">
          <span className="reflection-filter-label">Tipo</span>
          <div className="library-categories">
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
        </div>
      </div>
    </section>
  )
}
