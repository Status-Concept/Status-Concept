import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import * as sample from './sample'

const PanelContext = createContext(null)

const initialSettings = {
  bannerOn: true, bannerText: 'Showrooms encerrados de 1 a 3 de janeiro.', bannerTextEn: 'Showrooms closed from 1 to 3 January.', bannerFrom: '2026-12-31', bannerTo: '2027-01-03',
  requestEmail: 'pedidos@example.com', weekly: true, seconds: 7, highlights: 'chosen',
  pages: { showrooms: true, projects: true, afterCare: true, favourites: true, archive: false, accounts: false },
}

/** Everything lives in memory: reloading the page brings the example back. */
export function PanelProvider({ children }) {
  const [role, setRole] = useState('admin')
  const [slides, setSlides] = useState(sample.slides)
  const [requests, setRequests] = useState(sample.requests)
  const [sales, setSales] = useState(sample.sales)
  const [deliveries, setDeliveries] = useState(sample.deliveries)
  const [settings, setSettings] = useState(initialSettings)
  const [edits, setEdits] = useState({})
  const [photos, setPhotos] = useState({})
  const [history, setHistory] = useState(sample.history)
  const [changes, setChanges] = useState({})
  const [message, setMessage] = useState('')

  // A change to the site waits here until somebody publishes it. The same field changed twice is one change.
  const change = useCallback((key, label) => setChanges(now => ({ ...now, [key]: label })), [])
  const log = useCallback((what, where) => setHistory(now => [{ id: 'h' + now.length + what, when: 'Agora', who: 'Administração', what, where }, ...now]), [])
  const publish = useCallback(() => {
    const count = Object.keys(changes).length
    log(count === 1 ? Object.values(changes)[0] : `Publicou ${count} mudanças`, 'Site')
    setChanges({})
    setMessage('Publicado no desenho. O site verdadeiro não mudou.')
  }, [changes, log])

  const value = useMemo(() => ({
    role, setRole, slides, setSlides, requests, setRequests, sales, setSales, deliveries, setDeliveries, settings, setSettings,
    edits, setEdits, photos, setPhotos, history, setHistory, changes, change, log, publish, message, say: setMessage,
  }), [role, slides, requests, sales, deliveries, settings, edits, photos, history, changes, change, log, publish, message])
  return <PanelContext.Provider value={value}>{children}</PanelContext.Provider>
}

export const usePanel = () => useContext(PanelContext)
