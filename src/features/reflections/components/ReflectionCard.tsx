import { Mic } from 'lucide-react'
import type { Reflection } from '../../../types/content'
import { formatReflectionDate } from '../utils/formatReflectionDate'

interface ReflectionCardProps {
  reflection: Reflection
}

export default function ReflectionCard({ reflection }: ReflectionCardProps) {
  return (
    <article
      className="reflection-feed-card"
      id={`reflexion-${reflection.id}`}
      tabIndex={-1}
    >
      <header className="reflection-feed-card-header">
        <div className="reflection-feed-author">
          <img
            src={reflection.author.photo}
            alt={`Fotografia ilustrativa do perfil demonstrativo ${reflection.author.name}`}
            loading="lazy"
          />
          <div>
            <p className="reflection-author-name">{reflection.author.name}</p>
            <time dateTime={reflection.publishedAt}>
              {formatReflectionDate(reflection.publishedAt)}
            </time>
          </div>
        </div>
        <div className="reflection-feed-meta">
          <span className="reflection-category">{reflection.category}</span>
          <span className="reflection-type">
            {reflection.type === 'written' ? 'Escrita' : 'Áudio'}
          </span>
        </div>
      </header>

      <div className="reflection-feed-content">
        <h2>{reflection.title}</h2>
        <p className="reflection-feed-excerpt">{reflection.excerpt}</p>

        {reflection.type === 'written' ? (
          <details className="reflection-full-content">
            <summary>Ler reflexão completa</summary>
            <div>
              {reflection.fullContent.map((paragraph, index) => (
                <p key={`${reflection.id}-paragraph-${index}`}>{paragraph}</p>
              ))}
            </div>
          </details>
        ) : reflection.audioUrl ? (
          <div className="reflection-audio-player">
            <audio controls preload="none" src={reflection.audioUrl}>
              O navegador não suporta a reprodução deste áudio.
            </audio>
            <span>Duração: {reflection.duration}</span>
          </div>
        ) : (
          <p className="reflection-audio-unavailable">
            <Mic size={16} aria-hidden="true" />
            Áudio · {reflection.duration} · ficheiro não disponível nesta demonstração
          </p>
        )}
      </div>
    </article>
  )
}
