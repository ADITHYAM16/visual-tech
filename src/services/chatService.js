import { supabase } from '../lib/supabase';

export const chatService = {

  /** Get or create a DM conversation between two users via RPC (bypasses RLS) */
  async getOrCreateDM(userA, userB) {
    const { data, error } = await supabase.rpc('get_or_create_dm', {
      p_user_a: userA,
      p_user_b: userB,
    });
    if (error) throw error;
    return data; // returns the conversation uuid
  },

  /** Create a group conversation */
  async createGroup(name, createdBy, memberIds) {
    const { data: conv, error: ce } = await supabase
      .from('conversations')
      .insert([{ name, is_group: true, created_by: createdBy }])
      .select('id')
      .single();
    if (ce) throw ce;

    const members = [...new Set([createdBy, ...memberIds])].map(uid => ({
      conversation_id: conv.id, user_id: uid,
    }));
    const { error: me } = await supabase.from('conversation_members').insert(members);
    if (me) throw me;

    return conv.id;
  },

  /** Get messages for a conversation */
  async getMessages(conversationId) {
    const { data, error } = await supabase
      .from('conversation_messages')
      .select('*, sender:users!conversation_messages_sender_id_fkey(id, full_name, profile_image)')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  /** Send a message */
  async sendMessage(conversationId, senderId, body) {
    const { error } = await supabase
      .from('conversation_messages')
      .insert([{ conversation_id: conversationId, sender_id: senderId, body }]);
    if (error) throw error;
  },

  /** Get the other member's user_id in a DM (security definer bypasses RLS) */
  async getOtherMember(convId, myUserId) {
    const { data, error } = await supabase.rpc('get_conversation_other_member', {
      p_conv_id: convId,
      p_user_id: myUserId,
    });
    if (error) throw error;
    return data; // uuid or null
  },

  /** List all conversations for a user */
  async getConversations(userId) {
    const { data: memberships, error } = await supabase
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', userId);
    if (error) throw error;
    const ids = (memberships ?? []).map(m => m.conversation_id);
    if (!ids.length) return [];

    const { data: convs, error: ce } = await supabase
      .from('conversations')
      .select('id, name, is_group, created_at, conversation_messages(id, body, created_at, sender_id)')
      .in('id', ids)
      .order('created_at', { ascending: false });
    if (ce) throw ce;

    return (convs ?? []).map(c => {
      const msgs = (c.conversation_messages ?? []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { ...c, lastMsg: msgs[0] ?? null, otherMembers: [] };
    });
  },

  /** Realtime subscription for new messages in a conversation */
  subscribeToConversation(conversationId, callback) {
    return supabase
      .channel(`conv-${conversationId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'conversation_messages',
        filter: `conversation_id=eq.${conversationId}`,
      }, callback)
      .subscribe();
  },
};
