// Emails the enquiry form of statusconcept.site to the showroom. It runs on Cloudflare,
// apart from the site itself: see README.md for setting it up and deploying it.
import { CONTACT } from '../../src/data/showrooms.js'
import { enquiryText, INTERESTS, isEmail } from '../../src/utils/enquiryText.js'

const SITE = 'https://statusconcept.site'
// Its own subdomain: Cloudflare's mail records then leave other @statusconcept.site mail alone.
const SENDER = { email: 'website@mail.statusconcept.site', name: 'STATVS website' }
// More than the longest saved list needs. A longer enquiry is refused, never cut short.
const MAX_LENGTH = 30000

const answer = status => Response.json({ ok: status === 200 }, { status, headers: { 'Cache-Control': 'no-store' } })

// Only the message keeps its line breaks; other control characters have no place in an email.
const paragraphs = value => typeof value === 'string'
  ? value.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, ' ').trim() : ''
const line = (value, length) => paragraphs(value).replace(/\s+/g, ' ').slice(0, length)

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
      message: paragraphs(form.message),
    }
    // Nobody sees the leave_empty field, so only a program fills it in.
    if (form.leave_empty || !enquiry.name || !isEmail(enquiry.email) || !enquiry.message) return answer(400)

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
