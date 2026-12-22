# Enquiry email

The contact form on statusconcept.site sends to `/api/enquiry`. This Cloudflare Worker checks the
enquiry and emails it to info@statusconcept.com. Replying to that email writes to the visitor.
The form only uses it with `enquiryEmail: true` in `src/config/sitePhase.js`.

It needs no keys or passwords, and it can only write to that one address. Sending to a verified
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
3. **SSL/TLS > Edge Certificates:** turn on **Always Use HTTPS**. The form does not send personal
   details from an unencrypted page.

## Deploy

```powershell
npx wrangler login
npx wrangler deploy --config workers/enquiry/wrangler.jsonc
```

Sign in to that same account.

Send one test enquiry and check that it reaches the inbox, not the spam folder. Then set
`enquiryEmail: true` in `src/config/sitePhase.js`, change the "Last updated" date of the privacy
policy in `src/pages/status-concept-legal.jsx` (both languages) and publish the site.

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
  `E_RECIPIENT_SUPPRESSED` means that the inbox is in the list above, for example after it was full.
- Cloudflare can accept an email and still not deliver it. **Email Sending > Activity log** then
  shows "Spam rejected" or "Delivery failed", and the enquiry can be read there for seven days.
- With `enquiryEmail: false` the form prepares an email in the visitor's own program again.
