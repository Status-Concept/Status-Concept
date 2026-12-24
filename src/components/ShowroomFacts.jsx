import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { confirmedLines, materialAdvice } from '../data/showroomFacts'

// Everything here waits for the showroom (src/data/showroomFacts.js): without a confirmed text, nothing is drawn.

export function DeliveryAndCare({ delivery, pt }) {
  const lines = confirmedLines(delivery, pt)
  const section = useRef(null)
  const { hash } = useLocation()
  // The products link to this part of the page.
  useEffect(() => { if (hash === '#delivery') section.current?.scrollIntoView?.() }, [hash])
  if (!lines.length) return null
  return <section ref={section} id="delivery" className="statvs-frame showroom-facts" aria-labelledby="delivery-title" data-no-translate>
    <h2 id="delivery-title">{pt ? 'Entrega e cuidados' : 'Delivery and care'}</h2>
    <ul>{lines.map(line => <li key={line}>{line}</li>)}</ul>
  </section>
}

/** What each material is good for and how it is cleaned. */
export function MaterialAdvice({ care, pt }) {
  const materials = materialAdvice(care, pt)
  if (!materials.length) return null
  return <section id="care" className="showroom-facts material-advice" aria-labelledby="care-title" data-no-translate>
    <h2 id="care-title">{pt ? 'Como cuidar de cada material' : 'How to care for each material'}</h2>
    <div>{materials.map(({ key, title, lines }) => <article key={key}>
      <h3>{title}</h3>
      {lines.map(line => <p key={line}>{line}</p>)}
    </article>)}</div>
  </section>
}

/** Photographs of the inside of a showroom, and what is set up in it. */
export function ShowroomInside({ inside, name, pt }) {
  const photos = inside?.photos || []
  const setUp = inside?.setUp?.[pt ? 1 : 0]
  return <>
    {photos.length > 0 && <div className="showroom-inside" role="group" aria-label={pt ? `Fotografias do showroom ${name}` : `Photographs of the ${name} showroom`}>
      {photos.map(({ src, width, height, alt }) => <img key={src} src={src} width={width} height={height} alt={alt[pt ? 1 : 0]} loading="lazy" decoding="async" />)}
    </div>}
    {setUp && <p className="showroom-set-up">{pt ? 'Montado aqui: ' : 'Set up here: '}{setUp}</p>}
  </>
}
