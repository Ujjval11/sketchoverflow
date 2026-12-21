"use client"

import { createContext, useContext, useEffect, useState } from "react"

interface User {
  id: string
  email: string
  name: string | null
  avatarUrl: string | null
  role: string | null
}

interface AuthContextType {
  user: User | null
  loading: boolean
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  refresh: async () => {},
})

async function fetchSession(): Promise<User | null> {
  try {
    const r = await fetch("/api/auth/get-session", { credentials: "include" })
    if (!r.ok) return null
    const d = await r.json().catch(() => null)
    const u = d?.user
    if (!u) return null
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      avatarUrl: u.image || u.avatarUrl || null,
      role: u.role || null,
    }
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    const u = await fetchSession()
    setUser(u)
    setLoading(false)
  }

  useEffect(() => {
    let cancelled = false
    let lastFetch = 0

    fetchSession()
      .then((u) => {
        if (cancelled) return
        lastFetch = Date.now()
        setUser(u)
        setLoading(false)
      })
      .catch(() => {
        if (!cancelled) setLoading(false)
      })

    const onFocus = () => {
      if (cancelled) return
      const now = Date.now()
      if (now - lastFetch < 60_000) return
      lastFetch = now
      refresh()
    }
    window.addEventListener("focus", onFocus)

    return () => {
      cancelled = true
      window.removeEventListener("focus", onFocus)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
