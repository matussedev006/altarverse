import { useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { sendEmailVerification, signOut } from 'firebase/auth'
import { firebaseAuth } from '../../../config/firebase'
import { useAuth } from '../context/useAuth'
import { getSafeReturnPath } from '../utils/returnTo'

interface VerifyEmailLocationState {
  email?: unknown
  emailSent?: unknown
  loginRequiresVerification?: unknown
  from?: unknown
}

function isVerifyEmailLocationState(value: unknown): value is VerifyEmailLocationState {
  return typeof value === 'object' && value !== null
}

interface VerificationFeedback {
  type: 'success' | 'warning' | 'error'
  message: string
}

function getFirebaseErrorCode(error: unknown): string | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code
  }
  return undefined
}

export default function VerifyEmailPage() {
  const { user, loading, isEmailVerified, refreshUser } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const [resendFeedback, setResendFeedback] = useState<VerificationFeedback | null>(null)
  const [verificationFeedback, setVerificationFeedback] =
    useState<VerificationFeedback | null>(null)

  const state = isVerifyEmailLocationState(location.state) ? location.state : null
  const emailFromState = typeof state?.email === 'string' ? state.email : null
  const email = emailFromState ?? user?.email ?? null
  const emailWasSent = state?.emailSent === true
  const loginRequiresVerification = state?.loginRequiresVerification === true
  const returnTo = getSafeReturnPath(location.state) ?? '/'

  async function handleResendVerification() {
    if (loading || !user || isResending || isChecking || isEmailVerified) return

    setIsResending(true)
    setResendFeedback(null)
    try {
      await sendEmailVerification(user)
      setResendFeedback({
        type: 'success',
        message: 'Enviámos um novo email de verificação. Consulte também a pasta de spam.',
      })
    } catch (error: unknown) {
      let message = 'Não foi possível enviar o email de verificação. Tente novamente mais tarde.'
      switch (getFirebaseErrorCode(error)) {
        case 'auth/too-many-requests':
          message = 'Foram feitos demasiados pedidos. Aguarde um pouco antes de tentar novamente.'
          break
        case 'auth/network-request-failed':
          message = 'Não foi possível ligar ao serviço. Verifique a sua ligação e tente novamente.'
          break
        case 'auth/requires-recent-login':
          message = 'A sessão expirou. Inicie sessão novamente antes de pedir outro email.'
          break
      }
      setResendFeedback({ type: 'error', message })
    } finally {
      setIsResending(false)
    }
  }

  async function handleCheckVerification() {
    if (loading || !user || isChecking || isResending) return

    if (isEmailVerified) {
      navigate(returnTo, { replace: true })
      return
    }

    setIsChecking(true)
    setVerificationFeedback(null)
    try {
      const refreshedUser = await refreshUser()
      if (refreshedUser?.emailVerified) {
        navigate(returnTo, { replace: true })
      } else {
        setVerificationFeedback({
          type: 'warning',
          message:
            'Ainda não detetámos a confirmação. Se acabou de confirmar o email, aguarde um momento e tente novamente.',
        })
      }
    } catch {
      setVerificationFeedback({
        type: 'error',
        message: 'Não foi possível atualizar o estado da verificação. Tente novamente.',
      })
    } finally {
      setIsChecking(false)
    }
  }

  async function handleSignOut() {
    if (isSigningOut) return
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
            Para continuar, verifique o endereço de email associado à sua conta
            {email ? <> (<strong>{email}</strong>)</> : ''}.
          </p>
        )}
        <p className="auth-verification-hint">
          {isEmailVerified
            ? 'O seu email já está verificado. Pode continuar para a aplicação.'
            : user
              ? 'Consulte a caixa de entrada e, se não encontrar a mensagem, verifique também a pasta de spam. A sua conta ainda não está verificada.'
              : 'Inicie sessão com a conta que pretende verificar para consultar ou reenviar o email.'}
        </p>

        {resendFeedback && (
          <p
            className={`auth-feedback auth-feedback-${resendFeedback.type}`}
            role={resendFeedback.type === 'error' ? 'alert' : 'status'}
            aria-live={resendFeedback.type === 'success' ? 'polite' : undefined}
          >
            {resendFeedback.message}
          </p>
        )}
        {verificationFeedback && (
          <p
            className={`auth-feedback auth-feedback-${verificationFeedback.type}`}
            role={verificationFeedback.type === 'error' ? 'alert' : 'status'}
            aria-live={verificationFeedback.type !== 'error' ? 'polite' : undefined}
          >
            {verificationFeedback.message}
          </p>
        )}
        {signOutError && (
          <p className="auth-feedback auth-feedback-error" role="alert">
            {signOutError}
          </p>
        )}

        {user ? (
          <>
            <button
              className="button button-outline auth-submit"
              type="button"
              onClick={handleResendVerification}
              disabled={loading || isEmailVerified || isResending || isChecking}
            >
              {isResending && (
                <LoaderCircle className="auth-spinner" size={18} aria-hidden="true" />
              )}
              {isResending ? 'A enviar…' : 'Reenviar email de verificação'}
            </button>
            <button
              className="button button-primary auth-submit"
              type="button"
              onClick={handleCheckVerification}
              disabled={loading || isChecking || isResending}
            >
              {isChecking ? 'A confirmar…' : isEmailVerified ? 'Continuar' : 'Já confirmei o email'}
            </button>
            <button
              className="button button-ghost auth-submit"
              type="button"
              onClick={handleSignOut}
              disabled={loading || isSigningOut}
            >
              {isSigningOut ? 'A terminar sessão…' : 'Sair da conta'}
            </button>
          </>
        ) : (
          <p className="auth-secondary-action">
            <Link to="/login" state={{ from: returnTo }}>
              Iniciar sessão
            </Link>
          </p>
        )}
      </div>
    </section>
  )
}
