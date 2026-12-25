import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { CONTACT } from '../../data/showrooms'
import { accountError } from '../../utils/accountError'
import { getLangFromPath } from '../../utils/language'

export default function ClientProfile() {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const { profile, user, updateProfile } = useAuth()
  const { showToast } = useToast()
  const [values, setValues] = useState({ name: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  // Once per person: what is being typed stays, whatever the account sends again meanwhile.
  const filledFor = useRef(null)
  useEffect(() => {
    if (!profile || filledFor.current === profile.id) return
    filledFor.current = profile.id
    setValues({ name: profile.name || '', phone: profile.phone || '' })
  }, [profile])

  const validate = () => {
    const next = {}
    if (!values.name.trim()) next.name = pt ? 'O nome é obrigatório.' : 'Name is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      await updateProfile(values)
      showToast(pt ? 'Perfil atualizado.' : 'Profile updated.')
    } catch (error) {
      showToast(accountError(error, pt, ['We could not save your details. Try again.', 'Não foi possível guardar os seus dados. Tente novamente.']), 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="account-panel">
      <span className="fs sl">{pt ? 'Dados pessoais' : 'Personal details'}</span>
      <h2 className="ff">{pt ? 'Perfil' : 'Profile'}</h2>
      <p className="fs account-copy">{pt ? 'Mantenha os seus dados atualizados, para o podermos contactar.' : 'Keep your details up to date, so that we can reach you.'}</p>

      <form className="auth-form profile-form" onSubmit={handleSubmit} noValidate>
        <label className="form-field">
          <span className="fs">{pt ? 'Nome' : 'Name'}</span>
          <input className={errors.name ? 'invalid' : ''} maxLength={200} value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
          {errors.name && <small>{errors.name}</small>}
        </label>

        <label className="form-field">
          <span className="fs">Email</span>
          <input value={user?.email || ''} disabled />
        </label>

        <label className="form-field">
          <span className="fs">{pt ? 'Telefone' : 'Phone'}</span>
          <input maxLength={40} value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} />
        </label>

        <button type="submit" className="cb cg auth-submit" disabled={submitting}>
          {submitting ? (pt ? 'A guardar…' : 'Saving…') : (pt ? 'Guardar alterações' : 'Save changes')}
        </button>
      </form>

      <p className="fs account-copy">
        {pt ? 'Para apagar a conta e os favoritos que ela guarda, escreva-nos com o email da conta: ' : 'To delete your account and the favourites in it, write to us from the email of the account: '}
        <a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(pt ? 'Apagar a minha conta' : 'Delete my account')}`}>{CONTACT.email}</a>.
      </p>
    </div>
  )
}

