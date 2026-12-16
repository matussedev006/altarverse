import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import LibraryWorkCover from '../features/library/components/LibraryWorkCover'
import { libraryWorks } from '../features/library/data/works'

export default function BibliotecaObra() {
  const { workId } = useParams<{ workId: string }>()
  const work = libraryWorks.find((item) => item.id === workId)

  if (!work) {
    return (
      <section className="work-not-found container" role="status">
        <p className="eyebrow">Biblioteca AltarVerse</p>
        <h1>Não encontrámos esta obra.</h1>
        <p>O endereço pode estar incorrecto ou a obra já não está disponível.</p>
        <Link className="button button-primary" to="/biblioteca">
          <ArrowLeft size={17} aria-hidden="true" />
          Regressar à Biblioteca
        </Link>
      </section>
    )
  }

  const firstChapter = work.volumes[0]?.chapters[0]

  return (
    <article className="work-detail-page">
      <div className="container">
        <nav className="work-breadcrumb" aria-label="Navegação estrutural">
          <Link to="/biblioteca">Biblioteca</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{work.title}</span>
        </nav>

        <section className="work-detail-intro" aria-labelledby="work-detail-title">
          <div className="work-detail-cover-wrap">
            <LibraryWorkCover work={work} className="work-detail-cover" />
          </div>
          <div className="work-detail-copy">
            <p className="eyebrow">{work.category}</p>
            <h1 id="work-detail-title">{work.title}</h1>
            <p className="work-detail-byline">
              por <span>{work.author.name}</span>
            </p>
            <p className="work-detail-description">{work.description}</p>
            <dl className="work-facts">
              <div>
                <dt>Idioma</dt>
                <dd>{work.language}</dd>
              </div>
              {work.publicationStatus ? (
                <div>
                  <dt>Estado</dt>
                  <dd>{work.publicationStatus}</dd>
                </div>
              ) : null}
            </dl>
            <div className="work-reading-action">
              {firstChapter ? (
                <Link
                  className="button button-primary button-large"
                  to={`/biblioteca/${work.id}/ler/${firstChapter.id}`}
                >
                  <BookOpen size={18} aria-hidden="true" />
                  Começar a ler
                </Link>
              ) : null}
              <span className="work-demo-label">Obra demonstrativa</span>
            </div>
          </div>
        </section>

        <section className="work-author" id="sobre-autor" aria-labelledby="work-author-title">
          <div className="work-author-image">
            <img
              src={work.author.photo}
              alt={`Fotografia ilustrativa do perfil demonstrativo ${work.author.name}`}
            />
          </div>
          <div className="work-author-copy">
            <p className="eyebrow">Quem escreveu</p>
            <h2 id="work-author-title">Sobre o autor</h2>
            <h3>{work.author.name}</h3>
            <p>{work.author.biography}</p>
            <Link to="/comunidade#comunidade">
              Conhecer autores da comunidade
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="work-structure" aria-labelledby="work-structure-title">
          <div className="work-structure-heading">
            <p className="eyebrow">Por dentro da obra</p>
            <h2 id="work-structure-title">Estrutura da publicação</h2>
          </div>
          <div className="work-volumes">
            {work.volumes.map((volume) => (
              <section className="work-volume" key={volume.id} aria-labelledby={`${volume.id}-title`}>
                <h3 id={`${volume.id}-title`}>{volume.title}</h3>
                <ol>
                  {volume.chapters.map((chapter) => (
                    <li key={chapter.id}>{chapter.title}</li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </section>

        <div className="work-back-link">
          <Link to="/biblioteca">
            <ArrowLeft size={16} aria-hidden="true" />
            Voltar a explorar a Biblioteca
          </Link>
        </div>
      </div>
    </article>
  )
}
