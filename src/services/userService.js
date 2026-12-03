import { supabase } from '../lib/supabase';
import { supabaseAdmin } from '../lib/supabaseAdmin';

export const userService = {
  async getAll() {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, role, employee_id, profile_image, account_status, two_fa_enabled, last_active, created_at')
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, role, employee_id, profile_image, account_status, two_fa_enabled, last_active')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async getByRole(role) {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, role, employee_id, profile_image, account_status, two_fa_enabled, last_active')
      .eq('role', role)
      .order('full_name');
    if (error) throw error;
    return data;
  },

  // Admin creates developer/manager/admin accounts (requires service role key)
  async createUser({ full_name, email, password, role, employee_id }) {
    // 1. Create Supabase Auth user (email pre-confirmed)
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (authError) throw authError;

    const userId = authData.user.id;

    // 2. Insert profile into public.users
    const { data, error: profileError } = await supabaseAdmin
      .from('users')
      .insert({ id: userId, full_name, email, role, employee_id: employee_id || null, account_status: 'active' })
      .select()
      .single();

    if (profileError) {
      // Orphan prevention: delete the auth user if profile insert fails
      await supabaseAdmin.auth.admin.deleteUser(userId).catch(() => {});
      throw profileError;
    }

    // 3. Seed the role-specific login table (best-effort)
    const loginTable = { admin: 'admin_logins', manager: 'manager_logins', developer: 'developer_logins' }[role];
    if (loginTable) {
      try {
        await supabaseAdmin.from(loginTable).insert({ user_id: userId, email });
      } catch (_) { /* non-critical */ }
    }

    return data;
  },

  async uploadProfileImage(userId, file) {
    const ext = file.name.split('.').pop();
    const path = `avatars/${userId}.${ext}`;
    const { error: upErr } = await supabase.storage.from('profiles').upload(path, file, { upsert: true });
    if (upErr) throw upErr;
    const { data: { publicUrl } } = supabase.storage.from('profiles').getPublicUrl(path);
    return this.update(userId, { profile_image: publicUrl });
  },

  async update(id, payload) {
    const { data, error } = await supabase
      .from('users')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    return this.update(id, { account_status: newStatus });
  },

  // Permanently deletes user from public.users + Supabase Auth
  async deleteUser(id) {
    // Delete profile first (cascade removes login table rows)
    const { error: profileError } = await supabaseAdmin
      .from('users')
      .delete()
      .eq('id', id);
    if (profileError) throw profileError;

    // Delete from Supabase Auth
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);
    if (authError) throw authError;
  },

  subscribe(callback) {
    return supabase
      .channel('users-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, callback)
      .subscribe();
  },
};
