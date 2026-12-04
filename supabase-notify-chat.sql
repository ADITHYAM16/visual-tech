-- ============================================================
-- VISUAL TECH – NOTIFICATION TRIGGER FOR CHAT MESSAGES
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Fix notifications insert policy to allow system/trigger inserts
-- (security definer functions bypass RLS so this is fine)

-- Drop old restrictive policy if exists
drop policy if exists "notif_insert" on public.notifications;

-- Allow any authenticated user to insert notifications (managers/admins sending to others)
create policy "notif_insert" on public.notifications
  for insert to authenticated
  with check (true);

-- ── TRIGGER: create notification for each new chat message ──
create or replace function public.notify_on_chat_message()
returns trigger
language plpgsql
security definer
as $$
declare
  v_sender_name text;
  v_member      record;
begin
  -- Get sender name
  select full_name into v_sender_name from public.users where id = new.sender_id;

  -- Insert a notification for every conversation member EXCEPT the sender
  for v_member in
    select user_id from public.conversation_members
    where conversation_id = new.conversation_id
      and user_id <> new.sender_id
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

drop trigger if exists trg_notify_chat on public.conversation_messages;

create trigger trg_notify_chat
  after insert on public.conversation_messages
  for each row execute function public.notify_on_chat_message();
