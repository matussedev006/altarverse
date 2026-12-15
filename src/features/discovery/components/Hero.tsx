import { ArrowRight } from 'lucide-react'

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1>Palavras que edificam. Histórias que inspiram. <em>Fé que transforma.</em></h1>
          <p className="hero-lead">
            Conheça o Espaço onde a fé ganha voz através de livros, testemunhos,
            reflexões e histórias que aproximam pessoas de Deus.
          </p>
          <div className="hero-actions">
            <a className="button button-primary button-large" href="/biblioteca">
              Explorar biblioteca
              <ArrowRight size={18} />
            </a>
            <button className="button button-outline button-large" type="button">
              Começar a publicar
            </button>
          </div>
        </div>
        <div className="hero-art" aria-label="Comunidade ilustrativa reunida em torno de uma conversa">
          <img
            className="hero-community-photo"
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=85"
            alt="Fotografia ilustrativa de jovens a conversar e estudar em grupo"
          />
          <div className="floating-card">
            <div>
              <strong>Testemunho da comunidade</strong>
              <span>História ilustrativa de esperança</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
