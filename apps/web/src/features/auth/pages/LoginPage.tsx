import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { firebaseAuth } from '../../../config/firebase'
import { getGoogleAuthErrorMessage, signInWithGoogle } from '../services/googleAuth'
import { getSafeReturnPath } from '../utils/returnTo'

type LoginField = 'email' | 'password'
type LoginFieldErrors = Partial<Record<LoginField, string>>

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

function getLoginError(error: unknown): string {
  switch (getFirebaseErrorCode(error)) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email ou palavra-passe incorrectos.'
    case 'auth/user-disabled':
      return 'Não foi possível iniciar sessão com estes dados. Contacte o apoio da plataforma se o problema persistir.'
    case 'auth/too-many-requests':
      return 'Foram detetadas demasiadas tentativas. Aguarde um pouco antes de tentar novamente.'
    case 'auth/network-request-failed':
      return 'Não foi possível ligar ao serviço. Verifique a sua ligação e tente novamente.'
    case 'auth/operation-not-allowed':
      return 'O início de sessão por email não está disponível de momento.'
    default:
      return 'Não foi possível iniciar sessão. Verifique os dados e tente novamente.'
  }
}

function validateForm(email: string, password: string): LoginFieldErrors {
  const errors: LoginFieldErrors = {}
  const normalizedEmail = email.trim()

  if (!normalizedEmail) {
    errors.email = 'Introduza o seu email.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    errors.email = 'Introduza um endereço de email válido.'
  }
  if (!password) {
    errors.password = 'Introduza a sua palavra-passe.'
  }

  return errors
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const intendedPath = getSafeReturnPath(location.state) ?? '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)

  function clearFieldError(field: LoginField) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || isGoogleSubmitting) return
    setFormError('')

    const errors = validateForm(email, password)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    const normalizedEmail = email.trim()

    try {
      const credential = await signInWithEmailAndPassword(
        firebaseAuth,
        normalizedEmail,
        password,
      )

      if (credential.user.emailVerified) {
        navigate(intendedPath, { replace: true })
      } else {
        navigate('/registar/verificar-email', {
          replace: true,
          state: {
            email: credential.user.email ?? normalizedEmail,
            emailSent: false,
            loginRequiresVerification: true,
            from: intendedPath,
          },
        })
      }
    } catch (error: unknown) {
      setFormError(getLoginError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    if (isSubmitting || isGoogleSubmitting) return
    setFormError('')
    setIsGoogleSubmitting(true)

    try {
      const credential = await signInWithGoogle()
      if (credential.user.emailVerified) {
        navigate(intendedPath, { replace: true })
      } else {
        navigate('/registar/verificar-email', {
          replace: true,
          state: {
            email: credential.user.email,
            emailSent: false,
            loginRequiresVerification: true,
            from: intendedPath,
          },
        })
      }
    } catch (error: unknown) {
      setFormError(getGoogleAuthErrorMessage(error))
    } finally {
      setIsGoogleSubmitting(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Bem-vindo de volta</p>
        <h1>Entrar</h1>
        <p className="auth-intro">Inicie sessão para continuar na AltarVerse.</p>

        <form className="auth-form" noValidate onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                clearFieldError('email')
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              required
            />
            {fieldErrors.email && (
              <span className="auth-field-error" id="login-email-error">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Palavra-passe</label>
            <div className="auth-password-field">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  clearFieldError('password')
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                required
              />
              <button
                className="auth-password-toggle"
                type="button"
                aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                onClick={() => setShowPassword((current) => !current)}
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="auth-field-error" id="login-password-error">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <div className="auth-login-links">
            <Link
              className="auth-placeholder-link"
              to="/recuperar-palavra-passe"
              state={{ from: intendedPath }}
            >
              Esqueceu-se da palavra-passe?
            </Link>
          </div>

          {formError && (
            <p className="auth-feedback auth-feedback-error" role="alert">
              {formError}
            </p>
          )}

          <button
            className="button button-primary auth-submit"
            type="submit"
            disabled={isSubmitting || isGoogleSubmitting}
          >
            {isSubmitting && <LoaderCircle className="auth-spinner" size={18} aria-hidden="true" />}
            {isSubmitting ? 'A iniciar sessão…' : 'Iniciar sessão'}
          </button>
        </form>

        <div className="auth-provider-separator" aria-hidden="true">
          <span>ou</span>
        </div>
        <button
          className="button button-outline auth-google-button"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting || isGoogleSubmitting}
        >
          {isGoogleSubmitting && (
            <LoaderCircle className="auth-spinner" size={18} aria-hidden="true" />
          )}
          {isGoogleSubmitting ? 'A ligar ao Google…' : 'Continuar com Google'}
        </button>

        <p className="auth-secondary-action">
          Ainda não tem conta? <Link to="/registar" state={{ from: intendedPath }}>Criar conta</Link>
        </p>
        <Link className="auth-back-link" to="/">
          Voltar ao início
        </Link>
      </div>
    </section>
  )
}
