import { supabase } from '../../lib/supabase';

export const adminActivityService = {
  async getAll({ entityType = null, userId = null, search = '', page = 0, pageSize = 30 } = {}) {
    let q = supabase
      .from('activity_logs')
      .select('*, users(id, full_name, profile_image, role)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(page * pageSize, (page + 1) * pageSize - 1);

    if (entityType) q = q.eq('entity_type', entityType);
    if (userId) q = q.eq('user_id', userId);
    if (search) q = q.or(`action.ilike.%${search}%,entity_name.ilike.%${search}%`);

    const { data, error, count } = await q;
    if (error) throw error;
    return {
      logs: data.map(a => ({
        ...a,
        user_name: a.users?.full_name ?? 'System',
        user_image: a.users?.profile_image,
        user_role: a.users?.role,
      })),
      total: count ?? 0,
    };
  },

  async getEntityTypes() {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('entity_type')
      .not('entity_type', 'is', null);
    if (error) return [];
    const types = [...new Set(data.map(a => a.entity_type).filter(Boolean))];
    return types;
  },

  subscribe(callback) {
    return supabase
      .channel('admin-activity')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_logs' }, callback)
      .subscribe();
  },
};
