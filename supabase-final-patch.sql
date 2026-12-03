-- ============================================================
-- VISUAL TECH – FINAL COMPLETE SQL PATCH
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- Safe to re-run — uses IF NOT EXISTS / OR REPLACE / DO NOTHING
-- ============================================================

-- ── 1. FIX projects table missing columns ───────────────────
alter table public.projects
  add column if not exists project_code text,
  add column if not exists priority     text not null default 'Medium',
  add column if not exists updated_at   timestamptz not null default now();

-- Widen status check
alter table public.projects drop constraint if exists projects_status_check;
alter table public.projects
  add constraint projects_status_check
  check (status in ('Planning','In Progress','On Hold','Completed','Cancelled','Archived'));

-- ── 2. FIX tasks table missing columns ──────────────────────
alter table public.tasks
  add column if not exists updated_by uuid references public.users(id) on delete set null;

-- Widen priority check
alter table public.tasks drop constraint if exists tasks_priority_check;
alter table public.tasks
  add constraint tasks_priority_check
  check (priority in ('Low','Medium','High','Critical'));

-- ── 3. FIX activity_logs missing columns ────────────────────
alter table public.activity_logs
  add column if not exists entity_name text,
  add column if not exists metadata    jsonb;

-- ── 4. FIX users missing columns ────────────────────────────
alter table public.users
  add column if not exists skills text[] default '{}';

-- ── 5. MESSAGES TABLE ───────────────────────────────────────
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

drop policy if exists "msg_select" on public.messages;
drop policy if exists "msg_insert" on public.messages;
drop policy if exists "msg_update" on public.messages;

create policy "msg_select" on public.messages for select to authenticated
  using (to_user = auth.uid() or from_user = auth.uid() or public.current_user_role() = 'admin');
create policy "msg_insert" on public.messages for insert to authenticated
  with check (from_user = auth.uid() or public.current_user_role() in ('admin','manager'));
create policy "msg_update" on public.messages for update to authenticated
  using (to_user = auth.uid());

-- ── 6. CALENDAR EVENTS TABLE ────────────────────────────────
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

drop policy if exists "cal_select" on public.calendar_events;
drop policy if exists "cal_write"  on public.calendar_events;

create policy "cal_select" on public.calendar_events for select to authenticated using (true);
create policy "cal_write"  on public.calendar_events for all    to authenticated
  using (user_id = auth.uid() or public.current_user_role() in ('admin','manager'));

-- ── 7. ADMIN STATS VIEW (fixed overdue: due_date stored as text) ──
create or replace view public.admin_stats as
select
  (select count(*) from public.users)                                          as total_users,
  (select count(*) from public.users where account_status = 'active')         as active_users,
  (select count(*) from public.users where role = 'admin')                    as admin_count,
  (select count(*) from public.users where role = 'manager')                  as manager_count,
  (select count(*) from public.users where role = 'developer')                as developer_count,
  (select count(*) from public.projects)                                       as total_projects,
  (select count(*) from public.projects where status = 'In Progress')         as active_projects,
  (select count(*) from public.projects where status = 'Completed')           as completed_projects,
  (select count(*) from public.projects where status = 'Planning')            as planning_projects,
  (select count(*) from public.tasks)                                          as total_tasks,
  (select count(*) from public.tasks where status = 'Completed')              as completed_tasks,
  (select count(*) from public.tasks where status = 'Pending')                as pending_tasks,
  (select count(*) from public.tasks where status = 'In Progress')            as inprogress_tasks,
  (select count(*) from public.tasks where status = 'In Review')              as inreview_tasks,
  (select count(*) from public.tasks
   where status <> 'Completed'
     and due_date is not null
     and due_date::date < current_date)                                        as overdue_tasks;

grant select on public.admin_stats to authenticated;

-- ── 8. MONTHLY PROJECT STATS VIEW ───────────────────────────
create or replace view public.monthly_project_stats as
select
  to_char(created_at, 'Mon YYYY') as month,
  date_trunc('month', created_at) as month_date,
  count(*)                        as project_count
from public.projects
group by month, month_date
order by month_date desc
limit 12;

grant select on public.monthly_project_stats to authenticated;

-- ── 9. DEVELOPER PRODUCTIVITY VIEW ──────────────────────────
create or replace view public.developer_productivity as
select
  u.id,
  u.full_name,
  u.email,
  u.profile_image,
  u.employee_id,
  count(t.id)                                          as total_tasks,
  count(t.id) filter (where t.status = 'Completed')   as completed_tasks,
  count(t.id) filter (where t.status = 'In Progress') as inprogress_tasks,
  count(t.id) filter (where t.status = 'Pending')     as pending_tasks,
  round(
    case when count(t.id) > 0
    then (count(t.id) filter (where t.status = 'Completed'))::numeric / count(t.id) * 100
    else 0 end, 1
  ) as completion_rate
