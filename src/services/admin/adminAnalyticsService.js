import { supabase } from '../../lib/supabase';

export const adminAnalyticsService = {
  async getSummary() {
    const { data, error } = await supabase.from('admin_stats').select('*').single();
    if (error) throw error;
    return data;
  },

  async getTaskStatusDist() {
    const { data, error } = await supabase.from('tasks').select('status');
    if (error) throw error;
    const counts = {};
    data.forEach(t => { counts[t.status] = (counts[t.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  },

  async getProjectStatusDist() {
    const { data, error } = await supabase.from('projects').select('status');
    if (error) throw error;
    const counts = {};
    data.forEach(p => { counts[p.status] = (counts[p.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  },

  async getUserRoleDist() {
    const { data, error } = await supabase.from('users').select('role');
    if (error) throw error;
    const counts = {};
    data.forEach(u => { counts[u.role] = (counts[u.role] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  },

  async getDeveloperProductivity() {
    const { data, error } = await supabase
      .from('developer_productivity')
      .select('*')
      .order('completion_rate', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getProjectProgress() {
    const { data, error } = await supabase
      .from('projects')
      .select('id, project_name, progress, status')
      .not('status', 'eq', 'Archived')
      .order('progress', { ascending: false });
    if (error) throw error;
    return data;
  },

  async getMonthlyActivity(months = 6) {
    const since = new Date();
    since.setMonth(since.getMonth() - months);
    const { data, error } = await supabase
      .from('activity_logs')
      .select('created_at')
      .gte('created_at', since.toISOString());
    if (error) return [];
    const counts = {};
    data.forEach(a => {
      const key = new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts).map(([month, count]) => ({ month, count }));
  },

  async getTeamWorkload() {
    const { data, error } = await supabase
      .from('team_workload')
      .select('*')
      .order('active_tasks', { ascending: false });
    if (error) throw error;
    return data;
  },
};
