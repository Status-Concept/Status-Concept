import NewTab from '../NewTab'
import LocalizedLink from '../LocalizedLink'

/** Always under the thumb on phones and tablets: save the piece, ask for a proposal, write on WhatsApp. `children` goes first. */
export default function PhoneBar({ saved, onSave, proposalPath, whatsapp, pt, children }) {
  return <div className="rd-mobile-cta">
    {children}
    <button type="button" className="phone-bar-icon" aria-pressed={saved} aria-label={pt ? 'Guardar no meu terraço' : 'Save to My Terrace'} onClick={onSave} data-no-translate>
      <svg width="22" height="22" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
    </button>
    <LocalizedLink className="cb cg" to={proposalPath}>Request a proposal</LocalizedLink>
    <a className="phone-bar-icon" href={whatsapp} target="_blank" rel="noopener noreferrer">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A9.9 9.9 0 1 0 12 2zm0 18.1c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.1zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
      </svg>
      <span className="sr-only">WhatsApp us</span><span className="sr-only"><NewTab /></span>
    </a>
  </div>
}
