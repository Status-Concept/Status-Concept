import NewTab from './NewTab'
import { useLocation } from 'react-router-dom'
import LocalizedLink from './LocalizedLink'
import { getLangFromPath } from '../utils/language'
import SocialLinks from './SocialIcons'
import { CONTACT, callCost } from '../data/showrooms'
import { Fragment } from 'react'
import BrandLogo from './BrandLogo'

const ROUTES = {
  "Lounge": "/products?cat=lounge",
  "Dining": "/products?cat=dining",
  "Sun loungers": "/products?cat=sunlounger",
  "Daybeds": "/products?cat=sunlounger&type=bed",
  "Coffee & side tables": "/products?cat=tables",
  "Bar chairs": "/products?cat=dining&type=bar",
  "Glatz parasols": "/glatz-parasols",
  "Outdoor kitchens": "/products?cat=kitchen",
  "Plan your terrace": "/projects",
  "My Terrace": "/favorites",
  "Materials": "/fabric-library",
  "Furniture care": "/after-care",
  "Showrooms": "/about",
  "Showroom Quinta do Lago": "/contact?showroom=quinta-do-lago",
  "Showroom Almancil": "/contact?showroom=almancil",
  [CONTACT.phone]: CONTACT.phoneHref,
  [CONTACT.email]: CONTACT.emailHref,
}

const isExternal = (href) => href?.startsWith("tel:") || href?.startsWith("mailto:")

export default function Footer() {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  return (
    <footer className="statvs-footer">
      <div className="footer-grid statvs-footer-grid">
        <div>
          <div style={{marginBottom:20}}>
            <LocalizedLink to="/" aria-label={pt ? "STATVS, página inicial" : "STATVS home"} className="brand-logo-link brand-logo-link--footer">
              <BrandLogo variant="footer" className="brand-logo--footer" alt="" loading="lazy" />
            </LocalizedLink>
          </div>
          <p className="fs">Outdoor furniture specialists since 2013. Two Algarve showrooms and European makers, selected for life outside.</p>
          <div style={{display:"flex",gap:"2px",marginTop:20}}>
            <SocialLinks linkStyle={{color:"rgba(255,255,255,.45)"}} />
          </div>
        </div>
        {[
          {t:"Products",ls:["Lounge","Dining","Sun loungers","Daybeds","Coffee & side tables","Bar chairs"]},
          {t:"Solutions",ls:["Glatz parasols","Outdoor kitchens","Materials","My Terrace","Plan your terrace","Furniture care"]},
          {t:"Contact",ls:["Showroom Quinta do Lago","Showroom Almancil",CONTACT.phone,CONTACT.email,"Showrooms"]},
        ].map(c => (
          <div key={c.t}>
            <h2 className="fs">{c.t}</h2>
            <div className="footer-links">
              {c.ls.map(l => {
                if (isExternal(ROUTES[l])) return (
                  <Fragment key={l}>
                    <a href={ROUTES[l]} className="fs" data-no-translate>{l}</a>
                    {l === CONTACT.phone && <small className="call-cost" data-no-translate>{callCost(l, pt)}</small>}
                  </Fragment>
                )
                if (ROUTES[l]) return (
                  <LocalizedLink key={l} to={ROUTES[l]} className="fs">{l}</LocalizedLink>
                )
                return <span key={l} className="fs">{l}</span>
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="fs" style={{display:"flex",justifyContent:"space-between",alignItems:"center",maxWidth:"var(--max-width)",margin:"0 auto",paddingTop:24,fontSize:12,color:"rgba(255,255,255,.62)",letterSpacing:1,flexWrap:"wrap",gap:12}}>
        <span><span data-no-translate>© {new Date().getFullYear()} STATVS.</span> <span>All rights reserved.</span></span>
        <div className="footer-legal">
          <LocalizedLink to="/privacy">Privacy policy</LocalizedLink>
          <LocalizedLink to="/cookies">Cookie policy</LocalizedLink>
          <LocalizedLink to="/terms">Terms</LocalizedLink>
          <a href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener noreferrer" data-no-translate>{pt ? "Livro de Reclamações" : "Complaints book"} <NewTab /></a>
        </div>
      </div>
    </footer>
  )
}
