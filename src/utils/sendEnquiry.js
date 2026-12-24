// Sends the contact form to workers/enquiry, which emails it to the showroom.
// It throws unless the Worker says that the email was accepted. The status of a refusal goes with the error.
export const ENQUIRY_ADDRESS = '/api/enquiry'
const PATIENCE = 20000

export async function sendEnquiry(enquiry) {
  // Personal details never leave the page over an unencrypted connection.
  if (window.isSecureContext === false) throw new Error('The connection is not secure')
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), PATIENCE)
  try {
    const response = await fetch(ENQUIRY_ADDRESS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiry),
      signal: abort.signal,
    })
    // Without the Worker the host answers with a page, which is no confirmation.
    const { ok } = await response.json()
    if (!ok) throw Object.assign(new Error(`The enquiry was not sent (${response.status})`), { status: response.status })
  } finally {
    clearTimeout(timer)
  }
}
