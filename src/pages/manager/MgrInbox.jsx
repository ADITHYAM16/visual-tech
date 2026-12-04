import { useState, useEffect, useRef } from 'react';
import { Send, RefreshCw, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { chatService } from '../../services/chatService';

const ROLE_COLOR = {
  admin:   'bg-[#FDECEE] text-[#A8242F]',
  manager: 'bg-[#F0ECFF] text-[#4B3C8F]',
  default: 'bg-[#EBF4FE] text-[#1E40AF]',
};

export default function MgrInbox() {
  const { user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [selected, setSelected]           = useState(null);   // { convId, otherUser }
  const [messages, setMessages]           = useState([]);
  const [msgLoading, setMsgLoading]       = useState(false);
  const [reply, setReply]                 = useState('');
  const [filter, setFilter]               = useState('All');
  const bottomRef = useRef(null);

  // ── load conversation list ──────────────────────────────────
  async function loadConversations() {
    setLoading(true);
    const { data: memberships } = await supabase
      .from('conversation_members')
      .select('conversation_id')
      .eq('user_id', user.id);

    const ids = (memberships ?? []).map(m => m.conversation_id);
    if (!ids.length) { setConversations([]); setLoading(false); return; }

    const { data: convs } = await supabase
      .from('conversations')
      .select('id, name, is_group, created_at, conversation_messages(id, body, created_at, sender_id)')
      .in('id', ids)
      .order('created_at', { ascending: false });

    // For each conv fetch the other member via security definer RPC (bypasses RLS)
    const enriched = await Promise.all((convs ?? []).map(async c => {
      let otherUser = null;
      try {
        const { data: otherId } = await supabase.rpc('get_conversation_other_member', {
          p_conv_id: c.id,
          p_user_id: user.id,
        });
        if (otherId) {
          const { data } = await supabase
            .from('users')
            .select('id, full_name, profile_image, role')
            .eq('id', otherId)
            .single();
          otherUser = data;
        }
      } catch (_) {}

      const msgs = (c.conversation_messages ?? []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      const lastMsg = msgs[0] ?? null;
      const unreadCount = msgs.filter(m => m.sender_id !== user.id).length;
      return { ...c, otherUser, lastMsg, unreadCount };
    }));

    setConversations(enriched);
    setLoading(false);
  }

  useEffect(() => { if (user?.id) loadConversations(); }, [user?.id]);

  // Realtime: refresh list on new message
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`mgr-inbox-list-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversation_messages' },
        () => loadConversations())
      .subscribe();
    return () => channel.unsubscribe();
  }, [user?.id]);

  // ── open a conversation ─────────────────────────────────────
  async function openConv(conv) {
    setSelected(conv);
    setMsgLoading(true);
    const msgs = await chatService.getMessages(conv.id);
    setMessages(msgs);
    setMsgLoading(false);
  }

  // Realtime messages in open conversation
  useEffect(() => {
    if (!selected?.id) return;
    const channel = chatService.subscribeToConversation(selected.id, async () => {
      const msgs = await chatService.getMessages(selected.id);
      setMessages(msgs);
    });
    return () => channel.unsubscribe();
  }, [selected?.id]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // ── send reply ──────────────────────────────────────────────
  async function sendReply() {
    if (!reply.trim() || !selected) return;
    const body = reply.trim();
    setReply('');
    // Optimistic
    const opt = {
      id: `opt-${Date.now()}`, conversation_id: selected.id,
      sender_id: user.id, body, created_at: new Date().toISOString(),
      sender: { id: user.id, full_name: user.full_name, profile_image: user.profile_image },
    };
    setMessages(prev => [...prev, opt]);
    try {
      await chatService.sendMessage(selected.id, user.id, body);
      const msgs = await chatService.getMessages(selected.id);
      setMessages(msgs);
      loadConversations();
    } catch {
      setMessages(prev => prev.filter(m => m.id !== opt.id));
    }
  }

  // ── filter ──────────────────────────────────────────────────
  const filters = ['All', 'Admin', 'Manager'];
  const filtered = conversations.filter(c => {
    if (filter === 'All') return true;
    return c.otherUser?.role?.toLowerCase() === filter.toLowerCase();
  });

  const totalUnread = conversations.reduce((sum, c) => sum + (c.unreadCount ?? 0), 0);

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Inbox</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Messages from admin and team</p>
        </div>
        <div className="flex items-center gap-2">
          {totalUnread > 0 && (
            <span className="px-3 py-1 rounded-full bg-[#FDECF4] text-[#9D1D5D] font-jakarta text-sm font-semibold tabular-nums">
              {totalUnread} unread
            </span>
          )}
          <button onClick={loadConversations} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg font-jakarta text-xs font-semibold transition-colors ${filter === f ? 'bg-[#6554E8] text-white' : 'bg-white border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]'}`}>
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Conversation list */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#ECECF1] flex flex-col divide-y divide-[#ECECF1]">
          {loading ? (
            <div className="p-4 flex flex-col gap-3">
              {[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-[#F9F9FB] rounded-lg animate-pulse" />)}
            </div>
          ) : !filtered.length ? (
            <p className="py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No messages.</p>
          ) : filtered.map(conv => {
            const other = conv.otherUser;
            const roleColor = ROLE_COLOR[other?.role] ?? ROLE_COLOR.default;
            const isActive = selected?.id === conv.id;
            return (
              <button key={conv.id} onClick={() => openConv(conv)}
                className={`w-full text-left p-4 flex items-start gap-3 hover:bg-[#F9F9FB] transition-colors ${isActive ? 'bg-[#F0ECFF]' : ''}`}>
                {other?.profile_image
                  ? <img src={other.profile_image} className="w-9 h-9 rounded-full object-cover shrink-0" alt="" />
                  : <span className="w-9 h-9 rounded-full bg-[#F0ECFF] text-[#6554E8] font-jakarta text-xs font-bold flex items-center justify-center shrink-0">{other?.full_name?.[0] ?? '?'}</span>
                }
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-jakarta text-sm font-semibold text-[#252533] truncate">{other?.full_name ?? 'Unknown'}</span>
                    {conv.lastMsg && (
                      <span className="font-jakarta text-[11px] text-[#6E6E7A] shrink-0">
                        {new Date(conv.lastMsg.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                  <span className={`inline-block px-2 py-0.5 rounded-full font-jakarta text-[10px] font-semibold mt-0.5 capitalize ${roleColor}`}>
                    {other?.role ?? 'Unknown'}
                  </span>
                  {conv.lastMsg && (
                    <p className="font-jakarta text-xs text-[#6E6E7A] mt-1 line-clamp-1">{conv.lastMsg.body}</p>
                  )}
                </div>
                {conv.unreadCount > 0 && <span className="w-2 h-2 rounded-full bg-[#EB4D9B] shrink-0 mt-1.5" />}
              </button>
            );
          })}
        </div>

        {/* Message thread */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#ECECF1] flex flex-col" style={{ minHeight: 400 }}>
          {selected ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-[#ECECF1] flex items-center gap-3 shrink-0">
                {selected.otherUser?.profile_image
                  ? <img src={selected.otherUser.profile_image} className="w-10 h-10 rounded-full object-cover" alt="" />
                  : <span className="w-10 h-10 rounded-full bg-[#F0ECFF] text-[#6554E8] font-jakarta text-sm font-bold flex items-center justify-center">{selected.otherUser?.full_name?.[0]}</span>
                }
                <div>
                  <p className="font-jakarta font-semibold text-[#252533]">{selected.otherUser?.full_name}</p>
                  <p className="font-jakarta text-xs text-[#6E6E7A] capitalize">{selected.otherUser?.role}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
                {msgLoading && <div className="flex flex-col gap-2">{[...Array(3)].map((_, i) => <div key={i} className={`h-10 rounded-2xl bg-[#F0ECFF] animate-pulse ${i % 2 === 0 ? 'w-2/3' : 'w-1/2 self-end'}`} />)}</div>}
                {!msgLoading && !messages.length && <p className="text-center font-jakarta text-sm text-[#6E6E7A] mt-8">No messages yet.</p>}
                {messages.map(msg => {
                  const isMine = msg.sender_id === user.id;
                  return (
                    <div key={msg.id} className={`flex gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
                      {!isMine && (
                        msg.sender?.profile_image
                          ? <img src={msg.sender.profile_image} className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5" alt="" />
                          : <div className="w-7 h-7 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta text-[10px] font-bold text-[#6554E8] shrink-0 mt-0.5">{msg.sender?.full_name?.[0]}</div>
                      )}
                      <div className={`max-w-[72%] flex flex-col gap-0.5 ${isMine ? 'items-end' : 'items-start'}`}>
                        {!isMine && <span className="font-jakarta text-[10px] text-[#6E6E7A] px-1">{msg.sender?.full_name}</span>}
                        <div className={`px-3.5 py-2 rounded-2xl font-jakarta text-sm leading-snug ${isMine ? 'bg-[#6554E8] text-white rounded-tr-sm' : 'bg-[#F4F4F8] text-[#252533] rounded-tl-sm'}`}>
                          {msg.body}
                        </div>
                        <span className="font-jakarta text-[10px] text-[#6E6E7A] px-1 flex items-center gap-1">
                          {new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          {isMine && <CheckCheck size={10} className="text-[#6554E8]" />}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Reply box */}
              <div className="p-4 border-t border-[#ECECF1] flex gap-2 shrink-0">
                <input value={reply} onChange={e => setReply(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendReply()}
                  placeholder="Type a reply…"
                  className="flex-1 px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]"
                />
                <button onClick={sendReply} disabled={!reply.trim()}
                  className="p-2.5 rounded-lg bg-[#6554E8] text-white hover:bg-[#4B3C8F] disabled:opacity-40 transition-colors">
                  <Send size={16} />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
              <span className="text-4xl">📬</span>
              <p className="font-jakarta font-semibold text-[#252533]">Select a message</p>
              <p className="font-jakarta text-sm text-[#6E6E7A]">Click on a conversation from the list to read it here.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
