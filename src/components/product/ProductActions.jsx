import NewTab from '../NewTab'
import LocalizedLink from '../LocalizedLink'
import { siteAddress } from '../../utils/siteAddress'
import { whatsappUrl } from '../../utils/whatsapp'

/** Save the piece, ask for a proposal, visit or write. A piece we no longer offer only leads to the showroom. */
export default function ProductActions({ withdrawn, saved, onSave, proposalPath, enquiryName, page, pt }) {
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
    </div>
    <div className="statvs-product-actions">
      <LocalizedLink className="cb cg" to={proposalPath}>Request a proposal</LocalizedLink>
      <LocalizedLink className="cb cd" to="/about">{pt ? 'Visitar um showroom' : 'Visit a showroom'}</LocalizedLink>
      <a className="cb cd" href={whatsappUrl((pt ? 'Olá STATVS, gostaria de receber uma proposta para: ' : 'Hello STATVS, please send me a proposal for: ') + enquiryName + '\n' + siteAddress(page, pt))} target="_blank" rel="noopener noreferrer">WhatsApp us <NewTab /></a>
    </div>
  </>
}
