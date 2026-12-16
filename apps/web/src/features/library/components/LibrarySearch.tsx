import { Search, X } from 'lucide-react'

interface LibrarySearchProps {
  value: string
  onChange: (value: string) => void
}

export default function LibrarySearch({ value, onChange }: LibrarySearchProps) {
  return (
    <div className="library-search" role="search">
      <label htmlFor="library-search">Pesquisar obras</label>
      <div className="library-search-control">
        <Search size={20} aria-hidden="true" />
        <input
          id="library-search"
          type="search"
          value={value}
          placeholder="Título, autor ou palavra-chave"
          onChange={(event) => onChange(event.target.value)}
        />
        {value ? (
          <button type="button" aria-label="Limpar pesquisa" onClick={() => onChange('')}>
            <X size={18} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
