import { ArrowRight } from 'lucide-react'
import SectionHeading from '../../../components/common/SectionHeading'
import { demonstrationAuthors } from '../data/authors'

export default function FeaturedAuthors() {
  return (
    <section className="section authors-section" id="comunidade">
      <div className="container">
        <SectionHeading eyebrow="Autores em destaque" title="Vozes que enriquecem a comunidade" actionLabel="Descobrir autores" actionHref="/comunidade" />
        <div className="authors-grid">
          {demonstrationAuthors.map((author) => (
            <article className="author-card" key={author.id}>
              <div className={`author-avatar avatar-${author.tone}`}>
                <img src={author.photo} alt={`Fotografia ilustrativa do perfil demonstrativo ${author.name}`} />
              </div>
              <div>
                <h3>{author.name}</h3>
                <p>{author.biography}</p>
                <span className="author-works">{author.works} obras demonstrativas</span>
              </div>
              <a href="/comunidade" aria-label={`Ver perfil demonstrativo de ${author.name}`}>
                <ArrowRight size={18} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
