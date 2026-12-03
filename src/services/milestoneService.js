import { supabase } from '../lib/supabase';

export const milestoneService = {
  async getAll() {
    const { data, error } = await supabase
      .from('milestones')
      .select('*, projects(project_name)')
      .order('target_date', { ascending: true });
    if (error) throw error;
    return data.map(m => ({ ...m, project: m.projects?.project_name ?? '' }));
  },

  async create(payload) {
    const { data, error } = await supabase
      .from('milestones')
      .insert([payload])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, payload) {
    const { data, error } = await supabase
      .from('milestones')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('milestones').delete().eq('id', id);
    if (error) throw error;
  },
};