from public.users u
left join public.tasks t on t.assigned_to = u.id
where u.role = 'developer'
group by u.id, u.full_name, u.email, u.profile_image, u.employee_id;

grant select on public.developer_productivity to authenticated;

-- ── 10. TEAM WORKLOAD VIEW ───────────────────────────────────
create or replace view public.team_workload as
select
  u.id,
  u.full_name,
  u.email,
  u.role,
  u.employee_id,
  u.profile_image,
  u.account_status,
  count(distinct pm.project_id)                             as project_count,
  count(t.id)                                               as total_tasks,
  count(t.id) filter (where t.status = 'Completed')        as completed_tasks,
  count(t.id) filter (where t.status <> 'Completed')       as active_tasks
from public.users u
left join public.project_members pm on pm.user_id = u.id
left join public.tasks t on t.assigned_to = u.id
where u.role in ('developer','manager')
group by u.id, u.full_name, u.email, u.role, u.employee_id, u.profile_image, u.account_status;

grant select on public.team_workload to authenticated;

-- ── 11. MANAGER STATS VIEW ───────────────────────────────────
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
    where t.status <> 'Completed'
      and t.due_date is not null
      and t.due_date::date < current_date
  )                                                             as overdue_tasks
from public.users u
left join public.projects p on p.project_manager_id = u.id
left join public.project_members pm on pm.project_id = p.id
left join public.tasks t on t.project_id = p.id
where u.role = 'manager'
group by u.id;

grant select on public.manager_stats to authenticated;

-- ── 12. DEVELOPER STATS VIEW ─────────────────────────────────
create or replace view public.developer_stats as
select
  u.id as developer_id,
  count(distinct pm.project_id)                                 as total_projects,
  count(distinct t.id)                                          as total_tasks,
  count(distinct t.id) filter (where t.status = 'Completed')   as completed_tasks,
  count(distinct t.id) filter (where t.status = 'In Progress') as inprogress_tasks,
  count(distinct t.id) filter (where t.status = 'Pending')     as pending_tasks,
  count(distinct t.id) filter (
    where t.status <> 'Completed'
      and t.due_date is not null
      and t.due_date::date < current_date
  )                                                             as overdue_tasks
from public.users u
left join public.project_members pm on pm.user_id = u.id
left join public.tasks t on t.assigned_to = u.id
where u.role = 'developer'
group by u.id;

grant select on public.developer_stats to authenticated;

-- ── 13. MANAGER PROJECT TASKS VIEW ───────────────────────────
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
  u.full_name  as assignee_name,
  u.profile_image as assignee_image
from public.tasks t
join public.projects p on p.id = t.project_id
left join public.users u on u.id = t.assigned_to;

grant select on public.manager_project_tasks to authenticated;

-- ── 14. TASK WEEKLY ACTIVITY VIEW ────────────────────────────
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

-- ── 15. LOG ACTIVITY RPC ─────────────────────────────────────
create or replace function public.log_activity(
  p_user_id     uuid,
  p_action      text,
  p_entity_type text,
  p_entity_id   uuid  default null,
  p_entity_name text  default null,
  p_metadata    jsonb default null
) returns void language plpgsql security definer as $$
begin
  insert into public.activity_logs(user_id, action, entity_type, entity_id, entity_name, metadata)
  values (p_user_id, p_action, p_entity_type, p_entity_id, p_entity_name, p_metadata);
end;
$$;

-- ── 16. REALTIME ─────────────────────────────────────────────
do $$
begin
  begin alter publication supabase_realtime add table public.projects;        exception when others then null; end;
  begin alter publication supabase_realtime add table public.tasks;           exception when others then null; end;
  begin alter publication supabase_realtime add table public.users;           exception when others then null; end;
  begin alter publication supabase_realtime add table public.activity_logs;   exception when others then null; end;
  begin alter publication supabase_realtime add table public.notifications;   exception when others then null; end;
  begin alter publication supabase_realtime add table public.messages;        exception when others then null; end;
  begin alter publication supabase_realtime add table public.calendar_events; exception when others then null; end;
end;
$$;

-- ── 17. SEED login tables from existing users ────────────────
insert into public.admin_logins (user_id, email)
select id, email from public.users where role = 'admin'
on conflict (email) do nothing;

insert into public.manager_logins (user_id, email)
select id, email from public.users where role = 'manager'
on conflict (email) do nothing;

insert into public.developer_logins (user_id, email)
select id, email from public.users where role = 'developer'
on conflict (email) do nothing;

-- ── 18. SEED calendar events from tasks & milestones ─────────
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
