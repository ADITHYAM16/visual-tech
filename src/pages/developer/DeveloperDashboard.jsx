import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { ClipboardList, Clock, CheckCircle2, AlertCircle, ArrowRight, Hourglass, RefreshCw } from 'lucide-react';

const statusBg = {
  Pending:      'bg-[#C9C9EF]',
  'In Progress':'bg-[#A9DDD6]',
  'In Review':  'bg-[#F2BFC8]',
  Completed:    'bg-[#D8EFB7]',
  Overdue:      'bg-[#F2BFC8]',
};

const priorityColor = { High: 'text-[#B3261E]', Medium: 'text-[#8C5A00]', Low: 'text-[#1F6E4A]', Critical: 'text-[#7F1D1D]' };

export default function DeveloperDashboard() {
  const { user } = useAuth();

  const { data: stats, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('developer_stats')
      .select('*')
      .eq('developer_id', user?.id)
      .single();
    if (error) return null;
    return data;
  }, null, [user?.id]);

  const { data: upcomingTasks } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('id, task_title, priority, status, due_date, projects(project_name)')
      .eq('assigned_to', user?.id)
      .not('status', 'eq', 'Completed')
      .order('due_date', { ascending: true })
      .limit(5);
    if (error) return [];
    return data.map(t => ({ ...t, project_name: t.projects?.project_name ?? '—' }));
  }, null, [user?.id]);

  const { data: deadlines } = useSupabase(async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('tasks')
      .select('id, task_title, due_date, projects(project_name)')
      .eq('assigned_to', user?.id)
      .not('status', 'eq', 'Completed')
      .gte('due_date', today)
      .order('due_date', { ascending: true })
      .limit(4);
    if (error) return [];
    return data.map(t => {
      const daysLeft = Math.ceil((new Date(t.due_date) - new Date()) / 86400000);
      return { ...t, project_name: t.projects?.project_name ?? '—', daysLeft };
    });
  }, null, [user?.id]);

  const kpis = [
    { label: 'Assigned Tasks', value: stats?.total_tasks ?? 0,      icon: ClipboardList, bg: 'bg-[#D8EFB7]' },
    { label: 'In Progress',    value: stats?.inprogress_tasks ?? 0, icon: Clock,         bg: 'bg-[#A9DDD6]' },
    { label: 'Completed',      value: stats?.completed_tasks ?? 0,  icon: CheckCircle2,  bg: 'bg-[#F2BFC8]' },
    { label: 'Overdue',        value: stats?.overdue_tasks ?? 0,    icon: AlertCircle,   bg: 'bg-[#C9C9EF]' },
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">Welcome back, {user?.full_name?.split(' ')[0]}!</h1>
          <p className="font-instrument text-sm text-[#516261] mt-1">Here's your development workspace overview.</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-full bg-white border border-[#D4E6E5] text-[#516261] hover:bg-[#E2F4F3]"><RefreshCw size={16} /></button>
      </div>

      {/* KPI Cards */}
      <section className="bg-white rounded-xl border border-[#D4E6E5] p-5 dev-card-shadow">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map(({ label, value, icon: Icon, bg }) => (
            <article key={label} className={`${bg} rounded-xl p-5 flex flex-col justify-between gap-4`}>
              <span className="w-9 h-9 rounded-full bg-[#073B3B]/10 inline-flex items-center justify-center text-[#073B3B]"><Icon size={16} /></span>
              <div>
                <p className="font-instrument text-xs text-[#073B3B]/80 mb-1">{label}</p>
                <p className="font-wix font-bold text-[32px] text-[#073B3B] tabular-nums leading-none">{value}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bottom: Tasks + Deadlines */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 bg-white rounded-xl border border-[#D4E6E5] p-6 dev-card-shadow flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-wix font-semibold text-xl text-[#183B3B]">Upcoming Tasks</h2>
              <p className="font-instrument text-xs text-[#516261]">Your highest-priority deliverables</p>
            </div>
            <Link to="/developer/tasks" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D8F0E8] text-[#073B3B] font-instrument text-xs font-semibold hover:bg-[#E2F4F3] transition-colors">
              <span>View All Tasks</span><ArrowRight size={16} />
            </Link>
          </div>
          <div className="w-full overflow-x-auto rounded-lg border border-[#D4E6E5]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#D4E6E5] bg-[#EAF5F2]">
                  {['Task Title', 'Project', 'Priority', 'Status', 'Due Date'].map(h => (
                    <th key={h} className="py-3 px-4 font-instrument text-xs font-semibold text-[#516261]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4E6E5]">
                {(upcomingTasks ?? []).map(t => (
                  <tr key={t.id} className="hover:bg-[#EAF5F2]/50 transition-colors">
                    <td className="py-3.5 px-4 font-instrument text-sm font-semibold text-[#183B3B]">{t.task_title}</td>
                    <td className="py-3.5 px-4 font-instrument text-xs text-[#516261]">{t.project_name}</td>
                    <td className="py-3.5 px-4">
                      <span className={`font-instrument text-xs font-semibold ${priorityColor[t.priority]}`}>{t.priority}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full ${statusBg[t.status]} font-instrument text-xs font-semibold text-[#073B3B]`}>{t.status}</span>
                    </td>
                    <td className="py-3.5 px-4 font-instrument text-xs text-[#516261] tabular-nums">{t.due_date || '—'}</td>
                  </tr>
                ))}
                {!(upcomingTasks ?? []).length && (
                  <tr><td colSpan={5} className="py-10 text-center font-instrument text-sm text-[#516261]">No upcoming tasks.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="xl:col-span-4 bg-white rounded-xl border border-[#D4E6E5] p-6 dev-card-shadow flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-wix font-semibold text-xl text-[#183B3B]">Upcoming Deadlines</h2>
            <span className="w-8 h-8 rounded-full bg-[#D8F0E8] text-[#073B3B] inline-flex items-center justify-center"><Hourglass size={16} /></span>
          </div>
          <div className="flex flex-col gap-3">
            {(deadlines ?? []).map(d => (
              <div key={d.id} className="p-3.5 rounded-lg bg-[#EAF5F2] border border-[#D4E6E5] flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-instrument text-sm font-semibold text-[#183B3B] truncate">{d.task_title}</p>
                  <p className="font-instrument text-xs text-[#516261] truncate">{d.project_name} · {d.due_date}</p>
                </div>
                <span className={`shrink-0 px-2.5 py-1 rounded-full font-instrument text-[11px] font-semibold tabular-nums ${d.daysLeft <= 2 ? 'bg-[#F2BFC8] text-[#B3261E]' : d.daysLeft <= 5 ? 'bg-[#C9C9EF] text-[#073B3B]' : 'bg-[#D8EFB7] text-[#073B3B]'}`}>
                  {d.daysLeft}d left
                </span>
              </div>
            ))}
            {!(deadlines ?? []).length && <p className="font-instrument text-sm text-[#516261] text-center py-4">No upcoming deadlines.</p>}
          </div>
        </aside>
      </section>
    </>
  );
}
