import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { projectService } from '../../services/projectService';
import { progressColor } from '../../utils/formatters';
import { RefreshCw, Target, Bell, Check } from 'lucide-react';

const TABS = [
  { id: 'overview',  icon: 'dashboard',      label: 'Overview' },
  { id: 'projects',  icon: 'folder_open',     label: 'Projects' },
  { id: 'tasks',     icon: 'view_kanban',     label: 'Tasks' },
  { id: 'timeline',  icon: 'calendar_month',  label: 'Timeline' },
  { id: 'team',      icon: 'group',           label: 'Team' },
  { id: 'reports',   icon: 'bar_chart',       label: 'Reports' },
];

const statusColors = {
  'In Progress': 'bg-blue-100 text-blue-800',
  Planning:      'bg-yellow-100 text-yellow-800',
  Completed:     'bg-green-100 text-green-800',
  'On Hold':     'bg-orange-100 text-orange-800',
  Cancelled:     'bg-red-100 text-red-800',
};

const taskStatusBg = {
  Pending:      'bg-gray-100 text-gray-700',
  'In Progress':'bg-purple-100 text-purple-700',
  'In Review':  'bg-yellow-100 text-yellow-800',
  Completed:    'bg-green-100 text-green-800',
  Overdue:      'bg-red-100 text-red-700',
};

