-- ============================================================
-- VISUAL TECH – AUTH PATCH
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Allow service role (used by supabaseAdmin) to insert into login tables
-- when Admin creates new users via UserManagement

create policy "admin_logins_insert" on public.admin_logins
  for insert to authenticated
  with check (public.current_user_role() = 'admin');

create policy "manager_logins_insert" on public.manager_logins
  for insert to authenticated
  with check (public.current_user_role() = 'admin');

create policy "developer_logins_insert" on public.developer_logins
  for insert to authenticated
  with check (public.current_user_role() = 'admin');

-- Allow users_insert via service role (supabaseAdmin bypasses RLS anyway,
-- but this ensures anon/authenticated paths are also safe)
-- No change needed — service_role bypasses RLS by default.

-- Ensure record_login and record_failed_login are accessible
-- (security definer functions already bypass RLS — no change needed)

-- ── Supabase Auth redirect URL ───────────────────────────────
-- Go to: Supabase Dashboard → Authentication → URL Configuration
-- Add to "Redirect URLs":
--   http://localhost:5173/reset-password
--   https://your-production-domain.com/reset-password
