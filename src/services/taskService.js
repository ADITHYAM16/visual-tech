import { supabase } from '../lib/supabase';

export const taskService = {
  async getAll() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, projects(project_name), assignee:users!tasks_assigned_to_fkey(full_name)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data.map(t => ({
      ...t,
      project: t.projects?.project_name ?? '',
      assignee: t.assignee?.full_name ?? '',
    }));
  },

  async getByAssignee(userId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, projects(project_name), assignee:users!tasks_assigned_to_fkey(full_name)')
      .eq('assigned_to', userId)
      .order('due_date', { ascending: true });
    if (error) throw error;
    return data.map(t => ({
      ...t,
      project: t.projects?.project_name ?? '',
      assignee: t.assignee?.full_name ?? '',
    }));
  },

  async getByProject(projectId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, assignee:users!tasks_assigned_to_fkey(full_name)')
      .eq('project_id', projectId)
      .order('due_date', { ascending: true });
    if (error) throw error;
    return data.map(t => ({ ...t, assignee: t.assignee?.full_name ?? '' }));
  },

  async create(payload) {
    const { data, error } = await supabase
      .from('tasks')
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, payload) {
    const { data, error } = await supabase
      .from('tasks')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateStatus(id, status) {
    return this.update(id, { status });
  },

  async delete(id) {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw error;
  },

  subscribe(callback) {
    return supabase
      .channel('tasks-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, callback)
      .subscribe();
  },
};
