import { useState } from 'react';
import { Search, Plus, Pencil, Trash2, RefreshCw } from 'lucide-react';
import { useAdminTasks } from '../../hooks/admin/useAdminTasks';
import { adminTaskService } from '../../services/admin/adminTaskService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';

const STATUSES  = ['Pending', 'In Progress', 'In Review', 'Completed', 'Overdue'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

const PRIORITY_COLORS = {
  Low:      'text-[#1F6E4A]',
  Medium:   'text-[#8C5A00]',
  High:     'text-[#B3261E]',
  Critical: 'text-[#7F1D1D] font-bold',
};

const EMPTY_FORM = { task_title: '', description: '', project_id: '', assigned_to: '', priority: 'Medium', status: 'Pending', start_date: '', due_date: '' };

export default function AdminTasks() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const { tasks, developers, projects, loading, error, refetch } = useAdminTasks({
    search, status: statusFilter || null, priority: priorityFilter || null,
    projectId: projectFilter || null, overdue: overdueOnly,
  });

  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() { setEditTask(null); setForm(EMPTY_FORM); setModalError(''); setShowModal(true); }
  function openEdit(t) {
    setEditTask(t);
    setForm({
      task_title: t.task_title, description: t.description ?? '',
      project_id: t.project_id ?? '', assigned_to: t.assigned_to ?? '',
      priority: t.priority, status: t.status,
      start_date: t.start_date ?? '', due_date: t.due_date ?? '',
    });
    setModalError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.task_title.trim()) return setModalError('Task title is required.');
    setSaving(true); setModalError('');
    try {
      if (editTask) {
        await adminTaskService.update(editTask.id, form, user.id);
      } else {
        await adminTaskService.create(form, user.id);
      }
      setShowModal(false);
      refetch();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminTaskService.delete(deleteTarget.id, user.id);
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
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Task Management</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">Monitor all system tasks and assignments</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refetch} className="p-2 rounded-lg border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
          <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D4AFE] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors">
            <Plus size={16} /><span>New Task</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#484554] pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#1C1A23] placeholder:text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
          <option value="">All Priorities</option>
          {PRIORITIES.map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
          <option value="">All Projects</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.project_name}</option>)}
        </select>
        <button onClick={() => setOverdueOnly(o => !o)} className={`px-3 py-2 rounded-lg font-jakarta text-xs font-semibold transition-colors ${overdueOnly ? 'bg-[#DC2626] text-white' : 'bg-white border border-[#DCD6E8] text-[#484554] hover:bg-[#FEE2E2]'}`}>
          Overdue Only
        </button>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-jakarta text-sm">{error}</p>}

      <div className="bg-white rounded-xl adm-soft-card-shadow overflow-hidden">
        {loading ? (
          <div className="p-6 flex flex-col gap-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-10 bg-[#F7F1FE] rounded-lg animate-pulse" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#DCD6E8] bg-[#F7F1FE]">
                  {['Title', 'Project', 'Assignee', 'Priority', 'Status', 'Due Date', 'Actions'].map(h => (
                    <th key={h} className="py-3 px-4 font-jakarta text-xs font-semibold text-[#484554]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD6E8]">
                {tasks.map(t => (
                  <tr key={t.id} className="hover:bg-[#F7F1FE]/50 transition-colors">
                    <td className="py-3 px-4 font-jakarta text-sm font-semibold text-[#1C1A23] max-w-[200px] truncate">{t.task_title}</td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#484554]">{t.project_name}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {t.assignee_image
                          ? <img src={t.assignee_image} alt={t.assignee_name} className="w-6 h-6 rounded-full object-cover shrink-0" />
                          : <span className="w-6 h-6 rounded-full bg-[#EAE4FF] flex items-center justify-center font-jakarta text-[10px] font-bold text-[#4B3C8F] shrink-0">{t.assignee_name?.[0]}</span>
                        }
                        <span className="font-jakarta text-xs text-[#484554]">{t.assignee_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-jakarta text-xs font-semibold ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#484554] tabular-nums">{t.due_date || '—'}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg bg-[#EAE4FF] text-[#4B3C8F] hover:bg-[#6D4AFE] hover:text-white transition-colors"><Pencil size={13} /></button>
                        <button onClick={() => setDeleteTarget(t)} className="p-1.5 rounded-lg bg-[#FEE2E2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!tasks.length && <tr><td colSpan={7} className="py-12 text-center font-jakarta text-sm text-[#484554]">No tasks found.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#1E1844]/40 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="font-jakarta font-bold text-lg text-[#1C1A23]">{editTask ? 'Edit Task' : 'New Task'}</h2>
            {modalError && <p className="text-xs text-red-600 font-jakarta bg-red-50 px-3 py-2 rounded-lg">{modalError}</p>}

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Task Title</span>
              <input type="text" value={form.task_title} onChange={e => setForm(f => ({ ...f, task_title: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Description</span>
              <textarea rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE] resize-none" />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Project</span>
                <select value={form.project_id} onChange={e => setForm(f => ({ ...f, project_id: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
                  <option value="">— None —</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.project_name}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Assign To</span>
                <select value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
                  <option value="">— Unassigned —</option>
                  {developers.map(d => <option key={d.id} value={d.id}>{d.full_name}</option>)}
                </select>
              </label>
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

            <div className="grid grid-cols-2 gap-4">
              {[['Start Date', 'start_date'], ['Due Date', 'due_date']].map(([label, key]) => (
                <label key={key} className="flex flex-col gap-1">
                  <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">{label}</span>
                  <input type="date" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
                </label>
              ))}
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

      {deleteTarget && (
        <div className="fixed inset-0 bg-[#1E1844]/40 z-50 flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-jakarta font-bold text-lg text-[#1C1A23]">Delete Task?</h2>
            <p className="font-jakarta text-sm text-[#484554]">Permanently delete <span className="font-semibold text-[#1C1A23]">{deleteTarget.task_title}</span>?</p>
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
