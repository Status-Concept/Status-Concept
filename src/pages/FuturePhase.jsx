import Layout from '../components/Layout'
import LocalizedLink from '../components/LocalizedLink'

export default function FuturePhase() {
  return (
    <Layout>
      <main className="rd-section" style={{ minHeight: '58vh', display: 'grid', placeItems: 'center' }}>
        <div style={{ maxWidth: 620, textAlign: 'center' }}>
          <span className="rd-kicker fs">STATVS</span>
          <h1 className="rd-title ff">This page is not available yet.</h1>
          <p className="rd-lede fs">Contact the showroom and we will help you.</p>
          <LocalizedLink className="cb cg" to="/contact">Contact the showroom</LocalizedLink>
        </div>
      </main>
    </Layout>
  )
}

