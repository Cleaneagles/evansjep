-- Run only in a new disposable PostgreSQL database on a CI runner.
-- Synthetic Supabase roles and Auth claim shim: not a test of live Supabase Auth.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
\ir ../../supabase/schema.sql
grant insert, select, update, delete on public.contacts to anon, authenticated;
grant insert(email, message) on public.contacts to anon, authenticated;
\ir ../../docs/engineering/sql/ej-006g5-contact-authority-candidate.sql

-- Fail if historical column-level access remains after revocation.
do $$
begin
  if has_table_privilege('anon', 'public.contacts', 'INSERT')
     or has_column_privilege('anon', 'public.contacts', 'email', 'INSERT')
     or has_column_privilege('authenticated', 'public.contacts', 'message', 'INSERT') then
    raise exception 'Legacy grant remains';
  end if;
end $$;

-- Empty authority: public role cannot invoke, and authenticated nonwriter cannot submit.
set role anon;
do $$ begin
  begin
    perform public.ej_submit_contact_v1(repeat('a',64),repeat('b',64),'one@example.test','Fictional enquiry.');
    raise exception 'Anonymous RPC unexpectedly succeeded';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

insert into ej_contact_private.writer_authority(writer_uid,enabled)
values ('11111111-1111-4111-8111-111111111111',true);

set role authenticated;
set request.jwt.claim.sub = '22222222-2222-4222-8222-222222222222';
do $$ begin
  begin
    perform public.ej_submit_contact_v1(repeat('a',64),repeat('b',64),'one@example.test','Fictional enquiry.');
    raise exception 'Wrong identity unexpectedly succeeded';
  exception when insufficient_privilege then null; end;
end $$;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
begin
  if public.ej_submit_contact_v1(repeat('a',64),repeat('b',64),'one@example.test','Fictional enquiry.') is distinct from 'accepted'
  or public.ej_submit_contact_v1(repeat('a',64),repeat('b',64),'one@example.test','Fictional enquiry.') is distinct from 'accepted'
  or public.ej_submit_contact_v1(repeat('a',64),repeat('c',64),'one@example.test','Changed enquiry.') is distinct from 'conflict' then
    raise exception 'Retry contract failed';
  end if;
  begin
    perform email from ej_contact_private.enquiries;
    raise exception 'Writer read unexpectedly succeeded';
  exception when insufficient_privilege then null; end;
  begin
    insert into ej_contact_private.enquiries(request_key,payload_key,email,message)
    values (repeat('d',64),repeat('e',64),'one@example.test','Fictional direct insert.');
    raise exception 'Direct writer insert unexpectedly succeeded';
  exception when insufficient_privilege then null; end;
  begin
    update ej_contact_private.enquiries set message='Changed message';
    raise exception 'Writer update unexpectedly succeeded';
  exception when insufficient_privilege then null; end;
  begin
    delete from ej_contact_private.enquiries;
    raise exception 'Writer delete unexpectedly succeeded';
  exception when insufficient_privilege then null; end;
  begin
    perform public.ej_submit_contact_v1('invalid',repeat('b',64),'one@example.test','Fictional enquiry.');
    raise exception 'Invalid input unexpectedly succeeded';
  exception when invalid_parameter_value then null; end;
end $$;
reset role;
do $$ begin
  if (select count(*) from ej_contact_private.enquiries) <> 1 then raise exception 'Duplicate inserted'; end if;
end $$;
update ej_contact_private.writer_authority set enabled=false;
set role authenticated;
do $$ begin
  begin
    perform public.ej_submit_contact_v1(repeat('f',64),repeat('b',64),'one@example.test','Fictional enquiry.');
    raise exception 'Revoked writer unexpectedly succeeded';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'Synthetic contact SQL acceptance passed' as outcome;
