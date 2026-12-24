// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const sql = readFileSync('supabase-schema.sql', 'utf8').replace(/--.*$/gm, '')
const statements = sql.split(';').map(statement => statement.replace(/\s+/g, ' ').trim().toLowerCase())
const grants = statements.filter(statement => statement.startsWith('grant '))

it('lets visitors without an account read the products and nothing else', () => {
  expect(grants.filter(grant => /to .*\banon\b/.test(grant))).toEqual([
    'grant usage on schema public to anon, authenticated',
    'grant select on public.products to anon, authenticated',
  ])
  for (const policy of statements.filter(statement => statement.startsWith('create policy'))) {
    if (/to .*\banon\b/.test(policy)) expect(policy).toContain('on public.products for select')
    expect(policy).not.toContain('with check (true)')
  }
})

it('has no table that receives enquiries or newsletter addresses', () => {
  expect(sql).not.toMatch(/create table[^(]*(enquiries|subscribers)/)
  expect(sql).toContain("array['enquiries', 'subscribers']")
})

it('keeps the role out of what the owner of a profile can write', () => {
  const profile = grants.filter(grant => grant.includes('public.profiles'))
  expect(profile).toHaveLength(1)
  expect(profile[0]).toContain('update (name, phone, updated_at)')
  expect(profile[0]).not.toContain('role')
})

it('limits what changes in a delivery, where its photos go and what they are', () => {
  expect(sql).toContain('before update on public.deliveries')
  expect(sql).toContain("check (storage_path like delivery_id::text || '/%')")
  expect(sql).toContain("array['image/jpeg']")
})

it('protects every table with row rules', () => {
  for (const [, table] of sql.matchAll(/create table if not exists (public\.\w+)/g)) {
    expect(sql, table).toContain(`alter table ${table} enable row level security`)
  }
})
