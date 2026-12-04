-- ============================================================
-- VISUAL TECH – FIX NOTIFICATIONS TYPE CONSTRAINT
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- 1. Drop old check constraint and add 'message' as valid type
alter table public.notifications
  drop constraint if exists notifications_type_check;

alter table public.notifications
  add constraint notifications_type_check
  check (type in ('assignment','deadline','overdue','project','info','message'));

-- 2. Update trigger to use 'message' type (already valid now)
create or replace function public.notify_on_chat_message()
returns trigger language plpgsql security definer as $$
declare
  v_sender_name text;
  v_member      record;
begin
  select full_name into v_sender_name from public.users where id = new.sender_id;

  for v_member in
    select user_id from public.conversation_members
    where conversation_id = new.conversation_id and user_id <> new.sender_id
  loop
    insert into public.notifications (user_id, title, message, type)
    values (
      v_member.user_id,
      'New message from ' || coalesce(v_sender_name, 'Someone'),
      left(new.body, 120),
      'message'
    );
  end loop;

  return new;
end;
$$;
