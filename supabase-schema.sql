-- Status Concept Supabase schema
-- Apply in Supabase SQL editor or through the Supabase MCP/CLI.

create schema if not exists private;

-- The contact form emails the showroom (workers/enquiry) and nothing on the site signs up for a
-- newsletter, so neither has a table here. A newsletter would need its own server function: with a
-- check against robots, an address confirmed by its owner, and a date after which it is deleted.
-- The catalogue has no table either: the site carries its own, and nothing ever read one from here.
-- An older database may still have these tables. They are closed, and what they hold stays there.
do $$
declare
  old_table text;
begin
  foreach old_table in array array['enquiries', 'subscribers', 'products'] loop
    if to_regclass('public.' || old_table) is not null then
      execute format('alter table public.%I enable row level security', old_table);
      execute format('drop policy if exists "Anyone can subscribe" on public.%I', old_table);
      execute format('drop policy if exists "Anyone can submit an enquiry" on public.%I', old_table);
      execute format('drop policy if exists "Anyone can view active products" on public.%I', old_table);
      execute format('revoke all on table public.%I from public, anon, authenticated', old_table);
    end if;
  end loop;
end;
$$;

-- User profiles, extending Supabase Auth users.
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  phone text,
  role text not null default 'client',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Staff permissions live in the database profile, not in user-editable
-- metadata. Existing profiles remain client accounts until an administrator
-- explicitly promotes them.
alter table public.profiles add column if not exists role text not null default 'client';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('client', 'delivery', 'admin'));
-- The same lengths as the contact form.
alter table public.profiles drop constraint if exists profiles_name_length;
alter table public.profiles add constraint profiles_name_length check (char_length(name) <= 200);
alter table public.profiles drop constraint if exists profiles_phone_length;
alter table public.profiles add constraint profiles_phone_length check (char_length(phone) <= 40);

-- Persistent favourites.
create table if not exists public.favorites (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  product_id text not null,
  quantity integer not null default 1,
  created_at timestamptz default now(),
  unique(user_id, product_id)
);

alter table public.favorites add column if not exists quantity integer not null default 1;
alter table public.favorites drop constraint if exists favorites_quantity_check;
alter table public.favorites add constraint favorites_quantity_check check (quantity between 1 and 99);
-- The address of a piece with every choice in it stays well under this.
alter table public.favorites drop constraint if exists favorites_product_length;
alter table public.favorites add constraint favorites_product_length check (char_length(product_id) <= 300);

