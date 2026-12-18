import { ArrowLeft, BookOpen } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import LibraryWorkCover from '../features/library/components/LibraryWorkCover'
import { usePublicWork } from '../features/library/hooks/usePublicWork'
import { toDisplayLibraryWork } from '../features/library/services/works'
import { ApiError } from '../services/apiClient'

export default function BibliotecaObra() {
  const { workId } = useParams<{ workId: string }>()
  const { work: publicWork, loading, error } = usePublicWork(workId)

  if (loading) {
    return (
      <section className="work-not-found container" role="status" aria-live="polite">
        <p className="eyebrow">Biblioteca AltarVerse</p>
        <h1>A carregar a obra…</h1>
      </section>
    )
  }

  if (error) {
    const message =
      error instanceof ApiError && error.status === 404
        ? 'Esta obra não está publicada ou já não está disponível.'
        : error instanceof Error
          ? error.message
          : 'Não foi possível carregar os detalhes da obra.'
    return (
      <section className="work-not-found container" role="alert">
        <p className="eyebrow">Biblioteca AltarVerse</p>
        <h1>Não encontrámos esta obra.</h1>
        <p>{message}</p>
        <Link className="button button-primary" to="/biblioteca">
          <ArrowLeft size={17} aria-hidden="true" />
          Regressar à Biblioteca
        </Link>
      </section>
    )
  }

  if (!publicWork) {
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

  const work = toDisplayLibraryWork(publicWork)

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
              <Link
                className="button button-primary button-large"
                to={`/biblioteca/${work.id}/ler/_`}
              >
                <BookOpen size={18} aria-hidden="true" />
                Começar a ler
              </Link>
              <span className="work-demo-label">Leitura autenticada</span>
            </div>
          </div>
        </section>

        <section className="work-author" id="sobre-autor" aria-labelledby="work-author-title">
          <div className="work-author-copy">
            <p className="eyebrow">Quem escreveu</p>
            <h2 id="work-author-title">Sobre o autor</h2>
            <h3>{work.author.name}</h3>
            <p>{work.author.biography}</p>
            <p>A biografia, fotografia e nome público ainda não estão disponíveis nesta resposta.</p>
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
