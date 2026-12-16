import { ArrowUpRight, BookOpen, Mic, PenLine, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import LibraryWorkCover from '../../library/components/LibraryWorkCover'
import { formatReflectionDate } from '../../reflections/utils/formatReflectionDate'
import type { ExploreContent } from '../data/exploreContent'

interface ExploreContentCardProps {
  item: ExploreContent
}

export default function ExploreContentCard({ item }: ExploreContentCardProps) {
  const kindLabel =
    item.type === 'work'
      ? 'Obra'
      : item.type === 'author'
        ? 'Autor'
        : item.reflection.type === 'audio'
          ? 'Reflexão em áudio'
          : 'Reflexão escrita'

  return (
    <article className={`explore-result-card explore-result-${item.type}`}>
      {item.type === 'work' ? (
        <LibraryWorkCover work={item.work} className="explore-result-cover" />
      ) : (
        <div className="explore-result-image">
          <img
            src={item.type === 'author' ? item.author.photo : item.reflection.author.photo}
            alt={`Fotografia ilustrativa do perfil demonstrativo ${item.authorName}`}
            loading="lazy"
          />
          <span className="explore-result-kind">
            {item.type === 'author'
              ? <UsersRound size={15} aria-hidden="true" />
              : item.reflection.type === 'audio'
                ? <Mic size={15} aria-hidden="true" />
                : <PenLine size={15} aria-hidden="true" />}
            {kindLabel}
          </span>
        </div>
      )}

      <div className="explore-result-copy">
        <div className="explore-result-meta">
          <span>{kindLabel}</span>
          <span>{item.category}</span>
          {item.type !== 'author' ? (
            <time dateTime={item.publishedAt}>{formatReflectionDate(item.publishedAt)}</time>
          ) : null}
        </div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <span className="explore-byline">Por {item.authorName}</span>
        <Link to={item.href} aria-label={`Abrir ${kindLabel.toLocaleLowerCase('pt-PT')}: ${item.title}`}>
          {item.type === 'work' ? 'Conhecer obra' : item.type === 'reflection' ? 'Ver reflexão' : 'Ver autor'}
          <ArrowUpRight size={16} aria-hidden="true" />
          {item.type === 'work' ? <BookOpen size={16} aria-hidden="true" /> : null}
        </Link>
      </div>
    </article>
  )
}
