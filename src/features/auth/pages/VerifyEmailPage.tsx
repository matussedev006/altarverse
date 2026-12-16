import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { firebaseAuth } from '../../../config/firebase'
import { useAuth } from '../context/useAuth'

interface VerifyEmailLocationState {
  email?: unknown
  emailSent?: unknown
  loginRequiresVerification?: unknown
}

function isVerifyEmailLocationState(value: unknown): value is VerifyEmailLocationState {
  return typeof value === 'object' && value !== null
}

export default function VerifyEmailPage() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')

  const state = isVerifyEmailLocationState(location.state) ? location.state : null
  const emailFromState = typeof state?.email === 'string' ? state.email : null
  const email = emailFromState ?? user?.email ?? null
  const emailWasSent = state?.emailSent === true
  const loginRequiresVerification = state?.loginRequiresVerification === true

  async function handleSignOut() {
    setIsSigningOut(true)
    setSignOutError('')
    try {
      await signOut(firebaseAuth)
      navigate('/', { replace: true })
    } catch {
      setSignOutError('Não foi possível terminar a sessão. Tente novamente.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card auth-verification-card">
        <p className="eyebrow">Só falta um passo</p>
        <h1>Verifique o seu email</h1>
        {emailWasSent ? (
          <p className="auth-intro">
            Enviámos uma mensagem de verificação
            {email ? <> para <strong>{email}</strong></> : ''}. Abra-a para concluir a criação da
            conta.
          </p>
        ) : loginRequiresVerification ? (
          <p className="auth-intro">
            O endereço de email desta conta ainda não está verificado. Verifique a sua caixa de
            entrada para concluir a confirmação
            {email ? <> de <strong>{email}</strong></> : ''}.
          </p>
        ) : (
          <p className="auth-intro">
            Para concluir a criação da conta, verifique o endereço de email utilizado no registo
            {email ? <> (<strong>{email}</strong>)</> : ''}.
          </p>
        )}
        <p className="auth-verification-hint">
          Consulte a caixa de entrada e, se não encontrar a mensagem, verifique também a pasta de
          spam. A sua conta ainda não está verificada.
        </p>

        {signOutError && (
          <p className="auth-feedback auth-feedback-error" role="alert">
            {signOutError}
          </p>
        )}

        <button
          className="button button-outline auth-submit"
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? 'A terminar sessão…' : 'Sair da conta'}
        </button>
      </div>
    </section>
  )
}
