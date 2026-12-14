import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { api } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [authModalOpen, setAuthModalOpen] = useState(false)

  const syncProfile = useCallback(async (activeSession) => {
    if (!activeSession) {
      setProfile(null)
      setStreak(0)
      return
    }
    try {
      const [meRes, statsRes] = await Promise.all([
        api.getMe(),
        api.getProgressStats().catch(() => null),
      ])
      setProfile(meRes.data)
      setStreak(statsRes?.data?.currentStreak ?? 0)
    } catch {
      // Backend may be offline in local preview; keep auth session active
      setProfile(null)
      setStreak(0)
    }
  }, [])

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      const currentSession = data?.session ?? null
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      syncProfile(currentSession).finally(() => {
        if (mounted) setLoading(false)
      })
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      syncProfile(nextSession)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [syncProfile])

  const signIn = async (email, password) => {
    if (!supabase) throw new Error('Supabase is not configured in .env')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  const signUp = async (email, password, displayName) => {
    if (!supabase) throw new Error('Supabase is not configured in .env')
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: displayName },
      },
    })
    if (error) throw error
    return data
  }

  const signOut = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setProfile(null)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        streak,
        loading,
        isAuthenticated: Boolean(user),
        isSupabaseConfigured,
        authModalOpen,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
