-- ============================================================
-- VISUAL TECH – FULL PAGES SQL PATCH
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- Safe to run on existing schema
-- ============================================================

-- ── skills column on users ──────────────────────────────────
alter table public.users
  add column if not exists skills text[] default '{}';

-- ── inbox / messages table ───────────────────────────────────
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  from_user   uuid references public.users(id) on delete set null,
  to_user     uuid references public.users(id) on delete cascade,
  type        text not null default 'Message'
                check (type in ('Task Update','Assignment','Message','Alert','Info')),
  subject     text,
  body        text not null,
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table public.messages enable row level security;
create policy "msg_select" on public.messages for select to authenticated
  using (to_user = auth.uid() or from_user = auth.uid() or public.current_user_role() = 'admin');
create policy "msg_insert" on public.messages for insert to authenticated
  with check (from_user = auth.uid() or public.current_user_role() in ('admin','manager'));
create policy "msg_update" on public.messages for update to authenticated
  using (to_user = auth.uid());

-- ── calendar_events table ────────────────────────────────────
create table if not exists public.calendar_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.users(id) on delete cascade,
  project_id  uuid references public.projects(id) on delete cascade,
  title       text not null,
  event_date  date not null,
  type        text not null default 'deadline'
                check (type in ('deadline','milestone','meeting','reminder')),
  color       text default 'bg-[#F0ECFF] text-[#4B3C8F]',
  created_at  timestamptz not null default now()
);

alter table public.calendar_events enable row level security;
create policy "cal_select" on public.calendar_events for select to authenticated using (true);
create policy "cal_write"  on public.calendar_events for all    to authenticated
  using (user_id = auth.uid() or public.current_user_role() in ('admin','manager'));

-- ── realtime for new tables ──────────────────────────────────
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.calendar_events;

-- ── MANAGER STATS VIEW ───────────────────────────────────────
create or replace view public.manager_stats as
select
  u.id as manager_id,
  count(distinct p.id)                                          as total_projects,
  count(distinct p.id) filter (where p.status = 'In Progress') as active_projects,
  count(distinct p.id) filter (where p.status = 'Completed')   as completed_projects,
  count(distinct pm.user_id)                                    as team_size,
  count(distinct t.id)                                          as total_tasks,
  count(distinct t.id) filter (where t.status = 'Completed')   as completed_tasks,
  count(distinct t.id) filter (where t.status = 'Pending')     as pending_tasks,
  count(distinct t.id) filter (
    where t.status not in ('Completed') and t.due_date < now()::text
  )                                                             as overdue_tasks
from public.users u
left join public.projects p on p.project_manager_id = u.id
left join public.project_members pm on pm.project_id = p.id
left join public.tasks t on t.project_id = p.id
where u.role = 'manager'
group by u.id;

grant select on public.manager_stats to authenticated;

-- ── DEVELOPER STATS VIEW ─────────────────────────────────────
create or replace view public.developer_stats as
select
  u.id as developer_id,
  count(distinct pm.project_id)                                 as total_projects,
  count(distinct t.id)                                          as total_tasks,
  count(distinct t.id) filter (where t.status = 'Completed')   as completed_tasks,
  count(distinct t.id) filter (where t.status = 'In Progress') as inprogress_tasks,
  count(distinct t.id) filter (where t.status = 'Pending')     as pending_tasks,
  count(distinct t.id) filter (
    where t.status not in ('Completed') and t.due_date < now()::text
  )                                                             as overdue_tasks
from public.users u
left join public.project_members pm on pm.user_id = u.id
left join public.tasks t on t.assigned_to = u.id
where u.role = 'developer'
group by u.id;

grant select on public.developer_stats to authenticated;

-- ── TASK WEEKLY ACTIVITY VIEW (for developer dashboard chart) ─
create or replace view public.task_weekly_activity as
select
  assigned_to,
  date_trunc('day', updated_at) as day,
  count(*) filter (where status = 'Completed') as completed_count,
  count(*) as total_count
from public.tasks
where updated_at >= now() - interval '7 days'
group by assigned_to, date_trunc('day', updated_at);

grant select on public.task_weekly_activity to authenticated;

-- ── MANAGER PROJECT TASKS VIEW ───────────────────────────────
create or replace view public.manager_project_tasks as
select
  p.project_manager_id,
  t.id,
  t.task_title,
  t.description,
  t.priority,
  t.status,
  t.start_date,
  t.due_date,
  t.created_at,
  t.updated_at,
  t.project_id,
  t.assigned_to,
  p.project_name,
  u.full_name as assignee_name,
  u.profile_image as assignee_image
from public.tasks t
join public.projects p on p.id = t.project_id
left join public.users u on u.id = t.assigned_to;

grant select on public.manager_project_tasks to authenticated;

-- ── SEED: auto-generate calendar events from task due dates ──
-- (run once to populate from existing tasks)
insert into public.calendar_events (user_id, project_id, title, event_date, type, color)
select
  t.assigned_to,
  t.project_id,
  t.task_title,
  t.due_date::date,
  'deadline',
  'bg-[#FDECEE] text-[#A8242F]'
from public.tasks t
where t.due_date is not null
  and t.assigned_to is not null
  and t.due_date::date >= current_date
on conflict do nothing;

-- Seed from milestones
insert into public.calendar_events (user_id, project_id, title, event_date, type, color)
select
  p.project_manager_id,
  m.project_id,
  m.title,
  m.target_date::date,
  'milestone',
  'bg-[#FEF3C7] text-[#78350F]'
from public.milestones m
join public.projects p on p.id = m.project_id
where m.target_date is not null
  and p.project_manager_id is not null
  and m.target_date::date >= current_date
on conflict do nothing;
