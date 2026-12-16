import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { onAuthStateChanged, reload, type User } from 'firebase/auth'
import { firebaseAuth } from '../../../config/firebase'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isEmailVerified, setIsEmailVerified] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      (nextUser) => {
        setUser(nextUser)
        setIsEmailVerified(nextUser?.emailVerified ?? false)
        setError(null)
        setLoading(false)
      },
      (authError) => {
        setUser(null)
        setIsEmailVerified(false)
        setError(authError)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [])

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const currentUser = firebaseAuth.currentUser
    if (!currentUser) {
      setUser(null)
      setIsEmailVerified(false)
      return null
    }

    await reload(currentUser)

    const refreshedUser = firebaseAuth.currentUser
    if (!refreshedUser || refreshedUser.uid !== currentUser.uid) {
      return refreshedUser
    }

    setUser(refreshedUser)
    setIsEmailVerified(refreshedUser.emailVerified)
    return refreshedUser
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: user !== null,
      isEmailVerified,
      error,
      refreshUser,
    }),
    [error, isEmailVerified, loading, refreshUser, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
