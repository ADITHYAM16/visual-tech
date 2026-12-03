import { useState } from 'react';
import { Plus, Target, Pencil, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { milestoneService } from '../../services/milestoneService';
import { progressColor } from '../../utils/formatters';

const statusColors = {
  'In Progress': 'bg-[#EBF4FE] text-[#1E40AF]',
  Planning:      'bg-[#FEF3C7] text-[#78350F]',
  Completed:     'bg-[#DCFCE7] text-[#14532D]',
};

const EMPTY = { title: '', project_id: '', target_date: '', status: 'Planning', description: '' };

export default function Milestones() {
  const { user } = useAuth();

  const { data: milestones, loading, error, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('milestones')
      .select('*, projects(id, project_name, project_manager_id)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    // Filter to manager's projects
    return data.filter(m => m.projects?.project_manager_id === user?.id).map(m => ({
      ...m,
      project_name: m.projects?.project_name ?? '—',
    }));
  }, null, [user?.id]);

  const { data: projects } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('id, project_name')
      .eq('project_manager_id', user?.id)
      .not('status', 'eq', 'Archived')
      .order('project_name');
    if (error) return [];
    return data;
  }, null, [user?.id]);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  async function handleSave() {
    if (!form.title.trim() || !form.project_id) return setModalError('Title and project are required.');
    setSaving(true); setModalError('');
    try {
      await milestoneService.create({ ...form, progress: 0 });
      setShowModal(false);
      setForm(EMPTY);
      refetch();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function markDone(id) {
    await milestoneService.update(id, { status: 'Completed', progress: 100 });
    refetch();
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Goals & Milestones</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Track project milestones and key deliverables</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
          <button onClick={() => { setForm(EMPTY); setModalError(''); setShowModal(true); }} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6554E8] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors">
            <Plus size={16} /><span>New Milestone</span>
          </button>
        </div>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FDECEE] text-[#A8242F] font-jakarta text-sm">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-40 bg-white rounded-xl border border-[#ECECF1] animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(milestones ?? []).map(m => (
            <article key={m.id} className="bg-white rounded-xl border border-[#ECECF1] p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-lg bg-[#F0ECFF] flex items-center justify-center shrink-0"><Target size={16} className="text-[#6554E8]" /></span>
                  <div>
                    <h3 className="font-jakarta font-semibold text-[#252533]">{m.title}</h3>
                    <p className="font-jakarta text-xs text-[#6E6E7A]">{m.project_name}</p>
                  </div>
                </div>
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${statusColors[m.status] || 'bg-gray-100 text-gray-700'}`}>{m.status}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-jakarta text-xs text-[#6E6E7A]">Progress</span>
                  <span className="font-jakarta text-xs font-semibold text-[#252533] tabular-nums">{m.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#F0ECFF] overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${m.progress}%`, background: progressColor(m.progress) }} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-jakarta text-xs text-[#6E6E7A]">Target: <span className="font-semibold text-[#252533]">{m.target_date || '—'}</span></span>
                {m.status !== 'Completed' && (
                  <button onClick={() => markDone(m.id)} className="px-2.5 py-1 rounded-lg bg-[#E8F8F2] text-[#136F50] font-jakarta text-[11px] font-semibold hover:bg-[#20A77A] hover:text-white transition-colors">Mark Done</button>
                )}
              </div>
            </article>
          ))}
          {!(milestones ?? []).length && <p className="col-span-2 py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No milestones yet.</p>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-[#252533]/40 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-jakarta font-bold text-lg text-[#252533]">New Milestone</h2>
            {modalError && <p className="text-xs text-red-600 font-jakarta bg-red-50 px-3 py-2 rounded-lg">{modalError}</p>}
            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Title</span>
              <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Project</span>
              <select value={form.project_id} onChange={e => setForm(f => ({ ...f, project_id: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]">
                <option value="">Select project...</option>
                {(projects ?? []).map(p => <option key={p.id} value={p.id}>{p.project_name}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Target Date</span>
              <input type="date" value={form.target_date} onChange={e => setForm(f => ({ ...f, target_date: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Status</span>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]">
                {['Planning', 'In Progress', 'Completed'].map(s => <option key={s}>{s}</option>)}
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
