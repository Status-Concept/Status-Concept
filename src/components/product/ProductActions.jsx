import NewTab from '../NewTab'
import LocalizedLink from '../LocalizedLink'
import { PrintButton, ShareButton } from '../PageTools'
import { visitPath } from '../../utils/enquiryPath'
import { SHOWROOM_FACTS, confirmedLines } from '../../data/showroomFacts'

/** Save the piece, ask for a proposal, visit or write. A piece we no longer offer only leads to the showroom. */
export default function ProductActions({ withdrawn, saved, onSave, proposalPath, piece, enquiryName, page, whatsapp, pt }) {
  if (withdrawn) return <div className="withdrawn-product" data-no-translate>
    <strong>{pt ? 'Já não faz parte da coleção' : 'No longer in the collection'}</strong>
    <p>{pt ? 'Veja em baixo as peças parecidas, ou peça ajuda ao showroom para escolher outra.' : 'See the similar pieces below, or ask the showroom to help you choose another.'}</p>
    <LocalizedLink className="statvs-text-link" to="/contact">{pt ? 'Falar com o showroom' : 'Contact the showroom'} <span aria-hidden="true">→</span></LocalizedLink>
  </div>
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
