import { useState } from 'react';
import { FileDown, FileText, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { adminReportService } from '../../services/admin/adminReportService';

const REPORT_TYPES = [
  { key: 'project', title: 'Project Progress Report', desc: 'Status, milestones and completion rates for all managed projects.', type: 'Project' },
  { key: 'task',    title: 'Task Report',              desc: 'All tasks with status, priority, assignee and due dates.',         type: 'Task' },
  { key: 'dev',     title: 'Developer Performance',    desc: 'Individual productivity, completion rates and overdue analysis.',  type: 'Performance' },
  { key: 'overdue', title: 'Overdue Task Report',      desc: 'All tasks past their deadline.',                                   type: 'Overdue' },
];

const typeColors = {
  Project:     'bg-[#F0ECFF] text-[#4B3C8F]',
  Task:        'bg-[#E8F8F2] text-[#136F50]',
  Performance: 'bg-[#EBF4FE] text-[#1E40AF]',
  Overdue:     'bg-[#FDECEE] text-[#A8242F]',
};

export default function MgrReports() {
  const { user } = useAuth();
  const [generating, setGenerating] = useState({});
  const [previews, setPreviews] = useState({});

  async function generate(key) {
    setGenerating(g => ({ ...g, [key]: true }));
    try {
      let data = [];
      if (key === 'project') {
        const { data: d, error } = await supabase
          .from('projects')
          .select('project_name, project_code, status, progress, deadline, team_size, created_at')
          .eq('project_manager_id', user.id)
          .order('created_at', { ascending: false });
        if (error) throw error;
        data = d;
      } else if (key === 'task') {
        const { data: d, error } = await supabase
          .from('manager_project_tasks')
          .select('task_title, project_name, assignee_name, priority, status, due_date, created_at')
          .eq('project_manager_id', user.id)
          .order('created_at', { ascending: false });
        if (error) throw error;
        data = d;
      } else if (key === 'dev') {
        data = await adminReportService.generateProductivityReport();
      } else if (key === 'overdue') {
        const today = new Date().toISOString().split('T')[0];
        const { data: d, error } = await supabase
          .from('manager_project_tasks')
          .select('task_title, project_name, assignee_name, priority, status, due_date')
          .eq('project_manager_id', user.id)
          .lt('due_date', today)
          .not('status', 'eq', 'Completed');
        if (error) throw error;
        data = d;
      }
      setPreviews(p => ({ ...p, [key]: data }));
    } catch (err) {
      alert('Report failed: ' + err.message);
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
        <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Reports</h1>
        <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Generate and export project reports</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REPORT_TYPES.map(({ key, title, desc, type }) => {
          const preview = previews[key];
          const isGenerating = generating[key];
          return (
            <article key={key} className="bg-white rounded-xl border border-[#ECECF1] p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-lg bg-[#F0ECFF] flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-[#6554E8]" />
                </div>
                <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${typeColors[type]}`}>{type}</span>
              </div>
              <div>
                <h3 className="font-jakarta font-semibold text-[#252533]">{title}</h3>
                <p className="font-jakarta text-xs text-[#6E6E7A] mt-1">{desc}</p>
                {preview && <p className="font-jakarta text-[11px] text-[#6554E8] mt-1 font-semibold">{preview.length} records ready</p>}
              </div>
              <div className="flex gap-2 pt-1 border-t border-[#ECECF1]">
                <button onClick={() => generate(key)} disabled={isGenerating}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#F0ECFF] text-[#6554E8] font-jakarta text-xs font-semibold hover:bg-[#6554E8] hover:text-white transition-colors disabled:opacity-60">
                  {isGenerating ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} />}
                  {isGenerating ? 'Loading…' : 'Generate'}
                </button>
                <button onClick={() => downloadCSV(key, title)} disabled={!preview?.length}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#E8F8F2] text-[#136F50] font-jakarta text-xs font-semibold hover:bg-[#20A77A] hover:text-white transition-colors disabled:opacity-40">
                  <FileDown size={13} />CSV
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
