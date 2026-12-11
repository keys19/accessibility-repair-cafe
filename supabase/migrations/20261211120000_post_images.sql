-- =====================================================================
-- Several screenshots per post (up to 4), each with its own description.
--
-- Images live in their own table so every picture keeps its alt text.
-- The public still reads posts through posts_public, which gains an
-- `images` list. The old posts.screenshot_url / screenshot_alt columns
-- are kept (so nothing old breaks) but the app stops writing them;
-- existing screenshots are copied across below.
-- =====================================================================

create table if not exists public.post_images (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts (id) on delete cascade,
  -- 0 to 3: at most four images per post, in the order the poster chose
  position   smallint not null check (position between 0 and 3),
  url        text not null check (url like '%/storage/v1/object/public/screenshots/%'),
  -- Every image needs a short description for screen readers
  alt        text not null check (char_length(trim(alt)) between 1 and 300),
  created_at timestamptz not null default now(),
  unique (post_id, position)
);
create index if not exists post_images_post_idx on public.post_images (post_id);

alter table public.post_images enable row level security;

-- Same pattern as posts: the public reads images through posts_public;
-- the raw table is only for the post's author and admins.
drop policy if exists "post images read own or admin" on public.post_images;
create policy "post images read own or admin" on public.post_images for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid()) or public.is_admin());

-- Only the post's author adds images, and only files from their own folder.
drop policy if exists "post images author add" on public.post_images;
create policy "post images author add" on public.post_images for insert to authenticated
  with check (
    exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid())
    and url like '%/storage/v1/object/public/screenshots/' || auth.uid()::text || '/%'
  );

drop policy if exists "post images author remove" on public.post_images;
create policy "post images author remove" on public.post_images for delete to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.author_id = auth.uid()) or public.is_admin());

-- No update policy: changing an image means removing it and adding it again.
revoke update on public.post_images from anon, authenticated;
revoke insert, delete on public.post_images from anon;

-- Copy existing single screenshots across as image 0.
insert into public.post_images (post_id, position, url, alt)
select p.id, 0, p.screenshot_url, coalesce(nullif(trim(p.screenshot_alt), ''), 'Screenshot from the person asking')
from public.posts p
where p.screenshot_url is not null
  and p.screenshot_url like '%/storage/v1/object/public/screenshots/%'
on conflict (post_id, position) do nothing;

-- ---------------------------------------------------------------------
-- posts_public: add `images`, a list of { url, alt } in order.
-- New column goes at the END so existing columns keep their order.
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
  ) as tag_ids,
  coalesce(
    (select jsonb_agg(jsonb_build_object('url', pi.url, 'alt', pi.alt) order by pi.position)
       from public.post_images pi where pi.post_id = p.id),
    '[]'::jsonb
  ) as images
from public.posts p
left join public.profiles pr on pr.id = p.author_id
where not p.is_hidden;

grant select on public.posts_public to anon, authenticated;
