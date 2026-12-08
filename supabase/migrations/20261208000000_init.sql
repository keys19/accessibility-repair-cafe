-- =====================================================================
-- Forum database: first migration
-- Paste this whole file into Supabase > SQL Editor > New query > Run,
-- OR keep it in supabase/migrations/ and let the Supabase CLI apply it.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Types (fixed lists of allowed values)
-- ---------------------------------------------------------------------
create type public.tag_kind        as enum ('need', 'device', 'place', 'topic', 'app');
create type public.post_type       as enum ('question', 'discussion', 'feature_request');
create type public.post_status     as enum ('open', 'solved');
create type public.comment_section as enum ('talk', 'fix', 'resources');
create type public.vote_item       as enum ('post', 'comment', 'guide');
create type public.saved_kind      as enum ('post', 'guide');
create type public.report_item     as enum ('post', 'comment');
-- pending = waiting for an admin; approved = content checked and kept; removed = content taken down
create type public.report_status   as enum ('pending', 'approved', 'removed');
create type public.community_type  as enum ('topic', 'local');
create type public.edit_status     as enum ('pending', 'accepted', 'rejected');
create type public.member_role     as enum ('lived_experience', 'supporter', 'tech_helper');
create type public.contrast_pref   as enum ('default', 'high');
create type public.theme_pref      as enum ('light', 'dark', 'system');

-- ---------------------------------------------------------------------
-- 2. People
-- ---------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 50),
  created_at   timestamptz not null default now(),
  is_admin     boolean not null default false
);

create table public.profile_roles (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  role       public.member_role not null,
  primary key (profile_id, role)
);