/* ── TOMORROW REMINDERS ──────────────────────────────────── */
function TomorrowReminders({ userId }) {
  const [refetchKey, setRefetchKey] = useState(0);
  const { data: reminders } = useSupabase(async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const start = new Date(tomorrow); start.setHours(0, 0, 0, 0);
    const end   = new Date(tomorrow); end.setHours(23, 59, 59, 999);
    const { data } = await supabase
      .from('reminders').select('*')
      .eq('user_id', userId)
      .gte('remind_at', start.toISOString())
      .lte('remind_at', end.toISOString())
      .order('remind_at');
    return (data ?? []).filter(r => !r.done);
  }, null, [userId, refetchKey]);

  async function markDone(id) {
    await supabase.from('reminders').update({ done: true }).eq('id', id);
    setRefetchKey(k => k + 1);
  }

  if (!(reminders ?? []).length) return null;
  return (
    <div className="bg-purple-50 border border-purple-200 rounded-xl p-5 flex flex-col gap-3">
      <h3 className="font-semibold text-purple-800 flex items-center gap-2 text-sm">
        <Bell size={15} className="text-purple-600" /> Reminders Due Tomorrow
      </h3>
      <div className="flex flex-col gap-2">
        {(reminders ?? []).map(r => (
          <div key={r.id} className="flex items-center gap-3 bg-white rounded-lg px-4 py-3 border border-purple-100">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 text-sm truncate">{r.title}</p>
              {r.note && <p className="text-xs text-gray-500 truncate">{r.note}</p>}
              <p className="text-[11px] text-purple-600 mt-0.5">
                {new Date(r.remind_at).toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
              </p>
            </div>
            <button onClick={() => markDone(r.id)}
              className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition-colors">
              <Check size={12} /> Mark Done
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── OVERVIEW ─────────────────────────────────────────────── */
function OverviewPanel({ setActiveTab, user }) {
  const { data: stats, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_stats')
      .select('*')
      .eq('manager_id', user?.id)
      .single();
    if (error) return null;
    return data;
  }, null, [user?.id]);

  const { data: recentTasks } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_project_tasks')
      .select('id, task_title, status, priority, due_date, project_name')
      .eq('project_manager_id', user?.id)
      .not('status', 'eq', 'Completed')
      .order('due_date', { ascending: true })
      .limit(5);
    if (error) return [];
    return data;
  }, null, [user?.id]);

  const kpis = [
    { label: 'Active Projects', value: stats?.active_projects ?? 0,   bg: 'bg-purple-100',  text: 'text-purple-700' },
    { label: 'Total Tasks',     value: stats?.total_tasks ?? 0,        bg: 'bg-blue-100',    text: 'text-blue-700' },
    { label: 'Completed Tasks', value: stats?.completed_tasks ?? 0,    bg: 'bg-green-100',   text: 'text-green-700' },
    { label: 'Overdue Tasks',   value: stats?.overdue_tasks ?? 0,      bg: 'bg-red-100',     text: 'text-red-700' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-xl text-gray-800">Workspace Overview</h2>
          <p className="text-sm text-gray-500">Your project portfolio at a glance</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-purple-50"><RefreshCw size={15} /></button>
      </div>

      <TomorrowReminders userId={user?.id} />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(({ label, value, bg, text }) => (
          <article key={label} className={`${bg} rounded-xl p-5 flex flex-col gap-2`}>
            <p className={`font-bold text-4xl tabular-nums ${text}`}>{value}</p>
            <p className={`text-xs font-semibold ${text}`}>{label}</p>
          </article>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white rounded-xl border border-purple-100 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Upcoming Tasks</h3>
            <button onClick={() => setActiveTab('tasks')} className="text-xs font-semibold text-purple-600 hover:underline">View all</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Task', 'Project', 'Priority', 'Status', 'Due'].map(h => (
                    <th key={h} className="pb-2 px-2 text-xs font-semibold text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(recentTasks ?? []).map(t => (
                  <tr key={t.id} className="hover:bg-purple-50/30">
                    <td className="py-2.5 px-2 text-sm font-semibold text-gray-800">{t.task_title}</td>
                    <td className="py-2.5 px-2 text-xs text-gray-500">{t.project_name}</td>
                    <td className="py-2.5 px-2 text-xs font-semibold" style={{ color: t.priority === 'High' ? '#B3261E' : t.priority === 'Medium' ? '#8C5A00' : '#1F6E4A' }}>{t.priority}</td>
                    <td className="py-2.5 px-2"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${taskStatusBg[t.status] || 'bg-gray-100 text-gray-700'}`}>{t.status}</span></td>
                    <td className="py-2.5 px-2 text-xs text-gray-500 tabular-nums">{t.due_date || '—'}</td>
                  </tr>
                ))}
                {!(recentTasks ?? []).length && (
                  <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">No upcoming tasks.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="xl:col-span-4 bg-white rounded-xl border border-purple-100 p-6 flex flex-col gap-4">
          <h3 className="font-semibold text-gray-800">Portfolio Summary</h3>
          <div className="flex flex-col gap-3">
            {[
              ['Total Projects',    stats?.total_projects ?? 0,    'text-gray-800'],
              ['Active Projects',   stats?.active_projects ?? 0,   'text-purple-600'],
              ['Completed Projects',stats?.completed_projects ?? 0,'text-green-600'],
              ['Team Size',         stats?.team_size ?? 0,         'text-blue-600'],
              ['Pending Tasks',     stats?.pending_tasks ?? 0,     'text-yellow-700'],
            ].map(([label, val, color]) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{label}</span>
                <span className={`font-bold tabular-nums ${color}`}>{val}</span>
              </div>
            ))}
          </div>
          <button onClick={() => setActiveTab('projects')} className="mt-auto w-full py-2.5 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors">View Projects</button>
        </aside>
      </div>
    </div>
  );
}

/* ── PROJECTS ─────────────────────────────────────────────── */
function ProjectsPanel({ user }) {
  const [filter, setFilter] = useState('all');
  const { data: projects, loading, refetch } = useSupabase(
    () => projectService.getAll().then(ps => ps.filter(p => p.project_manager_id === user?.id)),
    cb => projectService.subscribe(cb),
    [user?.id]
  );
  const visible = (projects ?? []).filter(p => filter === 'all' || p.status === filter);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-xl p-6 shadow-sm border border-purple-100">
        <div>
          <h2 className="font-bold text-xl text-gray-800">My Projects</h2>
          <p className="text-sm text-gray-500">All projects you manage</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['all','In Progress','Planning','On Hold','Completed'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${filter === s ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {s === 'all' ? `All (${(projects ?? []).length})` : s}
            </button>
          ))}
          <button onClick={refetch} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-purple-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
        </div>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-52 bg-white rounded-xl border border-purple-100 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.map(p => (
            <article key={p.id} className="bg-white rounded-xl border border-purple-100 p-5 flex flex-col gap-4 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-800 truncate">{p.project_name}</h3>
                  {p.project_code && <p className="text-[11px] font-mono text-purple-600">{p.project_code}</p>}
                </div>
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusColors[p.status] || 'bg-gray-100 text-gray-700'}`}>{p.status}</span>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2">{p.description || '—'}</p>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Progress</span>
                  <span className="text-xs font-semibold text-gray-800 tabular-nums">{p.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-purple-50 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${p.progress}%`, background: progressColor(p.progress) }} />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
                <span>{p.team_size} members</span>
                <span>Due: {p.deadline || '—'}</span>
              </div>
            </article>
          ))}
          {!visible.length && <p className="col-span-3 py-12 text-center text-sm text-gray-400">No projects found.</p>}
        </div>
      )}
    </div>
  );
}

/* ── TASKS ────────────────────────────────────────────────── */
function TasksPanel({ user }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const { data: tasks, loading, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_project_tasks')
      .select('*')
      .eq('project_manager_id', user?.id)
      .order('due_date', { ascending: true });
    if (error) throw error;
    return data;
  }, null, [user?.id]);
  const filtered = (tasks ?? []).filter(t => statusFilter === 'All' || t.status === statusFilter);
  const cols = [
    { title: 'Pending',    items: filtered.filter(t => t.status === 'Pending') },
    { title: 'In Progress',items: filtered.filter(t => t.status === 'In Progress') },
    { title: 'In Review',  items: filtered.filter(t => t.status === 'In Review') },
    { title: 'Completed',  items: filtered.filter(t => t.status === 'Completed') },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-xl text-gray-800">Tasks</h2>
          <p className="text-sm text-gray-500">All tasks across your managed projects</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['All','Pending','In Progress','In Review','Completed','Overdue'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${statusFilter === s ? 'bg-purple-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-purple-50'}`}>{s}</button>
          ))}
          <button onClick={refetch} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-purple-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
        </div>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-64 bg-white rounded-xl border border-purple-100 animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {cols.map(col => (
            <div key={col.title} className="bg-white/80 rounded-xl p-4 border border-gray-200 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 text-sm">{col.title}</h3>
                <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-mono">{col.items.length}</span>
              </div>
              {col.items.map(t => (
                <article key={t.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex flex-col gap-2">
                  <p className="font-semibold text-gray-800 text-sm">{t.task_title}</p>
                  <p className="text-xs text-gray-500">{t.project_name}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold" style={{ color: t.priority === 'High' || t.priority === 'Critical' ? '#B3261E' : t.priority === 'Medium' ? '#8C5A00' : '#1F6E4A' }}>{t.priority}</span>
                    <span className="text-xs text-gray-400 tabular-nums">{t.due_date || '—'}</span>
                  </div>
                </article>
              ))}
              {!col.items.length && <p className="text-xs text-gray-400 text-center py-4">No tasks</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── TIMELINE ────────────────────────────────────────────── */
const MILESTONE_COLORS = ['bg-purple-600', 'bg-teal-600', 'bg-pink-600', 'bg-indigo-600', 'bg-orange-500', 'bg-blue-600'];
function TimelinePanel({ user }) {
  const { data: milestones, loading, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('milestones')
      .select('*, projects(id, project_name, project_manager_id, deadline)')
      .order('target_date', { ascending: true });
    if (error) throw error;
    return data
      .filter(m => m.projects?.project_manager_id === user?.id)
      .map(m => ({ ...m, project_name: m.projects?.project_name ?? '—', deadline: m.projects?.deadline }));
  }, null, [user?.id]);
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-xl text-gray-800">Milestones Timeline</h2>
          <p className="text-sm text-gray-500">Key milestones across your projects</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-purple-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
      </div>
      {loading ? (
        <div className="flex flex-col gap-3">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-gray-50 rounded-xl animate-pulse" />)}</div>
      ) : (milestones ?? []).length === 0 ? (
        <p className="text-center text-sm text-gray-400 py-10">No milestones found.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {(milestones ?? []).map((m, i) => (
            <div key={m.id} className="grid grid-cols-12 items-center gap-4 py-3 border-b border-gray-100 last:border-0">
              <div className="col-span-4">
                <p className="font-semibold text-gray-800 text-sm truncate">{m.title}</p>
                <p className="text-xs text-gray-500 truncate">{m.project_name}</p>
              </div>
              <div className="col-span-5 bg-gray-100 rounded-full h-8 p-1 flex items-center">
                <div className={`h-full rounded-full ${MILESTONE_COLORS[i % MILESTONE_COLORS.length]} px-3 flex items-center text-xs font-semibold text-white`}
                  style={{ width: `${Math.max(20, m.progress)}%` }}>
                  {m.progress}%
                </div>
              </div>
              <div className="col-span-2 flex justify-center">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  m.status === 'Completed' ? 'bg-green-100 text-green-800' :
                  m.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                }`}>{m.status}</span>
              </div>
              <div className="col-span-1 text-right">
                <span className="text-xs text-gray-400 tabular-nums">{m.target_date || '—'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── TEAM ──────────────────────────────────────────────────── */
function TeamPanel() {
  const { data: members, loading, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('team_workload')
      .select('*')
      .eq('role', 'developer')
      .order('full_name');
    if (error) throw error;
    return data;
  });
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-xl text-gray-800">Team Members</h2>
          <p className="text-sm text-gray-500">Developer workload overview</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-purple-50"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-52 bg-white rounded-xl border border-purple-100 animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {(members ?? []).map(m => {
            const workloadPct = m.total_tasks > 0 ? Math.min(100, Math.round((m.active_tasks / m.total_tasks) * 100)) : 0;
            return (
              <article key={m.id} className="bg-white rounded-xl border border-purple-100 p-5 flex flex-col items-center text-center gap-4 shadow-sm">
                {m.profile_image
                  ? <img src={m.profile_image} alt={m.full_name} className="w-16 h-16 rounded-full object-cover ring-4 ring-purple-50" />
                  : <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center ring-4 ring-purple-50 font-bold text-purple-600 text-xl">{m.full_name?.[0]}</div>
                }
                <div>
                  <h3 className="font-semibold text-gray-800">{m.full_name}</h3>
                  <p className="text-xs text-gray-500">{m.email}</p>
                  {m.employee_id && <p className="text-[11px] text-purple-600 font-mono">{m.employee_id}</p>}
                </div>
                <div className="w-full flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Workload</span>
                    <span className="font-semibold text-purple-600 tabular-nums">{m.active_tasks} active</span>
                  </div>
                  <div className="h-2 rounded-full bg-purple-50 overflow-hidden">
                    <div className="h-full rounded-full bg-purple-500 transition-all" style={{ width: `${workloadPct}%` }} />
                  </div>
                </div>
                <div className="w-full grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-purple-50 p-2 text-center">
                    <p className="font-bold text-purple-600 tabular-nums">{m.active_tasks}</p>
                    <p className="text-[11px] text-purple-600">Active</p>
                  </div>
                  <div className="rounded-lg bg-green-50 p-2 text-center">
                    <p className="font-bold text-green-600 tabular-nums">{m.completed_tasks}</p>
                    <p className="text-[11px] text-green-600">Done</p>
                  </div>
                </div>
              </article>
            );
          })}
          {!(members ?? []).length && <p className="col-span-4 py-12 text-center text-sm text-gray-400">No team members found.</p>}
        </div>
      )}
    </div>
  );
}

/* ── REPORTS ─────────────────────────────────────────────── */
function ReportsPanel({ user }) {
  const { data: stats } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_stats')
      .select('*')
      .eq('manager_id', user?.id)
      .single();
    if (error) return null;
    return data;
  }, null, [user?.id]);
  const { data: devStats } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('developer_productivity')
      .select('id, full_name, total_tasks, completed_tasks, completion_rate')
      .order('completion_rate', { ascending: false })
      .limit(5);
    if (error) return [];
    return data;
  });
  const completionRate = stats?.total_tasks > 0
    ? Math.round((stats.completed_tasks / stats.total_tasks) * 100)
    : 0;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-bold text-xl text-gray-800">Reports</h2>
        <p className="text-sm text-gray-500">Live metrics from your project portfolio</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Task Completion Rate', value: `${completionRate}%`,          color: 'text-purple-600', desc: 'Completed vs total tasks across all your projects.' },
          { label: 'Overdue Tasks',         value: stats?.overdue_tasks ?? 0,     color: 'text-red-600',    desc: 'Tasks past their deadline and not yet completed.' },
          { label: 'Team Size',             value: stats?.team_size ?? 0,         color: 'text-blue-600',   desc: 'Total developers assigned across your projects.' },
        ].map(s => (
          <article key={s.label} className="bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col gap-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{s.label}</p>
            <p className={`font-bold text-4xl tabular-nums ${s.color}`}>{s.value}</p>
            <p className="text-sm text-gray-500">{s.desc}</p>
          </article>
        ))}
      </div>
      <div className="bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col gap-4">
        <h3 className="font-semibold text-gray-800">Developer Productivity</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                {['Developer', 'Total Tasks', 'Completed', 'Completion Rate'].map(h => (
                  <th key={h} className="pb-2 px-2 text-xs font-semibold text-gray-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(devStats ?? []).map(d => (
                <tr key={d.id} className="hover:bg-purple-50/30">
                  <td className="py-3 px-2 font-semibold text-sm text-gray-800">{d.full_name}</td>
                  <td className="py-3 px-2 text-sm text-gray-600 tabular-nums">{d.total_tasks}</td>
                  <td className="py-3 px-2 text-sm text-gray-600 tabular-nums">{d.completed_tasks}</td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 rounded-full bg-purple-50 overflow-hidden">
                        <div className="h-full rounded-full bg-purple-500" style={{ width: `${d.completion_rate}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-purple-600 tabular-nums">{d.completion_rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {!(devStats ?? []).length && <tr><td colSpan={4} className="py-8 text-center text-sm text-gray-400">No data available.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── MAIN EXPORT ──────────────────────────────────────────── */
export default function ManagerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const panels = {
    overview: <OverviewPanel setActiveTab={setActiveTab} user={user} />,
    projects: <ProjectsPanel user={user} />,
    tasks:    <TasksPanel user={user} />,
    timeline: <TimelinePanel user={user} />,
    team:     <TeamPanel />,
    reports:  <ReportsPanel user={user} />,
  };
  return (
    <div className="flex flex-col gap-0 -m-4 sm:-m-6">
      <header className="px-4 lg:px-6 pt-5 pb-4 flex flex-col gap-4 bg-white border-b border-gray-100">
        <div>
          <p className="text-xs font-semibold text-purple-600 uppercase tracking-widest">Visual Tech</p>
          <h1 className="font-bold text-lg text-gray-800 leading-tight">Project Manager Console</h1>
        </div>
        <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full bg-gray-50 border border-gray-200 shadow-sm">
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                activeTab === tab.id ? 'bg-purple-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
              }`}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </header>
      <main className="flex-1 p-4 lg:p-6">
        {panels[activeTab]}
      </main>
    </div>
  );
}
