import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import AuthorDiscoveryFilters, {
  type AuthorSort,
} from '../features/community/components/AuthorDiscoveryFilters'
import CommunityAuthorCard from '../features/community/components/CommunityAuthorCard'
import { communityAuthors } from '../features/community/data/communityAuthors'

export default function Comunidade() {
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [selectedInterest, setSelectedInterest] = useState('Todas')
  const [sort, setSort] = useState<AuthorSort>('featured')
  const interests = useMemo(
    () =>
      [...new Set(communityAuthors.flatMap((author) => author.interests))]
        .sort((left, right) => left.localeCompare(right, 'pt-PT')),
    [],
  )

  const filteredAuthors = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-PT')

    return communityAuthors
      .filter((author) => {
        const matchesInterest =
          selectedInterest === 'Todas' || author.interests.includes(selectedInterest)
        const searchableText = [
          author.name,
          author.biography,
          ...author.interests,
        ].join(' ').toLocaleLowerCase('pt-PT')

        return matchesInterest && (!query || searchableText.includes(query))
      })
      .sort((left, right) => {
        if (sort === 'publications') {
          const publicationDifference =
            right.workCount + right.reflectionCount - left.workCount - left.reflectionCount
          if (publicationDifference !== 0) return publicationDifference
        }
        if (sort === 'featured' && left.featured !== right.featured) {
          return Number(right.featured) - Number(left.featured)
        }
        return left.name.localeCompare(right.name, 'pt-PT')
      })
  }, [search, selectedInterest, sort])

  useEffect(() => {
    if (!location.hash) return
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.hash])

  const featuredAuthors =
    sort === 'featured' ? filteredAuthors.filter((author) => author.featured) : []
  const otherAuthors =
    sort === 'featured'
      ? filteredAuthors.filter((author) => !author.featured)
      : filteredAuthors

  return (
    <div className="community-page">
      <header className="library-header community-header">
        <div className="container library-header-inner">
          <p className="eyebrow">Comunidade AltarVerse</p>
          <h1>Vozes diferentes, uma caminhada <em>partilhada.</em></h1>
          <p className="library-header-description">
            Conheça as pessoas por detrás das palavras: autores com histórias,
            interesses e formas próprias de partilhar a fé.
          </p>
        </div>
      </header>

      <div className="container community-content">
        <section className="community-directory" aria-labelledby="community-directory-title">
          <div className="community-directory-heading">
            <div>
              <p className="eyebrow">Pessoas e percursos</p>
              <h2 id="community-directory-title">Descobrir autores</h2>
            </div>
            <span className="library-results-count" aria-live="polite">
              {filteredAuthors.length}{' '}
              {filteredAuthors.length === 1 ? 'perfil' : 'perfis'}
            </span>
          </div>

          <AuthorDiscoveryFilters
            search={search}
            selectedInterest={selectedInterest}
            interests={interests}
            sort={sort}
            onSearchChange={setSearch}
            onInterestChange={setSelectedInterest}
            onSortChange={setSort}
          />

          {filteredAuthors.length > 0 ? (
            <div className="community-author-sections">
              {featuredAuthors.length > 0 ? (
                <section aria-labelledby="community-featured-title">
                  <h3 id="community-featured-title" className="community-group-title">
                    Autores em destaque
                  </h3>
                  <div className="community-author-list">
                    {featuredAuthors.map((author) => (
                      <CommunityAuthorCard key={author.id} author={author} />
                    ))}
                  </div>
                </section>
              ) : null}

              {otherAuthors.length > 0 ? (
                <section aria-labelledby="community-more-title">
                  <h3 id="community-more-title" className="community-group-title">
                    {sort === 'featured' ? 'Mais vozes para conhecer' : 'Autores'}
                  </h3>
                  <div className="community-author-list">
                    {otherAuthors.map((author) => (
                      <CommunityAuthorCard key={author.id} author={author} />
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          ) : (
            <div className="library-empty community-empty" role="status">
              <h3>Não encontrámos autores</h3>
              <p>Experimente outra pesquisa ou seleccione uma área de interesse diferente.</p>
              <button
                className="button button-ghost"
                type="button"
                onClick={() => {
                  setSearch('')
                  setSelectedInterest('Todas')
                }}
              >
                Limpar pesquisa e filtro
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
