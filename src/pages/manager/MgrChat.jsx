import { useState, useEffect, useRef } from 'react';
import { Send, RefreshCw, CheckCheck, MessageSquare, Users, Plus, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { chatService } from '../../services/chatService';

// ── ChatPane ─────────────────────────────────────────────────
function ChatPane({ conversationId, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendError, setSendError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!conversationId) return;
    setLoading(true); setSendError(null);
    chatService.getMessages(conversationId).then(msgs => {
      setMessages(msgs); setLoading(false);
    }).catch(err => { setSendError(err.message); setLoading(false); });
    const ch = chatService.subscribeToConversation(conversationId, async () => {
      setMessages(await chatService.getMessages(conversationId));
    });
    return () => ch.unsubscribe();
  }, [conversationId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function send() {
    const body = text.trim(); if (!body) return;
    setSendError(null); setText('');
    const opt = { id: `opt-${Date.now()}`, conversation_id: conversationId, sender_id: currentUser.id, body, created_at: new Date().toISOString(), sender: { id: currentUser.id, full_name: currentUser.full_name, profile_image: currentUser.profile_image } };
    setMessages(prev => [...prev, opt]);
    try {
      await chatService.sendMessage(conversationId, currentUser.id, body);
      setMessages(await chatService.getMessages(conversationId));
    } catch (err) {
      setSendError(err.message ?? 'Failed to send.');
      setMessages(prev => prev.filter(m => m.id !== opt.id));
    }
  }

  if (!conversationId) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
      <MessageSquare size={36} className="text-[#6554E8]/30" />
      <p className="font-jakarta font-semibold text-[#252533]">Select a conversation</p>
      <p className="font-jakarta text-sm text-[#6E6E7A]">Pick a chat from the list or start a new one.</p>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
        {loading && <div className="flex flex-col gap-2">{[...Array(3)].map((_, i) => <div key={i} className={`h-10 rounded-2xl bg-[#F0ECFF] animate-pulse ${i % 2 === 0 ? 'w-2/3' : 'w-1/2 self-end'}`} />)}</div>}
        {!loading && !messages.length && <p className="text-center font-jakarta text-sm text-[#6E6E7A] mt-8">No messages yet.</p>}
        {sendError && <p className="text-center font-jakarta text-xs text-[#A8242F] bg-[#FDECEE] rounded-lg px-3 py-2">{sendError}</p>}
        {messages.map(msg => {
          const isMine = msg.sender_id === currentUser.id;
          return (
            <div key={msg.id} className={`flex gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
              {!isMine && (msg.sender?.profile_image
                ? <img src={msg.sender.profile_image} className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5" alt="" />
                : <div className="w-8 h-8 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta text-xs font-bold text-[#6554E8] shrink-0 mt-0.5">{msg.sender?.full_name?.[0]}</div>
              )}
              <div className={`max-w-[70%] flex flex-col gap-0.5 ${isMine ? 'items-end' : 'items-start'}`}>
                {!isMine && <span className="font-jakarta text-[11px] text-[#6E6E7A] px-1">{msg.sender?.full_name}</span>}
                <div className={`px-3.5 py-2.5 rounded-2xl font-jakarta text-sm leading-snug ${isMine ? 'bg-[#6554E8] text-white rounded-tr-sm' : 'bg-[#F4F4F8] text-[#252533] rounded-tl-sm'}`}>{msg.body}</div>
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
      <div className="p-4 border-t border-[#ECECF1] flex gap-2 shrink-0 bg-white">
        <input value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Type a message…"
          className="flex-1 px-4 py-2.5 rounded-xl border border-[#ECECF1] bg-white font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]"
        />
        <button onClick={send} disabled={!text.trim()} className="p-2.5 rounded-xl bg-[#6554E8] text-white hover:bg-[#4B3C8F] disabled:opacity-40 transition-colors shrink-0">
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}

// ── NewGroupModal ─────────────────────────────────────────────
function NewGroupModal({ developers, currentUser, onCreated, onClose }) {
  const [name, setName] = useState('');
  const [selected, setSelected] = useState([]);
  const [creating, setCreating] = useState(false);

  async function create() {
    if (!name.trim() || !selected.length) return;
    setCreating(true);
    try {
      const convId = await chatService.createGroup(name.trim(), currentUser.id, selected);
      onCreated(convId);
    } finally { setCreating(false); }
  }

  function toggle(id) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm flex flex-col gap-4 p-5" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <p className="font-jakarta font-semibold text-[#252533]">New Group</p>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[#F0ECFF] text-[#6E6E7A]"><X size={15} /></button>
        </div>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Group name…"
          className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
        <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
          <p className="font-jakarta text-xs text-[#6E6E7A] mb-1">Select developers:</p>
          {developers.map(dev => {
            const sel = selected.includes(dev.id);
            return (
              <button key={dev.id} onClick={() => toggle(dev.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${sel ? 'bg-[#F0ECFF] border border-[#6554E8]' : 'hover:bg-[#F9F9FB] border border-transparent'}`}>
                {dev.profile_image
                  ? <img src={dev.profile_image} className="w-7 h-7 rounded-full object-cover shrink-0" alt="" />
                  : <div className="w-7 h-7 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta text-xs font-bold text-[#6554E8] shrink-0">{dev.full_name?.[0]}</div>
                }
                <span className="font-jakarta text-sm text-[#252533]">{dev.full_name}</span>
                {sel && <span className="ml-auto text-[#6554E8]">✓</span>}
              </button>
            );
          })}
        </div>
        <button onClick={create} disabled={creating || !name.trim() || !selected.length}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#6554E8] text-white font-jakarta text-sm font-semibold disabled:opacity-40 hover:bg-[#4B3C8F] transition-colors">
          <Plus size={15} /> {creating ? 'Creating…' : 'Create Group'}
        </button>
      </div>
    </div>
  );
}

