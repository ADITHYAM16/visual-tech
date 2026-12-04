import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useNotifications(userId) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);
    setNotifications(data ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetch(); }, [fetch]);

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`notif-${userId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'notifications',
        filter: `user_id=eq.${userId}`,
      }, () => fetch())
      .subscribe();
    return () => channel.unsubscribe();
  }, [userId, fetch]);

  async function markRead(id) {
    await supabase.from('notifications').update({ read_status: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_status: true } : n));
  }

  async function markAllRead() {
    await supabase.from('notifications').update({ read_status: true }).eq('user_id', userId).eq('read_status', false);
    setNotifications(prev => prev.map(n => ({ ...n, read_status: true })));
  }

  const unreadCount = notifications.filter(n => !n.read_status).length;

  return { notifications, loading, unreadCount, markRead, markAllRead, refetch: fetch };
}
