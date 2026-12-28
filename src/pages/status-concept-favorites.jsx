import NewTab from '../components/NewTab'
import { PrintButton } from '../components/PageTools'
import StudioImage from '../components/StudioImage'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import { useFavorites } from '../FavoritesContext'
import { CONTACT } from '../data/showrooms'
import { enquiryMailto, enquiryWhatsapp, pasteNotice } from '../utils/enquiryLink'
import { visitPath } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'
import { passFocus } from '../utils/passFocus'
import { productSrcSet } from '../utils/imageVariants'
import { currentPhoto, inLanguage, savedState, selectionDetails, terraceMessage, fabricFor, fabricCode } from '../utils/terrace'
import { useAuth } from '../context/AuthContext'

// The column of the pictures: a third of a phone, and about 310 px beside the enquiry.
const PHOTO_SIZES = '(max-width: 850px) 32vw, 310px'

// A saved piece keeps the address of its picture. A later repair gives that picture a new one.
function SavedPhoto({ item }) {
  const [gone, setGone] = useState(false)
  // The site no longer has the pictures of pieces that left the collection.
  const image = savedState(item) !== 'withdrawn' && ((!gone && item.img) || currentPhoto(item) || item.image)
  return image && <StudioImage className="terrace-piece" src={image} srcSet={productSrcSet(image)} sizes={PHOTO_SIZES} alt="" onError={() => setGone(true)} />
}

