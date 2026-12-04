import { supabase } from '../lib/supabase';

export const projectService = {
  async getAll() {
    const { data, error } = await supabase
      .from('projects')
      .select('*, users!projects_project_manager_id_fkey(full_name)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data.map(p => ({
      ...p,
      manager: p.users?.full_name ?? 'Unassigned',
    }));
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('projects')
      .select('*, users!projects_project_manager_id_fkey(full_name)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return { ...data, manager: data.users?.full_name ?? 'Unassigned' };
  },

  async create(payload) {
    const { data, error } = await supabase
      .from('projects')
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, payload) {
    const { data, error } = await supabase
      .from('projects')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw error;
  },

  async getByDeveloper(userId) {
    const { data, error } = await supabase
      .from('project_members')
      .select('projects(id, project_name, description, project_code, status, progress, deadline, team_size, start_date, project_manager_id, users!projects_project_manager_id_fkey(full_name))')
      .eq('user_id', userId);
    if (error) throw error;
    return data
      .map(pm => pm.projects)
      .filter(Boolean)
      .filter(p => p.status !== 'Archived')
      .map(p => ({ ...p, manager_name: p.users?.full_name ?? 'Unassigned' }));
  },

  // Realtime subscription
  subscribe(callback) {
    return supabase
      .channel('projects-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, callback)
      .subscribe();
  },
};
