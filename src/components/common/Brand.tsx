import type { MouseEventHandler } from 'react'
import { Link } from 'react-router-dom'
import mark from '../../assets/brand/altarverse-mark.png'

interface BrandProps {
  inverse?: boolean
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export default function Brand({ inverse = false, onClick }: BrandProps) {
  return (
    <Link
      className={`brand ${inverse ? 'brand-inverse' : ''}`}
      to="/"
      aria-label="AltarVerse - Página inicial"
      onClick={onClick}
    >
      {inverse ? (
        <span className="brand-wordmark" aria-hidden="true">AltarVerse</span>
      ) : (
        <>
          <img className="brand-mark" src={mark} alt="" />
          <span>ALTARVERSE</span>
        </>
      )}
    </Link>
  )
}
