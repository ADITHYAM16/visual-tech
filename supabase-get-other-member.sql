-- ============================================================
-- VISUAL TECH – GET OTHER CONVERSATION MEMBER (bypasses RLS)
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

create or replace function public.get_conversation_other_member(p_conv_id uuid, p_user_id uuid)
returns uuid
language sql
stable
security definer
as $$
  select user_id
  from public.conversation_members
  where conversation_id = p_conv_id
    and user_id <> p_user_id
  limit 1;
$$;
