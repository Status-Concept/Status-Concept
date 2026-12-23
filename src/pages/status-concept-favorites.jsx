import StudioImage from '../components/StudioImage'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import { useFavorites } from '../FavoritesContext'
import { CONTACT } from '../data/showrooms'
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
  const [copied, setCopied] = useState('')
  const message = terraceMessage(favorites, pt)
  const whatsapp = enquiryWhatsapp({ body: message, notice: pasteNotice(pt) })
  const copyList = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied(pt ? 'Lista copiada. Cole-a no seu email ou mensagem.' : 'List copied. Paste it into your email or message.')
    } catch {
      setCopied(pt ? 'Não foi possível copiar. Use Rever pedido.' : 'Could not copy. Use Review enquiry.')
    }
  }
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
          <LocalizedLink className="cb cg" to="/contact?enquiry=1&terrace=1">{pt ? 'Rever pedido' : 'Review enquiry'} →</LocalizedLink>
          <a className="cb cd" href={whatsapp.href} target="_blank" rel="noopener noreferrer" onClick={whatsapp.complete ? undefined : copyList}>WhatsApp <span aria-hidden="true">↗</span></a>
          <button type="button" className="terrace-copy" onClick={copyList}>{pt ? 'Copiar a lista' : 'Copy the list'}</button>
          {!whatsapp.complete && <p>{pt
            ? 'A lista é longa: ao abrir o WhatsApp ou o email fica copiada, e basta colar.'
            : 'This is a long list: opening WhatsApp or the email copies it, so you only have to paste it.'}</p>}
          {copied && <p role="status">{copied}</p>}
          <p><a href={CONTACT.emailHref}>{CONTACT.email}</a> · <a href={CONTACT.phoneHref}>{CONTACT.phone}</a></p>
          <LocalizedLink to="/contact">{pt ? 'Visitar um showroom' : 'Visit a showroom'}</LocalizedLink>
        </aside>
      </div>}
    </main>
  </Layout>
}
