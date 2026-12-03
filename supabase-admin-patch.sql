-- ============================================================
-- VISUAL TECH – ADMIN PANEL SCHEMA PATCH
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- Safe to run on existing schema — uses IF NOT EXISTS / DO NOTHING
-- ============================================================

-- Add missing columns to projects (safe — only adds if not present)
alter table public.projects
  add column if not exists project_code text,
  add column if not exists priority     text not null default 'Medium',
  add column if not exists updated_at   timestamptz not null default now();

-- Widen status check to include On Hold / Cancelled
alter table public.projects drop constraint if exists projects_status_check;
alter table public.projects
  add constraint projects_status_check
  check (status in ('Planning','In Progress','On Hold','Completed','Cancelled','Archived'));

-- Add missing columns to tasks
alter table public.tasks
  add column if not exists updated_by uuid references public.users(id) on delete set null;

-- Widen task priority to include Critical
alter table public.tasks drop constraint if exists tasks_priority_check;
alter table public.tasks
  add constraint tasks_priority_check
  check (priority in ('Low','Medium','High','Critical'));

-- Add entity_name to activity_logs for richer display
alter table public.activity_logs
  add column if not exists entity_name text,
  add column if not exists metadata    jsonb;

-- ── ADMIN STATS VIEW ────────────────────────────────────────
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
   where status not in ('Completed') and due_date < now()::text)              as overdue_tasks;

-- Grant select on view to authenticated users
grant select on public.admin_stats to authenticated;

-- ── MONTHLY PROJECT CREATION VIEW ───────────────────────────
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

-- ── DEVELOPER PRODUCTIVITY VIEW ─────────────────────────────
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

-- ── TEAM WORKLOAD VIEW ───────────────────────────────────────
create or replace view public.team_workload as
select
  u.id,
  u.full_name,
  u.email,
  u.role,
  u.employee_id,
  u.profile_image,
  u.account_status,
  count(distinct pm.project_id)                        as project_count,
  count(t.id)                                          as total_tasks,
  count(t.id) filter (where t.status = 'Completed')   as completed_tasks,
  count(t.id) filter (where t.status not in ('Completed')) as active_tasks
from public.users u
left join public.project_members pm on pm.user_id = u.id
left join public.tasks t on t.assigned_to = u.id
where u.role in ('developer','manager')
group by u.id, u.full_name, u.email, u.role, u.employee_id, u.profile_image, u.account_status;

grant select on public.team_workload to authenticated;

-- ── RPC: log_activity ───────────────────────────────────────
create or replace function public.log_activity(
  p_user_id    uuid,
  p_action     text,
  p_entity_type text,
  p_entity_id  uuid    default null,
  p_entity_name text   default null,
  p_metadata   jsonb   default null
) returns void language plpgsql security definer as $$
begin
  insert into public.activity_logs(user_id, action, entity_type, entity_id, entity_name, metadata)
  values (p_user_id, p_action, p_entity_type, p_entity_id, p_entity_name, p_metadata);
end;
$$;
