import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, ApiError } from './api'
import type { Admin } from './types'

type AuthContextValue = { admin: Admin | null; loading: boolean; signIn: (email: string, code: string) => Promise<void>; signOut: () => Promise<void> }
const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.me().then(setAdmin).catch((error) => { if (!(error instanceof ApiError && error.status === 401)) console.error(error) }).finally(() => setLoading(false))
  }, [])

  async function signIn(email: string, code: string) { setAdmin(await api.verifyOtp(email, code)) }
  async function signOut() { try { await api.logout() } finally { setAdmin(null) } }
  return <AuthContext.Provider value={{ admin, loading, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

