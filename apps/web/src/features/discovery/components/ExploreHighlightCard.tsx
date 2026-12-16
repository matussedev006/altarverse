import { ArrowUpRight, BookOpen, Mic, PenLine, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import LibraryWorkCover from '../../library/components/LibraryWorkCover'
import type { ExploreContent } from '../data/exploreContent'

interface ExploreHighlightCardProps {
  item: ExploreContent
  index: number
}

export default function ExploreHighlightCard({
  item,
  index,
}: ExploreHighlightCardProps) {
  return (
    <article className={`explore-highlight explore-highlight-${index + 1}`}>
      {item.type === 'work' ? (
        <LibraryWorkCover work={item.work} className="explore-highlight-cover" />
      ) : (
        <div className={`explore-highlight-image explore-highlight-${item.type}`}>
          <img
            src={item.type === 'reflection' ? item.reflection.author.photo : item.author.photo}
            alt={`Fotografia ilustrativa do perfil demonstrativo ${item.authorName}`}
            loading="lazy"
          />
          <span className="explore-highlight-kind">
            {item.type === 'reflection'
              ? item.reflection.type === 'audio'
                ? <><Mic size={14} aria-hidden="true" /> Reflexão em áudio</>
                : <><PenLine size={14} aria-hidden="true" /> Reflexão escrita</>
              : <><UsersRound size={14} aria-hidden="true" /> Autora da comunidade</>}
          </span>
        </div>
      )}
      <div className="explore-highlight-copy">
        <p className="eyebrow">
          {item.type === 'work' ? item.category : item.type === 'reflection' ? item.category : 'Comunidade'}
        </p>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <span className="explore-byline">Por {item.authorName}</span>
        <Link to={item.href}>
          {item.type === 'work' ? <BookOpen size={16} aria-hidden="true" /> : null}
          {item.type === 'reflection' ? <PenLine size={16} aria-hidden="true" /> : null}
          {item.type === 'author' ? <UsersRound size={16} aria-hidden="true" /> : null}
          {item.type === 'work'
            ? 'Conhecer obra'
            : item.type === 'reflection'
              ? 'Ver reflexão'
              : 'Conhecer autora'}
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
