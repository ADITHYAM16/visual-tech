import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';

const initialNotifications = [
  { id: 1, title: 'New Task Assigned', message: 'TSK-007 (JWT blacklist Redis cache) has been assigned to you by Adithya Rao.', time: '1 day ago', type: 'assignment', read: false },
  { id: 2, title: 'Deadline Reminder', message: 'TSK-001 (Refactor OAuth2 token refresh) is due in 2 days.', time: '2 hr ago', type: 'deadline', read: false },
  { id: 3, title: 'Task Overdue', message: 'TSK-002 (Idempotent webhook retry queue) is now overdue.', time: '3 hr ago', type: 'overdue', read: false },
  { id: 4, title: 'Project Update', message: 'Auth Core Migration has been updated. New milestone added: Q4 Release.', time: '1 day ago', type: 'project', read: true },
  { id: 5, title: 'New Task Assigned', message: 'TSK-008 (Grafana dashboard integration) has been assigned to you.', time: '2 days ago', type: 'assignment', read: true },
];

const typeColors = {
  assignment: 'bg-[#C9C9EF] text-[#073B3B]',
  deadline: 'bg-[#F2BFC8] text-[#073B3B]',
  overdue: 'bg-[#F2BFC8] text-[#B3261E]',
  project: 'bg-[#A9DDD6] text-[#073B3B]',
};

const typeIcons = { assignment: '📋', deadline: '⏰', overdue: '⚠️', project: '📁' };

export default function DevNotifications() {
  const [notifications, setNotifications] = useState(initialNotifications);

  function markRead(id) { setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n)); }
  function markAllRead() { setNotifications(ns => ns.map(n => ({ ...n, read: true }))); }

  const unread = notifications.filter(n => !n.read).length;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">Notifications</h1>
          <p className="font-instrument text-sm text-[#516261] mt-1">Task assignments, reminders and project updates</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EAF5F2] text-[#073B3B] border border-[#D4E6E5] font-instrument text-xs font-semibold hover:bg-[#D8F0E8] transition-colors">
            <CheckCheck size={14} /><span>Mark all read</span>
          </button>
        )}
      </div>

      {unread > 0 && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EAF5F2] border border-[#D4E6E5]">
          <Bell size={16} className="text-[#073B3B]" />
          <span className="font-instrument text-sm text-[#183B3B]">You have <span className="font-semibold">{unread} unread</span> notification{unread > 1 ? 's' : ''}.</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow flex flex-col divide-y divide-[#D4E6E5]">
        {notifications.map(({ id, title, message, time, type, read }) => (
          <div key={id} className={`flex items-start gap-4 p-4 transition-colors ${!read ? 'bg-[#EAF5F2]/40' : 'hover:bg-[#EAF5F2]/30'}`}>
            <span className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${typeColors[type]}`}>{typeIcons[type]}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-instrument text-sm font-semibold text-[#183B3B]">{title}</p>
                {!read && <span className="w-2 h-2 rounded-full bg-[#073B3B] shrink-0" />}
              </div>
              <p className="font-instrument text-xs text-[#516261] mt-0.5 leading-relaxed">{message}</p>
              <p className="font-instrument text-[11px] text-[#516261] mt-1">{time}</p>
            </div>
            {!read && (
              <button onClick={() => markRead(id)} className="shrink-0 px-2.5 py-1 rounded-full bg-[#EAF5F2] text-[#073B3B] border border-[#D4E6E5] font-instrument text-[11px] font-semibold hover:bg-[#D8F0E8] transition-colors">
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
