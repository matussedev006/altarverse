import { ArrowUpRight, BookOpen, Mic, PenLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getRecentExploreContent } from '../data/exploreContent'
import { formatReflectionDate } from '../../reflections/utils/formatReflectionDate'

const feedItems = getRecentExploreContent().slice(0, 5)

export default function CommunityFeed() {
  return (
    <section className="section community-feed-section" aria-labelledby="community-feed-title">
      <div className="container">
        <div className="community-feed-heading">
          <div>
            <p className="eyebrow">Início · Comunidade</p>
            <h2 id="community-feed-title">Novas palavras, partilhadas por autores</h2>
          </div>
          <p>Actualizações demonstrativas de obras e reflexões disponíveis na plataforma.</p>
        </div>

        <div className="community-feed-list">
          {feedItems.map((item) => {
            const isWork = item.type === 'work'
            const isAudio = item.type === 'reflection' && item.reflection.type === 'audio'
            const authorId =
              item.type === 'work' ? item.work.author.id : item.reflection.author.id

            return (
              <article className="community-feed-item" key={item.id}>
                <img
                  src={item.authorPhoto}
                  alt={`Fotografia ilustrativa do perfil demonstrativo ${item.authorName}`}
                  loading="lazy"
                />
                <div className="community-feed-copy">
                  <div className="community-feed-meta">
                    <span className={`community-feed-kind ${isWork ? 'kind-work' : isAudio ? 'kind-audio' : 'kind-written'}`}>
                      {isWork ? <BookOpen size={14} aria-hidden="true" /> : isAudio ? <Mic size={14} aria-hidden="true" /> : <PenLine size={14} aria-hidden="true" />}
                      {isWork ? 'Obra' : isAudio ? 'Reflexão em áudio' : 'Reflexão escrita'}
                    </span>
                    <time dateTime={item.publishedAt}>{formatReflectionDate(item.publishedAt)}</time>
                  </div>
                  <p className="community-feed-byline">
                    <Link to={`/comunidade#author-${authorId}`}>
                      {item.authorName}
                    </Link>
                    {isWork ? ` publicou uma obra em ${item.category}.` : ` partilhou uma reflexão sobre ${item.category.toLocaleLowerCase('pt-PT')}.`}
                  </p>
                  <h3>{item.title}</h3>
                  <p className="community-feed-description">{item.description}</p>
                  <Link className="community-feed-content-link" to={item.href}>
                    {isWork ? 'Conhecer obra' : 'Ver reflexão'}
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>

        <p className="community-feed-note">
          Este feed reúne dados de demonstração e não inclui seguir autores, gostos,
          comentários ou notificações sociais.
        </p>
      </div>
    </section>
  )
}
