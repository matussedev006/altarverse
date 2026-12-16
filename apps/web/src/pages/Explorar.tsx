import { useMemo, useState } from 'react'
import ExploreContentCard from '../features/discovery/components/ExploreContentCard'
import ExploreFilters, {
  type ExploreTypeFilter,
} from '../features/discovery/components/ExploreFilters'
import ExploreHighlightCard from '../features/discovery/components/ExploreHighlightCard'
import {
  availableExploreThemes,
  exploreContent,
  getExploreHighlights,
  getRecentExploreContent,
  matchesExploreTheme,
} from '../features/discovery/data/exploreContent'

const highlights = getExploreHighlights()
const recentContent = getRecentExploreContent()

export default function Explorar() {
  const [search, setSearch] = useState('')
  const [selectedTheme, setSelectedTheme] = useState('Todos')
  const [selectedType, setSelectedType] = useState<ExploreTypeFilter>('all')

  const filteredContent = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-PT')
    const activeTheme = availableExploreThemes.find(
      (theme) => theme.label === selectedTheme,
    )

    return exploreContent
      .filter((item) => {
        const matchesType = selectedType === 'all' || item.type === selectedType
        const matchesTheme = !activeTheme || matchesExploreTheme(item, activeTheme)
        const matchesSearch = !query ||
          item.searchableText.toLocaleLowerCase('pt-PT').includes(query)
        return matchesType && matchesTheme && matchesSearch
      })
      .sort((left, right) => {
        if (left.type === 'author' && right.type !== 'author') return 1
        if (left.type !== 'author' && right.type === 'author') return -1
        if (left.type !== 'author' && right.type !== 'author') {
          return right.publishedAt.localeCompare(left.publishedAt)
        }
        return left.title.localeCompare(right.title, 'pt-PT')
      })
  }, [search, selectedTheme, selectedType])

  const filteredRecentContent = recentContent.filter((item) => {
    const query = search.trim().toLocaleLowerCase('pt-PT')
    const activeTheme = availableExploreThemes.find(
      (theme) => theme.label === selectedTheme,
    )
    return (
      (selectedType === 'all' || item.type === selectedType) &&
      (!activeTheme || matchesExploreTheme(item, activeTheme)) &&
      (!query || item.searchableText.toLocaleLowerCase('pt-PT').includes(query))
    )
  })

  const hasActiveFilters = Boolean(search.trim()) ||
    selectedTheme !== 'Todos' ||
    selectedType !== 'all'

  function resetFilters() {
    setSearch('')
    setSelectedTheme('Todos')
    setSelectedType('all')
  }

  return (
    <div className="explore-page">
      <header className="explore-header">
        <div className="container explore-header-inner">
          <div className="explore-header-copy">
            <p className="eyebrow">Descoberta AltarVerse</p>
            <h1>Encontre palavras para o seu <em>caminho.</em></h1>
            <p>
              Obras, reflexões e autores reunidos para ajudar a descobrir novas
              perspectivas de fé e vida.
            </p>
          </div>
          <div className="explore-header-note" aria-hidden="true">
            <span>Leia</span>
            <span>Escute</span>
            <span>Conheça</span>
          </div>
        </div>
      </header>

      <div className="container explore-content">
        <ExploreFilters
          search={search}
          selectedTheme={selectedTheme}
          selectedType={selectedType}
          themes={availableExploreThemes}
          onSearchChange={setSearch}
          onThemeChange={setSelectedTheme}
          onTypeChange={setSelectedType}
        />

        {!hasActiveFilters ? (
          <section className="explore-highlights" aria-labelledby="explore-highlights-title">
            <div className="explore-section-heading">
              <div>
                <p className="eyebrow">Uma selecção da comunidade</p>
                <h2 id="explore-highlights-title">Vale a pena conhecer</h2>
              </div>
              <span>Obras · Reflexões · Autores</span>
            </div>
            <div className="explore-highlight-grid">
              {highlights.map((item, index) => (
                <ExploreHighlightCard
                  key={item.id}
                  item={item}
                  index={index}
                />
              ))}
            </div>
          </section>
        ) : null}

        {!hasActiveFilters && filteredRecentContent.length > 0 ? (
          <section className="explore-recent" aria-labelledby="explore-recent-title">
            <div className="explore-section-heading">
              <div>
                <p className="eyebrow">Novas publicações</p>
                <h2 id="explore-recent-title">Chegaram à comunidade</h2>
              </div>
              <span>Conteúdo demonstrativo · datas ilustrativas</span>
            </div>
            <div className="explore-recent-list">
              {filteredRecentContent.slice(0, 6).map((item) => (
                <ExploreContentCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : null}

        {hasActiveFilters ? (
          <section className="explore-results" aria-labelledby="explore-results-title">
            <div className="explore-section-heading">
              <div>
                <p className="eyebrow">
                  {selectedTheme === 'Todos' ? 'Resultados da descoberta' : selectedTheme}
                </p>
                <h2 id="explore-results-title">Conteúdos e pessoas</h2>
              </div>
              <span aria-live="polite">
                {filteredContent.length}{' '}
                {filteredContent.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </div>

            {filteredContent.length > 0 ? (
              <div className="explore-results-list">
                {filteredContent.map((item) => (
                  <ExploreContentCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="library-empty explore-empty" role="status">
                <h3>Não encontrámos conteúdos</h3>
                <p>Experimente outra pesquisa, tema ou tipo de publicação.</p>
                <button className="button button-ghost" type="button" onClick={resetFilters}>
                  Limpar pesquisa e filtros
                </button>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  )
}
