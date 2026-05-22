import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User { login: string; avatar_url: string; name: string }
interface AuthCtx { user: User | null; loading: boolean; logout: () => void }

const AuthContext = createContext<AuthCtx>({ user: null, loading: true, logout: () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/me', { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then(u => setUser(u))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const logout = async () => {
    await fetch('/auth/logout', { credentials: 'include' })
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
