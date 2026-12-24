import NewTab from '../NewTab'
import LocalizedLink from '../LocalizedLink'
import { PrintButton, ShareButton } from '../PageTools'
import { visitPath } from '../../utils/enquiryPath'
import { SHOWROOM_FACTS, confirmedLines } from '../../data/showroomFacts'

/** Save the piece, ask for a proposal, visit or write. */
export default function ProductActions({ saved, onSave, proposalPath, piece, enquiryName, page, whatsapp, pt }) {
  return <>
    <div className="terrace-save" data-no-translate>
      <button type="button" onClick={onSave}>
        <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
        {saved ? (pt ? 'Retirar do meu terraço' : 'Remove from My Terrace') : (pt ? 'Guardar no meu terraço' : 'Save to My Terrace')}
      </button>
      {saved && <LocalizedLink to="/favorites">{pt ? 'Ver seleção' : 'View selection'} <span aria-hidden="true">→</span></LocalizedLink>}
      <ShareButton page={page} title={enquiryName} pt={pt} />
    </div>
    <div className="statvs-product-actions">
      <LocalizedLink className="cb cg" to={proposalPath}>Request a proposal</LocalizedLink>
      <LocalizedLink className="cb cd" to={visitPath({ piece })}>{pt ? 'Visitar um showroom' : 'Visit a showroom'}</LocalizedLink>
      <a className="cb cd" href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp us <NewTab /></a>
    </div>
    {confirmedLines(SHOWROOM_FACTS.delivery, pt).length > 0 && <LocalizedLink data-no-translate className="statvs-text-link" to="/about#delivery">{pt ? 'Entrega e cuidados' : 'Delivery and care'} <span aria-hidden="true">→</span></LocalizedLink>}
    <PrintButton pt={pt} />
  </>
}
