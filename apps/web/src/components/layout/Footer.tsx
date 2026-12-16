import { Mail } from 'lucide-react'
import Brand from '../common/Brand'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Brand inverse />
          <p>Um espaço dedicado à leitura, publicação e descoberta de conteúdos que aproximam pessoas de Deus.</p>
        </div>
        <div>
          <h3>Plataforma</h3>
          <a href="/biblioteca">Biblioteca</a>
          <a href="/reflexoes">Reflexões</a>
          <a href="/comunidade">Comunidade</a>
          <a href="/explorar">Explorar</a>
        </div>
        <div>
          <h3>Institucional</h3>
          <a href="#privacidade">Política de privacidade</a>
          <a href="#termos">Termos de utilização</a>
          <a href="#sobre">Sobre o AltarVerse</a>
        </div>
        <div>
          <h3>Contacto demonstrativo</h3>
          <a className="footer-contact" href="mailto:contacto@exemplo.pt">
            <Mail size={17} />
            contacto@exemplo.pt
          </a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 AltarVerse. Todos os direitos reservados.</span>
        <span>Conteúdo de demonstração</span>
      </div>
    </footer>
  )
}
