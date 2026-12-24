import { useLocation } from 'react-router-dom'
import Layout from './Layout'
import LocalizedLink from './LocalizedLink'
import { CARE_PATH } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'

export default function TerraceGuide({ titles, image, steps, care }) {
  const pt = getLangFromPath(useLocation().pathname) === 'pt'
  return <Layout>
    <main className="terrace-guide" data-no-translate>
      <section>
        <span className="terrace-eyebrow">{pt ? 'Guia de exterior' : 'Outdoor guide'}</span>
        <h1 className="rd-title">{titles[pt ? 1 : 0]}</h1>
        {steps.map(([en, portuguese, path], index) => {
          const [title, body] = pt ? portuguese : en
          return <article key={title}>
            <span aria-hidden="true">0{index+1}</span>
            <div><h2><LocalizedLink to={path}>{title} <span aria-hidden="true">→</span></LocalizedLink></h2><p>{body}</p></div>
          </article>
        })}
        <LocalizedLink className="cb cg" to={care ? CARE_PATH : '/favorites'}>
          {care ? (pt ? 'Pedir aconselhamento' : 'Ask about care') : (pt ? 'O meu terraço' : 'My Terrace')} <span aria-hidden="true">→</span>
        </LocalizedLink>
      </section>
      <img src={'/photography/'+image+'-1440.webp'} srcSet={'/photography/'+image+'-800.webp 800w, /photography/'+image+'-1440.webp 1440w'} sizes="(max-width:760px) 100vw, 48vw" alt="" />
    </main>
  </Layout>
}
