import { useState } from 'react';
import { FileDown, FileText, RefreshCw, Loader2 } from 'lucide-react';
import { adminReportService } from '../../services/admin/adminReportService';
import { useSupabase } from '../../hooks/useSupabase';
import { adminTaskService } from '../../services/admin/adminTaskService';

const REPORT_TYPES = [
  { key: 'user',        title: 'User Report',                  desc: 'All registered users with roles, status and 2FA.',         type: 'User' },
  { key: 'project',     title: 'Project Report',               desc: 'Status, progress and deadline tracking for all projects.',  type: 'Project' },
  { key: 'task',        title: 'Task Report',                  desc: 'Task assignments, statuses and due dates.',                 type: 'Task' },
  { key: 'productivity',title: 'Developer Productivity Report', desc: 'Individual developer task completion rates.',              type: 'Performance' },
  { key: 'overdue',     title: 'Overdue Tasks Report',         desc: 'All tasks past their due date.',                           type: 'Task' },
  { key: 'workload',    title: 'Team Workload Report',         desc: 'Active vs completed tasks per team member.',               type: 'Team' },
  { key: 'activity',    title: 'System Activity Report',       desc: 'Full audit trail of all system events.',                   type: 'Security' },
];

const typeColors = {
  User:        'bg-[#EBF4FE] text-[#1E40AF]',
  Project:     'bg-[#FEF3C7] text-[#78350F]',
  Task:        'bg-[#DCFCE7] text-[#14532D]',
  Performance: 'bg-[#FEE2E2] text-[#DC2626]',
  Team:        'bg-[#EAE4FF] text-[#4B3C8F]',
  Security:    'bg-[#F1ECF8] text-[#484554]',
};

export default function AdminReports() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [generating, setGenerating] = useState({});
  const [previews, setPreviews] = useState({});

  const { data: projects } = useSupabase(() => adminTaskService.getProjects());
  const { data: developers } = useSupabase(() => adminTaskService.getDevelopers());

  async function generate(key) {
    setGenerating(g => ({ ...g, [key]: true }));
    try {
      let data = [];
      const opts = { startDate: startDate || undefined, endDate: endDate || undefined };
      if (key === 'user')         data = await adminReportService.generateUserReport(opts);
      else if (key === 'project') data = await adminReportService.generateProjectReport({ ...opts, status: undefined });
      else if (key === 'task')    data = await adminReportService.generateTaskReport({ ...opts, projectId: projectFilter || undefined, assigneeId: assigneeFilter || undefined });
      else if (key === 'productivity') data = await adminReportService.generateProductivityReport(opts);
      else if (key === 'overdue') data = await adminReportService.generateOverdueReport();
      else if (key === 'workload') data = await adminReportService.generateWorkloadReport();
      else if (key === 'activity') data = await adminReportService.generateActivityReport(opts);
      setPreviews(p => ({ ...p, [key]: data }));
    } catch (err) {
      alert('Report generation failed: ' + err.message);
    } finally {
      setGenerating(g => ({ ...g, [key]: false }));
    }
  }

  function downloadCSV(key, title) {
    const data = previews[key];
    if (!data?.length) return alert('Generate the report first.');
    const csv = adminReportService.toCSV(data);
    adminReportService.downloadCSV(csv, `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
  }

  return (
    <>
      <div>
        <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Reports</h1>
        <p className="font-jakarta text-sm text-[#484554] mt-1">Generate and export system reports from live data</p>
      </div>

      {/* Global Filters */}
      <div className="bg-white rounded-xl adm-soft-card-shadow p-5 flex flex-wrap gap-4 items-end">
        <label className="flex flex-col gap-1">
          <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Start Date</span>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">End Date</span>
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Project (Task report)</span>
          <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
            <option value="">All Projects</option>
            {(projects ?? []).map(p => <option key={p.id} value={p.id}>{p.project_name}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Developer (Task report)</span>
          <select value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
            <option value="">All Developers</option>
            {(developers ?? []).map(d => <option key={d.id} value={d.id}>{d.full_name}</option>)}
          </select>
        </label>
        <button onClick={() => { setStartDate(''); setEndDate(''); setProjectFilter(''); setAssigneeFilter(''); setPreviews({}); }}
          className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-xs font-semibold text-[#484554] hover:bg-[#F7F1FE] transition-colors flex items-center gap-1.5">
          <RefreshCw size={13} />Clear
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {REPORT_TYPES.map(({ key, title, desc, type }) => {
          const preview = previews[key];
          const isGenerating = generating[key];
          return (
            <article key={key} className="bg-white rounded-xl adm-soft-card-shadow p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-lg bg-[#EAE4FF] flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-[#6D4AFE]" />
                </div>
                <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${typeColors[type]}`}>{type}</span>
              </div>
              <div>
                <h3 className="font-jakarta font-semibold text-[#1C1A23]">{title}</h3>
                <p className="font-jakarta text-xs text-[#484554] mt-1">{desc}</p>
                {preview && (
                  <p className="font-jakarta text-[11px] text-[#6D4AFE] mt-1 font-semibold">{preview.length} records ready</p>
                )}
              </div>
              <div className="flex gap-2 pt-1 border-t border-[#DCD6E8]">
                <button onClick={() => generate(key)} disabled={isGenerating}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#EAE4FF] text-[#4B3C8F] font-jakarta text-xs font-semibold hover:bg-[#6D4AFE] hover:text-white transition-colors disabled:opacity-60">
                  {isGenerating ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} />}
                  {isGenerating ? 'Loading…' : 'Generate'}
                </button>
                <button onClick={() => downloadCSV(key, title)} disabled={!preview?.length}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#DCFCE7] text-[#14532D] font-jakarta text-xs font-semibold hover:bg-[#16A34A] hover:text-white transition-colors disabled:opacity-40">
                  <FileDown size={13} />CSV
                </button>
              </div>

              {/* Preview table */}
              {preview?.length > 0 && (
                <div className="overflow-x-auto max-h-40 border border-[#DCD6E8] rounded-lg">
                  <table className="w-full text-left text-[11px] font-jakarta">
                    <thead className="bg-[#F7F1FE] sticky top-0">
                      <tr>
                        {Object.keys(preview[0])
                          .filter(k => !['users','project','assignee','creator','manager','id'].includes(k))
                          .slice(0, 5)
                          .map(k => <th key={k} className="px-2 py-1.5 font-semibold text-[#484554] capitalize">{k.replace(/_/g, ' ')}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCD6E8]">
                      {preview.slice(0, 5).map((row, i) => (
                        <tr key={i} className="hover:bg-[#F7F1FE]/50">
                          {Object.entries(row)
                            .filter(([k]) => !['users','project','assignee','creator','manager','id'].includes(k))
                            .slice(0, 5)
                            .map(([k, v]) => (
                              <td key={k} className="px-2 py-1.5 text-[#484554] truncate max-w-[100px]">
                                {v === null || v === undefined ? '—' : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v).slice(0, 30)}
                              </td>
                            ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {preview.length > 5 && <p className="px-2 py-1 font-jakarta text-[11px] text-[#484554] bg-[#F7F1FE]">+{preview.length - 5} more rows in CSV export</p>}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
