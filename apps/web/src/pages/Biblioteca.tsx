import { useMemo, useState } from 'react'
import type { LibraryCategory } from '../types/content'
import LibraryCategoryFilter from '../features/library/components/LibraryCategoryFilter'
import LibraryFeaturedWorks from '../features/library/components/LibraryFeaturedWorks'
import LibrarySearch from '../features/library/components/LibrarySearch'
import LibraryWorkCard from '../features/library/components/LibraryWorkCard'
import { libraryWorks } from '../features/library/data/works'

export default function Biblioteca() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | LibraryCategory>('Todas')

  const filteredWorks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-PT')

    return libraryWorks.filter((work) => {
      const matchesCategory =
        selectedCategory === 'Todas' || work.category === selectedCategory
      const searchableText = [
        work.title,
        work.author.name,
        work.category,
        work.description,
        ...work.keywords,
      ].join(' ').toLocaleLowerCase('pt-PT')

      return matchesCategory && (!query || searchableText.includes(query))
    })
  }, [search, selectedCategory])

  const featuredWorks = libraryWorks.filter((work) => work.featured)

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
        <LibraryFeaturedWorks works={featuredWorks} />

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
          <LibraryCategoryFilter
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />

          {filteredWorks.length > 0 ? (
            <div className="library-grid">
              {filteredWorks.map((work) => (
                <LibraryWorkCard key={work.id} work={work} />
              ))}
            </div>
          ) : (
            <div className="library-empty" role="status">
              <h3>Nenhuma obra encontrada</h3>
              <p>Tente outra palavra-chave ou seleccione uma categoria diferente.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