// ── MgrChat ───────────────────────────────────────────────────
export default function MgrChat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeConvId, setActiveConvId] = useState(null);
  const [developers, setDevelopers] = useState([]);
  const [showDevList, setShowDevList] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [opening, setOpening] = useState(false);

  // Load developers
  useEffect(() => {
    supabase.from('users').select('id, full_name, profile_image, role')
      .eq('role', 'developer').order('full_name')
      .then(({ data }) => setDevelopers(data ?? []));
  }, []);

  // Load conversations with correct names via RPC
  async function loadConversations() {
    setLoading(true);
    const convs = await chatService.getConversations(user.id);
    const enriched = await Promise.all(convs.map(async c => {
      if (!c.is_group) {
        try {
          const { data: otherId } = await supabase.rpc('get_conversation_other_member', { p_conv_id: c.id, p_user_id: user.id });
          if (otherId) {
            const { data: otherUser } = await supabase.from('users').select('id, full_name, profile_image, role').eq('id', otherId).single();
            return { ...c, otherUser };
          }
        } catch (_) {}
      }
      return c;
    }));
    setConversations(enriched);
    setLoading(false);
  }

  useEffect(() => { if (user?.id) loadConversations(); }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    const ch = supabase.channel(`mgr-chat-${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'conversation_messages' }, () => loadConversations())
      .subscribe();
    return () => ch.unsubscribe();
  }, [user?.id]);

  async function openDM(dev) {
    setShowDevList(false);
    setOpening(true);
    try {
      const convId = await chatService.getOrCreateDM(user.id, dev.id);
      await loadConversations();
      setActiveConvId(convId);
    } finally { setOpening(false); }
  }

  async function onGroupCreated(convId) {
    setShowGroupModal(false);
    await loadConversations();
    setActiveConvId(convId);
  }

  const activeConv = conversations.find(c => c.id === activeConvId);

  function getLabel(conv) {
    if (conv.is_group) return conv.name ?? 'Group';
    return conv.otherUser?.full_name ?? '…';
  }
  function getAvatar(conv) {
    if (conv.is_group) return null;
    return conv.otherUser?.profile_image ?? null;
  }
  function getSubtitle(conv) {
    if (conv.is_group) return 'Group';
    const r = conv.otherUser?.role;
    return r ? r.charAt(0).toUpperCase() + r.slice(1) : '';
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Messages</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Chat with admin and developers</p>
        </div>
        <div className="flex items-center gap-2">
          {/* New DM button */}
          <div className="relative">
            <button onClick={() => setShowDevList(v => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#6554E8] text-white font-jakarta text-xs font-semibold hover:bg-[#4B3C8F] transition-colors">
              <MessageSquare size={13} /> New Message
            </button>
            {showDevList && (
              <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl border border-[#ECECF1] shadow-lg z-20 overflow-hidden">
                <p className="px-3 py-2 font-jakarta text-[11px] text-[#6E6E7A] uppercase tracking-wide border-b border-[#ECECF1]">Select Developer</p>
                {developers.length === 0 && <p className="px-3 py-3 font-jakarta text-xs text-[#6E6E7A]">No developers found.</p>}
                {developers.map(dev => (
                  <button key={dev.id} onClick={() => openDM(dev)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-[#F0ECFF] transition-colors">
                    {dev.profile_image
                      ? <img src={dev.profile_image} className="w-7 h-7 rounded-full object-cover shrink-0" alt="" />
                      : <div className="w-7 h-7 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta text-xs font-bold text-[#6554E8] shrink-0">{dev.full_name?.[0]}</div>
                    }
                    <span className="font-jakarta text-sm text-[#252533] truncate">{dev.full_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* New Group button */}
          <button onClick={() => setShowGroupModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#ECECF1] text-[#6554E8] font-jakarta text-xs font-semibold hover:bg-[#F0ECFF] transition-colors">
            <Users size={13} /> New Group
          </button>
          <button onClick={loadConversations} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="flex bg-white rounded-2xl border border-[#ECECF1] overflow-hidden" style={{ height: '70vh', minHeight: 480 }}>
        {/* Sidebar */}
        <div className="w-64 shrink-0 border-r border-[#ECECF1] flex flex-col">
          <div className="px-4 py-3 border-b border-[#ECECF1]">
            <p className="font-jakarta text-xs font-semibold text-[#6E6E7A] uppercase tracking-wide">Conversations</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading && <div className="p-3 flex flex-col gap-2">{[...Array(3)].map((_, i) => <div key={i} className="h-14 rounded-xl bg-[#F0ECFF] animate-pulse" />)}</div>}
            {!loading && !conversations.length && <p className="p-4 font-jakarta text-sm text-[#6E6E7A]">No conversations yet.</p>}
            {conversations.map(conv => {
              const label = getLabel(conv);
              const avatar = getAvatar(conv);
              const isActive = conv.id === activeConvId;
              return (
                <button key={conv.id} onClick={() => setActiveConvId(conv.id)}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 border-b border-[#ECECF1]/50 transition-colors ${isActive ? 'bg-[#F0ECFF]' : 'hover:bg-[#F9F9FB]'}`}>
                  {conv.is_group
                    ? <div className="w-10 h-10 rounded-full bg-[#E8F8F2] flex items-center justify-center shrink-0"><Users size={16} className="text-[#20A77A]" /></div>
                    : avatar
                      ? <img src={avatar} className="w-10 h-10 rounded-full object-cover shrink-0" alt="" />
                      : <div className="w-10 h-10 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta font-bold text-[#6554E8] shrink-0">{label[0]}</div>
                  }
                  <div className="min-w-0">
                    <p className="font-jakarta text-sm font-semibold text-[#252533] truncate">{label}</p>
                    <p className="font-jakarta text-xs text-[#6E6E7A] truncate">{getSubtitle(conv)}</p>
                    {conv.lastMsg && <p className="font-jakarta text-[10px] text-[#6E6E7A] truncate mt-0.5">{conv.lastMsg.body}</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat pane */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 relative">
          {opening && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <RefreshCw size={20} className="text-[#6554E8] animate-spin" />
            </div>
          )}
          {activeConv && (
            <div className="px-5 py-3 border-b border-[#ECECF1] flex items-center gap-3 shrink-0 bg-white">
              {activeConv.is_group
                ? <div className="w-9 h-9 rounded-full bg-[#E8F8F2] flex items-center justify-center"><Users size={15} className="text-[#20A77A]" /></div>
                : getAvatar(activeConv)
                  ? <img src={getAvatar(activeConv)} className="w-9 h-9 rounded-full object-cover" alt="" />
                  : <div className="w-9 h-9 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta font-bold text-[#6554E8]">{getLabel(activeConv)[0]}</div>
              }
              <div>
                <p className="font-jakarta font-semibold text-[#252533]">{getLabel(activeConv)}</p>
                <p className="font-jakarta text-xs text-[#6E6E7A]">{getSubtitle(activeConv)}</p>
              </div>
            </div>
          )}
          <ChatPane conversationId={activeConvId} currentUser={user} />
        </div>
      </div>

      {showGroupModal && (
        <NewGroupModal
          developers={developers}
          currentUser={user}
          onCreated={onGroupCreated}
          onClose={() => setShowGroupModal(false)}
        />
      )}
    </>
  );
}
