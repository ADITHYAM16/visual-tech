-- ============================================================
-- VISUAL TECH – DEVELOPER PROJECTS VIEW PATCH
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- Safe to re-run — uses CREATE OR REPLACE
-- ============================================================

-- ── DEVELOPER PROJECTS VIEW ──────────────────────────────────
-- Returns all non-archived projects a developer is assigned to,
-- enriched with manager name and task counts.
create or replace view public.developer_projects as
select
  pm.user_id                                          as developer_id,
  p.id,
  p.project_name,
  p.description,
  p.project_code,
  p.status,
  p.progress,
  p.start_date,
  p.deadline,
  p.team_size,
  p.created_at,
  u.full_name                                         as manager_name,
  count(t.id)                                         as total_tasks,
  count(t.id) filter (where t.status = 'Completed')  as completed_tasks,
  count(t.id) filter (
    where t.assigned_to = pm.user_id
      and t.status <> 'Completed'
  )                                                   as my_open_tasks
from public.project_members pm
join public.projects p        on p.id  = pm.project_id
left join public.users u      on u.id  = p.project_manager_id
left join public.tasks t      on t.project_id = p.id
where p.status <> 'Archived'
group by pm.user_id, p.id, p.project_name, p.description, p.project_code,
         p.status, p.progress, p.start_date, p.deadline, p.team_size,
         p.created_at, u.full_name;

grant select on public.developer_projects to authenticated;
