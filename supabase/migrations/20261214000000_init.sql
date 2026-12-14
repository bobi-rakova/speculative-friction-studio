-- Speculative Friction Studio: tables and access rules.
--
-- Run once on a new Supabase project (SQL Editor -> paste -> Run). It runs as one transaction:
-- if anything fails, nothing is changed.
--
-- Who can do what
--   Visitor, not signed in   read public artifacts and their comments; open a private link
--   Guest (anonymous login)  the same, plus comment and react. Cannot create artifacts or fork.
--   Signed-in creator        the same, plus create and fork; edit and delete only their own
--   Nobody, from the website edit featured artifacts, change another person's work, see review notes
--                            that aren't theirs, or see which account wrote a comment
--
-- Two layers protect every table: GRANTs say which columns can be touched at all, and row-level
-- security (RLS) says which rows. Anything not allowed here is refused.

begin;

-- Helpers live in a schema the web API does not expose.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

-- ---------- Tables ----------

create table public.artifacts (
  id              uuid primary key default gen_random_uuid(),
  -- Empty only for featured artifacts, which belong to the site.
  owner_id        uuid default auth.uid() references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  published_at    timestamptz,
  status          text not null default 'draft' check (status in ('draft', 'in_review', 'published')),
  access          text not null default 'private_link' check (access in ('private_link', 'public')),

  creator_name    text not null default '' check (char_length(creator_name) <= 200),
  creator_org     text not null default '' check (char_length(creator_org) <= 200),
  goal_type       text not null default 'educate' check (goal_type in ('educate', 'debate', 'codesign')),
  goal_statement  text not null default '' check (char_length(goal_statement) <= 2000),
  subject         text not null default '' check (char_length(subject) <= 500),
  source_url      text not null default '' check (char_length(source_url) <= 2000),

  world_year      int  not null default (extract(year from now())::int + 2),
  world_person    text not null default '' check (char_length(world_person) <= 2000),
  world_moment    text not null default '' check (char_length(world_moment) <= 5000),
  friction_points text not null default '' check (char_length(friction_points) <= 5000),

  template_id     text not null default 'licence' check (template_id in ('licence', 'label', 'incident')),
  title           text not null default '' check (char_length(title) <= 300),
  frame           text not null default '' check (char_length(frame) <= 5000),
  -- [{ "id": "...", "heading": "...", "text": "..." }]
  passages        jsonb not null default '[]'
                  check (jsonb_typeof(passages) = 'array' and octet_length(passages::text) <= 200000),

  allow_annotate  boolean not null default true,
  allow_contest   boolean not null default true,
  allow_reactions boolean not null default true,
  allow_fork      boolean not null default true,
  seed_questions  jsonb not null default '[]'
                  check (jsonb_typeof(seed_questions) = 'array' and octet_length(seed_questions::text) <= 10000),

  -- Set by the site's team only, never from the website.
  featured        boolean not null default false,
  slug            text unique,
  blurb           text not null default '',
  history         jsonb not null default '[]' check (jsonb_typeof(history) = 'array'),

  constraint owned_or_featured check (owner_id is not null or featured),
  -- A live page can't lose the things readers depend on, and its link must be a web address.
  constraint published_is_complete check (
    status <> 'published'
    or (btrim(title) <> '' and btrim(goal_statement) <> ''
        and jsonb_array_length(passages) > 0 and source_url ~* '^https?://')
  )
);
create index artifacts_owner_idx on public.artifacts (owner_id);
create index artifacts_library_idx on public.artifacts (published_at desc)
  where status = 'published' and access = 'public';

-- Review notes are kept apart from artifacts because publishing an artifact must not publish them.
create table public.artifact_reviews (
  artifact_id uuid primary key references public.artifacts (id) on delete cascade,
  reviewer    text not null default '' check (char_length(reviewer) <= 200),
  notes       text not null default '' check (char_length(notes) <= 5000),
  approved_at timestamptz
);

