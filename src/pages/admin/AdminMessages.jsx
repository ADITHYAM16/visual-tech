import { useState, useEffect, useRef } from 'react';
import { Send, RefreshCw, Users, CheckCheck, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { chatService } from '../../services/chatService';

function ChatPane({ conversationId, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sendError, setSendError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!conversationId) return;
    setLoading(true);
    setSendError(null);
    chatService.getMessages(conversationId).then(msgs => {
      setMessages(msgs);
      setLoading(false);
    }).catch(err => {
      setSendError('Failed to load messages: ' + err.message);
      setLoading(false);
    });
    const channel = chatService.subscribeToConversation(conversationId, async () => {
      const msgs = await chatService.getMessages(conversationId);
      setMessages(msgs);
    });
    return () => channel.unsubscribe();
  }, [conversationId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function send() {
    const body = text.trim();
    if (!body) return;
    setSendError(null);
    setText('');
    // Optimistically add to UI immediately
    const optimistic = {
      id: `opt-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: currentUser.id,
      body,
      created_at: new Date().toISOString(),
      sender: { id: currentUser.id, full_name: currentUser.full_name, profile_image: currentUser.profile_image },
    };
    setMessages(prev => [...prev, optimistic]);
    try {
      await chatService.sendMessage(conversationId, currentUser.id, body);
      // Refresh to get real message with server timestamp
      const msgs = await chatService.getMessages(conversationId);
      setMessages(msgs);
    } catch (err) {
      setSendError(err.message ?? 'Failed to send message.');
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== optimistic.id));
    }
  }

  if (!conversationId) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
      <MessageSquare size={36} className="text-[#6D4AFE]/30" />
      <p className="font-jakarta font-semibold text-[#1C1A23]">Select a manager</p>
      <p className="font-jakarta text-sm text-[#484554]">Choose a project manager from the list to start messaging.</p>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5">
        {loading && (
          <div className="flex flex-col gap-2">
            {[...Array(4)].map((_, i) => <div key={i} className={`h-10 rounded-2xl bg-[#EAE4FF] animate-pulse ${i % 2 === 0 ? 'w-2/3' : 'w-1/2 self-end'}`} />)}
          </div>
        )}
        {!loading && !messages.length && (
          <p className="text-center font-jakarta text-sm text-[#484554] mt-8">No messages yet. Say hello! 👋</p>
        )}
        {sendError && (
          <p className="text-center font-jakarta text-xs text-[#A8242F] bg-[#FDECEE] rounded-lg px-3 py-2">{sendError}</p>
        )}
        {messages.map(msg => {
          const isMine = msg.sender_id === currentUser.id;
          return (
            <div key={msg.id} className={`flex gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
              {!isMine && (
                msg.sender?.profile_image
                  ? <img src={msg.sender.profile_image} className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5" alt="" />
                  : <div className="w-8 h-8 rounded-full bg-[#EAE4FF] flex items-center justify-center font-jakarta text-xs font-bold text-[#6D4AFE] shrink-0 mt-0.5">{msg.sender?.full_name?.[0]}</div>
              )}
              <div className={`max-w-[70%] flex flex-col gap-0.5 ${isMine ? 'items-end' : 'items-start'}`}>
                {!isMine && <span className="font-jakarta text-[11px] text-[#484554] px-1">{msg.sender?.full_name}</span>}
                <div className={`px-3.5 py-2.5 rounded-2xl font-jakarta text-sm leading-snug ${isMine ? 'bg-[#6D4AFE] text-white rounded-tr-sm' : 'bg-white border border-[#DCD6E8] text-[#1C1A23] rounded-tl-sm'}`}>
                  {msg.body}
                </div>
                <span className="font-jakarta text-[10px] text-[#484554] px-1 flex items-center gap-1">
                  {new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  {isMine && <CheckCheck size={11} className="text-[#6D4AFE]" />}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-[#DCD6E8] flex gap-2 shrink-0 bg-white">
        <input
          value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Type a message…"
          className="flex-1 px-4 py-2.5 rounded-xl border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#1C1A23] placeholder:text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]"
        />
        <button onClick={send} disabled={!text.trim()}
          className="p-2.5 rounded-xl bg-[#6D4AFE] text-white hover:bg-[#5538e0] disabled:opacity-40 transition-colors shrink-0">
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}

export default function AdminMessages() {
  const { user } = useAuth();
  const [managers, setManagers] = useState([]);
  const [loadingMgrs, setLoadingMgrs] = useState(true);
  const [activeConvId, setActiveConvId] = useState(null);
  const [activeManager, setActiveManager] = useState(null);
  const [opening, setOpening] = useState(false);
  const [chatError, setChatError] = useState(null);

  useEffect(() => {
    supabase.from('users').select('id, full_name, email, profile_image, employee_id')
      .eq('role', 'manager').order('full_name')
      .then(({ data, error }) => {
        if (!error) setManagers(data ?? []);
        setLoadingMgrs(false);
      });
  }, []);

  async function openChat(manager) {
    if (opening) return;
    setOpening(true);
    setChatError(null);
    setActiveConvId(null);
    setActiveManager(manager);
    try {
      const convId = await chatService.getOrCreateDM(user.id, manager.id);
      setActiveConvId(convId);
    } catch (err) {
      setChatError(err.message ?? 'Failed to open chat.');
    } finally {
      setOpening(false);
    }
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Messages</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">Direct messages with project managers</p>
        </div>
      </div>

      <div className="flex bg-white rounded-2xl border border-[#DCD6E8] overflow-hidden" style={{ height: '70vh', minHeight: 480 }}>

        {/* Managers sidebar */}
        <div className="w-64 shrink-0 border-r border-[#DCD6E8] flex flex-col">
          <div className="px-4 py-3 border-b border-[#DCD6E8]">
            <p className="font-jakarta text-xs font-semibold text-[#484554] uppercase tracking-wide">Project Managers</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loadingMgrs && (
              <div className="p-3 flex flex-col gap-2">
                {[...Array(4)].map((_, i) => <div key={i} className="h-14 rounded-xl bg-[#F2EFFA] animate-pulse" />)}
              </div>
            )}
            {!loadingMgrs && !managers.length && (
              <p className="p-4 font-jakarta text-sm text-[#484554]">No managers found.</p>
            )}
            {managers.map(mgr => {
              const isActive = activeManager?.id === mgr.id;
              return (
                <button key={mgr.id} onClick={() => openChat(mgr)}
                  className={`w-full text-left px-4 py-3 flex items-center gap-3 transition-colors border-b border-[#DCD6E8]/50 ${isActive ? 'bg-[#EAE4FF]' : 'hover:bg-[#F2EFFA]'}`}>
                  {mgr.profile_image
                    ? <img src={mgr.profile_image} className="w-10 h-10 rounded-full object-cover shrink-0" alt="" />
                    : <div className="w-10 h-10 rounded-full bg-[#EAE4FF] flex items-center justify-center font-jakarta font-bold text-[#6D4AFE] shrink-0">{mgr.full_name?.[0]}</div>
                  }
                  <div className="min-w-0">
                    <p className="font-jakarta text-sm font-semibold text-[#1C1A23] truncate">{mgr.full_name}</p>
                    <p className="font-jakarta text-xs text-[#484554] truncate">{mgr.email}</p>
                    {mgr.employee_id && <p className="font-jakarta text-[10px] text-[#6D4AFE] font-mono">{mgr.employee_id}</p>}
                  </div>
                  {isActive && opening && <RefreshCw size={13} className="text-[#6D4AFE] animate-spin shrink-0 ml-auto" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 relative">
          {activeManager && (
            <div className="px-5 py-3 border-b border-[#DCD6E8] flex items-center gap-3 shrink-0 bg-white">
              {activeManager.profile_image
                ? <img src={activeManager.profile_image} className="w-9 h-9 rounded-full object-cover" alt="" />
                : <div className="w-9 h-9 rounded-full bg-[#EAE4FF] flex items-center justify-center font-jakarta font-bold text-[#6D4AFE]">{activeManager.full_name?.[0]}</div>
              }
              <div>
                <p className="font-jakarta font-semibold text-[#1C1A23]">{activeManager.full_name}</p>
                <p className="font-jakarta text-xs text-[#484554]">Project Manager</p>
              </div>
            </div>
          )}
          <ChatPane conversationId={activeConvId} currentUser={user} />
          {opening && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70 rounded-r-2xl">
              <RefreshCw size={22} className="text-[#6D4AFE] animate-spin" />
            </div>
          )}
          {chatError && (
            <div className="px-5 py-3 bg-[#FDECEE] border-t border-[#f5c2c7]">
              <p className="font-jakarta text-sm text-[#A8242F]">{chatError}</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
