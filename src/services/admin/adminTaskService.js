import { supabase } from '../../lib/supabase';
import { activityService } from '../activityService';

export const adminTaskService = {
  async getAll({ status = null, priority = null, projectId = null, assigneeId = null, search = '', overdue = false } = {}) {
    let q = supabase
      .from('tasks')
      .select(`
        id, task_title, description, priority, status, start_date, due_date, created_at, updated_at,
        project_id, assigned_to, created_by,
        project:projects(id, project_name),
        assignee:users!tasks_assigned_to_fkey(id, full_name, profile_image),
        creator:users!tasks_created_by_fkey(id, full_name)
      `)
      .order('created_at', { ascending: false });

    if (status) q = q.eq('status', status);
    if (priority) q = q.eq('priority', priority);
    if (projectId) q = q.eq('project_id', projectId);
    if (assigneeId) q = q.eq('assigned_to', assigneeId);
    if (search) q = q.ilike('task_title', `%${search}%`);
    if (overdue) q = q.lt('due_date', new Date().toISOString().split('T')[0]).not('status', 'eq', 'Completed');

    const { data, error } = await q;
    if (error) throw error;
    return data.map(t => ({
      ...t,
      project_name: t.project?.project_name ?? '—',
      assignee_name: t.assignee?.full_name ?? 'Unassigned',
      assignee_image: t.assignee?.profile_image,
      creator_name: t.creator?.full_name ?? '—',
    }));
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        project:projects(id, project_name),
        assignee:users!tasks_assigned_to_fkey(id, full_name, email, profile_image),
        creator:users!tasks_created_by_fkey(id, full_name)
      `)
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async create(payload, actorId) {
    const { data, error } = await supabase
      .from('tasks')
      .insert([{ ...payload, created_by: actorId, updated_at: new Date().toISOString() }])
      .select()
      .single();
    if (error) throw error;
    await activityService.log(actorId, 'Created task', 'task', data.id);
    return data;
  },

  async update(id, payload, actorId) {
    const { data, error } = await supabase
      .from('tasks')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    if (payload.status) await activityService.log(actorId, `Task status → ${payload.status}`, 'task', id);
    else if (payload.assigned_to) await activityService.log(actorId, 'Reassigned task', 'task', id);
    else await activityService.log(actorId, 'Updated task', 'task', id);
    return data;
  },

  async delete(id, actorId) {
    await activityService.log(actorId, 'Deleted task', 'task', id);
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw error;
  },

  async getDevelopers() {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email, profile_image')
      .eq('role', 'developer')
      .eq('account_status', 'active')
      .order('full_name');
    if (error) throw error;
    return data;
  },

  async getProjects() {
    const { data, error } = await supabase
      .from('projects')
      .select('id, project_name')
      .not('status', 'eq', 'Archived')
      .order('project_name');
    if (error) throw error;
    return data;
  },

  subscribe(callback) {
    return supabase
      .channel('admin-tasks')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, callback)
      .subscribe();
  },
};
