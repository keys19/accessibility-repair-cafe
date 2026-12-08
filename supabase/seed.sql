-- Starter tags taken from the Discover mockup. Run AFTER the migration.
-- Safe to run more than once.

insert into public.tags (name, kind) values
  ('Android phone', 'device'), ('iPhone', 'device'), ('Windows computer', 'device'),
  ('Mac', 'device'), ('Tablet', 'device'),
  ('Dyslexia', 'need'), ('Low vision', 'need'), ('Deaf or hard of hearing', 'need'),
  ('Limited hand movement', 'need'), ('New to tech', 'need'),
  ('Reading text', 'topic'), ('Typing and writing', 'topic'),
  ('Calls and messages', 'topic'), ('Banking and shopping', 'topic'),
  ('Chrome', 'app'), ('Banking apps', 'app'),
  ('London', 'place')
on conflict do nothing;

-- Android versions sit under "Android phone"
insert into public.tags (name, kind, parent_id)
select v, 'device', (select id from public.tags where kind = 'device' and name = 'Android phone')
from unnest(array['Android 15', 'Android 14', 'Android 13 or older']) as v
on conflict do nothing;

insert into public.communities (name, type, description)
select 'Dyslexia', 'topic', 'Tips and fixes for reading and writing on phones and computers.'
where not exists (select 1 from public.communities where name = 'Dyslexia');

insert into public.communities (name, type, description)
select 'Android', 'topic', 'Help with Android phones and tablets.'
where not exists (select 1 from public.communities where name = 'Android');
