import { useState } from 'react';
import { Plus, Pencil, Eye, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { projectService } from '../../services/projectService';
import { activityService } from '../../services/activityService';
import { progressColor } from '../../utils/formatters';

const statusColors = {
  'In Progress': 'bg-[#EBF4FE] text-[#1E40AF]',
  Planning:      'bg-[#FEF3C7] text-[#78350F]',
  Completed:     'bg-[#DCFCE7] text-[#14532D]',
  'On Hold':     'bg-[#FEF3C7] text-[#92400E]',
  Cancelled:     'bg-[#FEE2E2] text-[#DC2626]',
};

const EMPTY = { project_name: '', description: '', deadline: '', status: 'Planning', priority: 'Medium', progress: 0 };

export default function MgrProjects() {
  const { user } = useAuth();

  const { data: projects, loading, error, refetch } = useSupabase(
    () => projectService.getAll().then(ps => ps.filter(p => p.project_manager_id === user?.id)),
    cb => projectService.subscribe(cb),
    [user?.id]
  );

  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  function openCreate() { setEditProject(null); setForm(EMPTY); setModalError(''); setShowModal(true); }
  function openEdit(p) {
    setEditProject(p);
    setForm({ project_name: p.project_name, description: p.description ?? '', deadline: p.deadline ?? '', status: p.status, priority: p.priority ?? 'Medium', progress: p.progress ?? 0 });
    setModalError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.project_name.trim()) return setModalError('Project name is required.');
    setSaving(true); setModalError('');
    try {
      if (editProject) {
        await projectService.update(editProject.id, form);
        await activityService.log(user.id, 'Updated project', 'project', editProject.id, editProject.project_name);
      } else {
        const p = await projectService.create({ ...form, project_manager_id: user.id });
        await activityService.log(user.id, 'Created project', 'project', p.id, p.project_name);
      }
      setShowModal(false);
      refetch();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Projects</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Manage your assigned projects</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
          <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6554E8] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors">
            <Plus size={16} /><span>New Project</span>
          </button>
        </div>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FDECEE] text-[#A8242F] font-jakarta text-sm">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-52 bg-white rounded-xl border border-[#ECECF1] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(projects ?? []).map(p => (
            <article key={p.id} className="bg-white rounded-xl border border-[#ECECF1] p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-jakarta font-semibold text-[#252533] truncate">{p.project_name}</h3>
                  {p.project_code && <p className="font-jakarta text-[11px] font-mono text-[#6554E8]">{p.project_code}</p>}
                </div>
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${statusColors[p.status] || 'bg-gray-100 text-gray-700'}`}>{p.status}</span>
              </div>
              <p className="font-jakarta text-xs text-[#6E6E7A] line-clamp-2">{p.description}</p>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-jakarta text-xs text-[#6E6E7A]">Progress</span>
                  <span className="font-jakarta text-xs font-semibold text-[#252533] tabular-nums">{p.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F0ECFF] overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${p.progress}%`, background: progressColor(p.progress) }} />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-jakarta text-[#6E6E7A]">
                <span>{p.team_size} members</span>
                <span>Due: {p.deadline || '—'}</span>
              </div>
              <div className="flex gap-2 pt-1 border-t border-[#ECECF1]">
                <button onClick={() => openEdit(p)} className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#F0ECFF] text-[#6554E8] font-jakarta text-xs font-semibold hover:bg-[#6554E8] hover:text-white transition-colors"><Pencil size={12} />Edit</button>
              </div>
            </article>
          ))}
          {!(projects ?? []).length && <p className="col-span-3 py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No projects assigned yet.</p>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-[#252533]/40 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-jakarta font-bold text-lg text-[#252533]">{editProject ? 'Edit Project' : 'New Project'}</h2>
            {modalError && <p className="text-xs text-red-600 font-jakarta bg-red-50 px-3 py-2 rounded-lg">{modalError}</p>}
            {[['Project Name', 'project_name', 'text'], ['Description', 'description', 'text']].map(([label, key, type]) => (
              <label key={key} className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#252533]">{label}</span>
                <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
              </label>
            ))}
            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Deadline</span>
              <input type="date" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
            </label>
            {editProject && (
              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-jakarta text-xs font-semibold text-[#252533]">Progress</span>
                  <span className="font-jakarta text-xs font-semibold text-[#6554E8] tabular-nums">{form.progress}%</span>
                </div>
                <input
                  type="range" min={0} max={100} step={1}
                  value={form.progress}
                  onChange={e => setForm(f => ({ ...f, progress: Number(e.target.value) }))}
                  className="w-full accent-[#6554E8] cursor-pointer"
                />
                <div className="h-2 rounded-full bg-[#F0ECFF] overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-300" style={{ width: `${form.progress}%`, background: progressColor(form.progress) }} />
                </div>
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Status</span>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]">
                {['Planning', 'In Progress', 'On Hold', 'Completed'].map(s => <option key={s}>{s}</option>)}
              </select>
            </label>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm font-semibold text-[#6E6E7A] hover:bg-[#F9F9FB] transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg bg-[#6554E8] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors disabled:opacity-60">{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
