-- VedaOne phase 3 foundation.
-- Reference data only. No customers, priests, payments, or religious timings.
-- Apply to the development database after review. Do not run a remote reset.

create schema if not exists app_private;

revoke all on schema app_private from public, anon;
grant usage on schema app_private to postgres, service_role, authenticated, supabase_auth_admin;

create or replace function app_private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function app_private.set_updated_at() from public, anon;
grant execute on function app_private.set_updated_at() to authenticated;

create table public.countries (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  name_en text not null check (char_length(name_en) between 2 and 80),
  name_te text not null check (char_length(name_te) between 1 and 80)
);

create table public.languages (
  code text primary key check (code ~ '^[a-z]{2}$'),
  name_en text not null check (char_length(name_en) between 2 and 40),
  name_te text not null check (char_length(name_te) between 1 and 40)
);

create table public.traditions (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,40}$'),
  name_en text not null check (char_length(name_en) between 2 and 80),
  name_te text not null check (char_length(name_te) between 1 and 80)
);

create table public.cities (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  country_code text not null references public.countries (code),
  name_en text not null check (char_length(name_en) between 2 and 80),
  name_te text not null check (char_length(name_te) between 1 and 80),
  latitude numeric(8, 5) not null check (latitude between -90 and 90),
  longitude numeric(8, 5) not null check (longitude between -180 and 180),
  time_zone text not null check (time_zone ~ '^[A-Za-z0-9_+-]+(/[A-Za-z0-9_+-]+)+$' and char_length(time_zone) <= 64)
);

create index cities_country_idx on public.cities (country_code);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  avatar_path text check (
    avatar_path is null
    or (
      char_length(avatar_path) between 3 and 200
      and avatar_path !~* 'https?://'
      and avatar_path !~ '\.\.'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('customer', 'priest', 'admin', 'super_admin')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create index user_roles_user_idx on public.user_roles (user_id);

-- SQL functions resolve relations when they are created, so this follows user_roles.
create or replace function app_private.caller_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce((select auth.jwt() ->> 'aal'), '') = 'aal2'
    and exists (
      select 1
      from public.user_roles
      where user_id = (select auth.uid())
        and role in ('admin', 'super_admin')
    );
$$;

revoke all on function app_private.caller_is_admin() from public, anon;
grant execute on function app_private.caller_is_admin() to authenticated;

create table public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  country_code text references public.countries (code),
  city_id text references public.cities (id),
  language_code text not null default 'en' references public.languages (code),
  time_zone text check (
    time_zone is null
    or (time_zone ~ '^[A-Za-z0-9_+-]+(/[A-Za-z0-9_+-]+)+$' and char_length(time_zone) <= 64)
  ),
  tradition_slugs text[] not null default '{}'::text[] check (
    cardinality(tradition_slugs) <= 6
    and tradition_slugs <@ array[
      'telugu-smarta', 'sri-vaishnava', 'madhva', 'shaiva', 'shakta', 'prefer-not-to-say'
    ]::text[]
  ),
  configured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  panchang boolean not null default false,
  festivals boolean not null default false,
  appointments boolean not null default false,
  promotional boolean not null default false,
  reminder_local_time time,
  quiet_start time,
  quiet_end time,
  language_code text not null default 'en' references public.languages (code),
  configured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (quiet_start is null and quiet_end is null)
    or (quiet_start is not null and quiet_end is not null)
  )
);

create table public.priest_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  country_code text not null references public.countries (code),
  city_id text not null references public.cities (id),
  languages text[] not null check (
    cardinality(languages) between 1 and 4
    and languages <@ array['en', 'te']::text[]
  ),
  tradition_slugs text[] not null check (
    cardinality(tradition_slugs) between 1 and 6
    and tradition_slugs <@ array[
      'telugu-smarta', 'sri-vaishnava', 'madhva', 'shaiva', 'shakta'
    ]::text[]
  ),
  years_experience integer not null check (years_experience between 0 and 80),
  qualifications text not null check (char_length(qualifications) between 1 and 2000),
  services text[] not null check (
    cardinality(services) between 1 and 6
    and services <@ array['muhurta', 'puja', 'homam', 'wedding', 'shraddha', 'astrology']::text[]
  ),
  availability text not null check (availability in ('online', 'in_person', 'both')),
  verification_consent boolean not null default false,
  status text not null default 'draft' check (
    status in ('draft', 'submitted', 'under_review', 'approved', 'rejected')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_at timestamptz,
  check (status <> 'submitted' or verification_consent)
);

create index priest_applications_user_idx on public.priest_applications (user_id, status);

