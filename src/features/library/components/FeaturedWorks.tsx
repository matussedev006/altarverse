import { ArrowUpRight } from 'lucide-react'
import SectionHeading from '../../../components/common/SectionHeading'
import type { FeaturedWork } from '../../../types/content'

const works: FeaturedWork[] = [
  { id: 1, title: 'Luzes no Caminho', author: 'Autora demonstrativa', category: 'Devocional', description: 'Meditações breves sobre esperança, propósito e presença diária.', accent: 'green', coverMark: 'LC' },
  { id: 2, title: 'Caminhos da Esperança', author: 'Autor demonstrativo', category: 'Testemunho', description: 'Uma narrativa de fé construída através de provas e renovação.', accent: 'blue', coverMark: 'CE' },
  { id: 3, title: 'A Palavra em Nós', author: 'Escritor demonstrativo', category: 'Estudo bíblico', description: 'Reflexões profundas sobre viver a Palavra no contexto actual.', accent: 'gold', coverMark: 'PA' },
]

export default function FeaturedWorks() {
  return (
    <section className="section" id="biblioteca">
      <div className="container">
        <SectionHeading eyebrow="Obras em destaque" title="Histórias para alimentar a fé" actionLabel="Ver toda a biblioteca" actionHref="/biblioteca" />
        <div className="works-grid">
          {works.map((work) => (
            <article className="work-card" key={work.id}>
              <div className={`work-cover cover-${work.accent}`} role="img" aria-label={`Capa demonstrativa da obra ${work.title}`}>
                <span className="cover-category">{work.category}</span>
                <strong>{work.coverMark}</strong>
                <span className="cover-rule" />
              </div>
              <div className="work-info">
                <span className="category-label">{work.category}</span>
                <h3>{work.title}</h3>
                <p className="author">{work.author}</p>
                <p>{work.description}</p>
                <a href="/biblioteca" aria-label={`Conhecer ${work.title}`}>
                  Conhecer obra <ArrowUpRight size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
