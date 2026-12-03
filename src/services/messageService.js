import { supabase } from '../lib/supabase';

export const messageService = {
  async getForUser(userId, limit = 50) {
    const { data, error } = await supabase
      .from('messages')
      .select('*, sender:users!messages_from_user_fkey(id, full_name, profile_image)')
      .eq('to_user', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data.map(m => ({ ...m, from_name: m.sender?.full_name ?? 'System', from_image: m.sender?.profile_image }));
  },

  async markRead(id) {
    const { error } = await supabase.from('messages').update({ read: true }).eq('id', id);
    if (error) throw error;
  },

  async send({ from_user, to_user, type, subject, body }) {
    const { data, error } = await supabase
      .from('messages')
      .insert([{ from_user, to_user, type, subject, body }])
      .select().single();
    if (error) throw error;
    return data;
  },

  subscribe(userId, callback) {
    return supabase
      .channel(`messages-${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `to_user=eq.${userId}` }, callback)
      .subscribe();
  },
};
