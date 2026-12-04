-- ============================================================
-- VISUAL TECH – CHAT + NOTIFICATIONS COMBINED PATCH
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── TABLES (create if not exist) ────────────────────────────
create table if not exists public.conversations (
  id         uuid primary key default gen_random_uuid(),
  name       text,
  is_group   boolean not null default false,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.conversation_members (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id         uuid not null references public.users(id) on delete cascade,
  joined_at       timestamptz not null default now(),
  unique(conversation_id, user_id)
);

create table if not exists public.conversation_messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.users(id) on delete cascade,
  body            text not null,
  created_at      timestamptz not null default now()
);

-- ── ENABLE RLS ───────────────────────────────────────────────
alter table public.conversations         enable row level security;
alter table public.conversation_members  enable row level security;
alter table public.conversation_messages enable row level security;

-- ── HELPER: membership check (security definer = no recursion) ──
create or replace function public.is_conversation_member(p_conv_id uuid, p_user_id uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = p_conv_id and user_id = p_user_id
  );
$$;

-- ── RPC: get or create DM (security definer = bypasses RLS) ──
create or replace function public.get_or_create_dm(p_user_a uuid, p_user_b uuid)
returns uuid language plpgsql security definer as $$
declare
  v_conv_id uuid;
begin
  select cm1.conversation_id into v_conv_id
  from public.conversation_members cm1
  join public.conversation_members cm2 on cm1.conversation_id = cm2.conversation_id
  join public.conversations c on c.id = cm1.conversation_id
  where cm1.user_id = p_user_a and cm2.user_id = p_user_b and c.is_group = false
  limit 1;

  if v_conv_id is not null then return v_conv_id; end if;

  insert into public.conversations (is_group, created_by)
  values (false, p_user_a) returning id into v_conv_id;

  insert into public.conversation_members (conversation_id, user_id)
  values (v_conv_id, p_user_a), (v_conv_id, p_user_b);

  return v_conv_id;
end;
$$;

-- ── DROP OLD POLICIES ────────────────────────────────────────
drop policy if exists "conv_select"  on public.conversations;
drop policy if exists "conv_insert"  on public.conversations;
drop policy if exists "cm_select"    on public.conversation_members;
drop policy if exists "cm_insert"    on public.conversation_members;
drop policy if exists "cmsg_select"  on public.conversation_messages;
drop policy if exists "cmsg_insert"  on public.conversation_messages;
drop policy if exists "notif_insert" on public.notifications;

-- ── CONVERSATIONS ────────────────────────────────────────────
create policy "conv_select" on public.conversations for select to authenticated
  using ( public.is_conversation_member(id, auth.uid()) );

create policy "conv_insert" on public.conversations for insert to authenticated
  with check ( created_by = auth.uid() );

-- ── CONVERSATION MEMBERS ─────────────────────────────────────
-- Only see your own rows (avoids recursion)
create policy "cm_select" on public.conversation_members for select to authenticated
  using ( user_id = auth.uid() );

create policy "cm_insert" on public.conversation_members for insert to authenticated
  with check (true);

-- ── CONVERSATION MESSAGES ────────────────────────────────────
create policy "cmsg_select" on public.conversation_messages for select to authenticated
  using ( public.is_conversation_member(conversation_id, auth.uid()) );

create policy "cmsg_insert" on public.conversation_messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.is_conversation_member(conversation_id, auth.uid())
  );

-- ── NOTIFICATIONS INSERT POLICY ──────────────────────────────
create policy "notif_insert" on public.notifications for insert to authenticated
  with check (true);

-- ── TRIGGER: notify members on new chat message ──────────────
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

drop trigger if exists trg_notify_chat on public.conversation_messages;
create trigger trg_notify_chat
  after insert on public.conversation_messages
  for each row execute function public.notify_on_chat_message();

-- ── REALTIME (skip if already added) ─────────────────────────
do $$ begin
  alter publication supabase_realtime add table public.conversation_messages;
exception when others then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.conversations;
exception when others then null; end $$;
