-- Local authorization checks for disposable databases only.
-- Do not run this against production or a shared project with real accounts.
-- It creates two auth users, switches the JWT, and rolls the transaction back.
--
-- Run with the local database URL from `supabase status`, as postgres:
--   psql "$LOCAL_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_authorization.sql

begin;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
) values
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'a@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000b2', 'authenticated', 'authenticated', 'b@example.test', '', now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

do $$
declare
  visible int;
begin
  perform set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true);
  perform set_config(
    'request.jwt.claims',
    '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated","aal":"aal1"}',
    true
  );
  execute 'set local role authenticated';

  update public.profiles
  set display_name = 'Person A'
  where id = '00000000-0000-0000-0000-0000000000a1';

  select count(*) into visible from public.profiles;
  if visible <> 1 then
    raise exception 'customer can see another profile';
  end if;

  begin
    insert into public.user_roles (user_id, role)
    values ('00000000-0000-0000-0000-0000000000a1', 'admin');
    raise exception 'customer granted themselves admin';
  exception
    when insufficient_privilege then
      null;
    when check_violation then
      null;
  end;

  begin
    perform public.review_priest_application('00000000-0000-0000-0000-0000000000a1', 'approved');
    raise exception 'customer approved a priest application';
  exception
    when insufficient_privilege then
      null;
  end;

  begin
    perform public.delete_own_account();
    raise exception 'deletion accepted a session without fresh authentication';
  exception
    when insufficient_privilege then
      null;
  end;

  begin
    select count(*) into visible from public.audit_logs;
    raise exception 'customer read audit logs';
  exception
    when insufficient_privilege then
      null;
  end;

  begin
    select count(*) into visible from public.priest_verification;
    raise exception 'customer read priest verification';
  exception
    when insufficient_privilege then
      null;
  end;

  select count(*) into visible from public.cities;
  if visible <> 6 then
    raise exception 'guest reference cities are not readable';
  end if;
end $$;

rollback;
