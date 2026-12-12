import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { getSession, isCurrentUserAdmin, onAuthChange, signOut, type Session } from '@/lib/api'

interface AdminState { checking: boolean; session: Session; isAdmin: boolean; refresh: () => Promise<void>; logout: () => Promise<void> }
const Ctx = createContext<AdminState | null>(null)

export function AdminProvider({ children }: { children: ReactNode }) {
  const [checking, setChecking] = useState(true)
  const [session, setSession] = useState<Session>(null)
  const [isAdmin, setIsAdmin] = useState(false)

  const refresh = useCallback(async () => {
    const s = await getSession()
    setSession(s)
    setIsAdmin(s ? await isCurrentUserAdmin() : false)
    setChecking(false)
  }, [])

  useEffect(() => {
    void refresh()
    return onAuthChange(() => void refresh())
  }, [refresh])

  const logout = async () => { await signOut(); await refresh() }
  return <Ctx.Provider value={{ checking, session, isAdmin, refresh, logout }}>{children}</Ctx.Provider>
}

export function useAdmin() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAdmin fora do AdminProvider')
  return v
}