-- Internal delivery record. There is deliberately no client_id or public
-- read path in this MVP: the delivery team and administrators are the only
-- roles that can access these records.
create table if not exists public.deliveries (
  id uuid default gen_random_uuid() primary key,
  reference text not null unique check (char_length(reference) <= 80),
  customer_name text not null check (char_length(customer_name) <= 200),
  location text check (char_length(location) <= 500),
  delivery_date date,
  status text not null default 'planned' check (status in ('planned', 'in_progress', 'completed', 'issue')),
  notes text check (char_length(notes) <= 4000),
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete restrict not null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.delivery_photos (
  id uuid default gen_random_uuid() primary key,
  delivery_id uuid references public.deliveries(id) on delete cascade not null,
  stage text not null check (stage in ('before', 'during', 'after', 'damage')),
  storage_path text not null unique check (char_length(storage_path) <= 500),
  caption text check (char_length(caption) <= 500),
  uploaded_by uuid references public.profiles(id) on delete restrict not null,
  invalidated_by uuid references public.profiles(id) on delete set null,
  invalidated_at timestamptz,
  invalidated_reason text check (char_length(invalidated_reason) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.favorites enable row level security;
alter table public.deliveries enable row level security;
alter table public.delivery_photos enable row level security;

-- Only what the screens use. A new project may start with wider grants, so they are removed first.
revoke all on public.profiles, public.favorites, public.deliveries, public.delivery_photos
  from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert (id, name, phone), update (name, phone, updated_at) on public.profiles to authenticated;
grant select, insert, update, delete on public.favorites to authenticated;
grant select, insert, update on public.deliveries to authenticated;
grant select, insert, update on public.delivery_photos to authenticated;

drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id and role = 'client');

create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Profile owners may edit their contact details, but role changes are
-- administrator-controlled. The grants above leave the role out; the trigger
-- also protects a database where someone grants the whole table again.
-- It is not security definer: current_user must be the role making the request,
-- so an administrator can still promote someone from the SQL editor.
create or replace function private.prevent_profile_role_change()
returns trigger
language plpgsql
set search_path = pg_catalog, pg_temp
as $$
begin
  if new.role is distinct from old.role and current_user in ('anon', 'authenticated') then
    raise exception 'Profile roles are managed by administrators';
  end if;
  return new;
end;
$$;

revoke all on function private.prevent_profile_role_change() from public, anon, authenticated;

drop trigger if exists prevent_profile_role_change on public.profiles;
create trigger prevent_profile_role_change
  before update of role on public.profiles
  for each row execute function private.prevent_profile_role_change();

-- One person keeps at most 500 pieces: more than the whole collection.
create or replace function private.limit_saved_pieces()
returns trigger
language plpgsql
set search_path = pg_catalog, pg_temp
as $$
begin
  if (select count(*) from public.favorites where user_id = new.user_id) >= 500
    and not exists (select 1 from public.favorites where user_id = new.user_id and product_id = new.product_id) then
    raise exception 'The saved list is full';
  end if;
  return new;
end;
$$;

revoke all on function private.limit_saved_pieces() from public, anon, authenticated;

drop trigger if exists limit_saved_pieces on public.favorites;
create trigger limit_saved_pieces
  before insert on public.favorites
  for each row execute function private.limit_saved_pieces();

drop policy if exists "Users can view own favorites" on public.favorites;
drop policy if exists "Users can insert own favorites" on public.favorites;
drop policy if exists "Users can update own favorites" on public.favorites;
drop policy if exists "Users can delete own favorites" on public.favorites;

create policy "Users can view own favorites"
  on public.favorites
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own favorites"
  on public.favorites
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own favorites"
  on public.favorites
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own favorites"
  on public.favorites
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Delivery records are staff-only. Delivery users can see/update deliveries
-- assigned to them; administrators can manage every record. There are no
-- delete policies, so the audit trail cannot be removed by the web client.
drop policy if exists "Staff can view assigned deliveries" on public.deliveries;
drop policy if exists "Admins can create deliveries" on public.deliveries;
drop policy if exists "Staff can update assigned deliveries" on public.deliveries;

create policy "Staff can view assigned deliveries"
  on public.deliveries
  for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and (p.role = 'admin' or (p.role = 'delivery' and deliveries.assigned_to = p.id))
    )
  );

create policy "Admins can create deliveries"
  on public.deliveries
  for insert
  to authenticated
  with check (
    created_by = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

create policy "Staff can update assigned deliveries"
  on public.deliveries
  for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and (p.role = 'admin' or (p.role = 'delivery' and deliveries.assigned_to = p.id))
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid())
        and (p.role = 'admin' or (p.role = 'delivery' and deliveries.assigned_to = p.id))
    )
  );

drop policy if exists "Staff can view delivery photos" on public.delivery_photos;
drop policy if exists "Staff can add delivery photos" on public.delivery_photos;
drop policy if exists "Admins can invalidate delivery photos" on public.delivery_photos;

create policy "Staff can view delivery photos"
  on public.delivery_photos
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.deliveries d
      join public.profiles p on p.id = (select auth.uid())
      where d.id = delivery_photos.delivery_id
        and (p.role = 'admin' or (p.role = 'delivery' and d.assigned_to = p.id))
    )
  );

create policy "Staff can add delivery photos"
  on public.delivery_photos
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.deliveries d
      join public.profiles p on p.id = (select auth.uid())
      where d.id = delivery_photos.delivery_id
        and (p.role = 'admin' or (p.role = 'delivery' and d.assigned_to = p.id))
    )
    and uploaded_by = (select auth.uid())
  );

