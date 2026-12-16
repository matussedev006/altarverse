import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { sendPasswordResetEmail } from 'firebase/auth'
import { Link, useLocation } from 'react-router-dom'
import { firebaseAuth } from '../../../config/firebase'
import { getSafeReturnPath } from '../utils/returnTo'

interface RecoveryFieldError {
  email?: string
}

interface RecoveryFeedback {
  type: 'success' | 'error'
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

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function getRecoveryError(error: unknown): string {
  switch (getFirebaseErrorCode(error)) {
    case 'auth/too-many-requests':
      return 'Foram feitas demasiadas solicitações. Aguarde um pouco antes de tentar novamente.'
    case 'auth/network-request-failed':
      return 'Não foi possível ligar ao serviço. Verifique a sua ligação e tente novamente.'
    case 'auth/operation-not-allowed':
      return 'A recuperação de palavra-passe não está disponível de momento.'
    default:
      return 'Não foi possível processar o pedido. Tente novamente mais tarde.'
  }
}

const genericSuccessMessage =
  'Se existir uma conta associada a este email, receberá instruções para recuperar o acesso. Verifique também a pasta de spam.'

export default function PasswordRecoveryPage() {
  const location = useLocation()
  const intendedPath = getSafeReturnPath(location.state) ?? '/'
  const [email, setEmail] = useState('')
  const [fieldErrors, setFieldErrors] = useState<RecoveryFieldError>({})
  const [feedback, setFeedback] = useState<RecoveryFeedback | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)

    const normalizedEmail = email.trim()
    if (!normalizedEmail) {
      setFieldErrors({ email: 'Introduza o seu email.' })
      return
    }
    if (!isValidEmail(normalizedEmail)) {
      setFieldErrors({ email: 'Introduza um endereço de email válido.' })
      return
    }

    setFieldErrors({})
    setIsSubmitting(true)
    try {
      await sendPasswordResetEmail(firebaseAuth, normalizedEmail)
      setFeedback({ type: 'success', message: genericSuccessMessage })
    } catch (error: unknown) {
      const code = getFirebaseErrorCode(error)
      if (code === 'auth/user-not-found') {
        setFeedback({ type: 'success', message: genericSuccessMessage })
      } else if (code === 'auth/invalid-email') {
        setFieldErrors({ email: 'Introduza um endereço de email válido.' })
      } else {
        setFeedback({ type: 'error', message: getRecoveryError(error) })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Recuperar acesso</p>
        <h1>Esqueceu-se da palavra-passe?</h1>
        <p className="auth-intro">
          Indique o email associado à sua conta. Se existir uma conta com esse endereço,
          enviaremos instruções para recuperar o acesso.
        </p>

        <form className="auth-form" noValidate onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="recovery-email">Email</label>
            <input
              id="recovery-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setFieldErrors({})
                setFeedback(null)
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'recovery-email-error' : undefined}
              required
            />
            {fieldErrors.email && (
              <span className="auth-field-error" id="recovery-email-error">
                {fieldErrors.email}
              </span>
            )}
          </div>

          {feedback && (
            <p
              className={`auth-feedback auth-feedback-${feedback.type}`}
              role={feedback.type === 'error' ? 'alert' : 'status'}
              aria-live={feedback.type === 'success' ? 'polite' : undefined}
            >
              {feedback.message}
            </p>
          )}

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting && <LoaderCircle className="auth-spinner" size={18} aria-hidden="true" />}
            {isSubmitting ? 'A enviar pedido…' : 'Solicitar recuperação'}
          </button>
        </form>

        <p className="auth-secondary-action">
          Lembrou-se da palavra-passe?{' '}
          <Link to="/login" state={{ from: intendedPath }}>
            Voltar ao login
          </Link>
        </p>
      </div>
    </section>
  )
}
