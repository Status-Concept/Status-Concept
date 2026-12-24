import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'
import { sanitizePhone, sanitizeText } from '../utils/sanitize'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  // True after the visitor opens the link of a password reset email.
  const [recovering, setRecovering] = useState(false)

  const fetchProfile = useCallback(async (userId) => {
    const supabase = await getSupabase()
    if (!supabase || !userId) {
      setProfile(null)
      return null
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, phone, role, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle()

    if (error || !data) {
      setProfile(null)
      return null
    }

    const cleanProfile = {
      ...data,
      name: sanitizeText(data.name),
      phone: sanitizePhone(data.phone),
      role: ['client', 'delivery', 'admin'].includes(data.role) ? data.role : 'client',
    }
    setProfile(cleanProfile)
    return cleanProfile
  }, [])

  useEffect(() => {
    let mounted = true
    let listener = null

    if (!isSupabaseConfigured) {
      return undefined
    }

    getSupabase().then(async (supabase) => {
      if (!mounted || !supabase) return

      const sessionRequest = supabase.auth.getSession()
      listener = supabase.auth.onAuthStateChange((event, nextSession) => {
        if (event === 'PASSWORD_RECOVERY') setRecovering(true)
        setSession(nextSession)
        setUser(nextSession?.user || null)
        if (nextSession?.user) fetchProfile(nextSession.user.id).catch(() => setProfile(null))
        else setProfile(null)
        setLoading(false)
      }).data

      const { data } = await sessionRequest
      if (!mounted) return
      setSession(data.session)
      setUser(data.session?.user || null)
      if (data.session?.user) await fetchProfile(data.session.user.id)
    }).catch(() => {
      // Without an answer the visitor is treated as signed out.
      if (!mounted) return
      setSession(null)
      setUser(null)
      setProfile(null)
    }).finally(() => {
      if (mounted) setLoading(false)
    })

    return () => {
      mounted = false
      listener?.subscription.unsubscribe()
    }
  }, [fetchProfile])

  const login = useCallback(async ({ email, password }) => {
    const supabase = await getSupabase()
    if (!supabase) throw new Error('Accounts are not set up')
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitizeText(email).toLowerCase(),
      password,
    })
    if (error) throw error
    if (data.user) await fetchProfile(data.user.id)
    return data
  }, [fetchProfile])

  const register = useCallback(async ({ name, email, password, phone }) => {
    const supabase = await getSupabase()
    if (!supabase) throw new Error('Accounts are not set up')
    const cleanName = sanitizeText(name)
    const cleanPhone = sanitizePhone(phone)

    const { data, error } = await supabase.auth.signUp({
      email: sanitizeText(email).toLowerCase(),
      password,
      options: {
        data: {
          name: cleanName,
          phone: cleanPhone,
        },
      },
    })

    if (error) throw error

    if (data.user && data.session && cleanPhone) {
      await supabase
        .from('profiles')
        .update({ phone: cleanPhone, updated_at: new Date().toISOString() })
        .eq('id', data.user.id)
    }

    return data
  }, [])

  const updateProfile = useCallback(async ({ name, phone }) => {
    const supabase = await getSupabase()
    if (!supabase || !user) throw new Error('No session')
    const payload = {
      name: sanitizeText(name),
      phone: sanitizePhone(phone),
      updated_at: new Date().toISOString(),
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', user.id)
      .select('id, name, phone, role, created_at, updated_at')
      .single()

    if (error) throw error
    setProfile(data)
    return data
  }, [user])

  const requestPasswordReset = useCallback(async (email, returnTo) => {
    const supabase = await getSupabase()
    if (!supabase) throw new Error('Accounts are not set up')
    const { error } = await supabase.auth.resetPasswordForEmail(sanitizeText(email).toLowerCase(), { redirectTo: returnTo })
    if (error) throw error
  }, [])

  const changePassword = useCallback(async (password) => {
    const supabase = await getSupabase()
    if (!supabase) throw new Error('Accounts are not set up')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
    setRecovering(false)
  }, [])

  const logout = useCallback(async () => {
    const supabase = await getSupabase()
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setSession(null)
    setUser(null)
    setProfile(null)
  }, [])

  const hasRole = useCallback((roles) => {
    const allowed = Array.isArray(roles) ? roles : [roles]
    return Boolean(profile?.role && allowed.includes(profile.role))
  }, [profile])

  const value = useMemo(() => ({
    session,
    user,
    profile,
    loading,
    isAuthenticated: Boolean(user),
    recovering,
    isSupabaseConfigured,
    hasRole,
    login,
    register,
    logout,
    updateProfile,
    requestPasswordReset,
    changePassword,
    refreshProfile: () => fetchProfile(user?.id),
  }), [session, user, profile, loading, recovering, login, register, logout, updateProfile, requestPasswordReset, changePassword, fetchProfile, hasRole])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
