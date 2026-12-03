import { supabase } from '../../lib/supabase';
import { supabaseAdmin } from '../../lib/supabaseAdmin';
import { activityService } from '../activityService';

export const adminProjectService = {
  async getAll({ status = null, managerId = null, search = '' } = {}) {
    let q = supabase
      .from('projects')
      .select(`
        id, project_name, description, project_code, status, progress,
        priority, start_date, deadline, team_size, created_at, updated_at,
        project_manager_id,
        manager:users!projects_project_manager_id_fkey(id, full_name, email)
      `)
      .order('created_at', { ascending: false });

    if (status) q = q.eq('status', status);
    if (managerId) q = q.eq('project_manager_id', managerId);
    if (search) q = q.ilike('project_name', `%${search}%`);

    const { data, error } = await q;
    if (error) throw error;
    return data.map(p => ({ ...p, manager_name: p.manager?.full_name ?? 'Unassigned' }));
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        *,
        manager:users!projects_project_manager_id_fkey(id, full_name, email),
        tasks(id, task_title, status, priority, assigned_to),
        project_members(user_id, users(id, full_name, role, profile_image))
      `)
      .eq('id', id)
      .single();
    if (error) throw error;
    return {
      ...data,
      manager_name: data.manager?.full_name ?? 'Unassigned',
      total_tasks: data.tasks?.length ?? 0,
      completed_tasks: data.tasks?.filter(t => t.status === 'Completed').length ?? 0,
      members: data.project_members?.map(pm => pm.users) ?? [],
    };
  },

  async create(payload, actorId) {
    const { data, error } = await supabase
      .from('projects')
      .insert([{ ...payload, updated_at: new Date().toISOString() }])
      .select()
      .single();
    if (error) throw error;
    await activityService.log(actorId, 'Created project', 'project', data.id);
    return data;
  },

  async update(id, payload, actorId) {
    const { data, error } = await supabase
      .from('projects')
      .update({ ...payload, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    await activityService.log(actorId, 'Updated project', 'project', id);
    return data;
  },

  async archive(id, actorId) {
    return this.update(id, { status: 'Archived' }, actorId);
  },

  async delete(id, actorId) {
    await activityService.log(actorId, 'Deleted project', 'project', id);
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw error;
  },

  async getManagers() {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name, email')
      .eq('role', 'manager')
      .eq('account_status', 'active')
      .order('full_name');
    if (error) throw error;
    return data;
  },

  async addMember(projectId, userId) {
    const { error } = await supabase
      .from('project_members')
      .insert([{ project_id: projectId, user_id: userId }]);
    if (error && !error.message.includes('duplicate')) throw error;
  },

  async removeMember(projectId, userId) {
    const { error } = await supabase
      .from('project_members')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', userId);
    if (error) throw error;
  },

  subscribe(callback) {
    return supabase
      .channel('admin-projects')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, callback)
      .subscribe();
  },
};
