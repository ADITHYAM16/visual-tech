import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { taskService } from '../../services/taskService';
import { chatService } from '../../services/chatService';
import { RefreshCw, Info, X, Calendar, Clock, Send, MessageSquare, Users, Plus, CheckCheck } from 'lucide-react';

// ── constants ────────────────────────────────────────────────
const STATUS_PROGRESS = { Pending: 0, 'In Progress': 40, 'In Review': 70, Completed: 100, Overdue: 20 };
const STATUS_COLOR    = { Pending: '#F59E0B', 'In Progress': '#6554E8', 'In Review': '#3B82F6', Completed: '#20A77A', Overdue: '#EF4444' };

// ── ChatWindow ───────────────────────────────────────────────
function ChatWindow({ conversationId, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!conversationId) return;
    setLoading(true);
    chatService.getMessages(conversationId).then(msgs => {
      setMessages(msgs);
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
    if (!body || !conversationId) return;
    setText('');
    await chatService.sendMessage(conversationId, currentUser.id, body);
  }

  if (!conversationId) return (
    <div className="flex-1 flex items-center justify-center text-center p-6">
      <p className="font-jakarta text-sm text-[#6E6E7A]">Select a conversation or start a new one.</p>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {loading && <p className="font-jakarta text-xs text-center text-[#6E6E7A]">Loading…</p>}
        {messages.map(msg => {
          const isMine = msg.sender_id === currentUser.id;
          return (
            <div key={msg.id} className={`flex gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
              {!isMine && (
                msg.sender?.profile_image
                  ? <img src={msg.sender.profile_image} className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5" alt="" />
                  : <div className="w-7 h-7 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta text-[10px] font-bold text-[#6554E8] shrink-0 mt-0.5">{msg.sender?.full_name?.[0]}</div>
              )}
              <div className={`max-w-[72%] flex flex-col gap-0.5 ${isMine ? 'items-end' : 'items-start'}`}>
                {!isMine && <span className="font-jakarta text-[10px] text-[#6E6E7A] px-1">{msg.sender?.full_name}</span>}
                <div className={`px-3 py-2 rounded-2xl font-jakarta text-sm leading-snug ${isMine ? 'bg-[#6554E8] text-white rounded-tr-sm' : 'bg-[#F4F4F8] text-[#252533] rounded-tl-sm'}`}>
                  {msg.body}
                </div>
                <span className="font-jakarta text-[10px] text-[#6E6E7A] px-1 flex items-center gap-1">
                  {new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  {isMine && <CheckCheck size={10} />}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <div className="p-3 border-t border-[#ECECF1] flex gap-2">
        <input
          value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Type a message…"
          className="flex-1 px-3 py-2 rounded-xl border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]"
        />
        <button onClick={send} disabled={!text.trim()} className="p-2.5 rounded-xl bg-[#6554E8] text-white hover:bg-[#4B3C8F] disabled:opacity-40 transition-colors">
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}

// ── MessagesTab ──────────────────────────────────────────────
function MessagesTab({ member, currentUser, allMembers }) {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupSelected, setGroupSelected] = useState([]);
  const [creating, setCreating] = useState(false);

  const loadConversations = async () => {
    setLoadingConvs(true);
    const convs = await chatService.getConversations(currentUser.id);
    setConversations(convs);
    setLoadingConvs(false);
  };

  useEffect(() => { loadConversations(); }, []);

  async function openDM(targetId) {
    const convId = await chatService.getOrCreateDM(currentUser.id, targetId);
    await loadConversations();
    setActiveConvId(convId);
  }

  async function createGroup() {
    if (!groupName.trim() || groupSelected.length < 1) return;
    setCreating(true);
    const convId = await chatService.createGroup(groupName.trim(), currentUser.id, groupSelected);
    await loadConversations();
    setActiveConvId(convId);
    setShowGroupForm(false);
    setGroupName('');
    setGroupSelected([]);
    setCreating(false);
  }

  function getConvLabel(conv) {
    if (conv.is_group) return conv.name ?? 'Group';
    const other = conv.otherMembers?.[0]?.users;
    return other?.full_name ?? 'Unknown';
  }

  function getConvAvatar(conv) {
    if (conv.is_group) return null;
    return conv.otherMembers?.[0]?.users?.profile_image ?? null;
  }

  const activeConv = conversations.find(c => c.id === activeConvId);

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Quick DM button for this member */}
      <div className="flex gap-2">
        <button onClick={() => openDM(member.id)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6554E8] text-white font-jakarta text-xs font-semibold hover:bg-[#4B3C8F] transition-colors">
          <MessageSquare size={13} /> Message {member.full_name?.split(' ')[0]}
        </button>
        <button onClick={() => setShowGroupForm(v => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#ECECF1] text-[#6554E8] font-jakarta text-xs font-semibold hover:bg-[#F0ECFF] transition-colors">
          <Users size={13} /> New Group
        </button>
      </div>

      {/* Group creation form */}
      {showGroupForm && (
        <div className="rounded-xl border border-[#ECECF1] p-3 flex flex-col gap-2 bg-[#FAFAFA]">
          <input value={groupName} onChange={e => setGroupName(e.target.value)}
            placeholder="Group name…"
            className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
          <p className="font-jakarta text-[11px] text-[#6E6E7A]">Select members:</p>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {(allMembers ?? []).map(m => {
              const sel = groupSelected.includes(m.id);
              return (
                <button key={m.id} onClick={() => setGroupSelected(prev => sel ? prev.filter(id => id !== m.id) : [...prev, m.id])}
                  className={`px-2 py-1 rounded-full font-jakarta text-[11px] font-semibold border transition-colors ${sel ? 'bg-[#6554E8] text-white border-[#6554E8]' : 'bg-white text-[#6E6E7A] border-[#ECECF1] hover:border-[#6554E8]'}`}>
                  {m.full_name}
                </button>
              );
            })}
          </div>
          <button onClick={createGroup} disabled={creating || !groupName.trim() || !groupSelected.length}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#6554E8] text-white font-jakarta text-xs font-semibold disabled:opacity-40 hover:bg-[#4B3C8F] transition-colors">
            <Plus size={13} /> {creating ? 'Creating…' : 'Create Group'}
          </button>
        </div>
      )}

      {/* Conversations list + chat pane */}
      <div className="flex gap-2 flex-1 min-h-0" style={{ height: 320 }}>
        {/* Sidebar */}
        <div className="w-36 shrink-0 flex flex-col gap-1 overflow-y-auto">
          {loadingConvs && <p className="font-jakarta text-xs text-[#6E6E7A] p-2">Loading…</p>}
          {!loadingConvs && !conversations.length && <p className="font-jakarta text-xs text-[#6E6E7A] p-2">No conversations yet.</p>}
          {conversations.map(conv => {
            const label = getConvLabel(conv);
            const avatar = getConvAvatar(conv);
            const isActive = conv.id === activeConvId;
            return (
              <button key={conv.id} onClick={() => setActiveConvId(conv.id)}
                className={`w-full text-left px-2 py-2 rounded-lg flex items-center gap-2 transition-colors ${isActive ? 'bg-[#F0ECFF]' : 'hover:bg-[#F8F8FB]'}`}>
                {conv.is_group
                  ? <div className="w-7 h-7 rounded-full bg-[#E8F8F2] flex items-center justify-center shrink-0"><Users size={13} className="text-[#20A77A]" /></div>
                  : avatar
                    ? <img src={avatar} className="w-7 h-7 rounded-full object-cover shrink-0" alt="" />
                    : <div className="w-7 h-7 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta text-[10px] font-bold text-[#6554E8] shrink-0">{label[0]}</div>
                }
                <div className="min-w-0">
                  <p className="font-jakarta text-xs font-semibold text-[#252533] truncate">{label}</p>
                  {conv.lastMsg && <p className="font-jakarta text-[10px] text-[#6E6E7A] truncate">{conv.lastMsg.body}</p>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Chat pane */}
        <div className="flex-1 rounded-xl border border-[#ECECF1] flex flex-col min-h-0 overflow-hidden">
          {activeConv && (
            <div className="px-3 py-2 border-b border-[#ECECF1] flex items-center gap-2">
              {activeConv.is_group
                ? <div className="w-6 h-6 rounded-full bg-[#E8F8F2] flex items-center justify-center"><Users size={11} className="text-[#20A77A]" /></div>
                : <div className="w-6 h-6 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta text-[9px] font-bold text-[#6554E8]">{getConvLabel(activeConv)[0]}</div>
              }
              <span className="font-jakarta text-xs font-semibold text-[#252533]">{getConvLabel(activeConv)}</span>
              {activeConv.is_group && (
                <span className="font-jakarta text-[10px] text-[#6E6E7A] ml-auto">{activeConv.conversation_members?.length} members</span>
              )}
            </div>
          )}
          <ChatWindow conversationId={activeConvId} currentUser={currentUser} />
        </div>
      </div>
    </div>
  );
}

// ── MemberTasksModal ─────────────────────────────────────────
function MemberTasksModal({ member, onClose, currentUser, allMembers }) {
  const [tab, setTab] = useState('tasks');
  const { data: tasks, loading, error } = useSupabase(() => taskService.getByAssignee(member.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl flex flex-col" style={{ maxHeight: '88vh' }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#ECECF1] shrink-0">
          <div className="flex items-center gap-3">
            {member.profile_image
              ? <img src={member.profile_image} alt={member.full_name} className="w-9 h-9 rounded-full object-cover border-2 border-[#F0ECFF]" />
              : <div className="w-9 h-9 rounded-full bg-[#F0ECFF] flex items-center justify-center font-jakarta font-bold text-[#6554E8]">{member.full_name?.[0]}</div>
            }
            <div>
              <p className="font-jakarta font-semibold text-[#252533]">{member.full_name}</p>
              <p className="font-jakarta text-xs text-[#6E6E7A]">{member.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#F0ECFF] text-[#6E6E7A]"><X size={16} /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#ECECF1] shrink-0">
          {[['tasks', 'Tasks'], ['messages', 'Messages']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`flex-1 py-2.5 font-jakarta text-sm font-semibold transition-colors ${tab === key ? 'text-[#6554E8] border-b-2 border-[#6554E8]' : 'text-[#6E6E7A] hover:text-[#252533]'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-0">
          {tab === 'tasks' && (
            <>
              {loading && [...Array(3)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-[#F8F8FB] animate-pulse" />)}
              {error && <p className="text-sm font-jakarta text-[#A8242F]">{error}</p>}
              {!loading && !error && !(tasks ?? []).length && (
                <p className="text-center font-jakarta text-sm text-[#6E6E7A] py-8">No tasks assigned.</p>
              )}
              {(tasks ?? []).map(task => {
                const progress = STATUS_PROGRESS[task.status] ?? 0;
                const color = STATUS_COLOR[task.status] ?? '#6554E8';
                const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'Completed';
                return (
                  <div key={task.id} className="rounded-xl border border-[#ECECF1] p-4 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-jakarta font-semibold text-sm text-[#252533] leading-snug">{task.task_title}</p>
                      <span className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-jakarta font-semibold" style={{ background: color + '20', color }}>{task.status}</span>
                    </div>
                    {task.project && <p className="font-jakarta text-xs text-[#6E6E7A]">📁 {task.project}</p>}
                    <div className="flex items-center gap-4 flex-wrap">
                      {task.due_date && (
                        <span className={`flex items-center gap-1 font-jakarta text-xs ${isOverdue ? 'text-[#EF4444]' : 'text-[#6E6E7A]'}`}>
                          <Calendar size={11} />
                          Deadline: {new Date(task.due_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                      {task.start_date && (
                        <span className="flex items-center gap-1 font-jakarta text-xs text-[#6E6E7A]">
                          <Clock size={11} />
                          Start: {new Date(task.start_date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between">
                        <span className="font-jakarta text-[11px] text-[#6E6E7A]">Progress</span>
                        <span className="font-jakarta text-[11px] font-semibold" style={{ color }}>{progress}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F0ECFF] overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: color }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}

          {tab === 'messages' && (
            <MessagesTab member={member} currentUser={currentUser} allMembers={allMembers} />
          )}
        </div>
      </div>
    </div>
  );
}

// ── TeamMembers page ─────────────────────────────────────────
export default function TeamMembers() {
  const { user } = useAuth();
  const [selectedMember, setSelectedMember] = useState(null);

  const { data: members, loading, error, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('team_workload')
      .select('*')
      .eq('role', 'developer')
      .order('full_name');
    if (error) throw error;
    return data;
  });

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Team Members</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Your development team overview</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FDECEE] text-[#A8242F] font-jakarta text-sm">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-56 bg-white rounded-xl border border-[#ECECF1] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(members ?? []).map(m => {
            const workloadPct = m.total_tasks > 0 ? Math.min(100, Math.round((m.active_tasks / m.total_tasks) * 100)) : 0;
            return (
              <article key={m.id} className="bg-white rounded-xl border border-[#ECECF1] p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  {m.profile_image
                    ? <img src={m.profile_image} alt={m.full_name} className="w-12 h-12 rounded-full object-cover border-2 border-[#F0ECFF] shrink-0" />
                    : <div className="w-12 h-12 rounded-full bg-[#F0ECFF] flex items-center justify-center border-2 border-[#F0ECFF] shrink-0 font-jakarta font-bold text-[#6554E8] text-lg">{m.full_name?.[0]}</div>
                  }
                  <div className="min-w-0 flex-1">
                    <p className="font-jakarta font-semibold text-[#252533] truncate">{m.full_name}</p>
                    <p className="font-jakarta text-xs text-[#6E6E7A]">{m.email}</p>
                    {m.employee_id && <p className="font-jakarta text-[11px] text-[#6554E8] font-mono">{m.employee_id}</p>}
                  </div>
                  <button onClick={() => setSelectedMember(m)} title="View tasks & messages"
                    className="shrink-0 p-1.5 rounded-lg border border-[#ECECF1] text-[#6554E8] hover:bg-[#F0ECFF] transition-colors">
                    <Info size={15} />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-jakarta text-xs text-[#6E6E7A]">Current Workload</span>
                    <span className="font-jakarta text-xs font-semibold text-[#6554E8] tabular-nums">{m.active_tasks} active tasks</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F0ECFF] overflow-hidden">
                    <div className="h-full rounded-full bg-[#6554E8] transition-all duration-500" style={{ width: `${workloadPct}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[['Active', m.active_tasks, '#F0ECFF', '#6554E8'], ['Completed', m.completed_tasks, '#E8F8F2', '#20A77A']].map(([label, val, bg, color]) => (
                    <div key={label} className="rounded-lg p-2.5 text-center" style={{ background: bg }}>
                      <p className="font-jakarta font-bold text-lg tabular-nums" style={{ color }}>{val}</p>
                      <p className="font-jakarta text-[11px]" style={{ color }}>{label}</p>
                    </div>
                  ))}
                </div>

                {m.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.skills.slice(0, 4).map(skill => (
                      <span key={skill} className="px-2 py-0.5 rounded-full bg-[#F0ECFF] text-[#6554E8] font-jakarta text-[11px] font-semibold">{skill}</span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
          {!(members ?? []).length && <p className="col-span-3 py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No team members found.</p>}
        </div>
      )}

      {selectedMember && (
        <MemberTasksModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
          currentUser={user}
          allMembers={members ?? []}
        />
      )}
    </>
  );
}
