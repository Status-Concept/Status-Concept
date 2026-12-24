import { useLocation } from 'react-router-dom'
import Layout from './Layout'
import LocalizedLink from './LocalizedLink'
import { PrintButton } from './PageTools'
import { MaterialAdvice } from './ShowroomFacts'
import { SHOWROOM_FACTS } from '../data/showroomFacts'
import { CARE_PATH, visitPath } from '../utils/enquiryPath'
import { getLangFromPath } from '../utils/language'

// The photograph is cropped at the sides, so it is drawn wider than its column. `position` keeps the pieces inside.
export default function TerraceGuide({ titles, photo: { position, ...photo }, steps, checklist, care }) {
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
        {care && <MaterialAdvice care={SHOWROOM_FACTS.care} pt={pt} />}
        {checklist && <section className="terrace-checklist" aria-labelledby="checklist-title">
          <h2 id="checklist-title">{pt ? 'Lista para levar ao terraço' : 'A list to take to the terrace'}</h2>
          <ul>{checklist.map(line => <li key={line[0]}><label><input type="checkbox" /> <span>{line[pt ? 1 : 0]}</span></label></li>)}</ul>
          <PrintButton pt={pt} />
          <LocalizedLink className="statvs-text-link" to={visitPath()}>{pt ? 'Visitar um showroom' : 'Visit a showroom'} <span aria-hidden="true">→</span></LocalizedLink>
        </section>}
        <LocalizedLink className="cb cg" to={care ? CARE_PATH : '/favorites'}>
          {care ? (pt ? 'Pedir aconselhamento' : 'Ask about care') : (pt ? 'O meu terraço' : 'My Terrace')} <span aria-hidden="true">→</span>
        </LocalizedLink>
      </section>
      <img {...photo} style={{ objectPosition: position }} sizes="(max-width: 1100px) 100vw, max(1300px, 48vw)" alt="" />
    </main>
  </Layout>
}
