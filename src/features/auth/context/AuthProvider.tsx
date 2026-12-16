import { useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { firebaseAuth } from '../../../config/firebase'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      (nextUser) => {
        setUser(nextUser)
        setError(null)
        setLoading(false)
      },
      (authError) => {
        setUser(null)
        setError(authError)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: user !== null,
      isEmailVerified: user?.emailVerified ?? false,
      error,
    }),
    [error, loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
