import { supabase } from '../lib/supabase';

export const activityService = {
  async getAll(limit = 50) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*, users(full_name)')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data.map(a => ({ ...a, user: a.users?.full_name ?? 'System' }));
  },

  async getByUser(userId, limit = 20) {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*, users(full_name)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data.map(a => ({ ...a, user: a.users?.full_name ?? 'System' }));
  },

  async log(userId, action, entityType, entityId = null, entityName = null) {
    const { error } = await supabase.from('activity_logs').insert([{
      user_id: userId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      entity_name: entityName,
    }]);
    if (error) console.error('Activity log error:', error);
  },

  subscribe(callback) {
    return supabase
      .channel('activity-changes')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_logs' }, callback)
      .subscribe();
  },
};
