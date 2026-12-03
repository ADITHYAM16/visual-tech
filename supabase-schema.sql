-- ============================================================
-- VISUAL TECH – COMPLETE DATABASE SCHEMA
-- Run this ONCE in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── 1. USERS TABLE ──────────────────────────────────────────
create table if not exists public.users (
  id             uuid primary key references auth.users(id) on delete cascade,
  full_name      text not null,
  email          text not null unique,
  role           text not null check (role in ('admin', 'manager', 'developer')),
  employee_id    text unique,
  profile_image  text,
  account_status text not null default 'active' check (account_status in ('active', 'inactive')),
  two_fa_enabled boolean not null default false,
  last_active    timestamptz default now(),
  created_at     timestamptz not null default now()
);

-- ── 2. PROJECTS TABLE ───────────────────────────────────────
create table if not exists public.projects (
  id                 uuid primary key default gen_random_uuid(),
  project_name       text not null,
  description        text,
  project_manager_id uuid references public.users(id) on delete set null,
  status             text not null default 'Planning' check (status in ('Planning','In Progress','Completed','Archived')),
  progress           integer not null default 0 check (progress between 0 and 100),
  start_date         date,
  deadline           text,
  team_size          integer not null default 0,
  created_at         timestamptz not null default now()
);

-- ── 3. PROJECT MEMBERS TABLE ────────────────────────────────
create table if not exists public.project_members (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  user_id     uuid not null references public.users(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  unique(project_id, user_id)
);

-- ── 4. TASKS TABLE ──────────────────────────────────────────
create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  task_title  text not null,
  description text,
  project_id  uuid references public.projects(id) on delete cascade,
  assigned_to uuid references public.users(id) on delete set null,
  created_by  uuid references public.users(id) on delete set null,
  priority    text not null default 'Medium' check (priority in ('Low','Medium','High')),
  status      text not null default 'Pending' check (status in ('Pending','In Progress','In Review','Completed','Overdue')),
  start_date  date,
  due_date    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── 5. MILESTONES TABLE ─────────────────────────────────────
create table if not exists public.milestones (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid references public.projects(id) on delete cascade,
  title       text not null,
  description text,
  target_date text,
  status      text not null default 'Planning' check (status in ('Planning','In Progress','Completed')),
  progress    integer not null default 0 check (progress between 0 and 100),
  created_at  timestamptz not null default now()
);

-- ── 6. NOTIFICATIONS TABLE ──────────────────────────────────
create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  title       text not null,
  message     text not null,
  type        text not null default 'info' check (type in ('assignment','deadline','overdue','project','info')),
  read_status boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ── 7. ACTIVITY LOGS TABLE ──────────────────────────────────
create table if not exists public.activity_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.users(id) on delete set null,
  action      text not null,
  entity_type text,
  entity_id   uuid,
  created_at  timestamptz not null default now()
);

-- ── 8. ADMIN LOGINS TABLE ───────────────────────────────────
create table if not exists public.admin_logins (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.users(id) on delete cascade,
  email           text not null unique,
  last_login_at   timestamptz,
  login_count     integer not null default 0,
  last_ip         text,
  failed_attempts integer not null default 0,
  locked_until    timestamptz,
  created_at      timestamptz not null default now()
);

-- ── 9. MANAGER LOGINS TABLE ─────────────────────────────────
create table if not exists public.manager_logins (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.users(id) on delete cascade,
  email           text not null unique,
  last_login_at   timestamptz,
  login_count     integer not null default 0,
  last_ip         text,
  failed_attempts integer not null default 0,
  locked_until    timestamptz,
  created_at      timestamptz not null default now()
);

