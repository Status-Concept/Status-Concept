import { useEffect, useRef } from 'react'
import { ROBOT_CHECK_KEY } from '../config/sitePhase'

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let loading = null
function loadCheck() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = () => resolve(window.turnstile)
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('The check against robots did not load'))
    }
    document.head.append(script)
  })
  return loading
}

// Checks that a person fills in the enquiry form. workers/enquiry confirms the answer, which
// serves for a single enquiry: after each attempt the form mounts this again.
// `onAnswer` receives the answer, '' while there is none yet, and null when the check cannot be made here.
export default function RobotCheck({ onAnswer, pt }) {
  const box = useRef(null)

  useEffect(() => {
    let widget
    let gone = false
    loadCheck().then(turnstile => {
      if (gone) return
      widget = turnstile.render(box.current, {
        sitekey: ROBOT_CHECK_KEY,
        action: 'enquiry',
        language: pt ? 'pt' : 'en',
        callback: onAnswer,
        'expired-callback': () => onAnswer(''),
        'error-callback': () => { onAnswer(null); return true },
      })
    }).catch(() => { if (!gone) onAnswer(null) })
    return () => {
      gone = true
      if (widget) window.turnstile.remove(widget)
    }
  }, [onAnswer, pt])

  return <div ref={box} data-no-translate />
}
