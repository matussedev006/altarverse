import { Search, X } from 'lucide-react'

type AuthorSort = 'featured' | 'name' | 'publications'

interface AuthorDiscoveryFiltersProps {
  search: string
  selectedInterest: string
  interests: string[]
  sort: AuthorSort
  onSearchChange: (value: string) => void
  onInterestChange: (interest: string) => void
  onSortChange: (sort: AuthorSort) => void
}

export type { AuthorSort }

function isAuthorSort(value: string): value is AuthorSort {
  return value === 'featured' || value === 'name' || value === 'publications'
}

export default function AuthorDiscoveryFilters({
  search,
  selectedInterest,
  interests,
  sort,
  onSearchChange,
  onInterestChange,
  onSortChange,
}: AuthorDiscoveryFiltersProps) {
  return (
    <section className="community-filters" aria-label="Pesquisar e filtrar autores">
      <div className="library-search" role="search">
        <label htmlFor="community-author-search">Pesquisar autores</label>
        <div className="library-search-control">
          <Search size={20} aria-hidden="true" />
          <input
            id="community-author-search"
            type="search"
            value={search}
            placeholder="Nome, biografia ou área de interesse"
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

      <div className="community-filter-row">
        <div className="community-interest-filter" role="group" aria-label="Filtrar por interesse">
          <span className="community-filter-label">Áreas de interesse</span>
          <div className="library-categories">
            {['Todas', ...interests].map((interest) => (
              <button
                key={interest}
                type="button"
                className={selectedInterest === interest ? 'selected' : ''}
                aria-pressed={selectedInterest === interest}
                onClick={() => onInterestChange(interest)}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>

        <div className="community-sort">
          <label htmlFor="community-author-sort">Ordenar autores</label>
          <select
            id="community-author-sort"
            value={sort}
            onChange={(event) => {
              if (isAuthorSort(event.currentTarget.value)) {
                onSortChange(event.currentTarget.value)
              }
            }}
          >
            <option value="featured">Destaque</option>
            <option value="name">Nome A–Z</option>
            <option value="publications">Mais publicações</option>
          </select>
        </div>
      </div>
    </section>
  )
}
