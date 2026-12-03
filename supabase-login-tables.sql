-- ============================================================
-- VISUAL TECH – SEPARATE LOGIN TABLES PER ROLE
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- Run AFTER supabase-schema.sql (depends on public.users)
-- ============================================================

-- ── 1. ADMIN LOGINS ─────────────────────────────────────────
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

-- ── 2. MANAGER LOGINS ───────────────────────────────────────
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

-- ── 3. DEVELOPER LOGINS ─────────────────────────────────────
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
-- TRIGGER FUNCTIONS: enforce correct role per table
-- (CHECK constraints cannot use subqueries in PostgreSQL)
-- ============================================================

create or replace function public.check_admin_login_role()
returns trigger language plpgsql as $$
declare v_role text;
begin
  select role into v_role from public.users where id = new.user_id;
  if v_role <> 'admin' then
    raise exception 'user_id % does not have role admin (has: %)', new.user_id, v_role;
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
    raise exception 'user_id % does not have role manager (has: %)', new.user_id, v_role;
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
    raise exception 'user_id % does not have role developer (has: %)', new.user_id, v_role;
  end if;
  return new;
end;
$$;

-- Attach triggers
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
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.admin_logins     enable row level security;
alter table public.manager_logins   enable row level security;
alter table public.developer_logins enable row level security;

-- Admin logins: only admins can read
create policy "admin_logins_select" on public.admin_logins
  for select to authenticated
  using (public.current_user_role() = 'admin');

create policy "admin_logins_update" on public.admin_logins
  for update to authenticated
  using (user_id = auth.uid() or public.current_user_role() = 'admin');

-- Manager logins: admins + the manager themselves
create policy "manager_logins_select" on public.manager_logins
  for select to authenticated
  using (user_id = auth.uid() or public.current_user_role() = 'admin');

create policy "manager_logins_update" on public.manager_logins
  for update to authenticated
  using (user_id = auth.uid() or public.current_user_role() = 'admin');

-- Developer logins: admins + the developer themselves
create policy "developer_logins_select" on public.developer_logins
  for select to authenticated
  using (user_id = auth.uid() or public.current_user_role() = 'admin');

create policy "developer_logins_update" on public.developer_logins
  for update to authenticated
  using (user_id = auth.uid() or public.current_user_role() = 'admin');

-- ============================================================
-- FUNCTION: record_login(p_user_id, p_role)
-- ============================================================
create or replace function public.record_login(p_user_id uuid, p_role text)
returns void language plpgsql security definer as $$
begin
  if p_role = 'admin' then
    update public.admin_logins
    set last_login_at   = now(),
        login_count     = login_count + 1,
        failed_attempts = 0
    where user_id = p_user_id;

  elsif p_role = 'manager' then
    update public.manager_logins
    set last_login_at   = now(),
        login_count     = login_count + 1,
        failed_attempts = 0
    where user_id = p_user_id;

  elsif p_role = 'developer' then
    update public.developer_logins
    set last_login_at   = now(),
        login_count     = login_count + 1,
        failed_attempts = 0
    where user_id = p_user_id;
  end if;
end;
$$;

-- ============================================================
-- FUNCTION: record_failed_login(p_email, p_role)
-- Locks account for 15 min after 5 failed attempts
-- ============================================================
create or replace function public.record_failed_login(p_email text, p_role text)
returns void language plpgsql security definer as $$
begin
  if p_role = 'admin' then
    update public.admin_logins
    set failed_attempts = failed_attempts + 1,
        locked_until    = case when failed_attempts + 1 >= 5
                               then now() + interval '15 minutes'
                               else locked_until end
    where email = p_email;

  elsif p_role = 'manager' then
    update public.manager_logins
    set failed_attempts = failed_attempts + 1,
        locked_until    = case when failed_attempts + 1 >= 5
                               then now() + interval '15 minutes'
                               else locked_until end
    where email = p_email;

  elsif p_role = 'developer' then
    update public.developer_logins
    set failed_attempts = failed_attempts + 1,
        locked_until    = case when failed_attempts + 1 >= 5
                               then now() + interval '15 minutes'
                               else locked_until end
    where email = p_email;
  end if;
end;
$$;

-- ============================================================
-- SEED: auto-populate from existing public.users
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
