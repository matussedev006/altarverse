import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, LoaderCircle } from 'lucide-react'
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { firebaseAuth } from '../../../config/firebase'
import { getGoogleAuthErrorMessage, signInWithGoogle } from '../services/googleAuth'
import { getSafeReturnPath } from '../utils/returnTo'

type FieldName = 'fullName' | 'email' | 'password' | 'confirmPassword' | 'acceptTerms'
type FieldErrors = Partial<Record<FieldName, string>>
type RegistrationStage = 'create' | 'profile' | 'verification'

interface PartialRegistration {
  stage: Exclude<RegistrationStage, 'create'>
  email: string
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

function getRegistrationError(error: unknown): string {
  switch (getFirebaseErrorCode(error)) {
    case 'auth/email-already-in-use':
      return 'Já existe uma conta associada a este email.'
    case 'auth/weak-password':
      return 'A palavra-passe não cumpre os requisitos de segurança.'
    case 'auth/invalid-email':
      return 'O endereço de email não é válido.'
    case 'auth/operation-not-allowed':
      return 'O registo por email não está disponível de momento.'
    case 'auth/network-request-failed':
      return 'Não foi possível ligar ao serviço. Verifique a sua ligação e tente novamente.'
    case 'auth/too-many-requests':
      return 'Foram feitas demasiadas tentativas. Aguarde um pouco antes de tentar novamente.'
    default:
      return 'Não foi possível criar a conta. Tente novamente mais tarde.'
  }
}

function validateForm(
  fullName: string,
  email: string,
  password: string,
  confirmPassword: string,
  acceptedTerms: boolean,
): FieldErrors {
  const errors: FieldErrors = {}
  const normalizedName = fullName.trim().replace(/\s+/g, ' ')
  const normalizedEmail = email.trim()

  if (!normalizedName) {
    errors.fullName = 'Introduza o seu nome completo.'
  }
  if (!normalizedEmail) {
    errors.email = 'Introduza o seu email.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    errors.email = 'Introduza um endereço de email válido.'
  }
  if (!password) {
    errors.password = 'Introduza uma palavra-passe.'
  } else if (password.length < 8) {
    errors.password = 'A palavra-passe deve ter pelo menos 8 caracteres.'
  }
  if (!confirmPassword) {
    errors.confirmPassword = 'Confirme a sua palavra-passe.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'As palavras-passe não coincidem.'
  }
  if (!acceptedTerms) {
    errors.acceptTerms = 'É necessário aceitar os Termos e Condições e a Política de Privacidade.'
  }

  return errors
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const intendedPath = getSafeReturnPath(location.state) ?? '/'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [partialRegistration, setPartialRegistration] = useState<PartialRegistration | null>(null)
  const [partialActionError, setPartialActionError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting || isGoogleSubmitting) return
    setFormError('')
    setPartialRegistration(null)

    const errors = validateForm(fullName, email, password, confirmPassword, acceptedTerms)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)
    let stage: RegistrationStage = 'create'
    const normalizedEmail = email.trim()
    const normalizedName = fullName.trim().replace(/\s+/g, ' ')