create table public.priest_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  application_id uuid references public.priest_applications (id) on delete set null,
  display_name text not null check (char_length(display_name) between 2 and 120),
  country_code text not null references public.countries (code),
  city_id text not null references public.cities (id),
  languages text[] not null,
  tradition_slugs text[] not null,
  services text[] not null,
  availability text not null check (availability in ('online', 'in_person', 'both')),
  qualifications text not null check (char_length(qualifications) between 1 and 2000),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index priest_profiles_published_idx on public.priest_profiles (is_published) where is_published;

create table public.priest_verification (
  application_id uuid primary key references public.priest_applications (id) on delete cascade,
  reviewer_id uuid,
  notes text check (notes is null or char_length(notes) <= 2000),
  decided_at timestamptz
);

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  purpose text not null check (purpose in ('account', 'priest_verification', 'notifications_promotional')),
  policy_version text not null check (char_length(policy_version) between 1 and 40),
  accepted_at timestamptz not null default now()
);

create index consent_records_user_idx on public.consent_records (user_id, purpose);

create table public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  status text not null check (status in ('requested', 'completed', 'rejected')),
  requested_at timestamptz not null default now(),
  completed_at timestamptz
);

create index account_deletion_user_idx on public.account_deletion_requests (user_id);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null check (char_length(action) between 1 and 80),
  entity text not null check (char_length(entity) between 1 and 80),
  entity_id text check (entity_id is null or char_length(entity_id) <= 80),
  created_at timestamptz not null default now()
);

create index audit_logs_created_idx on public.audit_logs (created_at);

create or replace function app_private.align_city_timezone()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  city_country text;
  city_zone text;
begin
  if new.city_id is null then
    return new;
  end if;
  select country_code, time_zone into city_country, city_zone
  from public.cities
  where id = new.city_id;
  if city_country is null or city_country is distinct from new.country_code then
    raise exception 'city does not match country' using errcode = '23514';
  end if;
  new.time_zone = city_zone;
  return new;
end;
$$;

create trigger user_preferences_city
  before insert or update of country_code, city_id on public.user_preferences
  for each row execute function app_private.align_city_timezone();

create or replace function app_private.guard_priest_application()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  city_country text;
begin
  if new.user_id is null then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select country_code into city_country from public.cities where id = new.city_id;
  if city_country is distinct from new.country_code then
    raise exception 'city does not match country' using errcode = '23514';
  end if;
  if tg_op = 'INSERT' and new.status not in ('draft', 'submitted') then
    raise exception 'invalid status' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if old.status = 'draft' and new.status = 'submitted' and new.verification_consent then
      new.submitted_at = coalesce(new.submitted_at, now());
    elsif app_private.caller_is_admin()
      and (
        (old.status = 'submitted' and new.status = 'under_review')
        or (old.status = 'under_review' and new.status in ('approved', 'rejected'))
      ) then
      null;
    else
      raise exception 'status change is not allowed' using errcode = '42501';
    end if;
  end if;
  if tg_op = 'UPDATE' and new.user_id is distinct from old.user_id then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger priest_applications_guard
  before insert or update on public.priest_applications
  for each row execute function app_private.guard_priest_application();

create or replace function app_private.protect_priest_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and not app_private.caller_is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if tg_op = 'UPDATE' then
    if new.user_id is distinct from old.user_id then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    if new.is_published is distinct from old.is_published and not app_private.caller_is_admin() then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    if new.application_id is distinct from old.application_id and not app_private.caller_is_admin() then
      raise exception 'forbidden' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger priest_profiles_protect
  before insert or update on public.priest_profiles
  for each row execute function app_private.protect_priest_profile();

create trigger profiles_updated before update on public.profiles
  for each row execute function app_private.set_updated_at();
create trigger user_preferences_updated before update on public.user_preferences
  for each row execute function app_private.set_updated_at();
create trigger notification_preferences_updated before update on public.notification_preferences
  for each row execute function app_private.set_updated_at();
create trigger priest_applications_updated before update on public.priest_applications
  for each row execute function app_private.set_updated_at();
