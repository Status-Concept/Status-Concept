import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import LocalizedLink from '../components/LocalizedLink'
import BrandLogo from '../components/BrandLogo'
import { accountError } from '../utils/accountError'
import { isEmail } from '../utils/enquiryText'
import { getLangFromPath, withLang } from '../utils/language'
import '../styles/account.css'

// Asks for the email first. The link in that email comes back here to choose the new password.
export default function ResetPassword() {
  const navigate = useNavigate()
  const lang = getLangFromPath(useLocation().pathname)
  const pt = lang === 'pt'
  const { recovering, requestPasswordReset, changePassword, isSupabaseConfigured } = useAuth()
  const { showToast } = useToast()
  const [values, setValues] = useState({ email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  // A link that expired or was used before comes back with an error in its address.
  const [expired] = useState(() => /[#&?]error(_code)?=/.test(window.location.hash + window.location.search))
  const change = field => event => setValues({ ...values, [field]: event.target.value })

  const problem = () => {
    if (!recovering) return isEmail(values.email.trim()) ? '' : (pt ? 'Introduza um email válido.' : 'Enter a valid email.')
    if (values.password.length < 8) return pt ? 'A palavra-passe deve ter pelo menos 8 caracteres.' : 'Password must be at least 8 characters.'
    return values.password === values.confirmPassword ? '' : (pt ? 'As palavras-passe não coincidem.' : 'Passwords do not match.')
  }

  const handleSubmit = async event => {
    event.preventDefault()
    const found = problem()
    setError(found)
    if (found) return
    setSubmitting(true)
    try {
      if (recovering) {
        await changePassword(values.password)
        showToast(pt ? 'Palavra-passe alterada.' : 'Password changed.')
        navigate(withLang('/cliente', lang), { replace: true })
      } else {
        await requestPasswordReset(values.email.trim(), window.location.origin + withLang('/reset-password', lang))
        setSent(true)
      }
    } catch (failure) {
      showToast(accountError(failure, pt, ['That did not work. Try again in a moment.', 'Não foi possível. Tente novamente daqui a pouco.']), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const field = (name, label, type, autoComplete) => (
    <label className="form-field">
      <span className="fs">{label}</span>
      <input className={error ? 'invalid' : ''} type={type} autoComplete={autoComplete} value={values[name]} onChange={change(name)} />
    </label>
  )

  return (
    <main className="auth-page" data-no-translate>
      <section className="auth-card">
        <LocalizedLink to="/" className="auth-logo" aria-label={pt ? 'STATVS, página inicial' : 'STATVS home'}>
          <BrandLogo alt="" />
        </LocalizedLink>
        <span className="fs sl">{pt ? 'Área de cliente' : 'Client area'}</span>
        <h1 className="ff">{recovering ? (pt ? 'Escolher nova palavra-passe' : 'Choose a new password') : (pt ? 'Repor a palavra-passe' : 'Reset your password')}</h1>
        {sent ? (
          // The same answer whether or not the account exists, so nobody can test addresses here.
          <p className="fs auth-copy" role="status">{pt ? 'Se existir uma conta com esse email, enviámos-lhe uma ligação para escolher uma nova palavra-passe.' : 'If there is an account with that email, we have sent it a link to choose a new password.'}</p>
        ) : (
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {expired && !recovering && (
              <p className="fs auth-copy" role="status">{pt ? 'Esta ligação já foi usada ou perdeu a validade. Escreva o seu email para receber outra.' : 'This link has already been used or has expired. Write your email to receive a new one.'}</p>
            )}
            {recovering ? (
              <>
                {field('password', pt ? 'Nova palavra-passe' : 'New password', 'password', 'new-password')}
                {field('confirmPassword', pt ? 'Confirmar palavra-passe' : 'Confirm password', 'password', 'new-password')}
              </>
            ) : field('email', 'Email', 'email', 'email')}
            {error && <small className="rd-field-error" role="alert">{error}</small>}
            <button className="cb cg auth-submit" type="submit" disabled={submitting || !isSupabaseConfigured}>
              {submitting ? (pt ? 'A processar…' : 'One moment…') : recovering ? (pt ? 'Guardar' : 'Save') : (pt ? 'Enviar ligação' : 'Send the link')}
            </button>
          </form>
        )}
        <p className="fs auth-switch"><LocalizedLink to="/login">{pt ? 'Voltar a entrar' : 'Back to sign in'}</LocalizedLink></p>
      </section>
    </main>
  )
}
