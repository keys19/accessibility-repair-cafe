-- =====================================================================
-- Second migration: what the first version of the app needs on top of init.
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run once. Do not edit the init migration.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Screenshot descriptions (alt text)
-- Every screenshot must come with a short description for screen readers.
-- ---------------------------------------------------------------------
alter table public.posts
  add column if not exists screenshot_alt text
  check (screenshot_alt is null or char_length(screenshot_alt) between 1 and 300);

alter table public.posts
  drop constraint if exists posts_screenshot_needs_alt;
alter table public.posts
  add constraint posts_screenshot_needs_alt
  check (screenshot_url is null or (screenshot_alt is not null and char_length(trim(screenshot_alt)) > 0));

grant insert (screenshot_alt) on public.posts to authenticated;
grant update (screenshot_alt) on public.posts to authenticated;

-- ---------------------------------------------------------------------
-- 2. posts_public: add screenshot_alt and the post's tag ids
-- tag_ids lets Discover filter with "has all these tags" and
-- "hide posts about this tag" in one query.
-- New columns go at the END so existing columns keep their order.
-- ---------------------------------------------------------------------
create or replace view public.posts_public as
select
  p.id,
  case when p.is_anonymous then null else p.author_id end        as author_id,
  case when p.is_anonymous then 'Anonymous' else pr.display_name end as author_name,
  (p.author_id = auth.uid())                                       as is_mine,
  p.community_id, p.title, p.body, p.type, p.status, p.is_anonymous,
  p.screenshot_url, p.upvote_count, p.comment_count, p.view_count,
  p.created_at, p.updated_at, p.answer_id,
  p.screenshot_alt,
  coalesce(
    (select array_agg(pt.tag_id order by pt.tag_id) from public.post_tags pt where pt.post_id = p.id),
    '{}'::uuid[]
  ) as tag_ids
from public.posts p
left join public.profiles pr on pr.id = p.author_id
where not p.is_hidden;

grant select on public.posts_public to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Group "new posts since your last visit"
-- ---------------------------------------------------------------------
alter table public.memberships
  add column if not exists last_seen_at timestamptz not null default now();

grant update (last_seen_at) on public.memberships to authenticated;

drop policy if exists "memberships update own" on public.memberships;
create policy "memberships update own" on public.memberships for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
