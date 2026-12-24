// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const sql = readFileSync('supabase-schema.sql', 'utf8').replace(/--.*$/gm, '')
const statements = sql.split(';').map(statement => statement.replace(/\s+/g, ' ').trim().toLowerCase())
const grants = statements.filter(statement => statement.startsWith('grant '))

it('opens nothing to visitors without an account', () => {
  expect(grants.filter(grant => /to .*\banon\b/.test(grant))).toEqual([])
  for (const policy of statements.filter(statement => statement.startsWith('create policy'))) {
    expect(policy).not.toMatch(/to .*\banon\b/)
    expect(policy).not.toContain('with check (true)')
  }
})

it('keeps no copy of the catalogue, and closes the one of an older database', () => {
  expect(sql).not.toMatch(/supplier|source_url|create table[^(]*products/)
  expect(sql).toContain("array['enquiries', 'subscribers', 'products']")
})

it('limits what one person can store in a profile and in the saved list', () => {
  expect(sql).toContain('check (char_length(name) <= 200)')
  expect(sql).toContain('check (char_length(phone) <= 40)')
  expect(sql).toContain('check (char_length(product_id) <= 300)')
  expect(sql).toContain('before insert on public.favorites')
  // A sign-up with a longer name is shortened: refusing it would refuse the account.
  expect(sql).toMatch(/left\(coalesce\(nullif\(new\.raw_user_meta_data->>'name'/)
  expect(sql).toMatch(/left\(nullif\(new\.raw_user_meta_data->>'phone', ''\), 40\)/)
})

it('has no table that receives enquiries or newsletter addresses', () => {
  expect(sql).not.toMatch(/create table[^(]*(enquiries|subscribers)/)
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
