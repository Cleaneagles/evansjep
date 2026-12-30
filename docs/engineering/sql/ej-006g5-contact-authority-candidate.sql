-- REVIEW CANDIDATE ONLY. Not a hosted migration. Test in a disposable database.
-- Assumes Supabase standard roles, auth.uid(), and existing public.contacts.
-- Do not apply to production or provision a writer without separate approval.
begin;

-- Preserve legacy records while removing the historical public write surface.
alter table public.contacts enable row level security;
revoke all privileges on table public.contacts from public, anon, authenticated;
revoke all privileges (id, email, message, created_at) on public.contacts from public, anon, authenticated;

create role ej_contact_intake_executor nologin noinherit nobypassrls;
-- Temporary membership permits ownership transfer by the migration administrator.
grant ej_contact_intake_executor to current_user;
create schema ej_contact_private;
revoke all on schema ej_contact_private from public, anon, authenticated;

create table ej_contact_private.writer_authority (
  singleton boolean primary key default true check (singleton),
  writer_uid uuid not null,
  enabled boolean not null default false
);
create table ej_contact_private.enquiries (
  request_key text primary key check (request_key ~ '^[a-f0-9]{64}$'),
  payload_key text not null check (payload_key ~ '^[a-f0-9]{64}$'),
  email text not null check (char_length(email) between 3 and 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  message text not null check (char_length(btrim(message)) between 10 and 4000),
  received_at timestamptz not null default now()
);
alter table ej_contact_private.writer_authority enable row level security;
alter table ej_contact_private.enquiries enable row level security;
revoke all on all tables in schema ej_contact_private from public, anon, authenticated;

grant usage, create on schema ej_contact_private to ej_contact_intake_executor;
grant usage on schema auth to ej_contact_intake_executor;
grant execute on function auth.uid() to ej_contact_intake_executor;
grant select (writer_uid, enabled) on ej_contact_private.writer_authority to ej_contact_intake_executor;
grant insert (request_key, payload_key, email, message), select (request_key, payload_key)
  on ej_contact_private.enquiries to ej_contact_intake_executor;
create policy writer_authority_read on ej_contact_private.writer_authority
  for select to ej_contact_intake_executor using (true);
create policy enquiry_insert on ej_contact_private.enquiries
  for insert to ej_contact_intake_executor with check (true);
create policy enquiry_fingerprint_read on ej_contact_private.enquiries
  for select to ej_contact_intake_executor using (true);

create function ej_contact_private.submit(p_request_key text, p_payload_key text, p_email text, p_message text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  existing_payload text;
begin
  if auth.uid() is null or not exists (
    select 1 from ej_contact_private.writer_authority where enabled and writer_uid = auth.uid()
  ) then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if p_request_key is null or p_request_key !~ '^[a-f0-9]{64}$'
    or p_payload_key is null or p_payload_key !~ '^[a-f0-9]{64}$'
    or p_email is null or char_length(p_email) not between 3 and 254
    or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or p_message is null or char_length(p_message) > 4000 or char_length(btrim(p_message)) < 10
  then
    raise exception 'Invalid enquiry' using errcode = '22023';
  end if;
  insert into ej_contact_private.enquiries (request_key, payload_key, email, message)
    values (p_request_key, p_payload_key, p_email, p_message)
    on conflict (request_key) do nothing;
  if found then return 'accepted'; end if;
  select payload_key into existing_payload from ej_contact_private.enquiries where request_key = p_request_key;
  if existing_payload is null then raise exception 'Retry unavailable'; end if;
  if existing_payload = p_payload_key then return 'accepted'; end if;
  return 'conflict';
end;
$$;
alter function ej_contact_private.submit(text, text, text, text) owner to ej_contact_intake_executor;
revoke create on schema ej_contact_private from ej_contact_intake_executor;
revoke all on function ej_contact_private.submit(text, text, text, text) from public, anon, authenticated;
grant usage on schema ej_contact_private to authenticated;
grant execute on function ej_contact_private.submit(text, text, text, text) to authenticated;

-- Public-facing function has invoker rights; private function checks the exact active identity.
create function public.ej_submit_contact_v1(p_request_key text, p_payload_key text, p_email text, p_message text)
returns text language sql security invoker set search_path = '' as $$
  select ej_contact_private.submit(p_request_key, p_payload_key, p_email, p_message);
$$;
revoke all on function public.ej_submit_contact_v1(text, text, text, text) from public, anon, authenticated;
grant execute on function public.ej_submit_contact_v1(text, text, text, text) to authenticated;

revoke ej_contact_intake_executor from current_user;
-- Writer authority deliberately empty; provisioning and enablement require approval.
commit;
