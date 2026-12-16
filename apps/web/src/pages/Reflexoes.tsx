import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import ReflectionCard from '../features/reflections/components/ReflectionCard'
import ReflectionFilters from '../features/reflections/components/ReflectionFilters'
import { reflections } from '../features/reflections/data/reflections'
import type {
  ReflectionCategory,
  ReflectionTypeFilter,
} from '../types/content'

export default function Reflexoes() {
  const location = useLocation()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ReflectionCategory>('Todas')
  const [selectedType, setSelectedType] = useState<ReflectionTypeFilter>('all')

  useEffect(() => {
    if (!location.hash) return
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1))
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.hash])

  const filteredReflections = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('pt-PT')

    return reflections.filter((reflection) => {
      const matchesCategory =
        selectedCategory === 'Todas' || reflection.category === selectedCategory
      const matchesType = selectedType === 'all' || reflection.type === selectedType
      const searchableText = [
        reflection.title,
        reflection.excerpt,
        reflection.author.name,
        ...(reflection.type === 'written' ? reflection.fullContent : []),
      ].join(' ').toLocaleLowerCase('pt-PT')

      return (
        matchesCategory &&
        matchesType &&
        (!query || searchableText.includes(query))
      )
    })
  }, [search, selectedCategory, selectedType])

  function resetFilters() {
    setSearch('')
    setSelectedCategory('Todas')
    setSelectedType('all')
  }

  return (
    <div className="reflections-page">
      <header className="library-header reflections-header">
        <div className="container library-header-inner">
          <p className="eyebrow">Reflexões AltarVerse</p>
          <h1>Palavras que acompanham a <em>caminhada.</em></h1>
          <p className="library-header-description">
            Um espaço para encontrar pensamentos cristãos breves, escritos ou em
            áudio, partilhados por autores da comunidade.
          </p>
        </div>
      </header>

      <div className="container reflections-content">
        <section className="reflection-feed" aria-labelledby="reflection-feed-title">
          <div className="reflection-feed-heading">
            <div>
              <p className="eyebrow">Uma pausa para refletir</p>
              <h2 id="reflection-feed-title">Reflexões da comunidade</h2>
            </div>
            <span className="library-results-count" aria-live="polite">
              {filteredReflections.length}{' '}
              {filteredReflections.length === 1 ? 'reflexão' : 'reflexões'}
            </span>
          </div>

          <ReflectionFilters
            search={search}
            selectedCategory={selectedCategory}
            selectedType={selectedType}
            onSearchChange={setSearch}
            onCategoryChange={setSelectedCategory}
            onTypeChange={setSelectedType}
          />

          {filteredReflections.length > 0 ? (
            <div className="reflection-feed-list">
              {filteredReflections.map((reflection) => (
                <ReflectionCard key={reflection.id} reflection={reflection} />
              ))}
            </div>
          ) : (
            <div className="library-empty reflection-empty" role="status">
              <h3>Não encontrámos reflexões</h3>
              <p>Experimente outra pesquisa ou altere os filtros seleccionados.</p>
              <button className="button button-ghost" type="button" onClick={resetFilters}>
                Limpar pesquisa e filtros
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