create policy "Admins can invalidate delivery photos"
  on public.delivery_photos
  for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );

-- Whoever delivers changes the state and the notes of a delivery. Its reference,
-- customer, address, date and people belong to the administrators.
create or replace function private.limit_delivery_changes()
returns trigger
language plpgsql
set search_path = pg_catalog, pg_temp
as $$
begin
  if current_user in ('anon', 'authenticated')
    and (new.id, new.reference, new.customer_name, new.location, new.delivery_date, new.assigned_to, new.created_by, new.created_at)
      is distinct from (old.id, old.reference, old.customer_name, old.location, old.delivery_date, old.assigned_to, old.created_by, old.created_at)
    and not exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  then
    raise exception 'Only the state and the notes of a delivery can be changed';
  end if;
  return new;
end;
$$;

revoke all on function private.limit_delivery_changes() from public, anon, authenticated;

drop trigger if exists limit_delivery_changes on public.deliveries;
create trigger limit_delivery_changes
  before update on public.deliveries
  for each row execute function private.limit_delivery_changes();

-- A photo belongs to the folder of its own delivery.
alter table public.delivery_photos drop constraint if exists delivery_photos_path_check;
alter table public.delivery_photos add constraint delivery_photos_path_check
  check (storage_path like delivery_id::text || '/%');

-- Keep the completion rule true even if a future staff client bypasses the
-- current React validation.
create or replace function private.require_delivery_photos()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  if new.status = 'completed' and not exists (
    select 1
    from public.delivery_photos photo
    where photo.delivery_id = new.id
      and photo.invalidated_at is null
      and photo.stage = 'before'
  ) then
    raise exception 'A completed delivery needs a before photo';
  end if;

  if new.status = 'completed' and not exists (
    select 1
    from public.delivery_photos photo
    where photo.delivery_id = new.id
      and photo.invalidated_at is null
      and photo.stage = 'after'
  ) then
    raise exception 'A completed delivery needs an after photo';
  end if;
  return new;
end;
$$;

revoke all on function private.require_delivery_photos() from public, anon, authenticated;
drop trigger if exists require_delivery_photos on public.deliveries;
create trigger require_delivery_photos
  before insert or update of status on public.deliveries
  for each row execute function private.require_delivery_photos();

-- Private storage bucket. Supabase Storage policies below only allow staff to
-- access paths whose first segment is the delivery UUID.
-- The screen makes every photo a JPEG of at most 1800 px, far below 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('delivery-photos', 'delivery-photos', false, 5242880, array['image/jpeg'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Staff can read delivery photo objects" on storage.objects;
drop policy if exists "Staff can upload delivery photo objects" on storage.objects;

create policy "Staff can read delivery photo objects"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'delivery-photos'
    and exists (
      select 1
      from public.deliveries d
      join public.profiles p on p.id = (select auth.uid())
      where d.id::text = split_part(storage.objects.name, '/', 1)
        and (p.role = 'admin' or (p.role = 'delivery' and d.assigned_to = p.id))
    )
  );

create policy "Staff can upload delivery photo objects"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'delivery-photos'
    and exists (
      select 1
      from public.deliveries d
      join public.profiles p on p.id = (select auth.uid())
      where d.id::text = split_part(storage.objects.name, '/', 1)
        and (p.role = 'admin' or (p.role = 'delivery' and d.assigned_to = p.id))
    )
  );

-- Keep SECURITY DEFINER out of the exposed public schema and pin search_path.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  insert into public.profiles (id, name, phone)
  values (
    new.id,
    left(coalesce(nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1)), 200),
    left(nullif(new.raw_user_meta_data->>'phone', ''), 40)
  )
  on conflict (id) do update
    set name = excluded.name,
        phone = coalesce(excluded.phone, public.profiles.phone),
        updated_at = now();
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

drop function if exists public.handle_new_user();
