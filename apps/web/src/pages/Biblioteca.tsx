import { useMemo, useState } from 'react'
import LibraryFeaturedWorks from '../features/library/components/LibraryFeaturedWorks'
import LibrarySearch from '../features/library/components/LibrarySearch'
import LibraryWorkCard from '../features/library/components/LibraryWorkCard'
import { usePublicWorks } from '../features/library/hooks/usePublicWorks'
import { ApiError } from '../services/apiClient'
import { toDisplayLibraryWork } from '../features/library/services/works'

export default function Biblioteca() {
  const [search, setSearch] = useState('')
  const {
    works,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    retry,
  } = usePublicWorks(20)
  const displayWorks = useMemo(() => works.map(toDisplayLibraryWork), [works])

  const filteredWorks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-PT')
    return displayWorks.filter((work) => {
      const searchableText = [
        work.title,
        work.author.name,
        work.description,
        ...work.keywords,
      ].join(' ').toLocaleLowerCase('pt-PT')
      return !query || searchableText.includes(query)
    })
  }, [displayWorks, search])

  const featuredWorks = displayWorks.slice(0, 3)
  const errorMessage =
    error instanceof ApiError
      ? error.status === 404
        ? 'Não existem obras publicadas disponíveis.'
        : error.message
      : error instanceof Error
        ? error.message
        : 'Não foi possível carregar a biblioteca.'

  return (
    <div className="library-page">
      <header className="library-header">
        <div className="container library-header-inner">
          <p className="eyebrow">Biblioteca AltarVerse</p>
          <h1>Uma biblioteca para <em>alimentar a fé.</em></h1>
          <p className="library-header-description">
            Descubra livros, testemunhos, poesias e estudos escritos para inspirar
            a caminhada espiritual e aproximar pessoas através da Palavra.
          </p>
        </div>
      </header>

      <div className="container">
        {!loading && featuredWorks.length > 0 ? (
          <LibraryFeaturedWorks works={featuredWorks} />
        ) : null}

        <section className="library-explore" aria-labelledby="library-explore-title">
          <div className="library-section-heading library-explore-heading">
            <div>
              <p className="eyebrow">Explorar biblioteca</p>
              <h2 id="library-explore-title">Encontre uma palavra para si</h2>
            </div>
            <span className="library-results-count" aria-live="polite">
              {filteredWorks.length} {filteredWorks.length === 1 ? 'obra' : 'obras'}
            </span>
          </div>

          <LibrarySearch value={search} onChange={setSearch} />

          {loading ? (
            <div className="library-empty" role="status" aria-live="polite">
              <h3>A carregar obras</h3>
              <p>Estamos a consultar a biblioteca publicada.</p>
            </div>
          ) : error ? (
            <div className="library-empty" role="alert">
              <h3>Não foi possível carregar a biblioteca</h3>
              <p>{errorMessage}</p>
              <button className="button button-ghost" type="button" onClick={retry}>
                Tentar novamente
              </button>
            </div>
          ) : filteredWorks.length > 0 ? (
            <div className="library-grid">
              {filteredWorks.map((work) => (
                <LibraryWorkCard key={work.id} work={work} />
              ))}
            </div>
          ) : (
            <div className="library-empty" role="status">
              <h3>Nenhuma obra encontrada</h3>
              <p>Tente outra palavra-chave ou volte a consultar a biblioteca.</p>
            </div>
          )}
          {hasMore && !loading && !error ? (
            <div className="library-load-more">
              <button
                className="button button-ghost"
                type="button"
                disabled={loadingMore}
                onClick={() => void loadMore()}
              >
                {loadingMore ? 'A carregar…' : 'Carregar mais obras'}
              </button>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}
