import { useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { taskService } from '../../services/taskService';
import { activityService } from '../../services/activityService';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'In Review', 'Completed'];

const statusBg = {
  Pending:      'bg-[#C9C9EF] text-[#073B3B]',
  'In Progress':'bg-[#A9DDD6] text-[#073B3B]',
  'In Review':  'bg-[#F2BFC8] text-[#073B3B]',
  Completed:    'bg-[#D8EFB7] text-[#073B3B]',
  Overdue:      'bg-[#F2BFC8] text-[#B3261E]',
};

const PRIORITY_COLORS = { High: 'text-[#B3261E]', Medium: 'text-[#8C5A00]', Low: 'text-[#1F6E4A]', Critical: 'text-[#7F1D1D]' };

export default function MyTasks() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const statuses = ['All', ...STATUS_OPTIONS, 'Overdue'];

  const { data: tasks, loading, error, refetch } = useSupabase(
    () => taskService.getByAssignee(user?.id),
    cb => taskService.subscribe(cb),
    [user?.id]
  );

  const filtered = (tasks ?? []).filter(t =>
    (statusFilter === 'All' || t.status === statusFilter) &&
    (t.task_title?.toLowerCase().includes(search.toLowerCase()) || t.project?.toLowerCase().includes(search.toLowerCase()))
  );

  async function updateStatus(id, newStatus) {
    await taskService.updateStatus(id, newStatus);
    await activityService.log(user.id, `Task status → ${newStatus}`, 'task', id);
    refetch();
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">My Tasks</h1>
          <p className="font-instrument text-sm text-[#516261] mt-1">All tasks assigned to you</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-full bg-white border border-[#D4E6E5] text-[#516261] hover:bg-[#E2F4F3]"><RefreshCw size={16} /></button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#516261] pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." className="w-full pl-9 pr-4 py-2 rounded-full border border-[#D4E6E5] bg-white font-instrument text-sm text-[#183B3B] placeholder:text-[#516261] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {statuses.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-full font-instrument text-xs font-semibold transition-colors ${statusFilter === s ? 'bg-[#073B3B] text-white' : 'bg-white border border-[#D4E6E5] text-[#516261] hover:bg-[#EAF5F2]'}`}>{s}</button>
          ))}
        </div>
      </div>

      {error && <p className="px-4 py-3 rounded-xl bg-[#F2BFC8] text-[#B3261E] font-instrument text-sm">{error}</p>}

      <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow overflow-hidden">
        {loading ? (
          <div className="p-6 flex flex-col gap-3">{[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-[#EAF5F2] rounded-lg animate-pulse" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#D4E6E5] bg-[#EAF5F2]">
                  {['Task Title', 'Project', 'Priority', 'Status', 'Due Date', 'Update Status'].map(h => (
                    <th key={h} className="py-3 px-4 font-instrument text-xs font-semibold text-[#516261]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4E6E5]">
                {filtered.map(t => (
                  <tr key={t.id} className="hover:bg-[#EAF5F2]/50 transition-colors">
                    <td className="py-3 px-4 font-instrument text-sm font-semibold text-[#183B3B]">{t.task_title}</td>
                    <td className="py-3 px-4 font-instrument text-xs text-[#516261]">{t.project}</td>
                    <td className="py-3 px-4">
                      <span className={`font-instrument text-xs font-semibold ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-instrument text-xs font-semibold ${statusBg[t.status] || 'bg-gray-100 text-gray-700'}`}>{t.status}</span>
                    </td>
                    <td className="py-3 px-4 font-instrument text-xs text-[#516261] tabular-nums">{t.due_date || '—'}</td>
                    <td className="py-3 px-4">
                      {t.status !== 'Completed' && t.status !== 'Overdue' && (
                        <select value={t.status} onChange={e => updateStatus(t.id, e.target.value)}
                          className="px-2 py-1 rounded-full border border-[#D4E6E5] bg-[#EAF5F2] font-instrument text-xs text-[#183B3B] focus:outline-none focus:ring-2 focus:ring-[#073B3B]/20">
                          {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={6} className="py-12 text-center font-instrument text-sm text-[#516261]">No tasks found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