create trigger priest_profiles_updated before update on public.priest_profiles
  for each row execute function app_private.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  insert into public.user_roles (user_id, role) values (new.id, 'customer');
  insert into public.user_preferences (user_id) values (new.id);
  insert into public.notification_preferences (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts created before this trigger existed have no profile row, and profiles have no insert policy.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

insert into public.user_roles (user_id, role)
select id, 'customer' from auth.users
on conflict (user_id, role) do nothing;

insert into public.user_preferences (user_id)
select id from auth.users
on conflict (user_id) do nothing;

insert into public.notification_preferences (user_id)
select id from auth.users
on conflict (user_id) do nothing;

create or replace function app_private.assign_role(target uuid, next_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if next_role not in ('customer', 'priest', 'admin', 'super_admin') then
    raise exception 'invalid role' using errcode = '22023';
  end if;
  insert into public.user_roles (user_id, role) values (target, next_role)
  on conflict (user_id, role) do nothing;
  insert into public.audit_logs (actor_id, action, entity, entity_id)
  values ((select auth.uid()), 'role_assigned', 'user_roles', target::text);
end;
$$;

create or replace function public.review_priest_application(application_id uuid, next_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  application public.priest_applications%rowtype;
begin
  if not app_private.caller_is_admin() then
    raise exception 'admin mfa required' using errcode = '42501';
  end if;
  if next_status not in ('under_review', 'approved', 'rejected') then
    raise exception 'invalid status' using errcode = '22023';
  end if;

  update public.priest_applications
  set status = next_status
  where id = application_id
  returning * into application;

  if application.id is null then
    raise exception 'not found' using errcode = 'P0002';
  end if;

  if next_status = 'approved' then
    insert into public.user_roles (user_id, role)
    values (application.user_id, 'priest')
    on conflict (user_id, role) do nothing;

    insert into public.priest_profiles (
      user_id, application_id, display_name, country_code, city_id,
      languages, tradition_slugs, services, availability, qualifications, is_published
    ) values (
      application.user_id, application.id, application.full_name, application.country_code,
      application.city_id, application.languages, application.tradition_slugs, application.services,
      application.availability, application.qualifications, false
    )
    on conflict (user_id) do update
      set application_id = excluded.application_id,
          display_name = excluded.display_name,
          qualifications = excluded.qualifications;
  end if;

  insert into public.audit_logs (actor_id, action, entity, entity_id)
  values ((select auth.uid()), 'priest_application_' || next_status, 'priest_applications', application_id::text);
end;
$$;

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  -- A current session is not enough. The JWT must show an OTP, magic link, or MFA
  -- factor issued in the last 10 minutes. The client cannot set this claim.
  if not exists (
    select 1
    from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) as factor
    where factor->>'method' in ('otp', 'magiclink', 'totp')
      and coalesce(factor->>'timestamp', '') ~ '^[0-9]+(\.[0-9]+)?$'
      and to_timestamp((factor->>'timestamp')::double precision) >= now() - interval '10 minutes'
  ) then
    raise exception 'reauthentication required' using errcode = '42501';
  end if;

  insert into public.account_deletion_requests (user_id, status, completed_at)
  values (uid, 'completed', now());

  insert into public.audit_logs (actor_id, action, entity, entity_id)
  values (uid, 'account_deleted', 'auth.users', uid::text);

  delete from storage.objects
  where bucket_id in ('avatars', 'priest-documents')
    and (storage.foldername(name))[1] = uid::text;

  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function app_private.assign_role(uuid, text) from public, anon, authenticated;
revoke all on function public.review_priest_application(uuid, text) from public, anon;
revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.handle_new_user() to supabase_auth_admin, postgres, service_role;
grant execute on function app_private.assign_role(uuid, text) to service_role;
grant execute on function public.review_priest_application(uuid, text) to authenticated;
grant execute on function public.delete_own_account() to authenticated;
grant execute on function app_private.align_city_timezone() to authenticated;
grant execute on function app_private.guard_priest_application() to authenticated;
grant execute on function app_private.protect_priest_profile() to authenticated;

alter table public.countries enable row level security;
alter table public.languages enable row level security;
alter table public.traditions enable row level security;
alter table public.cities enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.priest_applications enable row level security;
alter table public.priest_profiles enable row level security;
alter table public.priest_verification enable row level security;
alter table public.consent_records enable row level security;
alter table public.account_deletion_requests enable row level security;
alter table public.audit_logs enable row level security;

revoke all on table public.countries from anon, authenticated;
revoke all on table public.languages from anon, authenticated;
revoke all on table public.traditions from anon, authenticated;
revoke all on table public.cities from anon, authenticated;
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.user_roles from anon, authenticated;
revoke all on table public.user_preferences from anon, authenticated;
revoke all on table public.notification_preferences from anon, authenticated;
revoke all on table public.priest_applications from anon, authenticated;
revoke all on table public.priest_profiles from anon, authenticated;
revoke all on table public.priest_verification from anon, authenticated;
revoke all on table public.consent_records from anon, authenticated;
revoke all on table public.account_deletion_requests from anon, authenticated;
revoke all on table public.audit_logs from anon, authenticated;

grant select on public.countries, public.languages, public.traditions, public.cities to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.user_preferences to authenticated;
grant select, insert, update on public.notification_preferences to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update on public.priest_applications to authenticated;
grant select, update on public.priest_profiles to authenticated;
grant select, insert on public.consent_records to authenticated;
grant select on public.account_deletion_requests to authenticated;

create policy countries_read on public.countries for select to anon, authenticated using (true);
create policy languages_read on public.languages for select to anon, authenticated using (true);
create policy traditions_read on public.traditions for select to anon, authenticated using (true);
create policy cities_read on public.cities for select to anon, authenticated using (true);

create policy countries_admin on public.countries for all to authenticated
  using (app_private.caller_is_admin()) with check (app_private.caller_is_admin());
create policy languages_admin on public.languages for all to authenticated
  using (app_private.caller_is_admin()) with check (app_private.caller_is_admin());
create policy traditions_admin on public.traditions for all to authenticated
  using (app_private.caller_is_admin()) with check (app_private.caller_is_admin());
create policy cities_admin on public.cities for all to authenticated
  using (app_private.caller_is_admin()) with check (app_private.caller_is_admin());

create policy profiles_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy user_roles_select_own on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create policy user_preferences_select_own on public.user_preferences for select to authenticated
  using (user_id = (select auth.uid()));
create policy user_preferences_insert_own on public.user_preferences for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy user_preferences_update_own on public.user_preferences for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy notification_preferences_select_own on public.notification_preferences for select to authenticated
  using (user_id = (select auth.uid()));
create policy notification_preferences_insert_own on public.notification_preferences for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy notification_preferences_update_own on public.notification_preferences for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy priest_applications_select_own on public.priest_applications for select to authenticated
  using (user_id = (select auth.uid()));
create policy priest_applications_insert_own on public.priest_applications for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status in ('draft', 'submitted')
    and (status <> 'submitted' or verification_consent)
  );
create policy priest_applications_update_own on public.priest_applications for update to authenticated
  using (user_id = (select auth.uid()) and status = 'draft')
  with check (
    user_id = (select auth.uid())
    and status in ('draft', 'submitted')
    and (status <> 'submitted' or verification_consent)
  );

create policy priest_profiles_public_read on public.priest_profiles for select to anon, authenticated
  using (is_published = true);
create policy priest_profiles_select_own on public.priest_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy priest_profiles_update_own on public.priest_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy consent_select_own on public.consent_records for select to authenticated
  using (user_id = (select auth.uid()));
create policy consent_insert_own on public.consent_records for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy deletion_select_own on public.account_deletion_requests for select to authenticated
  using (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('priest-documents', 'priest-documents', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit;

create policy avatars_select_own on storage.objects for select to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
create policy avatars_insert_own on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
create policy avatars_update_own on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
create policy avatars_delete_own on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

insert into public.countries (code, name_en, name_te) values
  ('US', 'United States', 'అమెరికా'),
  ('GB', 'United Kingdom', 'యునైటెడ్ కింగ్‌డమ్'),
  ('CA', 'Canada', 'కెనడా'),
  ('AU', 'Australia', 'ఆస్ట్రేలియా'),
  ('IN', 'India', 'భారతదేశం');

insert into public.languages (code, name_en, name_te) values
  ('en', 'English', 'ఇంగ్లీష్'),
  ('te', 'Telugu', 'తెలుగు');

insert into public.traditions (slug, name_en, name_te) values
  ('telugu-smarta', 'Telugu Smarta', 'తెలుగు స్మార్త'),
  ('sri-vaishnava', 'Sri Vaishnava', 'శ్రీ వైష్ణవ'),
  ('madhva', 'Madhva', 'మాధ్వ'),
  ('shaiva', 'Shaiva', 'శైవ'),
  ('shakta', 'Shakta', 'శాక్త'),
  ('prefer-not-to-say', 'Prefer not to say', 'చెప్పదలచుకోలేదు');

insert into public.cities (id, country_code, name_en, name_te, latitude, longitude, time_zone) values
  ('dallas', 'US', 'Dallas', 'డల్లాస్', 32.77666, -96.79699, 'America/Chicago'),
  ('new-york', 'US', 'New York', 'న్యూయార్క్', 40.71278, -74.00600, 'America/New_York'),
  ('london', 'GB', 'London', 'లండన్', 51.50740, -0.12780, 'Europe/London'),
  ('toronto', 'CA', 'Toronto', 'టొరంటో', 43.65323, -79.38318, 'America/Toronto'),
  ('sydney', 'AU', 'Sydney', 'సిడ్నీ', -33.86882, 151.20930, 'Australia/Sydney'),
  ('hyderabad', 'IN', 'Hyderabad', 'హైదరాబాద్', 17.38504, 78.48667, 'Asia/Kolkata');
