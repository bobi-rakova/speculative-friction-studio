-- Full accounts: a name and a password on top of an email, and a view of who has signed up.
--
-- Run once, after 20261214000000_init.sql (SQL Editor -> paste -> Run). It runs as one transaction.
--
-- Who can do what, after this
--   Visitor, not signed in   read public artifacts and their comments; open a private link
--   Anonymous visitor        the same, plus comment and react (if anonymous sign-ins are on)
--   Guest (email link only)  the same, plus build, fork and save drafts. Cannot publish.
--   Full account             a guest who has set a name and a password: can also publish
--
-- Artifacts that were already published stay published and editable: only the step into
-- "published" needs a full account.

begin;

-- Read from auth.users, which nobody can write from the website. The password itself is never read,
-- only whether one is set. The name lives in the person's own metadata, which they can change.
create function private.is_full_account() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    where u.id = auth.uid()
      and not u.is_anonymous
      and coalesce(u.encrypted_password, '') <> ''
      and btrim(coalesce(u.raw_user_meta_data ->> 'display_name', '')) <> ''
  )
$$;

create function private.only_full_accounts_publish() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- No signed-in person: the site's team working from the Supabase dashboard (featured artifacts).
  if auth.uid() is null then
    return new;
  end if;
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status <> 'published')
     and not private.is_full_account()
  then
    raise exception 'Add a name and password to your account to publish' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger only_full_accounts_publish before insert or update on public.artifacts
  for each row execute function private.only_full_accounts_publish();

-- Lets the website show or hide the publish button. The trigger above is what enforces it.
create function public.account_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('full_account', private.is_full_account())
$$;

revoke all on function private.is_full_account(), private.only_full_accounts_publish(), public.account_status()
  from public, anon, authenticated;
grant execute on function public.account_status() to authenticated;

-- For the team, from the SQL Editor: who has an account, and the optional details they shared at
-- sign-up or on their account page (see src/lib/profile.ts for what the codes mean). It lives in the
-- private schema, which the website can't reach. The details are self-reported.
--   select role, count(*) from private.accounts group by role;
--   select email, name from private.accounts where wants_updates;
create view private.accounts as
select
  u.id,
  u.email,
  u.created_at,
  u.last_sign_in_at,
  case when coalesce(u.encrypted_password, '') <> '' and btrim(coalesce(m ->> 'display_name', '')) <> ''
       then 'full' else 'guest' end as kind,
  m ->> 'display_name' as name,
  nullif(m ->> 'role', '') as role,
  nullif(m ->> 'sector', '') as sector,
  nullif(btrim(m ->> 'organization'), '') as organization,
  array(select jsonb_array_elements_text(
          case when jsonb_typeof(m -> 'purposes') = 'array' then m -> 'purposes' else '[]'::jsonb end)) as purposes,
  -- Consent to emails about major releases, and when it was last given or withdrawn.
  coalesce(m -> 'updates_opt_in' = 'true'::jsonb, false) as wants_updates,
  m ->> 'updates_changed_at' as updates_changed_at
from auth.users u
cross join lateral (select coalesce(u.raw_user_meta_data, '{}'::jsonb) as m) meta
where not u.is_anonymous;

revoke all on private.accounts from public, anon, authenticated;

commit;
