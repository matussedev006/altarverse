import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { LibraryWork } from '../../../types/content'
import LibraryWorkCover from './LibraryWorkCover'

interface LibraryWorkCardProps {
  work: LibraryWork
  featured?: boolean
}

export default function LibraryWorkCard({ work, featured = false }: LibraryWorkCardProps) {
  return (
    <article className={`library-work-card ${featured ? 'library-work-card-featured' : ''}`}>
      <LibraryWorkCover work={work} />
      <div className="library-work-info">
        <span className="category-label">{work.category}</span>
        <h3>{work.title}</h3>
        <p className="library-work-author">{work.author.name}</p>
        <p className="library-work-description">{work.description}</p>
        <Link to={`/biblioteca/${work.id}`} aria-label={`Conhecer ${work.title}`}>
          Conhecer obra
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
