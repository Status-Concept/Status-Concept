// Emails the enquiry form of statusconcept.site to the showroom. It runs on Cloudflare,
// apart from the site itself: see README.md for setting it up and deploying it.
import { CONTACT, SHOWROOMS } from '../../src/data/showrooms.js'
import { enquiryText, INTERESTS, isEmail, VISITORS } from '../../src/utils/enquiryText.js'

const SITE = 'https://statusconcept.site'
// Its own subdomain: Cloudflare's mail records then leave other @statusconcept.site mail alone.
const SENDER = { email: 'website@mail.statusconcept.site', name: 'STATVS website' }
// More than the longest saved list needs. A longer enquiry is refused, never cut short.
const MAX_LENGTH = 30000
// The page waits twenty seconds. The check has to give up well before: an email sent after the page said
// that it failed would arrive twice.
const CHECK_PATIENCE = 8000
const ROBOT_CHECK = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

const answer = status => Response.json({ ok: status === 200 }, { status, headers: { 'Cache-Control': 'no-store' } })

// Only the message keeps its line breaks; other control characters have no place in an email.
const paragraphs = value => typeof value === 'string'
  ? value.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, ' ').trim() : ''
const line = (value, length) => paragraphs(value).replace(/\s+/g, ' ').slice(0, length)

// The form carries the answer of the check that a person filled it in (src/components/RobotCheck.jsx).
// Without the secret, or without an answer from the check, nothing is sent: the form then offers
// phone, WhatsApp and email.
async function byPerson(token, request, env) {
  if (!env.ROBOT_CHECK_SECRET) throw new Error('ROBOT_CHECK_SECRET is missing')
  if (typeof token !== 'string' || !token || token.length > 2048) return false
  const response = await fetch(ROBOT_CHECK, {
    method: 'POST',
    signal: AbortSignal.timeout(CHECK_PATIENCE),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env.ROBOT_CHECK_SECRET, response: token, remoteip: request.headers.get('CF-Connecting-IP') || undefined,
    }),
  })
  const { success, hostname, action } = await response.json()
  return success === true && hostname === new URL(SITE).hostname && action === 'enquiry'
}

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') return answer(405)
    if (request.headers.get('Origin') !== SITE) return answer(403)
    const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' })
    if (!success) return answer(429)

    if (Number(request.headers.get('Content-Length')) > MAX_LENGTH * 4) return answer(413)
    const text = await request.text()
    if (text.length > MAX_LENGTH) return answer(413)
    let form
    try {
      form = Object(JSON.parse(text))
    } catch {
      return answer(400)
    }

    const enquiry = {
      name: line(form.name, 200),
      email: line(form.email, 320),
      phone: line(form.phone, 40),
      interest: Object.hasOwn(INTERESTS, form.interest) ? form.interest : '',
      product: line(form.product, 300),
      visitor: Object.hasOwn(VISITORS, form.visitor) ? form.visitor : '',
      showroom: SHOWROOMS.some(({ key }) => key === form.showroom) ? form.showroom : '',
      day: line(form.day, 10),
      place: line(form.place, 200),
      message: paragraphs(form.message),
    }
    // Nobody sees the leave_empty field, so only a program fills it in.
    if (form.leave_empty || !enquiry.name || !isEmail(enquiry.email) || !enquiry.message) return answer(400)

    try {
      if (!await byPerson(form.robot_check, request, env)) return answer(403)
    } catch (error) {
      console.error('Robot check not made:', error.message)
      return answer(503)
    }
    // The check above is what keeps programs out. This only slows down many enquiries that reach the same
    // Cloudflare location: each location counts its own.
    if (!(await env.TOTAL.limit({ key: 'all' })).success) return answer(429)

    const pt = form.lang === 'pt'
    const { subject, body } = enquiryText(enquiry, pt)
    try {
      await env.EMAIL.send({
        to: CONTACT.email,
        from: SENDER,
        // Email travels with the plain form of a domain that has accents.
        replyTo: enquiry.email.replace(/[^@]+$/, domain => new URL('https://' + domain).hostname),
        subject,
        text: body + '\n\n———\n' + (pt
          ? 'Enviado pelo formulário de statusconcept.site. Responda a este email para escrever ao visitante.'
          : 'Sent with the form on statusconcept.site. Reply to this email to write to the visitor.'),
      })
    } catch (error) {
      // The reason only: the visitor's details stay out of the logs.
      console.error('Enquiry not sent:', error.code || error.name)
      return answer(502)
    }
    return answer(200)
  },
}
