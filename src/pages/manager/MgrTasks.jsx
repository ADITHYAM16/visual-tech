import { useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import StatusBadge from '../../components/common/StatusBadge';

const PRIORITY_COLORS = { High: 'text-[#B3261E]', Medium: 'text-[#8C5A00]', Low: 'text-[#1F6E4A]', Critical: 'text-[#7F1D1D]' };

export default function MgrTasks() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const statuses = ['All', 'Pending', 'In Progress', 'In Review', 'Completed', 'Overdue'];

  const { data: tasks, loading, error, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_project_tasks')
      .select('*')
      .eq('project_manager_id', user?.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }, null, [user?.id]);

  const filtered = (tasks ?? []).filter(t =>
    (statusFilter === 'All' || t.status === statusFilter) &&
    (t.task_title?.toLowerCase().includes(search.toLowerCase()) || t.project_name?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">My Tasks</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">All tasks across your managed projects</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6E7A] pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#ECECF1] bg-white font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {statuses.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg font-jakarta text-xs font-semibold transition-colors ${statusFilter === s ? 'bg-[#6554E8] text-white' : 'bg-white border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]'}`}>{s}</button>
          ))}
        </div>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FDECEE] text-[#A8242F] font-jakarta text-sm">{error}</p>}

      <div className="bg-white rounded-xl border border-[#ECECF1] overflow-hidden">
        {loading ? (
          <div className="p-6 flex flex-col gap-3">{[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-[#F9F9FB] rounded-lg animate-pulse" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#ECECF1] bg-[#F9F9FB]">
                  {['Task Title', 'Project', 'Assignee', 'Priority', 'Status', 'Due Date'].map(h => (
                    <th key={h} className="py-3 px-4 font-jakarta text-xs font-semibold text-[#6E6E7A]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECF1]">
                {filtered.map(t => (
                  <tr key={t.id} className="hover:bg-[#F9F9FB] transition-colors">
                    <td className="py-3 px-4 font-jakarta text-sm font-semibold text-[#252533]">{t.task_title}</td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#6E6E7A]">{t.project_name}</td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#6E6E7A]">{t.assignee_name || '—'}</td>
                    <td className="py-3 px-4 font-jakarta text-xs font-semibold" style={{ color: t.priority === 'High' ? '#B3261E' : t.priority === 'Medium' ? '#8C5A00' : '#1F6E4A' }}>{t.priority}</td>
                    <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#6E6E7A] tabular-nums">{t.due_date || '—'}</td>
                  </tr>
                ))}
                {!filtered.length && <tr><td colSpan={6} className="py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No tasks found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