    try {
      const credential = await createUserWithEmailAndPassword(
        firebaseAuth,
        normalizedEmail,
        password,
      )

      setPassword('')
      setConfirmPassword('')

      stage = 'profile'
      await updateProfile(credential.user, { displayName: normalizedName })

      stage = 'verification'
      await sendEmailVerification(credential.user)

      navigate('/registar/verificar-email', {
        state: { email: credential.user.email, emailSent: true, from: intendedPath },
      })
    } catch (error: unknown) {
      if (stage === 'create') {
        setFormError(getRegistrationError(error))
      } else {
        setPartialRegistration({ stage, email: normalizedEmail })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    if (isSubmitting || isGoogleSubmitting) return
    if (!acceptedTerms) {
      setFieldErrors((current) => ({
        ...current,
        acceptTerms: 'É necessário aceitar os Termos e Condições e a Política de Privacidade.',
      }))
      return
    }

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

  async function handleSignOut() {
    setIsSigningOut(true)
    setPartialActionError('')
    try {
      await signOut(firebaseAuth)
      navigate('/', { replace: true })
    } catch {
      setPartialActionError('Não foi possível terminar a sessão. Tente novamente.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Junte-se à comunidade</p>
        <h1>Criar conta</h1>
        <p className="auth-intro">
          Crie uma conta de leitor para descobrir e acompanhar conteúdos da AltarVerse.
        </p>

        {partialRegistration ? (
          <div className="auth-feedback auth-feedback-warning" role="alert">
            {partialRegistration.stage === 'profile' ? (
              <p>
                A conta foi criada para <strong>{partialRegistration.email}</strong>, mas não
                conseguimos guardar o nome do perfil. O registo não está concluído e o email de
                verificação não foi enviado.
              </p>
            ) : (
              <p>
                A conta e o nome do perfil foram criados para{' '}
                <strong>{partialRegistration.email}</strong>, mas não conseguimos enviar o email
                de verificação. O registo não está concluído.
              </p>
            )}
            {partialActionError && (
              <p className="auth-feedback auth-feedback-error" role="alert">
                {partialActionError}
              </p>
            )}
            <button
              className="button button-outline"
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? 'A terminar sessão…' : 'Sair da conta'}
            </button>
          </div>
        ) : (
          <form className="auth-form" noValidate onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="register-name">Nome completo</label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value)
                  clearFieldError('fullName')
                }}
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? 'register-name-error' : undefined}
                required
              />
              {fieldErrors.fullName && (
                <span className="auth-field-error" id="register-name-error">
                  {fieldErrors.fullName}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  clearFieldError('email')
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
                required
              />
              {fieldErrors.email && (
                <span className="auth-field-error" id="register-email-error">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Palavra-passe</label>
              <div className="auth-password-field">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearFieldError('password')
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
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
                <span className="auth-field-error" id="register-password-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="register-confirm-password">Confirmar palavra-passe</label>
              <div className="auth-password-field">
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type={showConfirmation ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    clearFieldError('confirmPassword')
                  }}
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={
                    fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined
                  }
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={
                    showConfirmation
                      ? 'Ocultar confirmação da palavra-passe'
                      : 'Mostrar confirmação da palavra-passe'
                  }
                  onClick={() => setShowConfirmation((current) => !current)}
                  disabled={isSubmitting}
                >
                  {showConfirmation ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span className="auth-field-error" id="register-confirm-password-error">
                  {fieldErrors.confirmPassword}
                </span>
              )}
            </div>

            <div className="auth-consent-field">
              <label htmlFor="register-terms">
                <input
                  id="register-terms"
                  name="acceptTerms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) => {
                    setAcceptedTerms(event.target.checked)
                    clearFieldError('acceptTerms')
                  }}
                  aria-invalid={Boolean(fieldErrors.acceptTerms)}
                  aria-describedby={fieldErrors.acceptTerms ? 'register-terms-error' : undefined}
                  required
                />
                <span>
                  Li e aceito os Termos e Condições e a Política de Privacidade.
                </span>
              </label>
              {fieldErrors.acceptTerms && (
                <span className="auth-field-error" id="register-terms-error">
                  {fieldErrors.acceptTerms}
                </span>
              )}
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
              {isSubmitting ? 'A criar conta…' : 'Criar conta'}
            </button>
          </form>
        )}

        {!partialRegistration && (
          <>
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
          </>
        )}

        {!partialRegistration && (
          <p className="auth-secondary-action">
            Já tem conta? <Link to="/login" state={{ from: intendedPath }}>Entrar</Link>
          </p>
        )}
        <Link className="auth-back-link" to="/">
          Voltar ao início
        </Link>
      </div>
    </section>
  )
}
