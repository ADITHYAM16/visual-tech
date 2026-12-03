import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAdminDashboard } from '../../hooks/admin/useAdminDashboard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, FolderKanban, CheckSquare, AlertTriangle, ArrowRight, TrendingUp, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';

const PIE_COLORS = ['#6D4AFE', '#EB4D9B', '#20A77A', '#F59E0B', '#DC2626'];

const roleColors = {
  admin:     'bg-[#EAE4FF] text-[#4B3C8F]',
  manager:   'bg-[#FEF3C7] text-[#78350F]',
  developer: 'bg-[#EBF4FE] text-[#1E40AF]',
};

const entityIcons = { project: '📁', task: '✅', user: '👤', milestone: '🎯', auth: '🔐' };

function StatCard({ label, value, delta, icon: Icon, bg, iconBg, loading }) {
  return (
    <article className={`${bg} rounded-xl p-5 flex flex-col gap-4 adm-soft-card-shadow`}>
      <div className="flex items-center justify-between">
        <span className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center`}>
          <Icon size={18} className="text-white" />
        </span>
      </div>
      <div>
        <p className="font-jakarta text-3xl font-bold text-[#1C1A23] tabular-nums">
          {loading ? <span className="inline-block w-12 h-8 bg-black/10 rounded animate-pulse" /> : value}
        </p>
        <p className="font-jakarta text-xs text-[#484554] mt-1">{label}</p>
        {delta && <p className="font-jakarta text-[11px] text-[#6D4AFE] mt-0.5 font-medium">{delta}</p>}
      </div>
    </article>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { stats, recentActivity, recentUsers, projectStatusDist, userRoleDist, loginActivity, loading, error, refetch } = useAdminDashboard();

  const kpis = [
    { label: 'Total Users',      value: stats?.total_users ?? 0,      delta: `${stats?.active_users ?? 0} active`,   icon: Users,        bg: 'bg-[#EAE4FF]', iconBg: 'bg-[#6D4AFE]' },
    { label: 'Total Projects',   value: stats?.total_projects ?? 0,   delta: `${stats?.active_projects ?? 0} active`, icon: FolderKanban, bg: 'bg-[#FEF3C7]', iconBg: 'bg-[#F59E0B]' },
    { label: 'Total Tasks',      value: stats?.total_tasks ?? 0,      delta: `${stats?.completed_tasks ?? 0} done`,   icon: CheckSquare,  bg: 'bg-[#DCFCE7]', iconBg: 'bg-[#16A34A]' },
    { label: 'Overdue Tasks',    value: stats?.overdue_tasks ?? 0,    delta: 'Needs attention',                        icon: AlertTriangle, bg: 'bg-[#FEE2E2]', iconBg: 'bg-[#DC2626]' },
  ];

  const maxLogins = Math.max(...loginActivity.map(d => d.logins), 1);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Admin Console</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">Visual Tech · System Administration</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={refetch} className="p-2 rounded-lg border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF] transition-colors" aria-label="Refresh">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1E1844] text-white font-jakarta text-sm font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#6D4AFE] animate-pulse" />
            <span>System Online</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-jakarta text-sm">
          Failed to load dashboard data: {error}
        </div>
      )}

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(k => <StatCard key={k.label} {...k} loading={loading} />)}
      </section>

      {/* Middle row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Admin Profile */}
        <article className="lg:col-span-3 bg-[#1E1844] rounded-xl p-6 flex flex-col items-center gap-4 adm-soft-card-shadow text-center">
          <div className="relative">
            {user?.profile_image
              ? <img src={user.profile_image} alt={user.full_name} className="w-20 h-20 rounded-full object-cover border-4 border-[#6D4AFE]" />
              : <span className="w-20 h-20 rounded-full bg-[#6D4AFE]/30 border-4 border-[#6D4AFE] flex items-center justify-center font-jakarta font-bold text-white text-2xl">{user?.full_name?.[0]}</span>
            }
            <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-[#16A34A] border-2 border-[#1E1844]" />
          </div>
          <div>
            <p className="font-jakarta font-bold text-white text-lg">{user?.full_name}</p>
            <p className="font-jakarta text-xs text-white/60 mt-0.5">Super Admin</p>
            <p className="font-jakarta text-xs text-white/40 mt-0.5">{user?.employee_id}</p>
          </div>
          <div className="w-full grid grid-cols-2 gap-2 mt-2">
            {[['Projects', stats?.total_projects ?? '—'], ['Users', stats?.total_users ?? '—']].map(([k, v]) => (
              <div key={k} className="bg-white/10 rounded-lg p-2 text-center">
                <p className="font-jakarta font-bold text-white text-lg tabular-nums">{loading ? '…' : v}</p>
                <p className="font-jakarta text-[11px] text-white/60">{k}</p>
              </div>
            ))}
          </div>
          <div className="w-full bg-white/10 rounded-lg px-3 py-2 flex items-center justify-between">
            <span className="font-jakarta text-xs text-white/60">Completion Rate</span>
            <span className="font-jakarta text-sm font-bold text-[#A78BFA]">
              {loading ? '…' : stats?.total_tasks > 0
                ? `${Math.round((stats.completed_tasks / stats.total_tasks) * 100)}%`
                : '0%'}
            </span>
          </div>
        </article>

        {/* Login Activity Chart */}
        <article className="lg:col-span-5 bg-white rounded-xl p-6 adm-soft-card-shadow flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-jakarta font-semibold text-[#1C1A23]">Login Activity</h2>
              <p className="font-jakarta text-xs text-[#484554]">Daily login events (last 7 days)</p>
            </div>
            <TrendingUp size={16} className="text-[#6D4AFE]" />
          </div>
          {loading ? (
            <div className="h-36 bg-[#F7F1FE] rounded-lg animate-pulse" />
          ) : loginActivity.length > 0 ? (
            <div className="flex items-end gap-3 h-36 pt-2">
              {loginActivity.map(({ day, logins }) => (
                <div key={day} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="w-full rounded-t-md bg-[#6D4AFE]/20 relative overflow-hidden" style={{ height: `${Math.max((logins / maxLogins) * 100, 4)}%`, minHeight: '8px' }}>
                    <div className="absolute inset-0 bg-[#6D4AFE]/30 rounded-t-md" />
                  </div>
                  <span className="font-jakarta text-[11px] text-[#484554]">{day}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center font-jakarta text-sm text-[#484554] py-8">No login data yet</p>
          )}
        </article>

        {/* Role Distribution */}
        <article className="lg:col-span-4 bg-white rounded-xl p-6 adm-soft-card-shadow flex flex-col gap-4">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">User Role Distribution</h2>
          {loading ? (
            <div className="h-40 bg-[#F7F1FE] rounded-lg animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={userRoleDist} cx="50%" cy="50%" outerRadius={65} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {userRoleDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontFamily: 'Plus Jakarta Sans', fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </article>
      </section>

      {/* Bottom row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Users */}
        <div className="xl:col-span-8 bg-white rounded-xl adm-soft-card-shadow flex flex-col">
          <div className="flex items-center justify-between p-6 border-b border-[#DCD6E8]">
            <div>
              <h2 className="font-jakarta font-semibold text-[#1C1A23]">Recent Users</h2>
              <p className="font-jakarta text-xs text-[#484554]">Latest registered accounts</p>
            </div>
            <Link to="/admin/users" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EAE4FF] text-[#4B3C8F] font-jakarta text-xs font-semibold hover:bg-[#6D4AFE] hover:text-white transition-colors">
              <span>Manage Users</span><ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-[#F7F1FE] rounded-lg animate-pulse" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#DCD6E8] bg-[#F7F1FE]">
                    {['Member', 'Email', 'Role', '2FA', 'Status', 'Actions'].map(h => (
                      <th key={h} className="py-3 px-4 font-jakarta text-xs font-semibold text-[#484554]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD6E8]">
                  {recentUsers.map(u => (
                    <tr key={u.id} className="hover:bg-[#F7F1FE]/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          {u.profile_image
                            ? <img src={u.profile_image} alt={u.full_name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                            : <div className="w-8 h-8 rounded-full bg-[#EAE4FF] flex items-center justify-center shrink-0 font-jakarta text-xs font-bold text-[#4B3C8F]">{u.full_name?.[0]}</div>
                          }
                          <span className="font-jakarta text-sm font-semibold text-[#1C1A23]">{u.full_name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-jakarta text-xs text-[#484554]">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold capitalize ${roleColors[u.role] || 'bg-gray-100 text-gray-700'}`}>{u.role}</span>
                      </td>
                      <td className="py-3 px-4">
                        {u.two_fa_enabled ? <CheckCircle2 size={16} className="text-[#16A34A]" /> : <XCircle size={16} className="text-[#DC2626]" />}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${u.account_status === 'active' ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEE2E2] text-[#DC2626]'}`}>{u.account_status}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Link to="/admin/users" className="font-jakarta text-xs font-semibold text-[#6D4AFE] hover:underline">Edit</Link>
                      </td>
                    </tr>
                  ))}
                  {!recentUsers.length && (
                    <tr><td colSpan={6} className="py-10 text-center font-jakarta text-sm text-[#484554]">No users yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Project Status */}
        <aside className="xl:col-span-4 bg-white rounded-xl adm-soft-card-shadow flex flex-col">
          <div className="p-6 border-b border-[#DCD6E8]">
            <h2 className="font-jakarta font-semibold text-[#1C1A23]">Project Status</h2>
            <p className="font-jakarta text-xs text-[#484554]">Distribution across all projects</p>
          </div>
          {loading ? (
            <div className="p-6 flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-8 bg-[#F7F1FE] rounded-lg animate-pulse" />)}
            </div>
          ) : (
            <div className="p-6 flex flex-col gap-3">
              {projectStatusDist.map(({ name, value }, i) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="font-jakarta text-sm text-[#1C1A23] flex-1">{name}</span>
                  <span className="font-jakarta text-sm font-bold text-[#1C1A23] tabular-nums">{value}</span>
                </div>
              ))}
              {!projectStatusDist.length && <p className="font-jakarta text-sm text-[#484554] text-center py-4">No projects yet.</p>}
              <Link to="/admin/projects" className="mt-2 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#EAE4FF] text-[#4B3C8F] font-jakarta text-xs font-semibold hover:bg-[#6D4AFE] hover:text-white transition-colors">
                View All Projects <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </aside>
      </section>

      {/* Recent Activity */}
      <section className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-jakarta font-semibold text-[#1C1A23]">Recent Activity</h2>
          <Link to="/admin/activity" className="font-jakarta text-xs font-semibold text-[#6D4AFE] hover:underline flex items-center gap-1">View All <ArrowRight size={12} /></Link>
        </div>
        {loading ? (
          <div className="flex flex-col gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-12 bg-[#F7F1FE] rounded-lg animate-pulse" />)}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {recentActivity.map(a => (
              <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#F7F1FE]">
                <span className="text-lg shrink-0">{entityIcons[a.entity_type] ?? '🔔'}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-jakarta text-sm text-[#1C1A23]">
                    <span className="font-semibold">{a.user_name}</span> {a.action}
                    {a.entity_name && <span className="text-[#6D4AFE]"> — {a.entity_name}</span>}
                  </p>
                </div>
                <span className="font-jakarta text-[11px] text-[#484554] shrink-0">
                  {new Date(a.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
            {!recentActivity.length && <p className="text-center font-jakarta text-sm text-[#484554] py-4">No activity yet.</p>}
          </div>
        )}
      </section>
    </>
  );
}
