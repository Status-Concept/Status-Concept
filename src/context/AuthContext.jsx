import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { expectsSession, isSessionKey } from '../lib/savedSession'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'
import { sanitizePhone, sanitizeText } from '../utils/sanitize'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  // Whether to ask for the session. Nearly everybody visits without an account and never needs its library.
  const [asked, setAsked] = useState(() => isSupabaseConfigured && expectsSession())
  const [loading, setLoading] = useState(asked)
  // True after the visitor opens the link of a password reset email.
  const [recovering, setRecovering] = useState(false)
  const signedIn = useRef(null)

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

  // The library announces the same person again whenever the visitor comes back to the tab. Only somebody else, or
  // a change to the account itself, is news: anything more would load the lists again and undo what is being typed.
  const receive = useCallback(async (nextSession, changed = false) => {
    const nextUser = nextSession?.user || null
    setSession(nextSession || null)
    if (nextUser && nextUser.id === signedIn.current && !changed) return
    signedIn.current = nextUser?.id || null
    setUser(nextUser)
    if (!nextUser) return setProfile(null)
    const found = await fetchProfile(nextUser.id).catch(() => setProfile(null))
    // Without the profile the next announcement is a new chance to ask for it.
    if (!found && signedIn.current === nextUser.id) signedIn.current = null
  }, [fetchProfile])

  // Somebody signs in on another tab.
  useEffect(() => {
    if (!isSupabaseConfigured || asked) return undefined
    const notice = ({ key, newValue }) => { if (newValue && isSessionKey(key)) setAsked(true) }
    window.addEventListener('storage', notice)
    return () => window.removeEventListener('storage', notice)
  }, [asked])

  useEffect(() => {
    let mounted = true
    let listener = null

    if (!asked) return undefined

    getSupabase().then(async (supabase) => {
      if (!mounted || !supabase) return

      const sessionRequest = supabase.auth.getSession()
      listener = supabase.auth.onAuthStateChange((event, nextSession) => {
        if (event === 'PASSWORD_RECOVERY') setRecovering(true)
        receive(nextSession, event === 'USER_UPDATED')
        setLoading(false)
      }).data

      const { data } = await sessionRequest
      if (!mounted) return
      await receive(data.session)
    }).catch(() => {
      // Without an answer the visitor is treated as signed out.
      if (mounted) receive(null)
    }).finally(() => {
      if (mounted) setLoading(false)
    })

    return () => {
      mounted = false
      listener?.subscription.unsubscribe()
    }
  }, [asked, receive])

  const login = useCallback(async ({ email, password }) => {
    setAsked(true)
    const supabase = await getSupabase()
    if (!supabase) throw new Error('Accounts are not set up')
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitizeText(email).toLowerCase(),
      password,
    })
    if (error) throw error
    if (data.session) await receive(data.session)
    return data
  }, [receive])

  const register = useCallback(async ({ name, email, password, phone }, returnTo) => {
    setAsked(true)
    const supabase = await getSupabase()
    if (!supabase) throw new Error('Accounts are not set up')
    const cleanName = sanitizeText(name)
    const cleanPhone = sanitizePhone(phone)

    const { data, error } = await supabase.auth.signUp({
      email: sanitizeText(email).toLowerCase(),
      password,
      options: {
        emailRedirectTo: returnTo,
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

  const sendConfirmation = useCallback(async (email, returnTo) => {
    const supabase = await getSupabase()
    if (!supabase) throw new Error('Accounts are not set up')
    const { error } = await supabase.auth.resend({ type: 'signup', email: sanitizeText(email).toLowerCase(), options: { emailRedirectTo: returnTo } })
    if (error) throw error
  }, [])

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
    receive(null)
  }, [receive])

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
    sendConfirmation,
    requestPasswordReset,
    changePassword,
    refreshProfile: () => fetchProfile(user?.id),
  }), [session, user, profile, loading, recovering, login, register, logout, updateProfile, sendConfirmation, requestPasswordReset, changePassword, fetchProfile, hasRole])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
