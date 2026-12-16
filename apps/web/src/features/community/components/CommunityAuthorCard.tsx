import { BookOpen, Mic, PenLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatReflectionDate } from '../../reflections/utils/formatReflectionDate'
import type { CommunityAuthorProfile } from '../data/communityAuthors'

interface CommunityAuthorCardProps {
  author: CommunityAuthorProfile
}

export default function CommunityAuthorCard({ author }: CommunityAuthorCardProps) {
  return (
    <article className="community-author" id={`author-${author.id}`} tabIndex={-1}>
      <div className="community-author-photo">
        <img
          src={author.photo}
          alt={`Fotografia ilustrativa do perfil demonstrativo ${author.name}`}
          loading="lazy"
        />
        {author.featured ? <span>Em destaque</span> : null}
      </div>

      <div className="community-author-content">
        <div className="community-author-heading">
          <div>
            <p className="eyebrow">Perfil demonstrativo</p>
            <h3>{author.name}</h3>
          </div>
          <div className="community-author-counts" aria-label="Publicações">
            <span>
              <strong>{author.workCount}</strong>
              {author.workCount === 1 ? 'obra' : 'obras'}
            </span>
            <span>
              <strong>{author.reflectionCount}</strong>
              {author.reflectionCount === 1 ? 'reflexão' : 'reflexões'}
            </span>
          </div>
        </div>

        <p className="community-author-bio">{author.biography}</p>
        {author.location ? (
          <p className="community-author-location">{author.location}</p>
        ) : null}

        <div className="community-author-interests" aria-label="Áreas de interesse">
          {author.interests.map((interest) => (
            <span key={interest}>{interest}</span>
          ))}
        </div>

        <section className="community-author-publications" aria-label={`Publicações de ${author.name}`}>
          <h4>Publicações disponíveis</h4>
          {author.publications.length > 0 ? (
            <ul>
              {author.publications.map((publication) => (
                <li key={publication.id}>
                  <Link to={publication.href}>
                    {publication.type === 'Obra' ? (
                      <BookOpen size={16} aria-hidden="true" />
                    ) : publication.type === 'Reflexão em áudio' ? (
                      <Mic size={16} aria-hidden="true" />
                    ) : (
                      <PenLine size={16} aria-hidden="true" />
                    )}
                    <span>{publication.title}</span>
                    <small>
                      {publication.type}
                      {publication.publishedAt
                        ? ` · ${formatReflectionDate(publication.publishedAt)}`
                        : ''}
                    </small>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="community-author-no-publications">
              Ainda não existem publicações neste perfil demonstrativo.
            </p>
          )}
        </section>
      </div>
    </article>
  )
}
