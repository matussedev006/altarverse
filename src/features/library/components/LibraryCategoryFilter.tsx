import type { LibraryCategory } from '../../../types/content'
import { libraryCategories } from '../data/categories'

interface LibraryCategoryFilterProps {
  selected: 'Todas' | LibraryCategory
  onSelect: (category: 'Todas' | LibraryCategory) => void
}

export default function LibraryCategoryFilter({
  selected,
  onSelect,
}: LibraryCategoryFilterProps) {
  return (
    <div className="library-categories" aria-label="Filtrar por categoria">
      {libraryCategories.map((category) => (
        <button
          key={category}
          type="button"
          className={selected === category ? 'selected' : ''}
          aria-pressed={selected === category}
          onClick={() => onSelect(category)}
        >
          {category}
        </button>
      ))}
    </div>
  )
}