-- Reading settings. The text values are open on purpose so the app can add options later.
create table public.profile_prefs (
  profile_id    uuid primary key references public.profiles (id) on delete cascade,
  text_size     text not null default 'default',
  font          text not null default 'default',
  line_spacing  text not null default 'default',
  contrast      public.contrast_pref not null default 'default',
  theme         public.theme_pref not null default 'system',
  reduce_motion boolean not null default false,
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Tags and communities
-- ---------------------------------------------------------------------
create table public.tags (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  kind       public.tag_kind not null,
  parent_id  uuid references public.tags (id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index tags_kind_name_unique on public.tags (kind, lower(name));
create index tags_parent_idx on public.tags (parent_id);

create table public.tag_follows (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  tag_id     uuid not null references public.tags (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, tag_id)
);

create table public.communities (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  type         public.community_type not null,
  place_tag_id uuid references public.tags (id) on delete set null,
  description  text,
  rules        text,
  start_guide  text,   -- "Start here" text shown to new members
  created_at   timestamptz not null default now()
);

create table public.memberships (
  profile_id   uuid not null references public.profiles (id) on delete cascade,
  community_id uuid not null references public.communities (id) on delete cascade,
  joined_at    timestamptz not null default now(),
  primary key (profile_id, community_id)
);
create index memberships_community_idx on public.memberships (community_id);

-- ---------------------------------------------------------------------
-- 4. Posts and comments
-- author_id is kept even for anonymous posts (so the poster can edit and
-- admins can moderate) but it is never shown publicly: the app reads
-- posts through the posts_public view further down.
-- If someone deletes their account, their posts stay (author becomes null)
-- so the fixes stay findable for the next person.
-- ---------------------------------------------------------------------
create table public.posts (
  id             uuid primary key default gen_random_uuid(),
  author_id      uuid references public.profiles (id) on delete set null,
  community_id   uuid references public.communities (id) on delete set null,
  title          text not null check (char_length(title) between 3 and 200),
  body           text not null default '',
  type           public.post_type not null default 'question',
  status         public.post_status not null default 'open',
  is_anonymous   boolean not null default false,
  screenshot_url text,
  upvote_count   integer not null default 0,
  comment_count  integer not null default 0,
  view_count     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  answer_id      uuid,   -- the comment marked as the fix; foreign key added below
  is_hidden      boolean not null default false   -- set automatically at 5 reports
);
create index posts_created_idx   on public.posts (created_at desc);
create index posts_upvotes_idx   on public.posts (upvote_count desc);
create index posts_community_idx on public.posts (community_id);
create index posts_author_idx    on public.posts (author_id);

create table public.post_tags (
  post_id uuid not null references public.posts (id) on delete cascade,
  tag_id  uuid not null references public.tags (id) on delete cascade,
  primary key (post_id, tag_id)
);
create index post_tags_tag_idx on public.post_tags (tag_id);

create table public.comments (
  id           uuid primary key default gen_random_uuid(),
  post_id      uuid not null references public.posts (id) on delete cascade,
  author_id    uuid references public.profiles (id) on delete set null,
  parent_id    uuid references public.comments (id) on delete cascade,
  section      public.comment_section not null default 'talk',
  body         text not null check (char_length(body) between 1 and 10000),
  is_anonymous boolean not null default false,
  upvote_count integer not null default 0,
  created_at   timestamptz not null default now(),
  is_hidden    boolean not null default false
);
create index comments_post_idx on public.comments (post_id, created_at);

alter table public.posts
  add constraint posts_answer_fk foreign key (answer_id)
  references public.comments (id) on delete set null;

-- ---------------------------------------------------------------------
-- 5. Guides
-- ---------------------------------------------------------------------
create table public.guides (
  id             uuid primary key default gen_random_uuid(),
  author_id      uuid references public.profiles (id) on delete set null,
  source_post_id uuid references public.posts (id) on delete set null,
  title          text not null check (char_length(title) between 3 and 200),
  body           text not null default '',
  upvote_count   integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.guide_tags (
  guide_id uuid not null references public.guides (id) on delete cascade,
  tag_id   uuid not null references public.tags (id) on delete cascade,
  primary key (guide_id, tag_id)
);
create index guide_tags_tag_idx on public.guide_tags (tag_id);

create table public.guide_edits (
  id            uuid primary key default gen_random_uuid(),
  guide_id      uuid not null references public.guides (id) on delete cascade,
  author_id     uuid references public.profiles (id) on delete set null,
  proposed_body text not null,
  status        public.edit_status not null default 'pending',
  created_at    timestamptz not null default now()
);
create index guide_edits_guide_idx on public.guide_edits (guide_id);

-- ---------------------------------------------------------------------
-- 6. Upvotes, saved items and folders, reports
-- ---------------------------------------------------------------------
create table public.upvotes (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  item_type  public.vote_item not null,
  item_id    uuid not null,
  created_at timestamptz not null default now(),
  primary key (profile_id, item_type, item_id)
);
create index upvotes_item_idx on public.upvotes (item_type, item_id);

create table public.saved_items (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  item_type  public.saved_kind not null,
  item_id    uuid not null,
  saved_at   timestamptz not null default now(),
  unique (profile_id, item_type, item_id)
);

create table public.saved_folders (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  is_public  boolean not null default false,
  created_at timestamptz not null default now()
);
create index saved_folders_profile_idx on public.saved_folders (profile_id);

create table public.saved_folder_items (
  folder_id     uuid not null references public.saved_folders (id) on delete cascade,
  saved_item_id uuid not null references public.saved_items (id) on delete cascade,
  primary key (folder_id, saved_item_id)
);

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles (id) on delete set null,
  item_type   public.report_item not null,
  item_id     uuid not null,
  reason      text,
  created_at  timestamptz not null default now(),
  status      public.report_status not null default 'pending',
  unique (reporter_id, item_type, item_id)   -- one report per person per item
);
create index reports_item_idx on public.reports (item_type, item_id, status);

-- ---------------------------------------------------------------------
-- 7. Helper functions and automatic behaviour (triggers)
-- ---------------------------------------------------------------------

-- Is the signed-in user an admin?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- New sign-up -> create their profile and default reading settings.
-- The display name comes from sign-up data, never from the email address.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), 'New member'));
  insert into public.profile_prefs (profile_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at fresh.
create or replace function public.set_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_updated_at         before update on public.posts         for each row execute function public.set_updated_at();
create trigger guides_updated_at        before update on public.guides        for each row execute function public.set_updated_at();
create trigger profile_prefs_updated_at before update on public.profile_prefs for each row execute function public.set_updated_at();

-- Keep upvote counts in sync.
create or replace function public.sync_upvote_count()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  r     record;
  delta integer;
begin
  if tg_op = 'INSERT' then r := new; delta := 1; else r := old; delta := -1; end if;
  if r.item_type = 'post' then
    update public.posts set upvote_count = greatest(upvote_count + delta, 0) where id = r.item_id;
  elsif r.item_type = 'comment' then
    update public.comments set upvote_count = greatest(upvote_count + delta, 0) where id = r.item_id;
  else
    update public.guides set upvote_count = greatest(upvote_count + delta, 0) where id = r.item_id;
  end if;
  return null;
end;
$$;

create trigger upvotes_sync
  after insert or delete on public.upvotes
  for each row execute function public.sync_upvote_count();

-- Keep comment counts in sync.
create or replace function public.sync_comment_count()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comment_count = comment_count + 1 where id = new.post_id;
  else
    update public.posts set comment_count = greatest(comment_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;

create trigger comments_sync
  after insert or delete on public.comments
  for each row execute function public.sync_comment_count();

-- 5 pending reports from different people -> hide the post or comment.
create or replace function public.auto_hide_reported()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  n integer;
begin
  select count(*) into n from public.reports
  where item_type = new.item_type and item_id = new.item_id and status = 'pending';
  if n >= 5 then
    if new.item_type = 'post' then
      update public.posts set is_hidden = true where id = new.item_id;
    else
      update public.comments set is_hidden = true where id = new.item_id;
    end if;
  end if;
  return null;
end;
$$;

create trigger reports_auto_hide
  after insert on public.reports
  for each row execute function public.auto_hide_reported();

-- Accepting a suggested guide edit copies it into the guide.
create or replace function public.apply_guide_edit()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.status = 'accepted' and old.status <> 'accepted' then
    update public.guides set body = new.proposed_body where id = new.guide_id;
  end if;
  return new;
end;
$$;

create trigger guide_edits_apply
  after update on public.guide_edits
  for each row execute function public.apply_guide_edit();

-- ---------------------------------------------------------------------
-- 8. Functions the app calls (RPCs)
-- ---------------------------------------------------------------------

-- Count a view: supabase.rpc('increment_post_view', { p_post_id })
create or replace function public.increment_post_view(p_post_id uuid)
returns void
language sql security definer set search_path = ''
as $$
  update public.posts set view_count = view_count + 1 where id = p_post_id and not is_hidden;
$$;

-- Admin decision on a reported item:
-- 'approved' keeps it (and un-hides it), 'removed' hides it for good.
create or replace function public.resolve_reports(
  p_item_type public.report_item,
  p_item_id   uuid,
  p_status    public.report_status
)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can resolve reports';
  end if;
  if p_status = 'pending' then
    raise exception 'Choose approved or removed';
  end if;

  update public.reports set status = p_status
  where item_type = p_item_type and item_id = p_item_id and status = 'pending';

  if p_item_type = 'post' then
    update public.posts set is_hidden = (p_status = 'removed') where id = p_item_id;
  else
    update public.comments set is_hidden = (p_status = 'removed') where id = p_item_id;
  end if;
end;
$$;

revoke execute on function public.resolve_reports(public.report_item, uuid, public.report_status) from anon;
grant execute on function public.increment_post_view(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 9. Public views: what everyone sees
-- Hidden items are left out and anonymous authors are masked.
-- These views deliberately run with the owner's rights so they can mask
-- author_id; Supabase's Security Advisor will flag them as "security
-- definer views". That warning is expected here.
-- ---------------------------------------------------------------------
create view public.posts_public as
select
  p.id,
  case when p.is_anonymous then null else p.author_id end        as author_id,
  case when p.is_anonymous then 'Anonymous' else pr.display_name end as author_name,
  (p.author_id = auth.uid())                                       as is_mine,
  p.community_id, p.title, p.body, p.type, p.status, p.is_anonymous,
  p.screenshot_url, p.upvote_count, p.comment_count, p.view_count,
  p.created_at, p.updated_at, p.answer_id
from public.posts p
left join public.profiles pr on pr.id = p.author_id
where not p.is_hidden;

create view public.comments_public as
select
  c.id, c.post_id,
  case when c.is_anonymous then null else c.author_id end        as author_id,
  case when c.is_anonymous then 'Anonymous' else pr.display_name end as author_name,
  (c.author_id = auth.uid())                                       as is_mine,
  c.parent_id, c.section, c.body, c.is_anonymous, c.upvote_count, c.created_at
from public.comments c
left join public.profiles pr on pr.id = c.author_id
where not c.is_hidden;

grant select on public.posts_public, public.comments_public to anon, authenticated;

-- ---------------------------------------------------------------------
-- 10. Column limits: people can't edit counters, hidden flags or admin
-- status themselves, even on their own rows.
-- ---------------------------------------------------------------------
revoke insert, update on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

revoke insert, update on public.posts from anon, authenticated;
grant insert (id, author_id, community_id, title, body, type, is_anonymous, screenshot_url) on public.posts to authenticated;
grant update (community_id, title, body, type, status, is_anonymous, screenshot_url, answer_id) on public.posts to authenticated;

revoke insert, update on public.comments from anon, authenticated;
grant insert (id, post_id, author_id, parent_id, section, body, is_anonymous) on public.comments to authenticated;
grant update (body, section, is_anonymous) on public.comments to authenticated;

revoke insert, update on public.guides from anon, authenticated;
grant insert (id, author_id, source_post_id, title, body) on public.guides to authenticated;
grant update (title, body) on public.guides to authenticated;

revoke insert, update on public.guide_edits from anon, authenticated;
grant insert (id, guide_id, author_id, proposed_body) on public.guide_edits to authenticated;
grant update (status) on public.guide_edits to authenticated;

revoke insert, update on public.reports from anon, authenticated;
grant insert (reporter_id, item_type, item_id, reason) on public.reports to authenticated;

-- ---------------------------------------------------------------------
-- 11. Row Level Security: who can see and change which rows
-- ---------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.profile_roles      enable row level security;
alter table public.profile_prefs      enable row level security;
alter table public.tags               enable row level security;
alter table public.tag_follows        enable row level security;
alter table public.communities        enable row level security;
alter table public.memberships        enable row level security;
alter table public.posts              enable row level security;
alter table public.post_tags          enable row level security;
alter table public.comments           enable row level security;
alter table public.guides             enable row level security;
alter table public.guide_tags         enable row level security;
alter table public.guide_edits        enable row level security;
alter table public.upvotes            enable row level security;
alter table public.saved_items        enable row level security;
alter table public.saved_folders      enable row level security;
alter table public.saved_folder_items enable row level security;
alter table public.reports            enable row level security;

-- profiles: everyone can read names; you can rename yourself
create policy "profiles readable"   on public.profiles for select using (true);
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- roles: public; you manage your own
create policy "roles readable"   on public.profile_roles for select using (true);
create policy "roles add own"    on public.profile_roles for insert to authenticated with check (profile_id = auth.uid());
create policy "roles remove own" on public.profile_roles for delete to authenticated using (profile_id = auth.uid());

-- reading settings: private to you
create policy "prefs own" on public.profile_prefs for all to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- tags: anyone reads; signed-in people can create; admins tidy up
create policy "tags readable" on public.tags for select using (true);
create policy "tags create"   on public.tags for insert to authenticated with check (true);
create policy "tags admin update" on public.tags for update to authenticated using (public.is_admin());
create policy "tags admin delete" on public.tags for delete to authenticated using (public.is_admin());

-- following tags: private to you
create policy "tag follows own" on public.tag_follows for all to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- communities: anyone reads; admins manage
create policy "communities readable" on public.communities for select using (true);
create policy "communities admin"    on public.communities for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- memberships: public (for member counts); you join and leave yourself
create policy "memberships readable" on public.memberships for select using (true);
create policy "memberships join"     on public.memberships for insert to authenticated with check (profile_id = auth.uid());
create policy "memberships leave"    on public.memberships for delete to authenticated using (profile_id = auth.uid());

-- posts: the public reads posts_public; the raw table is only for the author and admins
create policy "posts read own or admin" on public.posts for select to authenticated
  using (author_id = auth.uid() or public.is_admin());
create policy "posts create" on public.posts for insert to authenticated
  with check (author_id = auth.uid());
create policy "posts update own or admin" on public.posts for update to authenticated
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
create policy "posts delete own or admin" on public.posts for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

-- post tags: anyone reads; the post's author sets them
create policy "post tags readable" on public.post_tags for select using (true);
create policy "post tags author add" on public.post_tags for insert to authenticated
  with check (exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid()));
create policy "post tags author remove" on public.post_tags for delete to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid()) or public.is_admin());

