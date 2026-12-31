# Enquiry email

The contact form on statusconcept.site sends to `/api/enquiry`. This Cloudflare Worker checks the
enquiry and emails it to info@statusconcept.com. Replying to that email writes to the visitor.
The form only uses it with `enquiryEmail: true` in `src/config/sitePhase.js`.

It can only write to that one address, and only sends what passed a check against robots
(Cloudflare Turnstile). That check has a public key, which goes in the site, and a secret, which only
Cloudflare keeps. Never write the secret in a file of this repository. Sending to a verified
address is free on every Cloudflare plan. In **Email Sending > Activity log** Cloudflare keeps a copy
of each email for about seven days, and its subject line, with the visitor's name, for 31 days. The
privacy policy says so.

## Set it up once

In the Cloudflare account that has statusconcept.site in its list of domains (another account
cannot do any of this):

1. **Compute > Email Service > Email Sending > Onboard Domain:** choose the subdomain
   `mail.statusconcept.site`. Use the subdomain, not statusconcept.site itself: the records that
   Cloudflare adds would make other mail from @statusconcept.site addresses be refused.
2. **Compute > Email Service > Email Routing > Destination Addresses:** add info@statusconcept.com,
   then press the button in the email that Cloudflare sends there. Do not onboard a domain on this
   page: that is for receiving mail, and it would replace the forwarding that exists today.
**Before step 3, know what it changes.** With the orange cloud, every page of the site goes through Cloudflare, not only the
form. GitHub may then fail to renew its certificate, which ends every three months or so, and with **Full (strict)** an
expired one closes the whole site with error 526, weeks after the form was turned on. Choose one of these:

- **Safer:** give the Worker an address of its own, such as `api.statusconcept.site`, and leave the site on **DNS only**. The
  code is not ready for that yet: the form has to post to that address, the Worker has to accept it (CORS) and
  `contentPolicy` in `scripts/route-pages.mjs` has to allow it.
- **As below:** write down the day the certificate ends (GitHub, **Settings > Pages**) and look at it a week before. If it was
  not renewed, put the records back on **DNS only** until it is. Do not turn on HSTS.

3. **DNS > Records:** the domain is already in this account, with its records on **DNS only**. The ones
   of `statusconcept.site` that point to GitHub Pages need the orange cloud (**Proxied**). With a grey cloud (**DNS only**) visits go straight to GitHub, `/api/enquiry`
   never reaches the Worker and the form always fails.
4. **SSL/TLS > Overview:** choose **Full (strict)**. GitHub Pages has its own certificate. **Flexible**
   sends the visitor round in circles and the site stops opening.
5. **SSL/TLS > Edge Certificates:** turn on **Always Use HTTPS**. The form does not send personal
   details from an unencrypted page.
6. **Rules > Redirect Rules:** `www.statusconcept.site` goes to `https://statusconcept.site` by itself
   today, sent by GitHub. Look at it again after step 3, and add the rule only if it stopped. The Worker only answers the form of `https://statusconcept.site`.
7. **Turnstile > Add widget:** any name, the hostname `statusconcept.site`, mode **Managed**. Copy the
   **site key** to `ROBOT_CHECK_KEY` in `src/config/sitePhase.js`. Keep the **secret key** for the
   next part.

## Deploy

```powershell
npx wrangler login
npx wrangler deploy --config workers/enquiry/wrangler.jsonc
npx wrangler secret put ROBOT_CHECK_SECRET --config workers/enquiry/wrangler.jsonc
```

The last command asks for the secret key of step 7. Without it the Worker sends nothing.

Sign in to that same account.

Before switching the form on, open https://statusconcept.site, press F12 and run this in **Console**:

```js
fetch('/api/enquiry', { method: 'POST', body: '{}' }).then(answer => console.log(answer.status))
```

`400` is right: the Worker answered and refused an empty enquiry. `404` or `405` came from GitHub Pages:
go back to step 3. `403` means that the page is not on `https://statusconcept.site`.

Then set `enquiryEmail: true` in `src/config/sitePhase.js`, change the "Last updated" date of the privacy
policy in `src/pages/status-concept-legal.jsx` (both languages) and publish the site. Send one real
enquiry with the form and check that it reaches the inbox, not the spam folder.

Deploy again after a change to `index.js`, to `src/utils/enquiryText.js` or to the email address in
`src/data/showrooms.js`. A new address also has to be verified (step 2) and changed in
`wrangler.jsonc`.

## Keep it working

- Delete unwanted enquiries, never mark them as spam. Cloudflare can take that as a complaint and
  stop writing to the inbox until the entry is deleted in **Email Sending > Suppressions**.
- Leave **Drop suppressed recipients** off in the settings of `mail.statusconcept.site`. With it on,
  the form could say that an enquiry was sent when nobody receives it.

## If enquiries stop arriving

- When Cloudflare does not accept an enquiry, the form tells the visitor and offers phone, WhatsApp
  and email. **Workers & Pages > statvs-enquiry > Logs** shows the reason, without personal details.
  `ROBOT_CHECK_SECRET is missing` means that the last command of **Deploy** was not run.
  `E_RECIPIENT_SUPPRESSED` means that the inbox is in the list above, for example after it was full.
- Cloudflare can accept an email and still not deliver it. **Email Sending > Activity log** then
  shows "Spam rejected" or "Delivery failed", and the enquiry can be read there for seven days.
- With `enquiryEmail: false` the form prepares an email in the visitor's own program again.
