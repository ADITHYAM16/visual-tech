import { useState } from 'react';
import { Search, Plus, Pencil, Trash2, Archive, RefreshCw, ChevronDown } from 'lucide-react';
import { useAdminProjects } from '../../hooks/admin/useAdminProjects';
import { adminProjectService } from '../../services/admin/adminProjectService';
import { useAuth } from '../../context/AuthContext';
import { progressColor } from '../../utils/formatters';

const STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled', 'Archived'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const statusColors = {
  'In Progress': 'bg-[#EBF4FE] text-[#1E40AF]',
  Planning:      'bg-[#FEF3C7] text-[#78350F]',
  Completed:     'bg-[#DCFCE7] text-[#14532D]',
  Archived:      'bg-[#F1ECF8] text-[#484554]',
  'On Hold':     'bg-[#FEF3C7] text-[#92400E]',
  Cancelled:     'bg-[#FEE2E2] text-[#DC2626]',
};

const EMPTY_FORM = { project_name: '', description: '', project_code: '', project_manager_id: '', start_date: '', deadline: '', priority: 'Medium', status: 'Planning' };

export default function AdminProjects() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { projects, managers, loading, error, refetch } = useAdminProjects({ search, status: statusFilter || null });

  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() { setEditProject(null); setForm(EMPTY_FORM); setModalError(''); setShowModal(true); }
  function openEdit(p) {
    setEditProject(p);
    setForm({
      project_name: p.project_name, description: p.description ?? '',
      project_code: p.project_code ?? '', project_manager_id: p.project_manager_id ?? '',
      start_date: p.start_date ?? '', deadline: p.deadline ?? '',
      priority: p.priority ?? 'Medium', status: p.status,
    });
    setModalError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.project_name.trim()) return setModalError('Project name is required.');
    setSaving(true); setModalError('');
    try {
      if (editProject) {
        await adminProjectService.update(editProject.id, form, user.id);
      } else {
        await adminProjectService.create(form, user.id);
      }
      setShowModal(false);
      refetch();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(p) {
    await adminProjectService.archive(p.id, user.id);
    refetch();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminProjectService.delete(deleteTarget.id, user.id);
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Project Management</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">All projects across Visual Tech</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refetch} className="p-2 rounded-lg border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
          <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D4AFE] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors">
            <Plus size={16} /><span>New Project</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#484554] pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#1C1A23] placeholder:text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['', ...STATUSES].map(s => (
            <button key={s || 'all'} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg font-jakarta text-xs font-semibold transition-colors ${statusFilter === s ? 'bg-[#6D4AFE] text-white' : 'bg-white border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]'}`}>
              {s || 'All'}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-jakarta text-sm">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-52 bg-white rounded-xl animate-pulse adm-soft-card-shadow" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(p => (
            <article key={p.id} className="bg-white rounded-xl adm-soft-card-shadow p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-jakarta font-semibold text-[#1C1A23] truncate">{p.project_name}</h3>
                  {p.project_code && <p className="font-jakarta text-[11px] font-mono text-[#6D4AFE]">{p.project_code}</p>}
                  <p className="font-jakarta text-xs text-[#484554] mt-0.5 line-clamp-2">{p.description}</p>
                </div>
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${statusColors[p.status] || 'bg-gray-100 text-gray-700'}`}>{p.status}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-jakarta text-xs text-[#484554]">Progress</span>
                  <span className="font-jakarta text-xs font-semibold text-[#1C1A23] tabular-nums">{p.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F1ECF8] overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${p.progress}%`, background: progressColor(p.progress) }} />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-jakarta text-[#484554]">
                <span>PM: <span className="font-semibold text-[#1C1A23]">{p.manager_name}</span></span>
                <span>Due: <span className="font-semibold text-[#1C1A23]">{p.deadline || '—'}</span></span>
              </div>
              <div className="flex gap-2 pt-1 border-t border-[#DCD6E8]">
                <button onClick={() => openEdit(p)} className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#EAE4FF] text-[#4B3C8F] font-jakarta text-xs font-semibold hover:bg-[#6D4AFE] hover:text-white transition-colors"><Pencil size={12} />Edit</button>
                <button onClick={() => handleArchive(p)} className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#FEF3C7] text-[#78350F] font-jakarta text-xs font-semibold hover:bg-[#F59E0B] hover:text-white transition-colors"><Archive size={12} />Archive</button>
                <button onClick={() => setDeleteTarget(p)} className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-jakarta text-xs font-semibold hover:bg-[#DC2626] hover:text-white transition-colors"><Trash2 size={12} />Delete</button>
              </div>
            </article>
          ))}
          {!projects.length && <p className="col-span-3 py-12 text-center font-jakarta text-sm text-[#484554]">No projects found.</p>}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#1E1844]/40 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="font-jakarta font-bold text-lg text-[#1C1A23]">{editProject ? 'Edit Project' : 'New Project'}</h2>
            {modalError && <p className="text-xs text-red-600 font-jakarta bg-red-50 px-3 py-2 rounded-lg">{modalError}</p>}

            <div className="grid grid-cols-2 gap-4">
              {[['Project Name', 'project_name', 'text'], ['Project Code', 'project_code', 'text']].map(([label, key, type]) => (
                <label key={key} className="flex flex-col gap-1 col-span-2 sm:col-span-1">
                  <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">{label}</span>
                  <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
                </label>
              ))}
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Description</span>
              <textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE] resize-none" />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Project Manager</span>
              <select value={form.project_manager_id} onChange={e => setForm(f => ({ ...f, project_manager_id: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
                <option value="">— Unassigned —</option>
                {managers.map(m => <option key={m.id} value={m.id}>{m.full_name}</option>)}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-4">
              {[['Start Date', 'start_date', 'date'], ['Deadline', 'deadline', 'date']].map(([label, key, type]) => (
                <label key={key} className="flex flex-col gap-1">
                  <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">{label}</span>
                  <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Priority</span>
                <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Status</span>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-lg border border-[#DCD6E8] font-jakarta text-sm font-semibold text-[#484554] hover:bg-[#F7F1FE] transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg bg-[#6D4AFE] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors disabled:opacity-60">
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-[#1E1844]/40 z-50 flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-jakarta font-bold text-lg text-[#1C1A23]">Delete Project?</h2>
            <p className="font-jakarta text-sm text-[#484554]">This will permanently delete <span className="font-semibold text-[#1C1A23]">{deleteTarget.project_name}</span> and all associated tasks.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 rounded-lg border border-[#DCD6E8] font-jakarta text-sm font-semibold text-[#484554] hover:bg-[#F7F1FE] transition-colors">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 rounded-lg bg-[#DC2626] text-white font-jakarta text-sm font-semibold hover:bg-[#B91C1C] transition-colors disabled:opacity-60">
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