-- comments: same pattern as posts
create policy "comments read own or admin" on public.comments for select to authenticated
  using (author_id = auth.uid() or public.is_admin());
create policy "comments create" on public.comments for insert to authenticated
  with check (author_id = auth.uid());
create policy "comments update own" on public.comments for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "comments delete own or admin" on public.comments for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

-- guides: anyone reads; authors edit their own; admins can edit any
create policy "guides readable" on public.guides for select using (true);
create policy "guides create"   on public.guides for insert to authenticated with check (author_id = auth.uid());
create policy "guides update own or admin" on public.guides for update to authenticated
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
create policy "guides delete own or admin" on public.guides for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

create policy "guide tags readable" on public.guide_tags for select using (true);
create policy "guide tags author add" on public.guide_tags for insert to authenticated
  with check (exists (select 1 from public.guides g where g.id = guide_id and g.author_id = auth.uid()) or public.is_admin());
create policy "guide tags author remove" on public.guide_tags for delete to authenticated
  using (exists (select 1 from public.guides g where g.id = guide_id and g.author_id = auth.uid()) or public.is_admin());

-- suggested guide edits: anyone signed in suggests; the guide's author or an admin decides
create policy "guide edits suggest" on public.guide_edits for insert to authenticated
  with check (author_id = auth.uid());