-- A fork is an artifact too. This table records where it came from. Only create_fork() writes to it.
create table public.forks (
  fork_id             uuid primary key references public.artifacts (id) on delete cascade,
  -- Emptied if the original is deleted; the title and name below keep the credit.
  original_id         uuid references public.artifacts (id) on delete set null,
  original_title      text not null,
  original_creator    text not null,
  original_was_public boolean not null,
  created_at          timestamptz not null default now()
);
create index forks_original_idx on public.forks (original_id);

create table public.comments (
  id          uuid primary key default gen_random_uuid(),
  artifact_id uuid not null references public.artifacts (id) on delete cascade,
  passage_id  text not null check (char_length(passage_id) <= 100),
  -- Never readable from the website: it would unmask people who chose to comment as "Anonymous".
  author_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name text not null default 'Anonymous' check (char_length(author_name) between 1 and 100),
  kind        text not null check (kind in ('agree', 'question', 'affects_me', 'contest')),
  body        text not null check (btrim(body) <> '' and char_length(body) <= 5000),
  created_at  timestamptz not null default now(),
  edited_at   timestamptz
);
create index comments_artifact_idx on public.comments (artifact_id, created_at);
create index comments_author_idx on public.comments (author_id);

-- One-tap reactions: one of each kind, per person, per passage.
create table public.reactions (
  artifact_id uuid not null references public.artifacts (id) on delete cascade,
  passage_id  text not null check (char_length(passage_id) <= 100),
  kind        text not null check (kind in ('clear', 'unclear', 'worried', 'hopeful')),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (artifact_id, passage_id, kind, user_id)
);
create index reactions_user_idx on public.reactions (user_id);

-- ---------- Helpers ----------

-- Signed in with a real account, not as a guest.
create function private.is_member() returns boolean
language sql stable set search_path = '' as $$
  select auth.uid() is not null
     and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
$$;

create function private.owns_artifact(a_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.artifacts a where a.id = a_id and a.owner_id = auth.uid())
$$;

create function private.is_listed(a_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.artifacts a
                 where a.id = a_id and a.status = 'published' and a.access = 'public')
$$;

-- Is this kind of response switched on, on a live artifact, for a passage that exists?
create function private.accepts(a_id uuid, p_id text, response text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.artifacts a
    where a.id = a_id
      and a.status = 'published'
      and a.passages @> jsonb_build_array(jsonb_build_object('id', p_id))
      and case response
            when 'contest'  then a.allow_contest
            when 'reaction' then a.allow_reactions
            else a.allow_annotate
          end
  )
$$;