-- ── 10. DEVELOPER LOGINS TABLE ──────────────────────────────
create table if not exists public.developer_logins (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.users(id) on delete cascade,
  email           text not null unique,
  last_login_at   timestamptz,
  login_count     integer not null default 0,
  last_ip         text,
  failed_attempts integer not null default 0,
  locked_until    timestamptz,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- TRIGGER FUNCTIONS: enforce correct role per login table
-- ============================================================

create or replace function public.check_admin_login_role()
returns trigger language plpgsql as $$
declare v_role text;
begin
  select role into v_role from public.users where id = new.user_id;
  if v_role <> 'admin' then
    raise exception 'user_id % is not an admin (role: %)', new.user_id, v_role;
  end if;
  return new;
end;
$$;

create or replace function public.check_manager_login_role()
returns trigger language plpgsql as $$
declare v_role text;
begin
  select role into v_role from public.users where id = new.user_id;
  if v_role <> 'manager' then
    raise exception 'user_id % is not a manager (role: %)', new.user_id, v_role;
  end if;
  return new;
end;
$$;

create or replace function public.check_developer_login_role()
returns trigger language plpgsql as $$
declare v_role text;
begin
  select role into v_role from public.users where id = new.user_id;
  if v_role <> 'developer' then
    raise exception 'user_id % is not a developer (role: %)', new.user_id, v_role;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_admin_login_role     on public.admin_logins;
drop trigger if exists trg_manager_login_role   on public.manager_logins;
drop trigger if exists trg_developer_login_role on public.developer_logins;

create trigger trg_admin_login_role
  before insert or update on public.admin_logins
  for each row execute function public.check_admin_login_role();

create trigger trg_manager_login_role
  before insert or update on public.manager_logins
  for each row execute function public.check_manager_login_role();

create trigger trg_developer_login_role
  before insert or update on public.developer_logins
  for each row execute function public.check_developer_login_role();

-- ============================================================
-- HELPER FUNCTION
-- ============================================================

create or replace function public.current_user_role()
returns text language sql stable security definer as $$
  select role from public.users where id = auth.uid();
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.users           enable row level security;
alter table public.projects        enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks           enable row level security;
alter table public.milestones      enable row level security;
alter table public.notifications   enable row level security;
alter table public.activity_logs   enable row level security;
alter table public.admin_logins    enable row level security;
alter table public.manager_logins  enable row level security;
alter table public.developer_logins enable row level security;

-- USERS
create policy "users_select" on public.users for select to authenticated using (true);
create policy "users_insert" on public.users for insert to authenticated with check (public.current_user_role() = 'admin');
create policy "users_update" on public.users for update to authenticated using (auth.uid() = id or public.current_user_role() = 'admin');
create policy "users_delete" on public.users for delete to authenticated using (public.current_user_role() = 'admin');

-- PROJECTS
create policy "projects_select" on public.projects for select to authenticated using (true);
create policy "projects_insert" on public.projects for insert to authenticated with check (public.current_user_role() in ('admin','manager'));
create policy "projects_update" on public.projects for update to authenticated using (public.current_user_role() in ('admin','manager'));
create policy "projects_delete" on public.projects for delete to authenticated using (public.current_user_role() = 'admin');

-- PROJECT MEMBERS
create policy "pm_select" on public.project_members for select to authenticated using (true);
create policy "pm_write"  on public.project_members for all    to authenticated using (public.current_user_role() in ('admin','manager'));

-- TASKS
create policy "tasks_select" on public.tasks for select to authenticated using (true);
create policy "tasks_insert" on public.tasks for insert to authenticated with check (public.current_user_role() in ('admin','manager'));
create policy "tasks_update" on public.tasks for update to authenticated using (public.current_user_role() in ('admin','manager') or assigned_to = auth.uid());
create policy "tasks_delete" on public.tasks for delete to authenticated using (public.current_user_role() in ('admin','manager'));

-- MILESTONES
create policy "milestones_select" on public.milestones for select to authenticated using (true);
create policy "milestones_write"  on public.milestones for all    to authenticated using (public.current_user_role() in ('admin','manager'));

-- NOTIFICATIONS
create policy "notif_select" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notif_update" on public.notifications for update to authenticated using (user_id = auth.uid());
create policy "notif_insert" on public.notifications for insert to authenticated with check (public.current_user_role() in ('admin','manager'));

-- ACTIVITY LOGS
create policy "activity_select" on public.activity_logs for select to authenticated using (true);
create policy "activity_insert" on public.activity_logs for insert to authenticated with check (true);

-- ADMIN LOGINS
create policy "admin_logins_select" on public.admin_logins for select to authenticated using (public.current_user_role() = 'admin');
create policy "admin_logins_update" on public.admin_logins for update to authenticated using (user_id = auth.uid() or public.current_user_role() = 'admin');

-- MANAGER LOGINS
create policy "manager_logins_select" on public.manager_logins for select to authenticated using (user_id = auth.uid() or public.current_user_role() = 'admin');
create policy "manager_logins_update" on public.manager_logins for update to authenticated using (user_id = auth.uid() or public.current_user_role() = 'admin');

-- DEVELOPER LOGINS
create policy "developer_logins_select" on public.developer_logins for select to authenticated using (user_id = auth.uid() or public.current_user_role() = 'admin');
create policy "developer_logins_update" on public.developer_logins for update to authenticated using (user_id = auth.uid() or public.current_user_role() = 'admin');

-- ============================================================
-- FUNCTIONS: record_login / record_failed_login
-- ============================================================

create or replace function public.record_login(p_user_id uuid, p_role text)
returns void language plpgsql security definer as $$
begin
  if p_role = 'admin' then
    update public.admin_logins
    set last_login_at = now(), login_count = login_count + 1, failed_attempts = 0
    where user_id = p_user_id;
  elsif p_role = 'manager' then
    update public.manager_logins
    set last_login_at = now(), login_count = login_count + 1, failed_attempts = 0
    where user_id = p_user_id;
  elsif p_role = 'developer' then
    update public.developer_logins
    set last_login_at = now(), login_count = login_count + 1, failed_attempts = 0
    where user_id = p_user_id;
  end if;
end;
$$;

create or replace function public.record_failed_login(p_email text, p_role text)
returns void language plpgsql security definer as $$
begin
  if p_role = 'admin' then
    update public.admin_logins
    set failed_attempts = failed_attempts + 1,
        locked_until = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else locked_until end
    where email = p_email;
  elsif p_role = 'manager' then
    update public.manager_logins
    set failed_attempts = failed_attempts + 1,
        locked_until = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else locked_until end
    where email = p_email;
  elsif p_role = 'developer' then
    update public.developer_logins
    set failed_attempts = failed_attempts + 1,
        locked_until = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else locked_until end
    where email = p_email;
  end if;
end;
$$;

-- ============================================================
-- REALTIME
-- ============================================================

alter publication supabase_realtime add table public.projects;
alter publication supabase_realtime add table public.tasks;
alter publication supabase_realtime add table public.users;
alter publication supabase_realtime add table public.activity_logs;
alter publication supabase_realtime add table public.notifications;

-- ============================================================
-- SEED: auto-populate login rows from existing public.users
-- (run this section again any time you add new users)
-- ============================================================

insert into public.admin_logins (user_id, email)
select id, email from public.users where role = 'admin'
on conflict (email) do nothing;

insert into public.manager_logins (user_id, email)
select id, email from public.users where role = 'manager'
on conflict (email) do nothing;

insert into public.developer_logins (user_id, email)
select id, email from public.users where role = 'developer'
on conflict (email) do nothing;
