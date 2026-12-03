import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { RefreshCw } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend
} from 'recharts';

const PIE_COLORS = ['#6554E8', '#20A77A', '#F4A340', '#E45B65'];

export default function MgrAnalytics() {
  const { user } = useAuth();

  const { data: stats, loading: statsLoading, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_stats')
      .select('*')
      .eq('manager_id', user?.id)
      .single();
    if (error) throw error;
    return data;
  }, null, [user?.id]);

  const { data: taskByProject } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_project_tasks')
      .select('project_name, status')
      .eq('project_manager_id', user?.id);
    if (error) throw error;
    const map = {};
    data.forEach(t => {
      if (!map[t.project_name]) map[t.project_name] = { name: t.project_name.split(' ').slice(0, 2).join(' '), total: 0, completed: 0 };
      map[t.project_name].total++;
      if (t.status === 'Completed') map[t.project_name].completed++;
    });
    return Object.values(map);
  }, null, [user?.id]);

  const { data: devProductivity } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('developer_productivity')
      .select('full_name, completed_tasks, total_tasks')
      .order('completion_rate', { ascending: false })
      .limit(5);
    if (error) throw error;
    return data.map(d => ({
      dev: d.full_name.split(' ')[0] + ' ' + (d.full_name.split(' ')[1]?.[0] ?? '') + '.',
      completed: d.completed_tasks,
      overdue: Math.max(0, d.total_tasks - d.completed_tasks),
    }));
  });

  const statusPie = stats ? [
    { name: 'Completed', value: Number(stats.completed_tasks) },
    { name: 'In Progress', value: Number(stats.total_tasks) - Number(stats.completed_tasks) - Number(stats.pending_tasks) - Number(stats.overdue_tasks) },
    { name: 'Pending', value: Number(stats.pending_tasks) },
    { name: 'Overdue', value: Number(stats.overdue_tasks) },
  ].filter(d => d.value > 0) : [];

  const kpis = stats ? [
    { label: 'Total Projects', value: stats.total_projects },
    { label: 'Active Projects', value: stats.active_projects },
    { label: 'Total Tasks', value: stats.total_tasks },
    { label: 'Completed Tasks', value: stats.completed_tasks },
  ] : [];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Analytics</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Project and team performance insights</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={statsLoading ? 'animate-spin' : ''} /></button>
      </div>

      {/* KPI row */}
      {stats && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map(({ label, value }) => (
            <div key={label} className="bg-white rounded-xl border border-[#ECECF1] p-5 text-center">
              <p className="font-jakarta font-bold text-3xl text-[#6554E8] tabular-nums">{value}</p>
              <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#252533]">Tasks by Project</h2>
          {statsLoading ? <div className="h-56 bg-[#F9F9FB] rounded-lg animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={taskByProject ?? []} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECECF1" />
                <XAxis dataKey="name" tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 10, fill: '#6E6E7A' }} />
                <YAxis tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11, fill: '#6E6E7A' }} />
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8, border: '1px solid #ECECF1' }} />
                <Legend wrapperStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11 }} />
                <Bar dataKey="total" fill="#EB4D9B" radius={[4, 4, 0, 0]} name="Total" />
                <Bar dataKey="completed" fill="#6554E8" radius={[4, 4, 0, 0]} name="Completed" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#252533]">Task Status Distribution</h2>
          {statsLoading ? <div className="h-56 bg-[#F9F9FB] rounded-lg animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusPie} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {statusPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8, border: '1px solid #ECECF1' }} />
                <Legend wrapperStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4 lg:col-span-2">
          <h2 className="font-jakarta font-semibold text-[#252533]">Developer Productivity</h2>
          {!devProductivity ? <div className="h-48 bg-[#F9F9FB] rounded-lg animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={devProductivity} layout="vertical" margin={{ top: 4, right: 8, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECECF1" />
                <XAxis type="number" tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11, fill: '#6E6E7A' }} />
                <YAxis dataKey="dev" type="category" tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11, fill: '#6E6E7A' }} />
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8, border: '1px solid #ECECF1' }} />
                <Legend wrapperStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11 }} />
                <Bar dataKey="completed" fill="#6554E8" radius={[0, 4, 4, 0]} name="Completed" />
                <Bar dataKey="overdue" fill="#E45B65" radius={[0, 4, 4, 0]} name="Remaining" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </>
  );
}
