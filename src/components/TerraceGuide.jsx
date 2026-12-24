import { useLocation } from 'react-router-dom'
import Layout from './Layout'
import LocalizedLink from './LocalizedLink'
import { CARE_PATH } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'

// The photograph is cropped at the sides, so it is drawn wider than its column. `position` keeps the pieces inside.
export default function TerraceGuide({ titles, photo: { position, ...photo }, steps, care }) {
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
      <img {...photo} style={{ objectPosition: position }} sizes="(max-width: 1100px) 100vw, max(1300px, 48vw)" alt="" />
    </main>
  </Layout>
}
