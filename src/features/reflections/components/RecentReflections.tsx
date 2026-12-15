import { Mic, MoveRight, Play } from 'lucide-react'
import SectionHeading from '../../../components/common/SectionHeading'
import type { Reflection } from '../../../types/content'

const reflections: Reflection[] = [
  { id: 1, title: 'Quando a esperança parece distante', author: 'Pessoa demonstrativa', excerpt: 'Há momentos em que a fé não elimina o silêncio, mas nos ensina a ouvir com mais atenção.', date: '12 de Dezembro', category: 'Esperança', audio: true },
  { id: 2, title: 'Pequenos sinais de graça', author: 'Pessoa demonstrativa', excerpt: 'A presença de Deus também aparece nas tarefas simples e nas pessoas que encontramos.', date: '9 de Dezembro', category: 'Vida quotidiana' },
  { id: 3, title: 'Aprender a descansar', author: 'Pessoa demonstrativa', excerpt: 'Descansar é confiar que o cuidado de Deus continua mesmo quando fazemos uma pausa.', date: '5 de Dezembro', category: 'Descanso', audio: true },
]

export default function RecentReflections() {
  return (
    <section className="section reflections-section" id="reflexoes">
      <div className="container">
        <SectionHeading eyebrow="Reflexões recentes" title="Palavras breves, significados duradouros" actionLabel="Todas as reflexões" actionHref="/reflexoes" />
        <div className="reflections-layout">
          <div className="reflection-list">
            {reflections.map((reflection) => (
              <article className="reflection-card" key={reflection.id}>
                {reflection.audio ? (
                  <button className="audio-button" type="button" aria-label={`Ouvir reflexão: ${reflection.title}`}>
                    <Play size={17} fill="currentColor" />
                  </button>
                ) : (
                  <span className="reflection-number">0{reflection.id}</span>
                )}
                <div>
                  <div className="reflection-meta">
                    <span>{reflection.category}</span>
                    <time>{reflection.date}</time>
                  </div>
                  <h3>{reflection.title}</h3>
                  <p>{reflection.excerpt}</p>
                  <span className="reflection-author">Por {reflection.author}</span>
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
