import { PenLine } from 'lucide-react'

export default function PublicationCta() {
  return (
    <section className="publication-section">
      <div className="container publication-card">
        <div className="publication-mark" aria-hidden="true"><PenLine size={27} /></div>
        <div>
          <p className="eyebrow">Partilha aquilo que viveu</p>
          <h2>A tua mensagem também pode edificar alguém.</h2>
        </div>
        <button className="button button-light button-large" type="button">Quero publicar</button>
      </div>
    </section>
  )
}
