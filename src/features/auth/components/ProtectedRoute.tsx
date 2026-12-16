import { LoaderCircle } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function ProtectedRoute() {
  const { isAuthenticated, isEmailVerified, loading, user } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="auth-route-loading" role="status" aria-live="polite">
        <LoaderCircle size={20} aria-hidden="true" />
        <span>A verificar a sessão…</span>
      </main>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!isEmailVerified) {
    return (
      <Navigate
        to="/registar/verificar-email"
        replace
        state={{
          from: location,
          email: user?.email,
          emailSent: false,
          loginRequiresVerification: true,
        }}
      />
    )
  }

  return <Outlet />
}