-- Who may see the link between a fork and its original. An artifact's id is the key to its private
-- link, so a private artifact's id is never shown to other people here.
create function private.can_see_fork(f_id uuid, o_id uuid, was_public boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.owns_artifact(f_id)
      or (private.is_listed(f_id)
          and (private.is_listed(o_id) or private.owns_artifact(o_id) or (o_id is null and was_public)))
$$;

-- ---------- Triggers ----------

create function private.before_artifact_write() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    -- Forks stay linked to the original creator's goal.
    if exists (select 1 from public.forks f where f.fork_id = new.id) then
      new.goal_type := old.goal_type;
      new.goal_statement := old.goal_statement;
    end if;
    -- People approve what ships: changing the content clears an earlier sign-off.
    if (new.creator_name, new.creator_org, new.goal_type, new.goal_statement, new.subject, new.source_url,
        new.world_year, new.world_person, new.world_moment, new.friction_points, new.template_id,
        new.title, new.frame, new.passages, new.seed_questions, new.access,
        new.allow_annotate, new.allow_contest, new.allow_reactions, new.allow_fork)
       is distinct from
       (old.creator_name, old.creator_org, old.goal_type, old.goal_statement, old.subject, old.source_url,
        old.world_year, old.world_person, old.world_moment, old.friction_points, old.template_id,
        old.title, old.frame, old.passages, old.seed_questions, old.access,
        old.allow_annotate, old.allow_contest, old.allow_reactions, old.allow_fork)
    then
      update public.artifact_reviews r set approved_at = null
      where r.artifact_id = new.id and r.approved_at is not null;
    end if;
  end if;
  if new.status <> 'published' then
    new.published_at := null;
  elsif new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end $$;

create trigger before_artifact_write before insert or update on public.artifacts
  for each row execute function private.before_artifact_write();

create function private.before_comment_edit() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.edited_at := now();
  return new;
end $$;

create trigger before_comment_edit before update on public.comments
  for each row execute function private.before_comment_edit();

-- ---------- Row-level security ----------

alter table public.artifacts        enable row level security;
alter table public.artifact_reviews enable row level security;
alter table public.forks            enable row level security;
alter table public.comments         enable row level security;
alter table public.reactions        enable row level security;

-- Artifacts. Private-link artifacts are deliberately not listed here: they open only through
-- get_artifact_page(), which needs the exact id, so nobody can browse them.
create policy "read public artifacts and your own" on public.artifacts
  for select to anon, authenticated
  using ((status = 'published' and access = 'public') or owner_id = (select auth.uid()));

create policy "create your own artifacts" on public.artifacts
  for insert to authenticated
  with check (owner_id = (select auth.uid()) and (select private.is_member()));

create policy "edit your own artifacts" on public.artifacts
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "delete your own artifacts" on public.artifacts
  for delete to authenticated
  using (owner_id = (select auth.uid()));

-- Reviews: only the artifact's owner, for everything.
create policy "manage reviews of your own artifacts" on public.artifact_reviews
  for all to authenticated
  using (private.owns_artifact(artifact_id))
  with check (private.owns_artifact(artifact_id));

-- Forks: readable only. There is no write policy, so only create_fork() can add one.
create policy "read fork links" on public.forks
  for select to anon, authenticated
  using (private.can_see_fork(fork_id, original_id, original_was_public));

-- Comments. An artifact's owner cannot edit or delete other people's comments: disagreement stays
-- visible. Moderation is done from the Supabase dashboard for now.
create policy "read comments on artifacts you can see" on public.comments
  for select to anon, authenticated
  using (private.is_listed(artifact_id) or private.owns_artifact(artifact_id)
         or author_id = (select auth.uid()));

create policy "comment as yourself" on public.comments
  for insert to authenticated
  with check (author_id = (select auth.uid()) and private.accepts(artifact_id, passage_id, kind));

create policy "edit your own comments" on public.comments
  for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "delete your own comments" on public.comments
  for delete to authenticated
  using (author_id = (select auth.uid()));

-- Reactions.
create policy "read reactions on artifacts you can see" on public.reactions
  for select to anon, authenticated
  using (private.is_listed(artifact_id) or private.owns_artifact(artifact_id)
         or user_id = (select auth.uid()));

create policy "react as yourself" on public.reactions
  for insert to authenticated
  with check (user_id = (select auth.uid()) and private.accepts(artifact_id, passage_id, 'reaction'));

create policy "remove your own reactions" on public.reactions
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- ---------- Functions the website calls ----------

-- Everything an artifact page needs. This is how private links work: whoever has the id can open it.
create function public.get_artifact_page(artifact_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'artifact', to_jsonb(a) - 'owner_id',
    'mine', coalesce(a.owner_id = auth.uid(), false),
    'comments', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', c.id, 'passage_id', c.passage_id, 'kind', c.kind, 'body', c.body,
               'author_name', c.author_name, 'created_at', c.created_at, 'edited_at', c.edited_at,
               'mine', coalesce(c.author_id = auth.uid(), false)) order by c.created_at)
      from public.comments c where c.artifact_id = a.id), '[]'),
    'reactions', coalesce((
      select jsonb_agg(to_jsonb(x)) from (
        select r.passage_id, r.kind, count(*) as count,
               coalesce(bool_or(r.user_id = auth.uid()), false) as mine
        from public.reactions r where r.artifact_id = a.id
        group by r.passage_id, r.kind) x), '[]'),
    'fork_of', (
      select jsonb_build_object('original_id', f.original_id, 'title', f.original_title,
                                'creator', f.original_creator)
      from public.forks f
      where f.fork_id = a.id
        and (a.owner_id = auth.uid() or private.is_listed(f.original_id)
             or private.owns_artifact(f.original_id)
             or (f.original_id is null and f.original_was_public))),
    'forks', coalesce((
      select jsonb_agg(jsonb_build_object('id', v.id, 'title', v.title, 'creator_name', v.creator_name)
                       order by v.published_at)
      from public.forks f join public.artifacts v on v.id = f.fork_id
      where f.original_id = a.id and v.status = 'published' and v.access = 'public'), '[]')
  )
  from public.artifacts a
  where a.id = get_artifact_page.artifact_id
    and (a.status = 'published' or a.owner_id = auth.uid())
