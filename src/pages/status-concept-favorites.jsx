import NewTab from '../components/NewTab'
import { PrintButton } from '../components/PageTools'
import CompareBoard from '../components/product/CompareBoard'
import StudioImage from '../components/StudioImage'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'
import { useFavorites } from '../FavoritesContext'
import { CONTACT, OPENING } from '../data/showrooms'
import { enquiryMailto, enquiryWhatsapp, pasteNotice } from '../utils/enquiryLink'
import { visitPath } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'
import { passFocus } from '../utils/passFocus'
import { fabricChip, fabricChipSrcSet, productSrcSet } from '../utils/imageVariants'
import { comparablePiece, currentPhoto, editableProduct, inLanguage, savedState, selectionDetails, terraceDraft, fabricFor, fabricCode } from '../utils/terrace'
import { useAuth } from '../context/AuthContext'
import '../styles/favorites.css'

// A saved piece keeps the address of its picture. A later repair gives that picture a new one.
function SavedPhoto({ item }) {
  const [gone, setGone] = useState(false)
  // The site no longer has the pictures of pieces that left the collection.
  const image = savedState(item) !== 'withdrawn' && ((!gone && item.img) || currentPhoto(item) || item.image)
  return image && <StudioImage className="terrace-piece" src={image} srcSet={productSrcSet(image)} alt="" whiteCanvas
    sizes="(max-width: 760px) 30vw, (max-width: 1920px) 22vw, 420px" onError={() => setGone(true)} />
}

function SavedPiece({ saved, index, pt, remove }) {
  const { setQuantity, setNote, replaceChoice } = useFavorites()
  const [editing, setEditing] = useState(false)
  const noteId = useId()
  const input = useRef(null)
  const toggle = useRef(null)
  const item = inLanguage(saved, pt)
  const name = item.name || item.id
  const page = item.route || '/product/' + item.id
  const state = savedState(item)
  const offered = state === 'offered'
  const quantity = item.quantity || 1
  const swatch = fabricFor(fabricCode(item.fabric))
  const details = selectionDetails(item, pt, false)

  useEffect(() => {
    if (!editing) return
    // On short screens the button can be visible while the field is below it.
    input.current.focus({ preventScroll: true })
    input.current.scrollIntoView?.({
      block: 'nearest', inline: 'nearest',
      behavior: window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'instant',
    })
  }, [editing])

  return <article className="terrace-line" data-reveal="" data-reveal-order={index % 4}>
    {offered ?
      <LocalizedLink className="terrace-photo" to={page} tabIndex={-1} aria-hidden="true">
        <SavedPhoto item={item} />
      </LocalizedLink> :
      <span className="terrace-photo" aria-hidden="true"><SavedPhoto item={item} /></span>}
    <div className="terrace-info">
      <h2 tabIndex={-1}>{state === 'unknown' ? name : <LocalizedLink to={page}>{name}</LocalizedLink>}</h2>
      {offered ? <>
        {details && <p>{swatch && <img width="30" height="22" src={fabricChip(swatch.image)} srcSet={fabricChipSrcSet(swatch.image)} alt="" />}{details}</p>}
        {saved.note && <p className={editing ? 'only-on-paper' : 'terrace-memo'}>{pt ? 'Nota' : 'Note'}: {saved.note}</p>}
        {replaceChoice && editableProduct(item) && <LocalizedLink className="terrace-change only-on-screen" to={page} state={{ editChoice: saved.id }}>
          {pt ? 'Alterar opções' : 'Edit options'}<span className="sr-only">: {name}</span>
        </LocalizedLink>}
      </> : <p>{pt ? 'Já não faz parte da coleção. Não segue no pedido.' : 'No longer in the collection. It is left out of your request.'}</p>}
    </div>
    {offered && <>
      <div className="terrace-tools">
        <button type="button" disabled={quantity <= 1} aria-label={(pt ? 'Diminuir quantidade: ' : 'Decrease quantity: ') + name}
          onClick={event => {
            if (quantity === 2) passFocus(event, '.terrace-tools', 'button:last-child')
            setQuantity(item.id, quantity - 1)
          }}>−</button>
        <output><span className="only-on-paper">{pt ? 'Quantidade: ' : 'Quantity: '}</span><span key={quantity}>{quantity}</span></output>
        <button type="button" disabled={quantity >= 99} aria-label={(pt ? 'Aumentar quantidade: ' : 'Increase quantity: ') + name}
          onClick={event => {
            if (quantity === 98) passFocus(event, '.terrace-tools', 'button')
            setQuantity(item.id, quantity + 1)
          }}>+</button>
      </div>
      <button type="button" className="terrace-edit" ref={toggle} aria-expanded={editing} aria-controls={noteId}
        onClick={() => setEditing(!editing)}>
        {editing ? (pt ? 'Concluído' : 'Done') : saved.note ? (pt ? 'Editar nota' : 'Edit note') : (pt ? 'Adicionar nota' : 'Add note')}
        <span className="sr-only">: {name}</span>
      </button>
      <div id={noteId} className="terrace-editor" inert={!editing} aria-hidden={!editing}>
        <div>
          <label className="terrace-note">
            <span>{pt ? 'Nota (opcional)' : 'Note (optional)'}<span className="sr-only">: {name}</span></span>
            <input ref={input} type="text" maxLength={200} value={saved.note || ''}
              placeholder={pt ? 'Ex.: para o canto da piscina' : 'E.g. for the pool corner'}
              onChange={event => setNote(item.id, event.target.value)}
              onKeyDown={event => {
                if (event.nativeEvent.isComposing || !['Enter', 'Escape'].includes(event.key)) return
                event.preventDefault()
                toggle.current.focus()
                setEditing(false)
              }} />
          </label>
        </div>
      </div>
    </>}
    <button type="button" className="terrace-remove" aria-label={(pt ? 'Retirar: ' : 'Remove: ') + name}
      onClick={() => remove(item, index)}>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M4 4 20 20M20 4 4 20" />
      </svg>
    </button>
  </article>
}

