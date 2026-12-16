import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import Brand from '../common/Brand'
import ThemeToggle from '../common/ThemeToggle'

const links = [
  { label: 'Biblioteca', to: '/biblioteca' },
  { label: 'Reflexões', to: '/reflexoes' },
  { label: 'Comunidade', to: '/comunidade' },
  { label: 'Explorar', to: '/explorar' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Brand />
        <button
          className="mobile-toggle"
          type="button"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav id="main-navigation" className={`nav-links ${open ? 'nav-open' : ''}`} aria-label="Navegação principal">
          <div className="nav-main">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <div className="nav-actions">
            <ThemeToggle />
            <Link
              className="button button-ghost"
              to="/login"
              onClick={() => setOpen(false)}
            >
              Entrar
            </Link>
            <Link
              className="button button-primary"
              to="/registar"
              onClick={() => setOpen(false)}
            >
              Criar conta
            </Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
