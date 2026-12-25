# Turning customer accounts on

The code is ready and switched off (`accounts` in `src/config/sitePhase.js`). While it is off the build
leaves the pages, their styles and the database library out of the published files. The order matters:
the switch comes last.

## 1. The database project

1. Run `supabase-schema.sql` in the SQL editor of an empty project, then again: the second run must change nothing.
2. In the settings for signing in:
   - **Site address:** `https://statusconcept.site`.
   - **Addresses a link may return to:** `https://statusconcept.site/**` and, to try it on a computer,
     `http://localhost:5173/**`. The links of the emails return to `/<language>/cliente/` (new account) and
     `/<language>/reset-password/` (password).
   - **Confirm the email** of a new account: on. The sign-up page counts on it.
   - **Shortest password:** 8 characters. The pages say so, and only the service can enforce it.
3. Write the two emails (confirm the account, reset the password) in Portuguese and English, and choose the
   address that sends them. The sender that comes with a new project only serves for trying it out.

## 2. The site

1. In the repository on GitHub, under *Settings → Secrets and variables → Actions → Variables*, create
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Both publishing workflows already pass them to the build. The
   second one is the public key, never the service key.
2. Set `accounts: true` in `src/config/sitePhase.js`, and change the same word in `src/config/sitePhase.test.js`.
   The routes, their pages, the titles, the content policy, the privacy policy and the cookies page follow the switch.
3. Run `npx vitest run -u src/pages/page-output.test.jsx`: every page gains the link to sign in, and nothing else.
4. Run `npm run check`, `npm run build` and `npm run check:browser`.

## 3. Before it goes to visitors

Try each of these on a preview with a test account: create an account, open the link of the email, sign out and in,
save a piece with a fabric and find it on another browser, ask for a new password, and open that link twice.
