-- Draft: apply only to the dedicated Music Lab Supabase project.
begin;
create table public.musiclab_sync (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision > 0),
 document jsonb not null check (jsonb_typeof(document) = 'object'),
 updated_at timestamptz not null default now()
);
alter table public.musiclab_sync enable row level security;
revoke all on public.musiclab_sync from public, anon, authenticated;
grant select on public.musiclab_sync to authenticated;
create policy musiclab_read_own on public.musiclab_sync
 for select to authenticated using ((select auth.uid()) = owner_id);
-- No direct INSERT/UPDATE/DELETE grants. Every write must pass the revision check.
create function public.musiclab_sync_write(p_expected_revision bigint, p_document jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
 caller uuid := auth.uid();
 next_revision bigint;
 changed integer;
begin
 if caller is null then raise exception 'Authentication required' using errcode = '42501'; end if;
 if p_expected_revision is null or p_expected_revision < 0 or p_expected_revision >= 9007199254740990
 then raise exception 'Invalid revision' using errcode = '22023'; end if;
 if p_document is null or jsonb_typeof(p_document) <> 'object'
    or p_document->>'schemaVersion' is distinct from '1'
    or jsonb_typeof(p_document->'tasks') is distinct from 'array'
    or jsonb_typeof(p_document->'notes') is distinct from 'array'
    or jsonb_typeof(p_document->'checks') is distinct from 'object'
    or octet_length(p_document::text) > 5242880
    or p_document ?| array['practiceSession','breathDraft','theme','lastPage']
 then raise exception 'Invalid sync document' using errcode = '22023'; end if;
 if p_expected_revision = 0 then
  insert into public.musiclab_sync(owner_id, revision, document)
  values (caller, 1, p_document) on conflict (owner_id) do nothing;
  get diagnostics changed = row_count;
  if changed = 1 then return jsonb_build_object('revision',1); end if;
 else
  update public.musiclab_sync
  set revision = revision + 1, document = p_document, updated_at = now()
  where owner_id = caller and revision = p_expected_revision
  returning revision into next_revision;
  if found then return jsonb_build_object('revision',next_revision); end if;
 end if;
 raise exception 'Sync revision conflict' using errcode = '40001';
end;
$$;
revoke all on function public.musiclab_sync_write(bigint,jsonb) from public, anon, authenticated;
grant execute on function public.musiclab_sync_write(bigint,jsonb) to authenticated;
commit;
