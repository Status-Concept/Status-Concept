import { useEffect, useId, useRef } from 'react'
import { productSrcSet } from '../../utils/imageVariants'

export function Page({ title, lead, actions, children }) {
  return (
    <div className="ap-page">
      <header className="ap-page-head">
        <div>
          <h1>{title}</h1>
          {lead && <p>{lead}</p>}
        </div>
        {actions && <div className="ap-actions">{actions}</div>}
      </header>
      {children}
    </div>
  )
}

export function Section({ title, note, action, className = '', children }) {
  const id = useId()
  return (
    <section className={'ap-section ' + className} aria-labelledby={id}>
      <div className="ap-section-head">
        <h2 id={id}>{title}</h2>
        {action}
      </div>
      {note && <p className="ap-note">{note}</p>}
      {children}
    </section>
  )
}

export const Button = ({ kind = 'line', className = '', ...props }) => <button type="button" className={`ap-button ap-button--${kind} ${className}`} {...props} />

export const Tag = ({ tone = '', children }) => <span className={'ap-tag' + (tone ? ' ap-tag--' + tone : '')}>{children}</span>
export const stageTone = { new: 'warm', contacted: '', quoted: '', sold: 'good', lost: 'bad' }

export function Field({ label, hint, children }) {
  return (
    <label className="ap-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function Switch({ checked, onChange, label, note }) {
  return (
    <label className="ap-switch">
      <input type="checkbox" role="switch" checked={checked} onChange={event => onChange(event.target.checked)} />
      <i aria-hidden="true" />
      <span>{label}{note && <small>{note}</small>}</span>
    </label>
  )
}

export function Choice({ label, options, value, onChange }) {
  return (
    <div className="ap-choice" role="group" aria-label={label}>
      {options.map(([key, name]) => <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{name}</button>)}
    </div>
  )
}

export function Photo({ src, alt = '', sizes = '200px', cover = false, className = '', ...props }) {
  return <img className={`ap-photo${cover ? ' ap-photo--cover' : ''} ${className}`} src={src} srcSet={productSrcSet(src)} sizes={sizes} alt={alt} loading="lazy" decoding="async" {...props} />
}

/** A panel that slides over the page. The browser keeps the keyboard inside and closes it with Escape. */
export function Drawer({ title, onClose, footer, children }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    if (!element.open) element.showModal?.()
    return () => element.close?.()
  }, [])
  return (
    <dialog ref={dialog} className="ap-drawer" aria-label={title} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => event.target === dialog.current && onClose()}>
      <div className="ap-drawer-body">
        <header>
          <h2>{title}</h2>
          <button type="button" className="ap-close" onClick={onClose} aria-label="Fechar"><Cross /></button>
        </header>
        <div className="ap-drawer-content">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </dialog>
  )
}

export const Cross = () => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" /></svg>
export const Arrow = ({ back }) => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d={back ? 'M12.5 4l-6 6 6 6' : 'M7.5 4l6 6-6 6'} /></svg>

/** Puts `item` in another place of the list, without changing the list it was given. */
export function moved(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list
  const next = list.filter((_, index) => index !== from)
  return [...next.slice(0, to), list[from], ...next.slice(to)]
}

export const plural = (count, one, many) => `${count.toLocaleString('pt-PT')} ${count === 1 ? one : many}`
export const age = hours => hours < 24 ? `há ${plural(hours, 'hora', 'horas')}` : `há ${plural(Math.floor(hours / 24), 'dia', 'dias')}`
