# Delivery photo workflow

The staff pages for this workflow exist in `src/pages/staff/`, but no address in `src/App.jsx` opens them yet. They also need customer accounts (`accounts` in `src/config/sitePhase.js`). Delivery records contain customer and project information, so access depends on the role of the signed-in person.

## MVP workflow

1. A team member creates or opens a delivery job.
2. The job records the project/customer reference, delivery date, assigned team, and installation status.
3. The team uploads before, during, and after photos from a phone.
4. The team adds notes, issues, and a completion confirmation.
5. An authorized admin reviews the record and can export or revisit it later.

## Supabase shape

`supabase-schema.sql` is the source of truth. In short:

- `profiles.role`: `client`, `delivery` or `admin`. New accounts are clients and only an administrator can change a role.
- `deliveries`: reference, customer_name, location, delivery_date, status (`planned`, `in_progress`, `completed`, `issue`), notes and `assigned_to`.
- `delivery_photos`: stage (`before`, `during`, `after`, `damage`), storage_path, caption and, when a photo is withdrawn, the reason.
- Storage bucket: private `delivery-photos`.
- Row-level security: a delivery member reaches only the deliveries assigned to them; admins reach all of them.

## Mobile requirements

- Use a camera-friendly file input with multiple photo selection.
- Compress images before upload while preserving enough detail for condition records.
- Show upload progress and retry states per photo.
- Support offline-friendly draft notes where practical.
- Never expose private delivery photos through public URLs.

Before setting `accounts` to `true` or giving the staff pages an address, apply the schema to a test project and check the row-level security with one account of each role, signed in through the browser. The service role skips those rules, so a check made with it proves nothing.