$$;

-- Make your own version of a published artifact. Returns the new draft's id.
create function public.create_fork(source_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  src public.artifacts;
  new_id uuid;
begin
  if not private.is_member() then
    raise exception 'Sign in to make your own version' using errcode = '42501';
  end if;
  select * into src from public.artifacts a
  where a.id = source_id and a.status = 'published' and a.allow_fork;
  if not found then
    raise exception 'This artifact cannot be forked' using errcode = '42501';
  end if;

  insert into public.artifacts (
    owner_id, goal_type, goal_statement, subject, source_url, world_year, world_person, world_moment,
    friction_points, template_id, title, frame, passages,
    allow_annotate, allow_contest, allow_reactions, allow_fork, seed_questions)
  values (
    auth.uid(), src.goal_type, src.goal_statement, src.subject, src.source_url, src.world_year,
    src.world_person, src.world_moment, src.friction_points, src.template_id,
    left(src.title, 285) || ' (my version)', src.frame,
    (select jsonb_agg(p.value || jsonb_build_object('id', 'ps_' || gen_random_uuid()) order by p.ordinality)
     from jsonb_array_elements(src.passages) with ordinality p),
    src.allow_annotate, src.allow_contest, src.allow_reactions, src.allow_fork, src.seed_questions)
  returning id into new_id;

  insert into public.forks (fork_id, original_id, original_title, original_creator, original_was_public)
  values (new_id, src.id, src.title, coalesce(nullif(src.creator_name, ''), src.creator_org),
          src.access = 'public');
  return new_id;
end $$;

-- ---------- Grants ----------
-- Supabase may give the website broad access to new tables and functions. Take it all away, then
-- allow only what is needed.

revoke all on public.artifacts, public.artifact_reviews, public.forks, public.comments, public.reactions
  from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.get_artifact_page(uuid), public.create_fork(uuid) from public, anon, authenticated;

grant select on public.artifacts, public.forks to anon, authenticated;
grant delete on public.artifacts to authenticated;
-- Not included: id, owner_id, dates, featured, slug, blurb, history.
grant insert (status, access, creator_name, creator_org, goal_type, goal_statement, subject, source_url,
              world_year, world_person, world_moment, friction_points, template_id, title, frame, passages,
              allow_annotate, allow_contest, allow_reactions, allow_fork, seed_questions),
      update (status, access, creator_name, creator_org, goal_type, goal_statement, subject, source_url,
              world_year, world_person, world_moment, friction_points, template_id, title, frame, passages,
              allow_annotate, allow_contest, allow_reactions, allow_fork, seed_questions)
  on public.artifacts to authenticated;

grant select, insert, update, delete on public.artifact_reviews to authenticated;

-- author_id and user_id are left out on purpose, so ask for columns by name, not "*".
grant select (id, artifact_id, passage_id, author_name, kind, body, created_at, edited_at)
  on public.comments to anon, authenticated;
grant insert (artifact_id, passage_id, author_name, kind, body), update (body), delete
  on public.comments to authenticated;
grant select (artifact_id, passage_id, kind, created_at) on public.reactions to anon, authenticated;
grant insert (artifact_id, passage_id, kind), delete on public.reactions to authenticated;

grant execute on function private.is_member(), private.owns_artifact(uuid), private.is_listed(uuid),
  private.accepts(uuid, text, text), private.can_see_fork(uuid, uuid, boolean) to anon, authenticated;
grant execute on function public.get_artifact_page(uuid) to anon, authenticated;
grant execute on function public.create_fork(uuid) to authenticated;

commit;
