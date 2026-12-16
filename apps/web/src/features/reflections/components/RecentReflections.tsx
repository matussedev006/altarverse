import { Mic, MoveRight } from 'lucide-react'
import SectionHeading from '../../../components/common/SectionHeading'
import { reflections } from '../data/reflections'
import { formatReflectionDate } from '../utils/formatReflectionDate'

export default function RecentReflections() {
  const recentReflections = reflections.slice(0, 3)

  return (
    <section className="section reflections-section" id="reflexoes">
      <div className="container">
        <SectionHeading eyebrow="Reflexões recentes" title="Palavras breves, significados duradouros" actionLabel="Todas as reflexões" actionHref="/reflexoes" />
        <div className="reflections-layout">
          <div className="reflection-list">
            {recentReflections.map((reflection, index) => (
              <article className="reflection-card" key={reflection.id}>
                {reflection.type === 'audio' ? (
                  <span className="reflection-number reflection-audio-marker">
                    <Mic size={17} aria-hidden="true" />
                  </span>
                ) : (
                  <span className="reflection-number">{String(index + 1).padStart(2, '0')}</span>
                )}
                <div>
                  <div className="reflection-meta">
                    <span>{reflection.category}</span>
                    <span className="reflection-media-label">
                      {reflection.type === 'written'
                        ? 'Escrita'
                        : `Áudio · ${reflection.duration}`}
                    </span>
                    <time dateTime={reflection.publishedAt}>
                      {formatReflectionDate(reflection.publishedAt)}
                    </time>
                  </div>
                  <h3>{reflection.title}</h3>
                  <p>{reflection.excerpt}</p>
                  <span className="reflection-author">Por {reflection.author.name}</span>
                </div>
              </article>
            ))}
          </div>
          <aside className="audio-promo">
            <div className="audio-icon"><Mic size={28} /></div>
            <p className="eyebrow">Também em áudio</p>
            <h3>A tua voz pode chegar mais longe.</h3>
            <p>Grava uma reflexão ou partilha um pensamento que possa edificar outras pessoas.</p>
            <a href="/reflexoes">Conhecer reflexões em áudio <MoveRight size={18} /></a>
          </aside>
        </div>
      </div>
    </section>
  )
}
