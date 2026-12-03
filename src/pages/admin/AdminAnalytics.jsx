import { useAdminAnalytics } from '../../hooks/admin/useAdminAnalytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { RefreshCw } from 'lucide-react';

const PIE_COLORS = ['#6D4AFE', '#EB4D9B', '#20A77A', '#F59E0B', '#DC2626', '#1E40AF'];

function KpiCard({ label, value, loading }) {
  return (
    <div className="bg-white rounded-xl adm-soft-card-shadow p-5 text-center">
      <p className="font-jakarta font-bold text-3xl text-[#6D4AFE] tabular-nums">
        {loading ? <span className="inline-block w-16 h-8 bg-[#F1ECF8] rounded animate-pulse" /> : (value ?? 0)}
      </p>
      <p className="font-jakarta text-sm text-[#484554] mt-1">{label}</p>
    </div>
  );
}

export default function AdminAnalytics() {
  const { summary, taskDist, projectDist, roleDist, devProductivity, projectProgress, monthlyActivity, teamWorkload, loading, error, refetch } = useAdminAnalytics();

  const completionRate = summary?.total_tasks > 0
    ? `${Math.round((summary.completed_tasks / summary.total_tasks) * 100)}%`
    : '0%';

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Analytics</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">System-wide performance overview</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-jakarta text-sm">{error}</p>}

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="Total Users"     value={summary?.total_users}    loading={loading} />
        <KpiCard label="Total Projects"  value={summary?.total_projects} loading={loading} />
        <KpiCard label="Total Tasks"     value={summary?.total_tasks}    loading={loading} />
        <KpiCard label="Completion Rate" value={loading ? null : completionRate} loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Distribution */}
        <div className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">Task Status Distribution</h2>
          {loading ? <div className="h-56 bg-[#F7F1FE] rounded-lg animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={taskDist} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCD6E8" />
                <XAxis dataKey="name" tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11, fill: '#484554' }} />
                <YAxis tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11, fill: '#484554' }} />
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8, border: '1px solid #DCD6E8' }} />
                <Bar dataKey="value" fill="#6D4AFE" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* User Role Distribution */}
        <div className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">User Role Distribution</h2>
          {loading ? <div className="h-56 bg-[#F7F1FE] rounded-lg animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={roleDist} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {roleDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8, border: '1px solid #DCD6E8' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Project Status Distribution */}
        <div className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">Project Status Distribution</h2>
          {loading ? <div className="h-56 bg-[#F7F1FE] rounded-lg animate-pulse" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={projectDist} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {projectDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8, border: '1px solid #DCD6E8' }} />
                <Legend wrapperStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Monthly Activity */}
        <div className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">Monthly Activity</h2>
          {loading ? <div className="h-56 bg-[#F7F1FE] rounded-lg animate-pulse" /> : monthlyActivity.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyActivity} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DCD6E8" />
                <XAxis dataKey="month" tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11, fill: '#484554' }} />
                <YAxis tick={{ fontFamily: 'Plus Jakarta Sans', fontSize: 11, fill: '#484554' }} />
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8, border: '1px solid #DCD6E8' }} />
                <Bar dataKey="count" fill="#EB4D9B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-center font-jakarta text-sm text-[#484554] py-16">No activity data yet.</p>}
        </div>

        {/* Project Progress */}
        <div className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4 lg:col-span-2">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">Project Progress Overview</h2>
          {loading ? (
            <div className="flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-6 bg-[#F7F1FE] rounded-lg animate-pulse" />)}
            </div>
          ) : projectProgress.length ? (
            <div className="flex flex-col gap-3">
              {projectProgress.map(p => (
                <div key={p.id} className="flex items-center gap-4">
                  <span className="font-jakarta text-sm text-[#1C1A23] w-52 truncate shrink-0">{p.project_name}</span>
                  <div className="flex-1 h-3 rounded-full bg-[#F1ECF8] overflow-hidden">
                    <div className="h-full rounded-full bg-[#6D4AFE] transition-all duration-500" style={{ width: `${p.progress}%` }} />
                  </div>
                  <span className="font-jakarta text-xs font-semibold text-[#6D4AFE] tabular-nums w-10 text-right">{p.progress}%</span>
                </div>
              ))}
            </div>
          ) : <p className="text-center font-jakarta text-sm text-[#484554] py-8">No projects yet.</p>}
        </div>

        {/* Developer Productivity */}
        <div className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4 lg:col-span-2">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">Developer Productivity</h2>
          {loading ? (
            <div className="flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-[#F7F1FE] rounded-lg animate-pulse" />)}
            </div>
          ) : devProductivity.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#DCD6E8] bg-[#F7F1FE]">
                    {['Developer', 'Total', 'Completed', 'In Progress', 'Pending', 'Rate'].map(h => (
                      <th key={h} className="py-2 px-4 font-jakarta text-xs font-semibold text-[#484554]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD6E8]">
                  {devProductivity.map(d => (
                    <tr key={d.id} className="hover:bg-[#F7F1FE]/50">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2">
                          {d.profile_image
                            ? <img src={d.profile_image} alt={d.full_name} className="w-7 h-7 rounded-full object-cover shrink-0" />
                            : <span className="w-7 h-7 rounded-full bg-[#EAE4FF] flex items-center justify-center font-jakarta text-xs font-bold text-[#4B3C8F] shrink-0">{d.full_name?.[0]}</span>
                          }
                          <span className="font-jakarta text-sm font-semibold text-[#1C1A23]">{d.full_name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-jakarta text-sm tabular-nums text-[#484554]">{d.total_tasks}</td>
                      <td className="py-2.5 px-4 font-jakarta text-sm tabular-nums text-[#14532D]">{d.completed_tasks}</td>
                      <td className="py-2.5 px-4 font-jakarta text-sm tabular-nums text-[#1E40AF]">{d.inprogress_tasks}</td>
                      <td className="py-2.5 px-4 font-jakarta text-sm tabular-nums text-[#78350F]">{d.pending_tasks}</td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 rounded-full bg-[#F1ECF8] overflow-hidden">
                            <div className="h-full rounded-full bg-[#6D4AFE]" style={{ width: `${d.completion_rate}%` }} />
                          </div>
                          <span className="font-jakarta text-xs font-semibold text-[#6D4AFE] tabular-nums">{d.completion_rate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-center font-jakarta text-sm text-[#484554] py-8">No developer data yet.</p>}
        </div>
      </div>
    </>
  );
}