export default function Terrace() {
  const { favorites, removeFavorite, clearFavorites, setQuantity, setNote } = useFavorites()
  const { isAuthenticated } = useAuth()
  const [confirm, setConfirm] = useState(false)
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const [copied, setCopied] = useState('')
  const [news, setNews] = useState('')
  const title = useRef(null)
  const list = useRef(null)
  const next = useRef(null)
  // The button that was pressed is gone, so the keyboard goes on from the next piece, or from the title.
  useEffect(() => {
    if (next.current === null) return
    // One name for each line: a withdrawn piece has a name that takes the focus, with or without a link in it.
    const names = list.current?.querySelectorAll('.terrace-line h2') || []
    const name = names[Math.min(next.current, names.length - 1)]
    next.current = null
    const target = name?.querySelector('a') || name || title.current
    target?.focus()
  }, [favorites])
  const remove = (item, index) => {
    next.current = index
    setNews(pt ? `Retirado da seleção: ${item.name || item.id}` : `Removed: ${item.name || item.id}`)
    removeFavorite(item.id)
  }
  const clear = () => {
    next.current = 0
    setNews(pt ? 'Seleção limpa' : 'Selection cleared')
    clearFavorites()
    setConfirm(false)
  }
  const offered = favorites.filter(item => savedState(item) === 'offered').length
  const message = terraceMessage(favorites, pt)
  const notice = pasteNotice(pt)
  const whatsapp = enquiryWhatsapp({ body: message, notice })
  const email = enquiryMailto({ to: CONTACT.email, subject: pt ? 'Pedido através do site — O meu terraço' : 'Website enquiry — My Terrace', body: message, notice })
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
      <span className="terrace-eyebrow">{isAuthenticated ? (pt ? 'Seleção guardada na sua conta' : 'Saved in your account') : (pt ? 'Seleção guardada neste dispositivo' : 'Saved on this device')}</span>
      <h1 ref={title} tabIndex={-1} className="rd-title">{pt ? 'O meu terraço' : 'My Terrace'}</h1>
      <p className="sr-only" aria-live="polite">{news}</p>
      {!favorites.length ? <div className="terrace-empty">
        <p>{pt ? 'Toque no coração para guardar peças e comparar tecidos. Pode pedir uma proposta para o conjunto.' : 'Select the heart on a piece to save it here. Compare fabrics and request one proposal for the whole terrace.'}</p>
        <LocalizedLink className="cb cg" to="/products">{pt ? 'Explorar mobiliário' : 'Explore furniture'}</LocalizedLink>
      </div> : <div className="terrace-layout">
        <div ref={list}>
          {favorites.map((saved, index) => {
            const item = inLanguage(saved, pt)
            const swatch = fabricFor(fabricCode(item.fabric))
            const quantity = item.quantity || 1
            const state = savedState(item)
            const page = item.route || '/product/' + item.id
            const removal = <button aria-label={(pt ? 'Retirar: ' : 'Remove: ') + (item.name || item.id)} onClick={()=>remove(item, index)}>{pt ? 'Retirar' : 'Remove'}</button>
            // A piece that left the collection stays in the list, said so and out of the request.
            if (state !== 'offered') return <article className="terrace-line" key={item.id}>
              <span aria-hidden="true"><SavedPhoto item={item} /></span>
              <div>
                <h2 tabIndex={-1}>{state === 'withdrawn' ? <LocalizedLink to={page}>{item.name || item.id}</LocalizedLink> : item.name || item.id}</h2>
                <p>{pt ? 'Já não faz parte da coleção. Não segue no pedido.' : 'No longer in the collection. It is left out of your request.'}</p>
                <div className="terrace-tools">{removal}</div>
              </div>
            </article>
            return <article className="terrace-line" key={item.id}>
              <LocalizedLink to={page} tabIndex={-1} aria-hidden="true">
                <SavedPhoto item={item} />
              </LocalizedLink>
              <div>
                <h2><LocalizedLink to={page}>{item.name || item.id}</LocalizedLink></h2>
                <p>{selectionDetails(item, pt, false)}</p>
                {swatch && <img width="42" height="32" src={swatch.image} alt={swatch.name} />}
                <div className="terrace-tools">
                  <button disabled={quantity <= 1} aria-label={(pt ? 'Diminuir quantidade: ' : 'Decrease quantity: ') + (item.name || item.id)} onClick={event => { if (quantity === 2) passFocus(event, '.terrace-tools', 'button:nth-of-type(2)'); setQuantity(item.id, quantity - 1) }}>−</button>
                  <output><span className="only-on-paper">{pt ? 'Quantidade: ' : 'Quantity: '}</span>{quantity}</output>
                  <button disabled={quantity >= 99} aria-label={(pt ? 'Aumentar quantidade: ' : 'Increase quantity: ') + (item.name || item.id)} onClick={event => { if (quantity === 98) passFocus(event, '.terrace-tools', 'button'); setQuantity(item.id, quantity + 1) }}>+</button>
                  {removal}
                </div>
                <label className="terrace-note">
                  <span>{pt ? 'Nota' : 'Note'} <span className="only-on-screen">{pt ? '(opcional)' : '(optional)'}</span><span className="sr-only">: {item.name || item.id}</span></span>
                  <input type="text" maxLength={200} value={saved.note || ''} placeholder={pt ? 'Ex.: para o canto da piscina' : 'E.g. for the pool corner'} onChange={event => setNote(item.id, event.target.value)} />
                </label>
              </div>
            </article>
          })}
          <div className="terrace-tools">
            <LocalizedLink to="/products">{pt ? 'Adicionar peças' : 'Add furniture'}</LocalizedLink>
            <button onClick={()=> confirm ? clear() : setConfirm(true)}>{confirm ? (pt ? 'Confirmar e limpar' : 'Confirm removal') : (pt ? 'Limpar seleção' : 'Clear all')}</button>
            {confirm && <button onClick={event => { event.currentTarget.previousElementSibling.focus(); setConfirm(false) }}>{pt ? 'Cancelar' : 'Cancel'}</button>}
          </div>
        </div>
        <aside>
          <h2>{pt ? 'Pedir proposta' : 'Request a proposal'}</h2>
          {offered > 0 ? <>
            <p>{pt ? 'A nossa equipa confirma as medidas, os acabamentos e a disponibilidade das peças.' : 'Our showroom team will check dimensions, finishes and availability for each piece.'}</p>
            <LocalizedLink className="cb cg" to="/contact?enquiry=1&terrace=1">{pt ? 'Rever pedido' : 'Review enquiry'}</LocalizedLink>
            <a className="cb cd" href={whatsapp.href} target="_blank" rel="noopener noreferrer" onClick={whatsapp.complete ? undefined : copyList}>WhatsApp <NewTab /></a>
            <button type="button" className="terrace-copy" onClick={copyList}>{pt ? 'Copiar a lista' : 'Copy the list'}</button>
            {!(whatsapp.complete && email.complete) && <p>{pt
              ? 'A lista é longa: ao abrir o WhatsApp ou o email fica copiada, e basta colar.'
              : 'This is a long list: opening WhatsApp or the email copies it, so you only have to paste it.'}</p>}
          </> : <p>{pt ? 'Nenhuma destas peças está na coleção atual. Escolha outras para pedir uma proposta.' : 'None of these pieces is in the current collection. Choose others to request a proposal.'}</p>}
          <p role="status">{copied}</p>
          <p><a href={offered > 0 ? email.href : CONTACT.emailHref} onClick={offered > 0 && !email.complete ? copyList : undefined}>{CONTACT.email}</a> · <a href={CONTACT.phoneHref}>{CONTACT.phone}</a></p>
          <LocalizedLink to={visitPath({ terrace: offered > 0 })}>{pt ? 'Visitar um showroom' : 'Visit a showroom'}</LocalizedLink>
          <PrintButton pt={pt} />
        </aside>
      </div>}
    </main>
  </Layout>
}
