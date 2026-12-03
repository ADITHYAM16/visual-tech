import { supabase } from '../../lib/supabase';

export const adminDashboardService = {
  async getStats() {
    const { data, error } = await supabase.from('admin_stats').select('*').single();
    if (error) throw error;
    return data;
  },

  async getRecentActivity(limit = 8) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*, users(full_name, profile_image)')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data.map(a => ({ ...a, user_name: a.users?.full_name ?? 'System', user_image: a.users?.profile_image }));
  },

  async getMonthlyProjects() {
    const { data, error } = await supabase
      .from('monthly_project_stats')
      .select('*')
      .order('month_date', { ascending: true })
      .limit(7);
    if (error) throw error;
    return data;
  },

  async getProjectStatusDist() {
    const { data, error } = await supabase
      .from('projects')
      .select('status');
    if (error) throw error;
    const counts = {};
    data.forEach(p => { counts[p.status] = (counts[p.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  },

  async getUserRoleDist() {
    const { data, error } = await supabase
      .from('users')
      .select('role');
    if (error) throw error;
    const counts = {};
    data.forEach(u => { counts[u.role] = (counts[u.role] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  },

  async getRecentUsers(limit = 5) {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, role, profile_image, account_status, two_fa_enabled, last_active, created_at')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  },

  async getLoginActivity() {
    // Aggregate last_login_at from all three login tables for last 7 days
    const since = new Date();
    since.setDate(since.getDate() - 6);
    const iso = since.toISOString();
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const counts = {};

    const tables = ['admin_logins', 'manager_logins', 'developer_logins'];
    await Promise.all(tables.map(async (tbl) => {
      const { data } = await supabase
        .from(tbl)
        .select('last_login_at')
        .gte('last_login_at', iso);
      (data ?? []).forEach(r => {
        if (!r.last_login_at) return;
        const d = days[new Date(r.last_login_at).getDay()];
        counts[d] = (counts[d] || 0) + 1;
      });
    }));

    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const label = days[d.getDay()];
      result.push({ day: label, logins: counts[label] || 0 });
    }
    return result;
  },
};
