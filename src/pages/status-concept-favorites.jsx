import StudioImage from '../components/StudioImage'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import { useFavorites } from '../FavoritesContext'
import { enquiryWhatsapp, pasteNotice } from '../utils/enquiryLink'
import { getLangFromPath } from '../utils/language'
import { currentPhoto, inLanguage, selectionLine, terraceMessage, fabricFor, fabricCode } from '../utils/terrace'

// A saved piece keeps the address of its picture. A later repair gives that picture a new one.
function SavedPhoto({ item }) {
  const [gone, setGone] = useState(false)
  const image = (!gone && item.img) || currentPhoto(item) || item.image
  return image && <StudioImage className="terrace-piece" src={image} alt="" onError={() => setGone(true)} />
}

export default function Terrace() {
  const { favorites, removeFavorite, clearFavorites, setQuantity } = useFavorites()
  const [confirm, setConfirm] = useState(false)
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const message = terraceMessage(favorites, pt)
  const whatsapp = enquiryWhatsapp({ body: message, notice: pasteNotice(pt) })
  return <Layout>
    <main className="my-terrace" data-no-translate>
      <span className="terrace-eyebrow">{pt ? 'Seleção guardada neste dispositivo' : 'Saved on this device'}</span>
      <h1 className="rd-title">{pt ? 'O meu terraço' : 'My Terrace'}</h1>
      {!favorites.length ? <div className="terrace-empty">
        <p>{pt ? 'Toque no coração para guardar peças e comparar tecidos. Pode pedir uma proposta para o conjunto.' : 'Select the heart on a piece to save it here. Compare fabrics and request one quotation for the whole terrace.'}</p>
        <LocalizedLink className="cb cg" to="/products">{pt ? 'Explorar mobiliário' : 'Explore furniture'} →</LocalizedLink>
      </div> : <div className="terrace-layout">
        <div>
          {favorites.map(saved => {
            const item = inLanguage(saved, pt)
            const swatch = fabricFor(fabricCode(item.fabric))
            const quantity = item.quantity || 1
            return <article className="terrace-line" key={item.id}>
              <LocalizedLink to={item.route || '/product/' + item.id} aria-label={item.name || item.id}>
                <SavedPhoto item={item} />
              </LocalizedLink>
              <div>
                <h2><LocalizedLink to={item.route || '/product/' + item.id}>{item.name || item.id}</LocalizedLink></h2>
                <p>{selectionLine(item,pt).split(' · ').slice(1).join(' · ')}</p>
                {swatch && <img width="42" height="32" src={swatch.image} alt={swatch.name} />}
                <div className="terrace-tools">
                  <button disabled={quantity <= 1} aria-label={pt ? 'Diminuir quantidade' : 'Decrease quantity'} onClick={()=>setQuantity(item.id,quantity-1)}>−</button>
                  <output>{quantity}</output>
                  <button disabled={quantity >= 99} aria-label={pt ? 'Aumentar quantidade' : 'Increase quantity'} onClick={()=>setQuantity(item.id,quantity+1)}>+</button>
                  <button onClick={()=>removeFavorite(item.id)}>{pt ? 'Remover' : 'Remove'}</button>
                </div>
              </div>
            </article>
          })}
          <div className="terrace-tools">
            <LocalizedLink to="/products">{pt ? 'Adicionar peças' : 'Add furniture'} ↗</LocalizedLink>
            <button onClick={()=>{ if(confirm) clearFavorites(); setConfirm(!confirm) }}>{confirm ? (pt ? 'Confirmar remoção' : 'Confirm removal') : (pt ? 'Limpar seleção' : 'Clear all')}</button>
            {confirm && <button onClick={()=>setConfirm(false)}>{pt ? 'Cancelar' : 'Cancel'}</button>}
          </div>
        </div>
        <aside>
          <h2>{pt ? 'Pedir proposta' : 'Request a quotation'}</h2>
          <p>{pt ? 'A nossa equipa confirma as medidas, os acabamentos e a disponibilidade das peças.' : 'Our showroom team will check dimensions, finishes and availability for each piece.'}</p>
          {message.length <= 4000 ? <LocalizedLink className="cb cg" to="/contact?enquiry=1&terrace=1">{pt ? 'Rever pedido' : 'Review enquiry'} →</LocalizedLink> : <p>{pt ? 'Divida o pedido em listas mais pequenas.' : 'Please split this enquiry into smaller lists.'}</p>}
          {whatsapp.complete
            ? <a className="cb cd" href={whatsapp.href} target="_blank" rel="noopener noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>
            : message.length <= 4000 && <p>{pt ? 'Esta lista é demasiado longa para o WhatsApp. Use Rever pedido.' : 'This list is too long for WhatsApp. Use Review enquiry.'}</p>}
          <LocalizedLink to="/contact">{pt ? 'Visitar um showroom' : 'Visit a showroom'}</LocalizedLink>
        </aside>
      </div>}
    </main>
  </Layout>
}
