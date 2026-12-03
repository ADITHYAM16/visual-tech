import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const TABS = [
  { id: 'overview',  icon: 'dashboard',      label: 'Overview' },
  { id: 'projects',  icon: 'folder_open',     label: 'Projects' },
  { id: 'tasks',     icon: 'view_kanban',     label: 'Tasks' },
  { id: 'timeline',  icon: 'calendar_month',  label: 'Timeline' },
  { id: 'team',      icon: 'group',           label: 'Team' },
  { id: 'reports',   icon: 'bar_chart',       label: 'Reports' },
];

/* ── OVERVIEW ─────────────────────────────────────────────── */
function OverviewPanel({ setActiveTab }) {
  const squads = [
    { label: 'CORE', planned: '58%', shipped: '76%' },
    { label: 'CLD',  planned: '66%', shipped: '88%' },
    { label: 'AIML', planned: '72%', shipped: '96%' },
    { label: 'UX',   planned: '50%', shipped: '68%' },
  ];
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
      <div className="xl:col-span-8 flex flex-col gap-6">
        {/* Hero */}
        <article className="rounded-xl p-6 lg:p-8 text-white grid grid-cols-1 md:grid-cols-12 gap-4 items-center overflow-hidden"
          style={{ background: '#6B21F5' }}>
          <div className="md:col-span-7 flex flex-col items-start gap-4">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/15">Visual Tech · Q4 Sprint 14</span>
            <h2 className="font-bold text-2xl leading-tight">Orchestrate Every Visual Tech Launch in One Place</h2>
            <p className="text-sm text-purple-200 max-w-prose">Track 12 active engineering and design initiatives, balance squad capacity, and clear release blockers.</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button onClick={() => setActiveTab('tasks')} className="px-5 py-2.5 rounded-full bg-white text-purple-700 font-semibold text-sm shadow hover:bg-purple-50 transition-colors">Open Sprint Board</button>
              <button onClick={() => setActiveTab('projects')} className="px-4 py-2.5 rounded-full bg-white/15 text-white font-semibold text-sm hover:bg-white/25 transition-colors">View 12 Projects</button>
            </div>
          </div>
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-[260px] h-40 rounded-xl bg-white/10 flex items-center justify-center">
              <span className="material-symbols-outlined text-white/30" style={{ fontSize: '64px' }}>analytics</span>
            </div>
          </div>
        </article>

        {/* Gauge + Rings */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <article className="md:col-span-7 bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-800">Sprint Delivery Health</h3>
                <p className="text-xs text-gray-500">On-time milestone completion rate</p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-green-600" />On Track
              </span>
            </div>
            <div className="flex flex-col items-center py-2">
              <svg viewBox="0 0 220 125" className="w-56 h-32">
                <defs>
                  <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFB0CD" />
                    <stop offset="60%" stopColor="#F751A1" />
                    <stop offset="100%" stopColor="#8D51FA" />
                  </linearGradient>
                </defs>
                <path d="M 24 108 A 86 86 0 0 1 196 108" fill="none" stroke="#EEEDF9" strokeWidth="22" strokeLinecap="round" />
                <path d="M 24 108 A 86 86 0 0 1 182 56" fill="none" stroke="url(#gaugeGrad)" strokeWidth="22" strokeLinecap="round" />
                <circle cx="110" cy="108" r="12" fill="#F751A1" />
                <circle cx="110" cy="108" r="5" fill="#FFFFFF" />
                <line x1="110" y1="108" x2="168" y2="64" stroke="#F751A1" strokeWidth="5" strokeLinecap="round" />
              </svg>
              <p className="font-bold text-3xl text-gray-800 tabular-nums -mt-2">88.4%</p>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
              {[['task_alt','teal','Completed','64 Tasks'],['pending_actions','purple','In Review','19 Tasks']].map(([icon, color, label, val]) => (
                <div key={label} className="flex items-center gap-3">
                  <span className={`w-9 h-9 rounded-full bg-${color}-100 text-${color}-600 flex items-center justify-center shrink-0`}>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>{icon}</span>
                  </span>
                  <div>
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="font-semibold text-gray-800 tabular-nums">{val}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="md:col-span-5 flex flex-col gap-6">
            {[{ pct: '78%', offset: 44, color: '#1ABBD9', title: 'Squad Capacity', sub: '28 of 36 engineers allocated' },
              { pct: '42%', offset: 116, color: '#8D51FA', title: 'Q4 Budget Used', sub: '$184k of $440k committed' }
            ].map(({ pct, offset, color, title, sub }) => (
              <article key={title} className="bg-white rounded-xl p-5 shadow-sm border border-purple-100 flex items-center gap-4 flex-1">
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 80 80" className="w-20 h-20 -rotate-90">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#EEEDF9" strokeWidth="8" />
                    <circle cx="40" cy="40" r="32" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray="201" strokeDashoffset={offset} />
                  </svg>
                  <span className="absolute font-semibold text-gray-800 text-sm tabular-nums">{pct}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{title}</h3>
                  <p className="text-xs text-gray-500">{sub}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Right sidebar */}
      <aside className="xl:col-span-4 bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col justify-between gap-6">
        <div className="text-center pt-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Deliverables</p>
          <p className="font-bold text-5xl text-gray-800 tabular-nums mt-1">148</p>
          <p className="text-xs font-mono text-purple-600 mt-1">Thu 03 Dec, 2026</p>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800 text-sm">Velocity by Squad</h3>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#F751A1]" />Planned</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#8D51FA]" />Shipped</span>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3 items-end h-44 border-b border-gray-100 pb-2">
            {squads.map(({ label, planned, shipped }) => (
              <div key={label} className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="flex items-end gap-1 h-36">
                  <div className="w-3.5 rounded-full bg-[#F751A1]" style={{ height: planned }} />
                  <div className="w-3.5 rounded-full bg-[#8D51FA]" style={{ height: shipped }} />
                </div>
                <span className="text-[10px] font-semibold text-gray-500">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-gray-50 p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-gray-800">Next Release Freeze</p>
            <p className="text-xs text-gray-500">Visual Tech v4.2 · Dec 11</p>
          </div>
          <button onClick={() => setActiveTab('timeline')} className="px-3 py-1.5 rounded-full bg-white text-purple-600 text-xs font-semibold shadow-sm hover:bg-purple-50 transition-colors">Timeline</button>
        </div>
      </aside>
    </div>
  );
}

/* ── PROJECTS ─────────────────────────────────────────────── */
function ProjectsPanel() {
  const [filter, setFilter] = useState('all');
  const projects = [
    { name: 'Cloud Sync Engine v3',    code: 'VT-CORE-104', track: 'Platform',       lead: 'Marcus Chen', status: 'On Track', progress: 84, date: 'Dec 14, 2026' },
    { name: 'AI Copilot Workspace',    code: 'VT-AIML-209', track: 'Intelligence',   lead: 'Elena Vance', status: 'At Risk',  progress: 52, date: 'Dec 19, 2026' },
    { name: 'Visual Design Kit 4.0',   code: 'VT-UX-088',   track: 'Design Ops',     lead: 'Priya Patel', status: 'On Track', progress: 91, date: 'Dec 11, 2026' },
    { name: 'Zero-Trust Auth Gateway', code: 'VT-SEC-312',  track: 'Infrastructure', lead: 'David Kim',   status: 'On Track', progress: 76, date: 'Dec 22, 2026' },
  ];
  const visible = filter === 'all' ? projects : projects.filter(p => p.status === filter);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-xl p-6 shadow-sm border border-purple-100">
        <div>
          <h2 className="font-bold text-xl text-gray-800">Active Visual Tech Projects</h2>
          <p className="text-sm text-gray-500">Monitor ownership, sprint progress, and delivery risk across all initiatives.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[['all','All (4)'],['On Track','On Track'],['At Risk','At Risk']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${filter === val ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-purple-100 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70">
              {['Project Name','Lead','Status','Progress','Target Date'].map(h => (
                <th key={h} className="px-6 py-4 text-xs font-semibold text-gray-500">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visible.map(p => (
              <tr key={p.code} className="hover:bg-purple-50/30 transition-colors">
                <td className="px-6 py-4">
                  <p className="font-semibold text-gray-800 text-sm">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.code} · {p.track}</p>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">{p.lead}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${p.status === 'On Track' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{p.status}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-28 h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full rounded-full bg-purple-500" style={{ width: `${p.progress}%` }} />
                    </div>
                    <span className="font-mono text-xs text-gray-700">{p.progress}%</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-xs text-gray-500">{p.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── TASKS KANBAN ─────────────────────────────────────────── */
function TasksPanel() {
  const columns = [
    { title: 'To Do', count: 3, countColor: 'bg-gray-100 text-gray-600', cards: [
      { tag: 'High Priority', tagColor: 'bg-pink-100 text-pink-800', title: 'Finalize Telemetry Schema', desc: 'Align event payloads with Cloud Sync v3 ingestion.', id: 'VT-401' },
      { tag: 'Design', tagColor: 'bg-purple-100 text-purple-700', title: 'Audit Mobile Breakpoints', desc: 'Verify drawer collapse on 390px viewports.', id: 'VT-408' },
    ]},
    { title: 'In Progress', count: 2, countColor: 'bg-purple-100 text-purple-700', cards: [
      { tag: 'Infrastructure', tagColor: 'bg-teal-100 text-teal-800', title: 'SSO Token Rotation', desc: 'Roll out short-lived JWT refresh across EU-West.', id: 'VT-389' },
      { tag: 'Blocked', tagColor: 'bg-yellow-100 text-yellow-800', title: 'Copilot Streaming Latency', desc: 'Waiting on GPU cluster quota approval.', id: 'VT-392' },
    ]},
    { title: 'Ready for Release', count: 2, countColor: 'bg-green-100 text-green-800', cards: [
      { tag: 'Verified', tagColor: 'bg-green-100 text-green-800', title: 'Design Token Export CLI', desc: 'Automated Figma-to-Tailwind sync pipeline.', id: 'VT-374' },
    ]},
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
      {columns.map(col => (
        <div key={col.title} className="bg-white/80 rounded-xl p-4 border border-gray-200 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-semibold text-gray-800">{col.title}</h2>
            <span className={`px-2.5 py-0.5 rounded-full font-mono text-xs ${col.countColor}`}>{col.count}</span>
          </div>
          {col.cards.map(card => (
            <article key={card.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-col gap-2">
              <span className={`self-start px-2.5 py-0.5 rounded-full text-xs font-semibold ${card.tagColor}`}>{card.tag}</span>
              <h3 className="font-semibold text-gray-800 text-sm">{card.title}</h3>
              <p className="text-xs text-gray-500">{card.desc}</p>
              <div className="flex items-center justify-between pt-1">
                <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-purple-600" style={{ fontSize: '14px' }}>person</span>
                </div>
                <span className="font-mono text-xs text-gray-400">{card.id}</span>
              </div>
            </article>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ── TIMELINE ─────────────────────────────────────────────── */
function TimelinePanel() {
  const rows = [
    { name: 'Cloud Sync Engine v3',    color: 'bg-purple-600 text-white',  width: '72%', ml: '0%',  dates: 'Dec 01 – Dec 14' },
    { name: 'Visual Design Kit 4.0',   color: 'bg-teal-600 text-white',    width: '55%', ml: '10%', dates: 'Dec 04 – Dec 11' },
    { name: 'AI Copilot Workspace',    color: 'bg-pink-600 text-white',    width: '65%', ml: '22%', dates: 'Dec 08 – Dec 19' },
    { name: 'Zero-Trust Auth Gateway', color: 'bg-purple-800 text-white',  width: '60%', ml: '35%', dates: 'Dec 12 – Jan 06' },
  ];
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-xl text-gray-800">Q4–Q1 Release Roadmap</h2>
          <p className="text-sm text-gray-500">Milestone schedule across Visual Tech engineering tracks.</p>
        </div>
        <span className="font-mono text-xs px-3 py-1.5 rounded-full bg-gray-100 text-purple-600">Dec 2026 – Jan 2027</span>
      </div>
      <div className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <div key={i} className={`grid grid-cols-12 items-center gap-4 py-3 ${i < rows.length - 1 ? 'border-b border-gray-100' : ''}`}>
            <div className="col-span-4 font-semibold text-gray-800 text-sm">{r.name}</div>
            <div className="col-span-8 bg-gray-100 rounded-full h-8 p-1 flex items-center">
              <div className={`h-full rounded-full ${r.color} px-3 flex items-center text-xs font-semibold`}
                style={{ width: r.width, marginLeft: r.ml }}>
                {r.dates}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── TEAM ─────────────────────────────────────────────────── */
function TeamPanel() {
  const members = [
    { name: 'Elena Vance',  role: 'AI & Product Lead',        workload: 88, color: 'text-pink-600' },
    { name: 'Marcus Chen',  role: 'Staff Platform Engineer',   workload: 76, color: 'text-purple-600' },
    { name: 'Priya Patel',  role: 'Design Systems Lead',       workload: 72, color: 'text-purple-600' },
    { name: 'David Kim',    role: 'Security & DevOps Lead',    workload: 74, color: 'text-purple-600' },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {members.map(m => (
        <article key={m.name} className="bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col items-center text-center gap-4">
          <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center ring-4 ring-purple-50">
            <span className="material-symbols-outlined text-purple-400" style={{ fontSize: '40px' }}>person</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{m.name}</h3>
            <p className="text-xs text-gray-500">{m.role}</p>
          </div>
          <div className="w-full pt-3 border-t border-gray-100 flex justify-between text-sm">
            <span className="text-gray-500">Workload</span>
            <span className={`font-mono font-semibold tabular-nums ${m.color}`}>{m.workload}%</span>
          </div>
        </article>
      ))}
    </div>
  );
}

/* ── REPORTS ──────────────────────────────────────────────── */
function ReportsPanel() {
  const stats = [
    { label: 'Sprint Velocity Trend', value: '+14.2%', color: 'text-purple-600', desc: 'Average story points shipped per 2-week sprint across Q4.' },
    { label: 'Cycle Time',            value: '2.8d',   color: 'text-gray-800',   desc: 'Median time from task start to verified production deploy.' },
    { label: 'SLA Compliance',        value: '99.1%',  color: 'text-green-600',  desc: 'Release commitments met without P1 rollbacks.' },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map(s => (
        <article key={s.label} className="bg-white rounded-xl p-6 shadow-sm border border-purple-100 flex flex-col gap-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{s.label}</p>
          <p className={`font-bold text-4xl tabular-nums ${s.color}`}>{s.value}</p>
          <p className="text-sm text-gray-500">{s.desc}</p>
        </article>
      ))}
    </div>
  );
}

/* ── MAIN EXPORT ──────────────────────────────────────────── */
export default function ManagerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const panels = {
    overview: <OverviewPanel setActiveTab={setActiveTab} />,
    projects: <ProjectsPanel />,
    tasks:    <TasksPanel />,
    timeline: <TimelinePanel />,
    team:     <TeamPanel />,
    reports:  <ReportsPanel />,
  };

  return (
    <div className="flex flex-col gap-0 -m-4 sm:-m-6">
      {/* Console Header */}
      <header className="px-4 lg:px-6 pt-5 pb-4 flex flex-col gap-4 bg-white border-b border-gray-100">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-xs font-semibold text-purple-600 uppercase tracking-widest">Visual Tech</p>
              <h1 className="font-bold text-lg text-gray-800 leading-tight">Project Manager Console</h1>
            </div>
          </div>

        </div>

        {/* Tab bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full bg-gray-50 border border-gray-200 shadow-sm">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                }`}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

        </div>
      </header>

      {/* Panel content */}
      <main className="flex-1 p-4 lg:p-6">
        {panels[activeTab]}
      </main>
    </div>
  );
}
