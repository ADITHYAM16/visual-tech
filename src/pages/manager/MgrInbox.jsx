import { useState } from 'react';
import { Send, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { messageService } from '../../services/messageService';

const typeColors = {
  'Task Update': 'bg-[#E8F8F2] text-[#136F50]',
  Assignment:    'bg-[#F0ECFF] text-[#4B3C8F]',
  Message:       'bg-[#EBF4FE] text-[#1E40AF]',
  Alert:         'bg-[#FDECEE] text-[#A8242F]',
  Info:          'bg-[#FEF3C7] text-[#78350F]',
};

export default function MgrInbox() {
  const { user } = useAuth();
  const { data: messages, loading, error, refetch } = useSupabase(
    () => messageService.getForUser(user?.id),
    cb => messageService.subscribe(user?.id, cb),
    [user?.id]
  );

  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState('');
  const [filter, setFilter] = useState('All');
  const types = ['All', 'Task Update', 'Assignment', 'Message', 'Alert'];

  const filtered = (messages ?? []).filter(m => filter === 'All' || m.type === filter);
  const unread = (messages ?? []).filter(m => !m.read).length;

  async function openMessage(msg) {
    setSelected(msg);
    if (!msg.read) {
      await messageService.markRead(msg.id);
      refetch();
    }
  }

  async function sendReply() {
    if (!reply.trim() || !selected?.from_user) return;
    await messageService.send({ from_user: user.id, to_user: selected.from_user, type: 'Message', subject: `Re: ${selected.subject || ''}`, body: reply });
    setReply('');
  }

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Inbox</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Team messages and task notifications</p>
        </div>
        <div className="flex items-center gap-2">
          {unread > 0 && <span className="px-3 py-1 rounded-full bg-[#FDECF4] text-[#9D1D5D] font-jakarta text-sm font-semibold tabular-nums">{unread} unread</span>}
          <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)} className={`px-3 py-1.5 rounded-lg font-jakarta text-xs font-semibold transition-colors ${filter === t ? 'bg-[#6554E8] text-white' : 'bg-white border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]'}`}>{t}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#ECECF1] flex flex-col divide-y divide-[#ECECF1]">
          {loading ? (
            <div className="p-4 flex flex-col gap-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-[#F9F9FB] rounded-lg animate-pulse" />)}</div>
          ) : filtered.length ? filtered.map(msg => (
            <button key={msg.id} onClick={() => openMessage(msg)}
              className={`w-full text-left p-4 flex items-start gap-3 hover:bg-[#F9F9FB] transition-colors ${selected?.id === msg.id ? 'bg-[#F0ECFF]' : ''}`}>
              {msg.from_image
                ? <img src={msg.from_image} alt={msg.from_name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                : <span className="w-9 h-9 rounded-full bg-[#F0ECFF] text-[#6554E8] font-jakarta text-xs font-bold flex items-center justify-center shrink-0">{msg.from_name?.[0]}</span>
              }
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-jakarta text-sm font-semibold text-[#252533] truncate">{msg.from_name}</span>
                  <span className="font-jakarta text-[11px] text-[#6E6E7A] shrink-0">{new Date(msg.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <span className={`inline-block px-2 py-0.5 rounded-full font-jakarta text-[10px] font-semibold mt-0.5 ${typeColors[msg.type] || 'bg-gray-100 text-gray-700'}`}>{msg.type}</span>
                <p className="font-jakarta text-xs text-[#6E6E7A] mt-1 line-clamp-2">{msg.body}</p>
              </div>
              {!msg.read && <span className="w-2 h-2 rounded-full bg-[#EB4D9B] shrink-0 mt-1.5" />}
            </button>
          )) : <p className="py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No messages.</p>}
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-[#ECECF1] flex flex-col">
          {selected ? (
            <>
              <div className="p-5 border-b border-[#ECECF1]">
                <div className="flex items-center gap-3">
                  {selected.from_image
                    ? <img src={selected.from_image} alt={selected.from_name} className="w-10 h-10 rounded-full object-cover" />
                    : <span className="w-10 h-10 rounded-full bg-[#F0ECFF] text-[#6554E8] font-jakarta text-sm font-bold flex items-center justify-center">{selected.from_name?.[0]}</span>
                  }
                  <div>
                    <p className="font-jakarta font-semibold text-[#252533]">{selected.from_name}</p>
                    <p className="font-jakarta text-xs text-[#6E6E7A]">{new Date(selected.created_at).toLocaleString()}</p>
                  </div>
                  <span className={`ml-auto px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${typeColors[selected.type] || 'bg-gray-100 text-gray-700'}`}>{selected.type}</span>
                </div>
              </div>
              <div className="flex-1 p-5">
                {selected.subject && <p className="font-jakarta font-semibold text-[#252533] mb-2">{selected.subject}</p>}
                <p className="font-jakarta text-sm text-[#252533] leading-relaxed">{selected.body}</p>
              </div>
              {selected.type === 'Message' && selected.from_user && (
                <div className="p-4 border-t border-[#ECECF1] flex gap-2">
                  <input value={reply} onChange={e => setReply(e.target.value)} placeholder="Type a reply..."
                    className="flex-1 px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]"
                    onKeyDown={e => e.key === 'Enter' && sendReply()} />
                  <button onClick={sendReply} className="p-2.5 rounded-lg bg-[#6554E8] text-white hover:bg-[#4B3C8F] transition-colors"><Send size={16} /></button>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
              <span className="text-4xl">📬</span>
              <p className="font-jakarta font-semibold text-[#252533]">Select a message</p>
              <p className="font-jakarta text-sm text-[#6E6E7A]">Click on a message from the list to read it here.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
