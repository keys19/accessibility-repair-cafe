-- Fix: deleting a reply that was marked as "the fix" failed with a
-- foreign key error (and deleting several replies at once could too).
-- Now, just before such a reply is deleted, the post's fix is cleared
-- and the post goes back to "open".

create or replace function public.clear_answer_before_comment_delete()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.posts
  set answer_id = null, status = 'open'
  where answer_id = old.id;
  return old;
end;
$$;

drop trigger if exists comments_clear_answer on public.comments;
create trigger comments_clear_answer
  before delete on public.comments
  for each row execute function public.clear_answer_before_comment_delete();
