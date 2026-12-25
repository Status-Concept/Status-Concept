import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import LocalizedLink from '../components/LocalizedLink'
import { getLangFromPath, withLang } from '../utils/language'
import BrandLogo from '../components/BrandLogo'
import { accountError, brokenLink } from '../utils/accountError'
import { emailPattern } from '../utils/emailPattern'
import '../styles/account.css'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, sendConfirmation, isSupabaseConfigured } = useAuth()
  const { showToast } = useToast()
  const lang = getLangFromPath(location.pathname)
  const isPortuguese = lang === 'pt'
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  // The link that confirms an account opens the client area, which sends whoever is not signed in here.
  const [expired] = useState(() => brokenLink(location.state?.from?.hash))
  const [unconfirmed, setUnconfirmed] = useState(expired)

  const validate = () => {
    const next = {}
    if (!values.email.trim()) next.email = isPortuguese ? 'O email é obrigatório.' : 'Email is required.'
    else if (!emailPattern.test(values.email)) next.email = isPortuguese ? 'Introduza um email válido.' : 'Enter a valid email.'
    if (!values.password) next.password = isPortuguese ? 'A palavra-passe é obrigatória.' : 'Password is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleConfirmation = async () => {
    if (!emailPattern.test(values.email)) {
      setErrors({ email: isPortuguese ? 'Introduza um email válido.' : 'Enter a valid email.' })
      return
    }
    setSubmitting(true)
    try {
      await sendConfirmation(values.email, window.location.origin + withLang('/cliente', lang))
      // The same words whether or not the address has an account waiting to be confirmed.
      showToast(isPortuguese ? 'Se esta conta estiver por confirmar, enviámos outra ligação para este email.' : 'If this account is waiting to be confirmed, we have sent another link to this email.')
    } catch (error) {
      showToast(accountError(error, isPortuguese, ['We could not send the link. Try again in a moment.', 'Não foi possível enviar a ligação. Tente novamente daqui a pouco.']), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      await login(values)
      showToast(isPortuguese ? 'Sessão iniciada com sucesso.' : 'Signed in successfully.')
      navigate(location.state?.from?.pathname || withLang('/cliente', lang), { replace: true })
    } catch (error) {
      if (error?.code === 'email_not_confirmed') setUnconfirmed(true)
      showToast(accountError(error, isPortuguese, ['We could not sign you in. Try again in a moment.', 'Não foi possível iniciar a sessão. Tente novamente daqui a pouco.']), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page" data-no-translate>
      <section className="auth-card">
        <LocalizedLink to="/" className="auth-logo" aria-label={isPortuguese ? 'STATVS, página inicial' : 'STATVS home'}>
          <BrandLogo alt="" />
        </LocalizedLink>
        <span className="fs sl">{isPortuguese ? 'Área de cliente' : 'Client area'}</span>
        <h1 className="ff">{isPortuguese ? 'Entrar na conta' : 'Sign in to your account'}</h1>
        <p className="fs auth-copy">{isPortuguese ? 'Aceda aos seus favoritos e dados pessoais.' : 'Access your favourites and personal details.'}</p>

        {!isSupabaseConfigured && (
          <div className="form-alert fs">{isPortuguese ? 'As contas ainda não estão disponíveis. Contacte o showroom e ajudamos.' : 'Accounts are not available yet. Contact the showroom and we will help.'}</div>
        )}

        {expired && (
          <p className="fs auth-copy" role="status">{isPortuguese ? 'Esta ligação já foi usada ou perdeu a validade. Se já confirmou a conta, entre. Se não, escreva o seu email e peça outra ligação.' : 'This link has already been used or has expired. If your account is confirmed, sign in. If not, write your email and ask for another link.'}</p>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <label className="form-field">
            <span className="fs">Email</span>
            <input
              className={errors.email ? 'invalid' : ''}
              type="email"
              value={values.email}
              onChange={(e) => setValues({ ...values, email: e.target.value })}
              autoComplete="email"
            />
            {errors.email && <small>{errors.email}</small>}
          </label>

          <label className="form-field">
            <span className="fs">{isPortuguese ? 'Palavra-passe' : 'Password'}</span>
            <input
              className={errors.password ? 'invalid' : ''}
              type="password"
              value={values.password}
              onChange={(e) => setValues({ ...values, password: e.target.value })}
              autoComplete="current-password"
            />
            {errors.password && <small>{errors.password}</small>}
          </label>

          <button className="cb cg auth-submit" type="submit" disabled={submitting || !isSupabaseConfigured}>
            {submitting ? (isPortuguese ? 'A processar...' : 'Signing in...') : (isPortuguese ? 'Entrar' : 'Sign in')}
          </button>
          {unconfirmed && (
            <button className="account-clear fs" type="button" onClick={handleConfirmation} disabled={submitting || !isSupabaseConfigured}>
              {isPortuguese ? 'Enviar outra ligação de confirmação' : 'Send another confirmation link'}
            </button>
          )}
        </form>

        <p className="fs auth-switch">
          <LocalizedLink to="/reset-password">{isPortuguese ? 'Esqueceu-se da palavra-passe?' : 'Forgot your password?'}</LocalizedLink>
        </p>
        <p className="fs auth-switch">
          {isPortuguese ? 'Ainda não tem conta? ' : 'New to STATVS? '}
          <LocalizedLink to="/register">{isPortuguese ? 'Criar conta' : 'Create an account'}</LocalizedLink>
        </p>
      </section>
    </main>
  )
}