create policy "guide edits read" on public.guide_edits for select to authenticated
  using (author_id = auth.uid() or public.is_admin()
         or exists (select 1 from public.guides g where g.id = guide_id and g.author_id = auth.uid()));
create policy "guide edits decide" on public.guide_edits for update to authenticated
  using (public.is_admin() or exists (select 1 from public.guides g where g.id = guide_id and g.author_id = auth.uid()));

-- upvotes: who voted for what stays private; counts are on the items
create policy "upvotes own" on public.upvotes for all to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- saved items and folders: private, except folders you make public
create policy "saved items own" on public.saved_items for all to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "folders own" on public.saved_folders for all to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
create policy "folders public readable" on public.saved_folders for select
  using (is_public);

create policy "folder items own" on public.saved_folder_items for all to authenticated
  using (exists (select 1 from public.saved_folders f where f.id = folder_id and f.profile_id = auth.uid()))
  with check (exists (select 1 from public.saved_folders f where f.id = folder_id and f.profile_id = auth.uid()));
create policy "folder items public readable" on public.saved_folder_items for select
  using (exists (select 1 from public.saved_folders f where f.id = folder_id and f.is_public));

-- reports: you file and see your own; admins see all and resolve via resolve_reports()
create policy "reports create" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());
create policy "reports read own or admin" on public.reports for select to authenticated
  using (reporter_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- 12. Screenshot uploads (Supabase Storage)
-- Files go in screenshots/<user id>/<file name>. Bucket is public-read
-- so images show in posts; only the owner can upload or delete.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', true)
on conflict (id) do nothing;

create policy "screenshots upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "screenshots delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