export default function Terrace() {
  const { favorites, removeFavorite, clearFavorites } = useFavorites()
  const { isAuthenticated } = useAuth()
  const [confirm, setConfirm] = useState(false)
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  const [copied, setCopied] = useState(null)
  const [news, setNews] = useState('')
  const title = useRef(null)
  const list = useRef(null)
  const next = useRef(null)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(null), 5000)
    return () => clearTimeout(timer)
  }, [copied])
  // The button that was pressed is gone, so the keyboard goes on from the next piece, or from the title.
  useEffect(() => {
    if (next.current === null) return
    // One name for each line: a withdrawn piece has a name that takes the focus, with or without a link in it.
    const names = list.current?.querySelectorAll('.terrace-line h2') || []
    const name = names[Math.min(next.current, names.length - 1)]
    next.current = null
    const target = name?.querySelector('a') || name || title.current
    target?.focus()
    if (window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
      name?.closest('.terrace-line').animate?.([{ opacity: .7, translate: '0 10px' }, { opacity: 1, translate: '0 0' }],
        { duration: 260, easing: 'ease-out' })
    }
  }, [favorites])
  const remove = (item, index) => {
    next.current = index
    setConfirm(false)
    setNews(pt ? `Retirado da seleção: ${item.name || item.id}` : `Removed: ${item.name || item.id}`)
    removeFavorite(item.id)
  }
  const clear = () => {
    next.current = 0
    setNews(pt ? 'Seleção limpa' : 'Selection cleared')
    clearFavorites()
    setConfirm(false)
  }
  const available = favorites.filter(item => savedState(item) === 'offered')
  const offered = available.length
  const comparable = available.filter(comparablePiece)
  const quantity = available.reduce((sum, item) => sum + (item.quantity || 1), 0)
  const { text: message, compact } = terraceDraft(favorites, pt)
  const notice = pasteNotice(pt)
  const whatsapp = enquiryWhatsapp({ body: message, compact, notice })
  const email = enquiryMailto({ to: CONTACT.email, subject: pt ? 'Pedido através do site — O meu terraço' : 'Website enquiry — My Terrace', body: message, compact, notice })
  const copyList = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setCopied({ message, text: pt ? 'Lista copiada. Cole-a no seu email ou mensagem.' : 'List copied. Paste it into your email or message.' })
    } catch {
      setCopied({ message, text: pt ? 'Não foi possível copiar. Use Rever pedido.' : 'Could not copy. Use Review enquiry.' })
    }
  }
  return <Layout>
    <main className="my-terrace" data-no-translate>
      <div className="terrace-heading">
        <h1 ref={title} tabIndex={-1} className="rd-title">{pt ? 'O meu terraço' : 'My Terrace'}</h1>
        <span className="only-on-screen">{isAuthenticated ? (pt ? 'Seleção guardada na sua conta' : 'Saved in your account') : (pt ? 'Seleção guardada neste dispositivo' : 'Saved on this device')}</span>
      </div>
      <p className="sr-only" aria-live="polite">{news}</p>
      {/* A list on paper is read days later, and taken to the showroom. */}
      {offered > 0 && <p className="only-on-paper terrace-date">{new Date().toLocaleDateString(pt ? 'pt-PT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        {' · '}Showrooms: {OPENING.sentence[pt ? 1 : 0]} {OPENING.sunday[pt ? 1 : 0]}</p>}
      {offered > 0 && <p className="terrace-total">{pt ? 'Na proposta: ' : 'In your enquiry: '}{quantity} {quantity === 1 ? (pt ? 'peça' : 'piece') : (pt ? 'peças' : 'pieces')}</p>}
      {comparable.length > 1 && <CompareBoard items={comparable} pt={pt} />}
      {!favorites.length ? <div className="terrace-empty" data-reveal="">
        <p>{pt ? 'Toque no coração para guardar peças e comparar tecidos. Pode pedir uma proposta para o conjunto.' : 'Select the heart on a piece to save it here. Compare fabrics and request one proposal for the whole terrace.'}</p>
        <LocalizedLink className="cb cg" to="/products">{pt ? 'Explorar mobiliário' : 'Explore furniture'}</LocalizedLink>
      </div> : <div className="terrace-layout">
        <div className="terrace-list" ref={list}>
          {favorites.map((saved, index) => <SavedPiece key={saved.id} saved={saved} index={index} pt={pt} remove={remove} />)}
        </div>
        <LocalizedLink className="terrace-add" to="/products">{pt ? 'Adicionar peças' : 'Add furniture'}</LocalizedLink>
        <aside aria-label={pt ? 'Pedir proposta' : 'Request a proposal'}>
          {offered > 0 ? <>
            <button type="button" className="terrace-copy" onClick={copyList}>{pt ? 'Copiar a lista' : 'Copy the list'}</button>
            <LocalizedLink className="cb cg" to="/contact?enquiry=1&terrace=1">{pt ? 'Rever pedido' : 'Review enquiry'}</LocalizedLink>
          </> : <p className="terrace-unavailable">{pt ? 'Nenhuma destas peças está na coleção atual. Escolha outras para pedir uma proposta.' : 'None of these pieces is in the current collection. Choose others to request a proposal.'}</p>}
          <p role="status">{copied?.message === message && copied.text}</p>
          {offered > 0 && !(whatsapp.complete && email.complete) && <p>{pt
            ? 'A lista é longa. Ao abrir o WhatsApp ou o email fica copiada e basta colar.'
            : 'This is a long list. Opening WhatsApp or your email copies it for you to paste.'}</p>}
          <div className="terrace-secondary">
            <div>
              <button type="button" onClick={() => confirm ? clear() : setConfirm(true)}>
                {confirm ? (pt ? 'Confirmar e limpar' : 'Confirm removal') : (pt ? 'Limpar seleção' : 'Clear all')}
              </button>
              {confirm && <button type="button" onClick={event => {
                event.currentTarget.previousElementSibling.focus()
                setConfirm(false)
              }}>{pt ? 'Cancelar' : 'Cancel'}</button>}
            </div>
            {offered > 0 && <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" onClick={whatsapp.complete ? undefined : copyList}>WhatsApp <NewTab /></a>}
            <a href={offered > 0 ? email.href : CONTACT.emailHref} onClick={offered > 0 && !email.complete ? copyList : undefined}>{CONTACT.email}</a>
            <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            <LocalizedLink to={visitPath({ terrace: offered > 0 })}>{pt ? 'Visitar um showroom' : 'Visit a showroom'}</LocalizedLink>
            <PrintButton pt={pt} />
          </div>
        </aside>
      </div>}
    </main>
  </Layout>
}
