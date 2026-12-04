import { useState, useRef, useEffect } from 'react';
import { Bell, X, CheckCheck, MessageSquare, AlertCircle, Info, UserPlus, FolderKanban, Clock, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../hooks/useNotifications';
import { supabase } from '../../lib/supabase';

const TYPE_ICON = {
  assignment: UserPlus,
  deadline:   AlertCircle,
  overdue:    AlertCircle,
  project:    FolderKanban,
  message:    MessageSquare,
  info:       Info,
  reminder:   Clock,
};

const TYPE_COLOR = {
  assignment: 'text-[#6554E8] bg-[#F0ECFF]',
  deadline:   'text-[#F59E0B] bg-[#FEF3C7]',
  overdue:    'text-[#EF4444] bg-[#FEE2E2]',
  project:    'text-[#20A77A] bg-[#E8F8F2]',
  message:    'text-[#3B82F6] bg-[#EBF4FE]',
  info:       'text-[#6E6E7A] bg-[#F4F4F8]',
  reminder:   'text-[#8B5CF6] bg-[#EDE9FE]',
};

export default function NotificationBell({ buttonClass = '' }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { notifications, unreadCount, markRead, markAllRead, refetch } = useNotifications(user?.id);

  useEffect(() => {
    function handler(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  async function markReminderDone(e, n) {
    e.stopPropagation();
    // Mark notification read
    await markRead(n.id);
    // Mark the linked reminder as done via reminder_id stored in message field as metadata
    // We store reminder_id in the notification's entity reference — use title match as fallback
    if (n.reminder_id) {
      await supabase.from('reminders').update({ done: true }).eq('id', n.reminder_id);
    } else {
      // fallback: mark all reminders with matching title as done
      await supabase.from('reminders').update({ done: true })
        .eq('user_id', user.id).eq('title', n.title).eq('done', false);
    }
    refetch();
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(v => !v)} aria-label="Notifications"
        className={`relative p-2 rounded-full border border-[#ECECF1] bg-white text-[#6E6E7A] hover:bg-[#F9F9FB] transition-colors ${buttonClass}`}>
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EB4D9B] text-white font-jakarta text-[10px] font-bold flex items-center justify-center tabular-nums">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#ECECF1] z-50 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#ECECF1]">
            <div className="flex items-center gap-2">
              <p className="font-jakarta font-semibold text-sm text-[#252533]">Notifications</p>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#EB4D9B] text-white font-jakarta text-[10px] font-bold">{unreadCount}</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="font-jakarta text-xs text-[#6554E8] hover:underline flex items-center gap-1">
                  <CheckCheck size={12} /> Mark all read
                </button>
              )}
              <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-[#F4F4F8] text-[#6E6E7A]">
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto max-h-[400px] flex flex-col divide-y divide-[#ECECF1]">
            {!notifications.length && (
              <p className="py-10 text-center font-jakarta text-sm text-[#6E6E7A]">No notifications yet.</p>
            )}
            {notifications.map(n => {
              const Icon = TYPE_ICON[n.type] ?? Info;
              const colorClass = TYPE_COLOR[n.type] ?? TYPE_COLOR.info;
              const isReminder = n.type === 'reminder';
              return (
                <div key={n.id}
                  className={`px-4 py-3 flex items-start gap-3 transition-colors ${!n.read_status ? 'bg-[#FAFAFE]' : ''} ${isReminder ? 'hover:bg-[#F5F3FF]' : 'hover:bg-[#F9F9FB]'}`}>
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${colorClass}`}>
                    <Icon size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-jakarta text-xs font-semibold text-[#252533] leading-snug">{n.title}</p>
                    <p className="font-jakarta text-xs text-[#6E6E7A] mt-0.5 line-clamp-2">{n.message}</p>
                    <p className="font-jakarta text-[10px] text-[#6E6E7A] mt-1">
                      {new Date(n.created_at).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {isReminder && !n.read_status && (
                      <button onClick={e => markReminderDone(e, n)}
                        className="mt-1.5 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#8B5CF6] text-white font-jakarta text-[11px] font-semibold hover:bg-[#7C3AED] transition-colors">
                        <Check size={11} /> Mark as Done
                      </button>
                    )}
                  </div>
                  {!n.read_status && !isReminder && (
                    <button onClick={() => markRead(n.id)} className="w-2 h-2 rounded-full bg-[#EB4D9B] shrink-0 mt-2" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
