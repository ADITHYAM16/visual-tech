-- ============================================================
-- VISUAL TECH – REMINDERS TABLE PATCH
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

create table if not exists public.reminders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  title       text not null,
  note        text,
  remind_at   timestamptz not null,
  done        boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.reminders enable row level security;

drop policy if exists "reminders_select" on public.reminders;
drop policy if exists "reminders_insert" on public.reminders;
drop policy if exists "reminders_update" on public.reminders;
drop policy if exists "reminders_delete" on public.reminders;

create policy "reminders_select" on public.reminders for select to authenticated using (user_id = auth.uid());
create policy "reminders_insert" on public.reminders for insert to authenticated with check (user_id = auth.uid());
create policy "reminders_update" on public.reminders for update to authenticated using (user_id = auth.uid());
create policy "reminders_delete" on public.reminders for delete to authenticated using (user_id = auth.uid());

-- Add 'reminder' to notifications type check if not already present
alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications add constraint notifications_type_check
  check (type in ('assignment','deadline','overdue','project','info','message','reminder'));

do $$ begin
  alter publication supabase_realtime add table public.reminders;
exception when others then null; end $$;
