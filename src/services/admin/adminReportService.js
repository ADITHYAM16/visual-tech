import { supabase } from '../../lib/supabase';

export const adminReportService = {
  async generateUserReport({ startDate, endDate } = {}) {
    let q = supabase
      .from('users')
      .select('id, full_name, email, role, employee_id, account_status, two_fa_enabled, last_active, created_at')
      .order('created_at', { ascending: false });
    if (startDate) q = q.gte('created_at', startDate);
    if (endDate) q = q.lte('created_at', endDate);
    const { data, error } = await q;
    if (error) throw error;
    return data;
  },

  async generateProjectReport({ startDate, endDate, status } = {}) {
    let q = supabase
      .from('projects')
      .select(`
        id, project_name, project_code, status, progress, priority,
        start_date, deadline, team_size, created_at,
        manager:users!projects_project_manager_id_fkey(full_name)
      `)
      .order('created_at', { ascending: false });
    if (startDate) q = q.gte('created_at', startDate);
    if (endDate) q = q.lte('created_at', endDate);
    if (status) q = q.eq('status', status);
    const { data, error } = await q;
    if (error) throw error;
    return data.map(p => ({ ...p, manager_name: p.manager?.full_name ?? 'Unassigned' }));
  },

  async generateTaskReport({ startDate, endDate, status, projectId, assigneeId } = {}) {
    let q = supabase
      .from('tasks')
      .select(`
        id, task_title, priority, status, start_date, due_date, created_at, updated_at,
        project:projects(project_name),
        assignee:users!tasks_assigned_to_fkey(full_name)
      `)
      .order('created_at', { ascending: false });
    if (startDate) q = q.gte('created_at', startDate);
    if (endDate) q = q.lte('created_at', endDate);
    if (status) q = q.eq('status', status);
    if (projectId) q = q.eq('project_id', projectId);
    if (assigneeId) q = q.eq('assigned_to', assigneeId);
    const { data, error } = await q;
    if (error) throw error;
    return data.map(t => ({
      ...t,
      project_name: t.project?.project_name ?? '—',
      assignee_name: t.assignee?.full_name ?? 'Unassigned',
    }));
  },

  async generateProductivityReport({ startDate, endDate } = {}) {
    const { data, error } = await supabase
      .from('developer_productivity')
      .select('*')
      .order('completion_rate', { ascending: false });
    if (error) throw error;
    return data;
  },

  async generateOverdueReport() {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        id, task_title, priority, status, due_date,
        project:projects(project_name),
        assignee:users!tasks_assigned_to_fkey(full_name, email)
      `)
      .lt('due_date', today)
      .not('status', 'eq', 'Completed')
      .order('due_date', { ascending: true });
    if (error) throw error;
    return data.map(t => ({
      ...t,
      project_name: t.project?.project_name ?? '—',
      assignee_name: t.assignee?.full_name ?? 'Unassigned',
      assignee_email: t.assignee?.email ?? '—',
    }));
  },

  async generateActivityReport({ startDate, endDate } = {}) {
    let q = supabase
      .from('activity_logs')
      .select('*, users(full_name, role)')
      .order('created_at', { ascending: false });
    if (startDate) q = q.gte('created_at', startDate);
    if (endDate) q = q.lte('created_at', endDate);
    const { data, error } = await q;
    if (error) throw error;
    return data.map(a => ({ ...a, user_name: a.users?.full_name ?? 'System', user_role: a.users?.role }));
  },

  async generateWorkloadReport() {
    const { data, error } = await supabase
      .from('team_workload')
      .select('*')
      .order('active_tasks', { ascending: false });
    if (error) throw error;
    return data;
  },

  // Convert array of objects to CSV string
  toCSV(rows) {
    if (!rows?.length) return '';
    const headers = Object.keys(rows[0]).filter(k => !['users', 'project', 'assignee', 'creator', 'manager'].includes(k));
    const lines = [headers.join(',')];
    rows.forEach(row => {
      lines.push(headers.map(h => {
        const v = row[h] ?? '';
        const s = String(v).replace(/"/g, '""');
        return s.includes(',') || s.includes('\n') ? `"${s}"` : s;
      }).join(','));
    });
    return lines.join('\n');
  },

  downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  },
};
